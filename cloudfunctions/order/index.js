/**
 * 云端模拟订单（第 6 周增强）
 *
 * 通过云数据库事务完成：
 *   - 多商品订单：重新读取商品价格/库存，预占 SKU 库存，服务端计算运费
 *   - 下单幂等：同一用户 + 同一 request_id 生成固定订单 _id
 *   - 支付幂等：同一 payment_request_id 不重复追加支付记录
 *   - 取消、售后、发货、完成与退款：状态流转 + 库存回补
 *   - 演示后台改价改库存（需配置 ORDER_ADMIN_OPENIDS）
 *
 * 部署前创建 orders 集合（products 已存在），并给云函数配置环境变量：
 *   ORDER_ADMIN_OPENIDS = 管理员openid1,管理员openid2
 * 未配置时后台操作会被拒绝，普通用户功能不受影响。
 */
const crypto = require('crypto')
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

const ORDERS = 'orders'
const PRODUCTS = 'products'
const FREE_SHIPPING_THRESHOLD_CENTS = 5900
const SHIPPING_FEE_CENTS = 800
const MAX_ORDER_ITEMS = 20
const MAX_ITEM_QUANTITY = 99
const FAILURE_REASON = '模拟支付失败（演示用），订单仍为待支付'
const PAID_STATUSES = ['paid', 'shipped', 'completed', 'refunding']
const AFTER_SALE_ELIGIBLE = ['paid', 'shipped', 'completed']

function ok(data) {
  return { ok: true, data: data }
}

function fail(code, message) {
  const err = new Error(message)
  err.code = code
  err.isOrderError = true
  throw err
}

function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

function shippingFeeFor(goodsAmountCents) {
  return goodsAmountCents > 0 && goodsAmountCents < FREE_SHIPPING_THRESHOLD_CENTS ? SHIPPING_FEE_CENTS : 0
}

function nowIso() {
  return new Date().toISOString()
}

function text(value) {
  return value === undefined || value === null ? '' : String(value).trim()
}

function wrapDoc(res) {
  if (!res) return null
  if (Array.isArray(res.data)) return res.data[0] || null
  return res.data || null
}

async function getDocOrNull(ref) {
  try {
    return wrapDoc(await ref.get())
  } catch (err) {
    const msg = String((err && (err.errMsg || err.message)) || '')
    if (/not exist|does not exist|不存在|-502005|-501007/i.test(msg)) return null
    throw err
  }
}

function makeOrderId(openid, requestId) {
  const digest = crypto
    .createHash('sha1')
    .update(String(openid) + '|' + String(requestId))
    .digest('hex')
    .slice(0, 12)
    .toUpperCase()
  return 'O' + digest
}

function adminOpenids() {
  return String(process.env.ORDER_ADMIN_OPENIDS || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

function assertAdmin(openid) {
  if (!openid || adminOpenids().indexOf(openid) < 0) {
    fail('ADMIN_REQUIRED', '需要演示后台管理员权限（请配置 ORDER_ADMIN_OPENIDS）')
  }
}

function validateAddress(address) {
  const input = address || {}
  const snapshot = {
    name: text(input.name),
    phone: text(input.phone),
    province: text(input.province),
    city: text(input.city),
    district: text(input.district),
    detail: text(input.detail)
  }
  const keys = ['name', 'phone', 'province', 'city', 'district', 'detail']
  if (keys.some((key) => !snapshot[key])) fail('INVALID_ADDRESS', '请补全模拟收货省市区和详细地址')
  if (snapshot.name.length > 20 || snapshot.phone.length > 20 || snapshot.detail.length > 80) fail('INVALID_ADDRESS', '模拟收货信息填写过长')
  if (!/^[0-9*+\-\s]{5,20}$/.test(snapshot.phone)) fail('INVALID_ADDRESS', '手机号格式不符合演示要求')
  return snapshot
}

function normalizeItems(payload) {
  let raw = Array.isArray(payload.items) ? payload.items : []
  if (!raw.length && payload.product_id && payload.sku_id) {
    raw = [{ product_id: payload.product_id, sku_id: payload.sku_id, quantity: payload.quantity || 1 }]
  }
  if (!raw.length) fail('EMPTY_ORDER', '请选择要结算的商品')
  if (raw.length > MAX_ORDER_ITEMS) fail('TOO_MANY_ITEMS', '单笔订单最多 ' + MAX_ORDER_ITEMS + ' 种商品')
  const merged = {}
  raw.forEach((item) => {
    const productId = text(item.product_id)
    const skuId = text(item.sku_id)
    const quantity = Number(item.quantity)
    if (!productId || !skuId) fail('INVALID_ITEM', '订单商品信息不完整')
    if (!Number.isInteger(quantity) || quantity < 1) fail('INVALID_QUANTITY', '购买数量至少为 1')
    const key = productId + ':' + skuId
    if (!merged[key]) merged[key] = { product_id: productId, sku_id: skuId, quantity: 0 }
    merged[key].quantity += quantity
  })
  const items = Object.keys(merged).map((key) => merged[key])
  items.forEach((item) => {
    if (item.quantity > MAX_ITEM_QUANTITY) fail('INVALID_QUANTITY', '单个规格最多购买 ' + MAX_ITEM_QUANTITY + ' 件')
  })
  return items
}

/** 按商品聚合，避免同一商品多个 SKU 时重复事务读写 */
function groupByProduct(items) {
  const groups = {}
  items.forEach((item) => {
    if (!groups[item.product_id]) groups[item.product_id] = []
    groups[item.product_id].push(item)
  })
  return groups
}

async function reserveStock(transaction, items) {
  const groups = groupByProduct(items)
  const lines = []
  const productIds = Object.keys(groups)
  for (let i = 0; i < productIds.length; i++) {
    const productId = productIds[i]
    const ref = transaction.collection(PRODUCTS).doc(productId)
    const product = await getDocOrNull(ref)
    if (!product || product.status !== 'on_sale') fail('NOT_FOUND', '商品不存在或已下架')
    const skus = (product.skus || []).map((sku) => Object.assign({}, sku))
    for (const item of groups[productId]) {
      const sku = skus.find((entry) => entry.sku_id === item.sku_id)
      if (!sku || sku.status !== 'on_sale') fail('SKU_UNAVAILABLE', '规格已下架，请重新选择')
      const stock = Number(sku.stock) || 0
      if (stock <= 0) fail('OUT_OF_STOCK', '零库存暂不可下单')
      if (item.quantity > stock) fail('OUT_OF_STOCK', '购买数量超过当前可用库存')
      const unitPrice = Number(sku.price_cents)
      if (!Number.isInteger(unitPrice) || unitPrice < 0) fail('INVALID_PRICE', '商品价格异常，暂不可下单')
      lines.push({
        product_id: product.product_id,
        sku_id: sku.sku_id,
        recipe_id: product.recipe_id || '',
        recipe_name: product.recipe_name || '',
        name: product.name,
        specs: sku.specs,
        price_cents: unitPrice,
        quantity: item.quantity,
        subtotal_cents: unitPrice * item.quantity
      })
      sku.stock = stock - item.quantity
    }
    await transaction.collection(PRODUCTS).doc(productId).update({ data: { skus: skus } })
  }
  return lines
}

async function restoreStock(transaction, items) {
  const groups = groupByProduct(items)
  const productIds = Object.keys(groups)
  for (let i = 0; i < productIds.length; i++) {
    const productId = productIds[i]
    const ref = transaction.collection(PRODUCTS).doc(productId)
    const product = await getDocOrNull(ref)
    if (!product) continue
    const skus = (product.skus || []).map((sku) => Object.assign({}, sku))
    groups[productId].forEach((item) => {
      const sku = skus.find((entry) => entry.sku_id === item.sku_id)
      if (sku) sku.stock = (Number(sku.stock) || 0) + Number(item.quantity || 0)
    })
    await transaction.collection(PRODUCTS).doc(productId).update({ data: { skus: skus } })
  }
}

async function withRetry(fn, attempts) {
  let lastError
  for (let i = 0; i < (attempts || 4); i++) {
    try {
      return await fn()
    } catch (err) {
      lastError = err
      if (err && err.isOrderError) throw err
      if (i === (attempts || 4) - 1) throw err
      await new Promise((resolve) => setTimeout(resolve, 40 * (i + 1)))
    }
  }
  throw lastError
}

async function createOrder(openid, event) {
  const requestId = text(event.request_id)
  if (!requestId) fail('MISSING_REQUEST_ID', '缺少下单请求编号')
  const items = normalizeItems(event)
  const address = validateAddress(event.address_snapshot)
  const orderId = makeOrderId(openid, requestId)
  return withRetry(() =>
    db.runTransaction(async (transaction) => {
      const before = await getDocOrNull(transaction.collection(ORDERS).doc(orderId))
      if (before) return { order: before, duplicate: true }
      const lines = await reserveStock(transaction, items)
      const goodsAmount = lines.reduce((sum, item) => sum + item.subtotal_cents, 0)
      const shippingFee = shippingFeeFor(goodsAmount)
      const at = nowIso()
      const data = {
        order_id: orderId,
        user_id: openid,
        status: 'created',
        is_simulated: true,
        client_request_id: requestId,
        items: lines,
        goods_amount_cents: goodsAmount,
        shipping_fee_cents: shippingFee,
        payable_amount_cents: goodsAmount + shippingFee,
        address_snapshot: address,
        created_at: at,
        paid_at: null,
        shipped_at: null,
        completed_at: null,
        closed_at: null,
        refunded_at: null,
        tracking_no: '',
        payment_attempts: [],
        last_payment_failure: null,
        after_sale: null,
        reserved_stock: true
      }
      await transaction.collection(ORDERS).doc(orderId).set({ data: data })
      return { order: Object.assign({ _id: orderId }, data), duplicate: false }
    })
  )
}

async function listOrders(openid) {
  const res = await db
    .collection(ORDERS)
    .where({ user_id: openid })
    .orderBy('created_at', 'desc')
    .limit(100)
    .get()
  return res.data || []
}

async function adminListOrders(openid) {
  assertAdmin(openid)
  const res = await db.collection(ORDERS).orderBy('created_at', 'desc').limit(100).get()
  return res.data || []
}

async function getOrder(openid, orderId) {
  const order = await getDocOrNull(db.collection(ORDERS).doc(orderId))
  if (!order) return null
  if (order.user_id !== openid && adminOpenids().indexOf(openid) < 0) fail('FORBIDDEN', '无权查看该订单')
  return order
}

async function payOrder(openid, event) {
  const orderId = text(event.order_id)
  const outcome = event.outcome
  const paymentRequestId = text(event.payment_request_id)
  if (outcome !== 'success' && outcome !== 'fail') fail('INVALID_PAYMENT_OUTCOME', '请选择模拟支付成功或失败')
  if (!paymentRequestId) fail('MISSING_PAYMENT_REQUEST_ID', '缺少支付请求编号，请重试')
  return withRetry(() =>
    db.runTransaction(async (transaction) => {
      const ref = transaction.collection(ORDERS).doc(orderId)
      const order = await getDocOrNull(ref)
      if (!order) fail('ORDER_NOT_FOUND', '订单不存在')
      if (order.user_id !== openid) fail('FORBIDDEN', '无权支付该订单')
      if (PAID_STATUSES.indexOf(order.status) >= 0) {
        return { order: order, result: 'success', duplicate: true, already_paid: true }
      }
      if (order.status !== 'created') fail('INVALID_ORDER_STATUS', '当前订单状态不可支付')
      const attempts = Array.isArray(order.payment_attempts) ? order.payment_attempts : []
      const existing = attempts.find((item) => item.payment_request_id === paymentRequestId)
      if (existing) {
        return { order: order, result: existing.result, duplicate: true, reason: existing.reason || '' }
      }
      const at = nowIso()
      const attempt = {
        payment_request_id: paymentRequestId,
        result: outcome === 'success' ? 'success' : 'failed',
        at: at,
        reason: outcome === 'fail' ? FAILURE_REASON : ''
      }
      const update = { payment_attempts: attempts.concat([attempt]) }
      if (outcome === 'success') {
        update.status = 'paid'
        update.paid_at = at
        update.last_payment_failure = null
      } else {
        update.last_payment_failure = { reason: FAILURE_REASON, failed_at: at, payment_request_id: paymentRequestId }
      }
      await ref.update({ data: update })
      return {
        order: Object.assign({}, order, update),
        result: attempt.result,
        duplicate: false,
        reason: attempt.reason
      }
    })
  )
}

async function cancelOrder(openid, orderId) {
  return withRetry(() =>
    db.runTransaction(async (transaction) => {
      const ref = transaction.collection(ORDERS).doc(orderId)
      const order = await getDocOrNull(ref)
      if (!order) fail('ORDER_NOT_FOUND', '订单不存在')
      if (order.user_id !== openid) fail('FORBIDDEN', '无权取消该订单')
      if (order.status === 'closed' && order.cancelled_by_user) return { order: order, duplicate: true }
      if (order.status !== 'created') fail('INVALID_ORDER_STATUS', '仅待支付订单可以取消')
      if (order.reserved_stock) await restoreStock(transaction, order.items || [])
      const at = nowIso()
      const update = {
        status: 'closed',
        closed_at: at,
        cancelled_by_user: true,
        cancel_reason: '用户取消（模拟）',
        reserved_stock: false
      }
      await ref.update({ data: update })
      return { order: Object.assign({}, order, update), duplicate: false }
    })
  )
}

async function applyAfterSale(openid, event) {
  const orderId = text(event.order_id)
  const reason = text(event.reason)
  if (!reason) fail('INVALID_AFTER_SALE_REASON', '请填写模拟售后原因')
  if (reason.length > 100) fail('INVALID_AFTER_SALE_REASON', '模拟售后原因不能超过 100 字')
  return withRetry(() =>
    db.runTransaction(async (transaction) => {
      const ref = transaction.collection(ORDERS).doc(orderId)
      const order = await getDocOrNull(ref)
      if (!order) fail('ORDER_NOT_FOUND', '订单不存在')
      if (order.user_id !== openid) fail('FORBIDDEN', '无权申请该订单售后')
      if (order.status === 'refunding' && order.after_sale && order.after_sale.status === 'pending') {
        return { order: order, duplicate: true }
      }
      if (AFTER_SALE_ELIGIBLE.indexOf(order.status) < 0) fail('INVALID_ORDER_STATUS', '当前订单状态不能申请模拟售后')
      const at = nowIso()
      const afterSale = {
        status: 'pending',
        reason: reason,
        applied_at: at,
        resolved_at: null,
        previous_status: order.status
      }
      await ref.update({ data: { status: 'refunding', after_sale: afterSale } })
      return { order: Object.assign({}, order, { status: 'refunding', after_sale: afterSale }), duplicate: false }
    })
  )
}

async function resolveAfterSale(openid, event) {
  assertAdmin(openid)
  const orderId = text(event.order_id)
  const approve = !!event.approve
  return withRetry(() =>
    db.runTransaction(async (transaction) => {
      const ref = transaction.collection(ORDERS).doc(orderId)
      const order = await getDocOrNull(ref)
      if (!order) fail('ORDER_NOT_FOUND', '订单不存在')
      if (order.status !== 'refunding' || !order.after_sale || order.after_sale.status !== 'pending') {
        fail('INVALID_ORDER_STATUS', '当前订单没有待处理的模拟售后')
      }
      const at = nowIso()
      const afterSale = clone(order.after_sale)
      afterSale.resolved_at = at
      const update = {}
      if (approve) {
        if (order.reserved_stock) await restoreStock(transaction, order.items || [])
        afterSale.status = 'approved'
        update.status = 'refunded'
        update.refunded_at = at
        update.reserved_stock = false
      } else {
        afterSale.status = 'rejected'
        update.status = order.after_sale.previous_status
      }
      update.after_sale = afterSale
      await ref.update({ data: update })
      return { order: Object.assign({}, order, update), duplicate: false }
    })
  )
}

async function shipOrder(openid, event) {
  assertAdmin(openid)
  const orderId = text(event.order_id)
  const tracking = text(event.tracking_no)
  if (!tracking) fail('INVALID_TRACKING_NO', '请填写模拟运单号')
  if (tracking.length > 40) fail('INVALID_TRACKING_NO', '模拟运单号不能超过 40 位')
  return withRetry(() =>
    db.runTransaction(async (transaction) => {
      const ref = transaction.collection(ORDERS).doc(orderId)
      const order = await getDocOrNull(ref)
      if (!order) fail('ORDER_NOT_FOUND', '订单不存在')
      if (order.status !== 'paid') fail('INVALID_ORDER_STATUS', '仅待发货订单可以模拟发货')
      const at = nowIso()
      const update = { status: 'shipped', shipped_at: at, tracking_no: tracking }
      await ref.update({ data: update })
      return { order: Object.assign({}, order, update), duplicate: false }
    })
  )
}

async function completeOrder(openid, event) {
  assertAdmin(openid)
  const orderId = text(event.order_id)
  return withRetry(() =>
    db.runTransaction(async (transaction) => {
      const ref = transaction.collection(ORDERS).doc(orderId)
      const order = await getDocOrNull(ref)
      if (!order) fail('ORDER_NOT_FOUND', '订单不存在')
      if (order.status !== 'shipped') fail('INVALID_ORDER_STATUS', '仅已发货订单可以确认完成')
      const at = nowIso()
      const update = { status: 'completed', completed_at: at }
      await ref.update({ data: update })
      return { order: Object.assign({}, order, update), duplicate: false }
    })
  )
}

async function adminUpdateSku(openid, event) {
  assertAdmin(openid)
  const skuId = text(event.sku_id)
  const patch = event.patch || {}
  const priceCents = Number(patch.price_cents)
  const stock = Number(patch.stock)
  if (!skuId) fail('INVALID_SKU', '缺少规格 ID')
  if (!Number.isInteger(priceCents) || priceCents < 0) fail('INVALID_SKU', '价格必须是非负整数（分）')
  if (!Number.isInteger(stock) || stock < 0) fail('INVALID_SKU', '库存必须是非负整数')
  const productsRes = await db.collection(PRODUCTS).limit(100).get()
  const found = (productsRes.data || []).find((product) => (product.skus || []).some((sku) => sku.sku_id === skuId))
  if (!found) fail('INVALID_SKU', '规格不存在')
  return withRetry(() =>
    db.runTransaction(async (transaction) => {
      const ref = transaction.collection(PRODUCTS).doc(found._id)
      const product = await getDocOrNull(ref)
      const skus = (product.skus || []).map((sku) => Object.assign({}, sku))
      const sku = skus.find((item) => item.sku_id === skuId)
      if (!sku) fail('INVALID_SKU', '规格不存在')
      sku.price_cents = priceCents
      sku.stock = stock
      await ref.update({ data: { skus: skus } })
      return { sku_id: skuId, product_id: product.product_id, price_cents: priceCents, stock: stock, status: sku.status }
    })
  )
}

exports.main = async (event, context) => {
  const action = (event && event.action) || ''
  const openid = cloud.getWXContext().OPENID || ''
  try {
    switch (action) {
      case 'list_orders':
        return ok(await listOrders(openid))
      case 'admin_list_orders':
        return ok(await adminListOrders(openid))
      case 'get_order':
        return ok(await getOrder(openid, text(event.order_id)))
      case 'create_order':
        return ok(await createOrder(openid, event))
      case 'pay_order':
        return ok(await payOrder(openid, event))
      case 'cancel_order':
        return ok(await cancelOrder(openid, text(event.order_id)))
      case 'apply_after_sale':
        return ok(await applyAfterSale(openid, event))
      case 'resolve_after_sale':
        return ok(await resolveAfterSale(openid, event))
      case 'ship_order':
        return ok(await shipOrder(openid, event))
      case 'complete_order':
        return ok(await completeOrder(openid, event))
      case 'admin_update_sku':
        return ok(await adminUpdateSku(openid, event))
      default:
        throw Object.assign(new Error('UNKNOWN_ACTION:' + action), { isOrderError: true, code: 'UNKNOWN_ACTION' })
    }
  } catch (err) {
    console.error('[order] ' + action + ' 失败', err)
    return { ok: false, code: (err && err.code) || 'ORDER_FAILED', message: (err && err.message) || '订单服务失败' }
  }
}
