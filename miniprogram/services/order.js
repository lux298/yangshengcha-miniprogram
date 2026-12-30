/**
 * 模拟订单服务（第 6 周增强）
 *
 * 本地模式：订单、库存预占、取消、售后与后台操作都保存在本机 Storage。
 * 云端模式：配置了云环境且 cloudReady 时，调用 cloudfunctions/order，
 *          由服务端事务完成库存扣减与幂等下单/支付，不在本地静默降级写入。
 *
 * 金额单位统一为整数分；商品金额由服务层按当前价格重新计算。
 */
const mock = require('../mock/index')
const { getProduct } = require('./catalog')
const inventory = require('./inventory')
const { ORDER_STATUS } = require('../utils/constants')
const { shippingFeeFor, MAX_ORDER_ITEMS, MAX_ITEM_QUANTITY } = require('../utils/order-rules')
const { USE_CLOUD } = require('../config/env')
const { callFunction } = require('./remote')

const STORAGE_KEY = 'yangshengcha_orders_v1'
const PAID_STATUSES = [ORDER_STATUS.PAID, ORDER_STATUS.SHIPPED, ORDER_STATUS.COMPLETED, ORDER_STATUS.REFUNDING]
const AFTER_SALE_ELIGIBLE = [ORDER_STATUS.PAID, ORDER_STATUS.SHIPPED, ORDER_STATUS.COMPLETED]
const FAILURE_REASON = '模拟支付失败（演示用），订单仍为待支付'

function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

function orderError(code, message) {
  const err = new Error(message)
  err.code = code
  return err
}

function pad(value, length) {
  const text = String(value)
  return text.length >= length ? text : '0'.repeat(length - text.length) + text
}

function nowIso() {
  const d = new Date()
  const offset = -d.getTimezoneOffset()
  const sign = offset >= 0 ? '+' : '-'
  const abs = Math.abs(offset)
  return (
    d.getFullYear() + '-' + pad(d.getMonth() + 1, 2) + '-' + pad(d.getDate(), 2) +
    'T' + pad(d.getHours(), 2) + ':' + pad(d.getMinutes(), 2) + ':' + pad(d.getSeconds(), 2) +
    sign + pad(Math.floor(abs / 60), 2) + ':' + pad(abs % 60, 2)
  )
}

function makeRequestId(prefix) {
  const head = prefix || 'REQ'
  return head + '-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2, 10).toUpperCase()
}

function normalizeText(value) {
  return value === undefined || value === null ? '' : String(value).trim()
}

function isCloudReady() {
  if (!USE_CLOUD) return false
  try {
    const app = typeof getApp === 'function' ? getApp() : null
    return !!(app && app.globalData && app.globalData.cloudReady)
  } catch (err) {
    return false
  }
}

async function callOrderCloud(action, payload) {
  const res = await callFunction('order', Object.assign({ action: action }, payload || {}), 6000)
  if (!res || res.ok === false) throw orderError('CLOUD_ORDER_FAILED', (res && res.message) || '云端订单服务暂不可用')
  return res.data
}

/* ----------------------------- 本机 Storage ----------------------------- */

function readLocal() {
  let stored
  try {
    stored = wx.getStorageSync(STORAGE_KEY)
  } catch (err) {
    throw orderError('STORAGE_READ_FAILED', '读取本地订单失败，请重试')
  }
  if (!Array.isArray(stored)) {
    const seeded = clone(mock.listOrders())
    writeLocal(seeded)
    return seeded
  }
  return clone(stored)
}

function writeLocal(list) {
  try {
    wx.setStorageSync(STORAGE_KEY, clone(list))
  } catch (err) {
    throw orderError('STORAGE_WRITE_FAILED', '保存订单失败，请检查本地存储空间')
  }
}

function nextOrderId(list) {
  let max = 0
  list.forEach((item) => {
    const match = /^O(\d+)$/.exec(String(item.order_id || ''))
    if (match) max = Math.max(max, Number(match[1]))
  })
  return 'O' + pad(max + 1, 3)
}

function sortNewestFirst(list) {
  return list.slice().sort((a, b) => {
    const left = Date.parse(a.created_at) || 0
    const right = Date.parse(b.created_at) || 0
    if (left !== right) return right - left
    if (a.order_id === b.order_id) return 0
    return a.order_id < b.order_id ? 1 : -1
  })
}

function normalizeItemsInput(payload) {
  let raw = Array.isArray(payload.items) ? payload.items : []
  if (!raw.length && payload.product_id && payload.sku_id) {
    raw = [{ product_id: payload.product_id, sku_id: payload.sku_id, quantity: payload.quantity || 1 }]
  }
  if (!raw.length) throw orderError('EMPTY_ORDER', '请选择要结算的商品')
  if (raw.length > MAX_ORDER_ITEMS) throw orderError('TOO_MANY_ITEMS', '单笔订单最多 ' + MAX_ORDER_ITEMS + ' 种商品')
  const merged = {}
  raw.forEach((item) => {
    const productId = normalizeText(item.product_id)
    const skuId = normalizeText(item.sku_id)
    const quantity = Number(item.quantity)
    if (!productId || !skuId) throw orderError('INVALID_ITEM', '订单商品信息不完整')
    if (!Number.isInteger(quantity) || quantity < 1) throw orderError('INVALID_QUANTITY', '购买数量至少为 1')
    const key = productId + ':' + skuId
    if (!merged[key]) merged[key] = { product_id: productId, sku_id: skuId, quantity: 0 }
    merged[key].quantity += quantity
  })
  const items = Object.keys(merged).map((key) => merged[key])
  items.forEach((item) => {
    if (item.quantity > MAX_ITEM_QUANTITY) throw orderError('INVALID_QUANTITY', '单个规格最多购买 ' + MAX_ITEM_QUANTITY + ' 件')
  })
  return items
}

function validateAddress(address) {
  const input = address || {}
  const snapshot = {
    name: normalizeText(input.name),
    phone: normalizeText(input.phone),
    province: normalizeText(input.province),
    city: normalizeText(input.city),
    district: normalizeText(input.district),
    detail: normalizeText(input.detail)
  }
  const keys = ['name', 'phone', 'province', 'city', 'district', 'detail']
  if (keys.some((key) => !snapshot[key])) throw orderError('INVALID_ADDRESS', '请补全模拟收货省市区和详细地址')
  if (snapshot.name.length > 20 || snapshot.phone.length > 20 || snapshot.detail.length > 80) {
    throw orderError('INVALID_ADDRESS', '模拟收货信息填写过长')
  }
  if (!/^[0-9*+\-\s]{5,20}$/.test(snapshot.phone)) throw orderError('INVALID_ADDRESS', '手机号格式不符合演示要求')
  return snapshot
}

async function createOrderLocal(payload) {
  const input = payload || {}
  const requestId = normalizeText(input.request_id)
  if (!requestId) throw orderError('MISSING_REQUEST_ID', '缺少下单请求编号，请返回后重试')
  const before = readLocal()
  const existedBefore = before.find((item) => item.client_request_id === requestId)
  if (existedBefore) return { order: clone(existedBefore), duplicate: true }

  const itemsInput = normalizeItemsInput(input)
  const address = validateAddress(input.address_snapshot)
  const lines = []
  for (let i = 0; i < itemsInput.length; i++) {
    const item = itemsInput[i]
    const productRes = await getProduct(item.product_id)
    const product = productRes.detail
    if (!product || product.status !== 'on_sale') throw orderError('NOT_FOUND', '商品不存在或已下架')
    const sku = (product.skus || []).find((entry) => entry.sku_id === item.sku_id)
    if (!sku || sku.status !== 'on_sale') throw orderError('SKU_UNAVAILABLE', '规格已下架，请重新选择')
    const stock = Number(sku.stock) || 0
    if (stock <= 0) throw orderError('OUT_OF_STOCK', '零库存暂不可下单')
    if (item.quantity > stock) throw orderError('OUT_OF_STOCK', '购买数量超过当前可用库存')
    const unitPrice = Number(sku.price_cents)
    if (!Number.isInteger(unitPrice) || unitPrice < 0) throw orderError('INVALID_PRICE', '商品价格异常，暂不可下单')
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
  }

  const latest = readLocal()
  const existed = latest.find((item) => item.client_request_id === requestId)
  if (existed) return { order: clone(existed), duplicate: true }

  const goodsAmount = lines.reduce((sum, item) => sum + item.subtotal_cents, 0)
  const shippingFee = shippingFeeFor(goodsAmount)
  const at = nowIso()
  const order = {
    order_id: nextOrderId(latest),
    user_id: 'U_LOCAL_DEMO',
    status: ORDER_STATUS.CREATED,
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
  try {
    inventory.reserve(lines)
  } catch (err) {
    throw orderError('OUT_OF_STOCK', err.message || '库存不足，无法下单')
  }
  latest.push(order)
  try {
    writeLocal(latest)
  } catch (err) {
    inventory.restore(lines)
    throw err
  }
  return { order: clone(order), duplicate: false }
}

async function listOrdersLocal() {
  return sortNewestFirst(readLocal())
}

async function getOrderLocal(orderId) {
  const found = readLocal().find((item) => item.order_id === orderId)
  return found ? clone(found) : null
}

function findOrderOrThrow(list, orderId) {
  const order = list.find((item) => item.order_id === orderId)
  if (!order) throw orderError('ORDER_NOT_FOUND', '订单不存在')
  return order
}

async function payOrderLocal(orderId, payload) {
  const input = payload || {}
  const outcome = input.outcome
  const paymentRequestId = normalizeText(input.payment_request_id)
  if (outcome !== 'success' && outcome !== 'fail') throw orderError('INVALID_PAYMENT_OUTCOME', '请选择模拟支付成功或失败')
  if (!paymentRequestId) throw orderError('MISSING_PAYMENT_REQUEST_ID', '缺少支付请求编号，请重试')
  const list = readLocal()
  const current = findOrderOrThrow(list, orderId)
  const attempts = Array.isArray(current.payment_attempts) ? current.payment_attempts : []
  if (PAID_STATUSES.indexOf(current.status) >= 0) {
    return { order: clone(current), result: 'success', duplicate: true, already_paid: true }
  }
  if (current.status !== ORDER_STATUS.CREATED) throw orderError('INVALID_ORDER_STATUS', '当前订单状态不可支付')
  const existing = attempts.find((item) => item.payment_request_id === paymentRequestId)
  if (existing) return { order: clone(current), result: existing.result, duplicate: true, reason: existing.reason || '' }
  const at = nowIso()
  const attempt = {
    payment_request_id: paymentRequestId,
    result: outcome === 'success' ? 'success' : 'failed',
    at: at,
    reason: outcome === 'fail' ? FAILURE_REASON : ''
  }
  current.payment_attempts = attempts.concat([attempt])
  if (outcome === 'success') {
    current.status = ORDER_STATUS.PAID
    current.paid_at = at
    current.last_payment_failure = null
  } else {
    current.last_payment_failure = {
      reason: FAILURE_REASON,
      failed_at: at,
      payment_request_id: paymentRequestId
    }
  }
  writeLocal(list)
  return { order: clone(current), result: attempt.result, duplicate: false, reason: attempt.reason }
}

async function cancelOrderLocal(orderId) {
  const list = readLocal()
  const current = findOrderOrThrow(list, orderId)
  if (current.status === ORDER_STATUS.CLOSED && current.cancelled_by_user) return { order: clone(current), duplicate: true }
  if (current.status !== ORDER_STATUS.CREATED) throw orderError('INVALID_ORDER_STATUS', '仅待支付订单可以取消')
  if (current.reserved_stock) {
    inventory.restore(current.items || [])
    current.reserved_stock = false
  }
  current.status = ORDER_STATUS.CLOSED
  current.closed_at = nowIso()
  current.cancelled_by_user = true
  current.cancel_reason = '用户取消（模拟）'
  writeLocal(list)
  return { order: clone(current), duplicate: false }
}

async function applyAfterSaleLocal(orderId, reason) {
  const text = normalizeText(reason)
  if (!text) throw orderError('INVALID_AFTER_SALE_REASON', '请填写模拟售后原因')
  if (text.length > 100) throw orderError('INVALID_AFTER_SALE_REASON', '模拟售后原因不能超过 100 字')
  const list = readLocal()
  const current = findOrderOrThrow(list, orderId)
  if (current.status === ORDER_STATUS.REFUNDING && current.after_sale && current.after_sale.status === 'pending') {
    return { order: clone(current), duplicate: true }
  }
  if (AFTER_SALE_ELIGIBLE.indexOf(current.status) < 0) throw orderError('INVALID_ORDER_STATUS', '当前订单状态不能申请模拟售后')
  const at = nowIso()
  current.after_sale = {
    status: 'pending',
    reason: text,
    applied_at: at,
    resolved_at: null,
    previous_status: current.status
  }
  current.status = ORDER_STATUS.REFUNDING
  writeLocal(list)
  return { order: clone(current), duplicate: false }
}

async function resolveAfterSaleLocal(orderId, approve) {
  const list = readLocal()
  const current = findOrderOrThrow(list, orderId)
  if (current.status !== ORDER_STATUS.REFUNDING || !current.after_sale || current.after_sale.status !== 'pending') {
    throw orderError('INVALID_ORDER_STATUS', '当前订单没有待处理的模拟售后')
  }
  const at = nowIso()
  current.after_sale.resolved_at = at
  if (approve) {
    if (current.reserved_stock) {
      inventory.restore(current.items || [])
      current.reserved_stock = false
    }
    current.after_sale.status = 'approved'
    current.status = ORDER_STATUS.REFUNDED
    current.refunded_at = at
  } else {
    current.after_sale.status = 'rejected'
    current.status = current.after_sale.previous_status
  }
  writeLocal(list)
  return { order: clone(current), duplicate: false }
}

async function shipOrderLocal(orderId, trackingNo) {
  const tracking = normalizeText(trackingNo)
  if (!tracking) throw orderError('INVALID_TRACKING_NO', '请填写模拟运单号')
  if (tracking.length > 40) throw orderError('INVALID_TRACKING_NO', '模拟运单号不能超过 40 位')
  const list = readLocal()
  const current = findOrderOrThrow(list, orderId)
  if (current.status !== ORDER_STATUS.PAID) throw orderError('INVALID_ORDER_STATUS', '仅待发货订单可以模拟发货')
  current.status = ORDER_STATUS.SHIPPED
  current.shipped_at = nowIso()
  current.tracking_no = tracking
  writeLocal(list)
  return { order: clone(current), duplicate: false }
}

async function completeOrderLocal(orderId) {
  const list = readLocal()
  const current = findOrderOrThrow(list, orderId)
  if (current.status !== ORDER_STATUS.SHIPPED) throw orderError('INVALID_ORDER_STATUS', '仅已发货订单可以确认完成')
  current.status = ORDER_STATUS.COMPLETED
  current.completed_at = nowIso()
  writeLocal(list)
  return { order: clone(current), duplicate: false }
}

async function updateSkuLocal(skuId, patch) {
  try {
    return inventory.updateSku(skuId, patch)
  } catch (err) {
    throw orderError('INVALID_SKU', err.message || '价格或库存设置失败')
  }
}

async function resetDemoOrdersLocal() {
  const seeded = clone(mock.listOrders())
  writeLocal(sortNewestFirst(seeded))
  inventory.resetInventory()
  return sortNewestFirst(seeded)
}

/* ----------------------------- 对外接口：云优先 ----------------------------- */

async function listOrders() {
  if (isCloudReady()) return callOrderCloud('list_orders', {})
  return listOrdersLocal()
}

async function adminListOrders() {
  if (isCloudReady()) return callOrderCloud('admin_list_orders', {})
  return sortNewestFirst(readLocal())
}

async function getOrder(orderId) {
  if (isCloudReady()) return callOrderCloud('get_order', { order_id: orderId })
  return getOrderLocal(orderId)
}

async function createOrder(payload) {
  if (isCloudReady()) return callOrderCloud('create_order', payload || {})
  return createOrderLocal(payload)
}

async function payOrder(orderId, payload) {
  if (isCloudReady()) return callOrderCloud('pay_order', Object.assign({ order_id: orderId }, payload || {}))
  return payOrderLocal(orderId, payload)
}

async function cancelOrder(orderId) {
  if (isCloudReady()) return callOrderCloud('cancel_order', { order_id: orderId })
  return cancelOrderLocal(orderId)
}

async function applyAfterSale(orderId, reason) {
  if (isCloudReady()) return callOrderCloud('apply_after_sale', { order_id: orderId, reason: reason })
  return applyAfterSaleLocal(orderId, reason)
}

async function resolveAfterSale(orderId, approve) {
  if (isCloudReady()) return callOrderCloud('resolve_after_sale', { order_id: orderId, approve: !!approve })
  return resolveAfterSaleLocal(orderId, approve)
}

async function shipOrder(orderId, trackingNo) {
  if (isCloudReady()) return callOrderCloud('ship_order', { order_id: orderId, tracking_no: trackingNo })
  return shipOrderLocal(orderId, trackingNo)
}

async function completeOrder(orderId) {
  if (isCloudReady()) return callOrderCloud('complete_order', { order_id: orderId })
  return completeOrderLocal(orderId)
}

async function updateSku(skuId, patch) {
  if (isCloudReady()) return callOrderCloud('admin_update_sku', { sku_id: skuId, patch: patch || {} })
  return updateSkuLocal(skuId, patch)
}

async function resetDemoOrders() {
  return resetDemoOrdersLocal()
}

module.exports = {
  STORAGE_KEY,
  isCloudReady,
  listOrders,
  adminListOrders,
  getOrder,
  createOrder,
  payOrder,
  cancelOrder,
  applyAfterSale,
  resolveAfterSale,
  shipOrder,
  completeOrder,
  updateSku,
  resetDemoOrders,
  makeRequestId,
  nowIso
}
