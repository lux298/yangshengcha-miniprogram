/**
 * 第 6 周增强回归：购物车、多商品下单、动态库存、运费、取消、后台、售后、搜索分页与幂等。
 * 运行：node scripts/verify-week6-orders.js
 */
const assert = require('node:assert/strict')
const path = require('node:path')

const root = path.resolve(__dirname, '..')
const store = {}
const calls = []
let modalConfirm = true

global.wx = {
  getStorageSync(key) {
    return store[key] === undefined ? '' : JSON.parse(JSON.stringify(store[key]))
  },
  setStorageSync(key, value) {
    store[key] = JSON.parse(JSON.stringify(value))
  },
  navigateTo(options) { calls.push(['navigateTo', options.url]) },
  redirectTo(options) { calls.push(['redirectTo', options.url]) },
  switchTab(options) { calls.push(['switchTab', options.url]) },
  showToast(options) { calls.push(['toast', options.title]) },
  showModal(options) {
    calls.push(['modal', options.title])
    if (options && typeof options.success === 'function') options.success({ confirm: modalConfirm, content: '演示售后原因' })
  },
  setNavigationBarTitle() {}
}
const appStub = { globalData: { cloudReady: false, dataSource: 'mock' } }
global.getApp = () => appStub

function clone(value) { return JSON.parse(JSON.stringify(value)) }
function resetStorage() {
  Object.keys(store).forEach((key) => delete store[key])
  calls.length = 0
  modalConfirm = true
  appStub.globalData = { cloudReady: false, dataSource: 'mock' }
}
function setByPath(target, key, value) {
  const match = /^(\w+)\[(\d+)\]\.(\w+)$/.exec(key)
  if (match) target[match[1]][Number(match[2])][match[3]] = value
  else target[key] = value
}
function loadPage(relativePath) {
  let definition
  global.Page = (pageDefinition) => { definition = pageDefinition }
  const absolutePath = path.join(root, relativePath)
  delete require.cache[require.resolve(absolutePath)]
  require(absolutePath)
  return Object.assign({}, definition, {
    data: clone(definition.data),
    setData(patch, callback) {
      Object.keys(patch).forEach((key) => setByPath(this.data, key, patch[key]))
      if (typeof callback === 'function') callback.call(this)
    }
  })
}
async function waitFor(check, timeoutMs) {
  const deadline = Date.now() + (timeoutMs || 2500)
  while (Date.now() < deadline) {
    if (check()) return
    await new Promise((resolve) => setTimeout(resolve, 10))
  }
  throw new Error('等待页面异步状态超时')
}
async function expectError(promise, code) {
  let caught = null
  try { await promise } catch (err) { caught = err }
  assert.ok(caught, '应抛出 ' + code)
  assert.equal(caught.code, code)
  return caught
}

const order = require(path.join(root, 'miniprogram/services/order.js'))
const cart = require(path.join(root, 'miniprogram/services/cart.js'))
const inventory = require(path.join(root, 'miniprogram/services/inventory.js'))
const { ORDER_STATUS } = require(path.join(root, 'miniprogram/utils/constants.js'))

const ADDRESS = {
  name: '演示收货人', phone: '138****0001', province: '演示省', city: '演示市', district: '演示区', detail: '养生路 1 号（演示地址）'
}
const items = [
  { product_id: 'P001', sku_id: 'S001', quantity: 1 },
  { product_id: 'P003', sku_id: 'S003', quantity: 1 }
]

const tests = []
function test(name, fn) { tests.push({ name, fn }) }

test('初始订单库存与新版运费样例一致', async () => {
  resetStorage()
  const orders = await order.listOrders()
  assert.deepEqual(orders.map((item) => item.order_id), ['O003', 'O002', 'O001'])
  assert.equal(orders.find((item) => item.order_id === 'O001').shipping_fee_cents, 800)
  assert.equal(orders.find((item) => item.order_id === 'O001').payable_amount_cents, 3790)
  assert.equal((await inventory.listSkuState()).length, 7)
  assert.equal((await require(path.join(root, 'miniprogram/services/catalog.js')).getProduct('P001')).detail.stock, 42)
})

test('购物车支持多规格合并、数量校验、移除和清空', async () => {
  resetStorage()
  assert.equal(await cart.addToCart({ product_id: 'P004', sku_id: 'S004', quantity: 2 }), 2)
  assert.equal(await cart.addToCart({ product_id: 'P004', sku_id: 'S004', quantity: 1 }), 3)
  await cart.addToCart({ product_id: 'P003', sku_id: 'S003', quantity: 1 })
  let list = await cart.listCart()
  assert.equal(list.length, 2)
  assert.equal(list.find((item) => item.sku_id === 'S004').quantity, 3)
  assert.equal(list.find((item) => item.sku_id === 'S004').subtotal_cents, 10770)
  let overStock = null
  try { await cart.updateCartQuantity('P004', 'S004', 29) } catch (err) { overStock = err }
  assert.ok(overStock && /超过/.test(overStock.message))
  cart.removeCartItem('P003', 'S003')
  list = await cart.listCart()
  assert.equal(list.length, 1)
  assert.equal(cart.getCartCount(), 3)
  cart.clearCart()
  assert.equal((await cart.listCart()).length, 0)
  let zero = null
  try { await cart.addToCart({ product_id: 'P002', sku_id: 'S002', quantity: 1 }) } catch (err) { zero = err }
  assert.ok(zero && /零库存/.test(zero.message))
})

test('多商品下单按服务端价格计算、满59包邮并预占库存', async () => {
  resetStorage()
  const res = await order.createOrder({ items: items, address_snapshot: ADDRESS, request_id: 'REQ-MULTI-1' })
  const o = res.order
  assert.equal(res.duplicate, false)
  assert.equal(o.order_id, 'O004')
  assert.equal(o.items.length, 2)
  assert.equal(o.goods_amount_cents, 5680)
  assert.equal(o.shipping_fee_cents, 800)
  assert.equal(o.payable_amount_cents, 6480)
  assert.equal(o.reserved_stock, true)
  assert.equal((await inventory.readInventory()).S001.stock, 41)
  assert.equal((await inventory.readInventory()).S003.stock, 34)
  const repeated = await order.createOrder({ items: items, address_snapshot: ADDRESS, request_id: 'REQ-MULTI-1' })
  assert.equal(repeated.duplicate, true)
  assert.equal(repeated.order.order_id, 'O004')
  assert.equal((await inventory.readInventory()).S001.stock, 41)
  assert.equal((await order.listOrders()).length, 4)
  const free = await order.createOrder({
    items: [{ product_id: 'P004', sku_id: 'S004', quantity: 2 }],
    address_snapshot: ADDRESS, request_id: 'REQ-FREE-1'
  })
  assert.equal(free.order.goods_amount_cents, 7180)
  assert.equal(free.order.shipping_fee_cents, 0)
  assert.equal(free.order.payable_amount_cents, 7180)
  assert.equal(free.order.order_id, 'O005')
})

test('结算页支持购物车多商品、可编辑省市区并只提交一次', async () => {
  resetStorage()
  await cart.addToCart({ product_id: 'P001', sku_id: 'S001', quantity: 1 })
  await cart.addToCart({ product_id: 'P003', sku_id: 'S003', quantity: 1 })
  const page = loadPage('miniprogram/pages/order/confirm.js')
  page.onLoad({ mode: 'cart' })
  await waitFor(() => !page.data.loading)
  assert.equal(page.data.items.length, 2)
  assert.equal(page.data.totalQuantity, 2)
  assert.equal(page.data.goodsText, '56.80')
  assert.equal(page.data.shippingText, '8.00')
  assert.equal(page.data.totalText, '64.80')
  page.onAddressInput({ currentTarget: { dataset: { field: 'province' } }, detail: { value: '测试省' } })
  page.onAddressInput({ currentTarget: { dataset: { field: 'city' } }, detail: { value: '测试市' } })
  page.onAddressInput({ currentTarget: { dataset: { field: 'district' } }, detail: { value: '测试区' } })
  page.onAddressInput({ currentTarget: { dataset: { field: 'detail' } }, detail: { value: '测试路 9 号' } })
  await Promise.all([page.onSubmit(), page.onSubmit()])
  await new Promise((resolve) => setTimeout(resolve, 30))
  const orders = await order.listOrders()
  assert.equal(orders.length, 4)
  const created = orders.find((item) => item.client_request_id === page.data.requestId)
  assert.ok(created)
  assert.equal(created.items.length, 2)
  assert.equal(created.items[0].quantity + created.items[1].quantity, 2)
  assert.equal(created.address_snapshot.province, '测试省')
  assert.equal(created.address_snapshot.city, '测试市')
  assert.equal(created.address_snapshot.district, '测试区')
  assert.equal(created.address_snapshot.detail, '测试路 9 号')
  assert.equal(created.shipping_fee_cents, 800)
  assert.equal((await cart.listCart()).length, 0)
  assert.equal(calls.filter((item) => item[0] === 'redirectTo').length, 1)
})

test('空结算、零库存、下架规格、超库存、空地区和错误手机号均被拦截', async () => {
  resetStorage()
  const base = { items: items, address_snapshot: ADDRESS, request_id: 'REQ-INVALID-A' }
  await expectError(order.createOrder(Object.assign({}, base, { items: [] })), 'EMPTY_ORDER')
  await expectError(order.createOrder(Object.assign({}, base, { items: [{ product_id: 'P002', sku_id: 'S002', quantity: 1 }] })), 'OUT_OF_STOCK')
  await expectError(order.createOrder(Object.assign({}, base, { items: [{ product_id: 'P004', sku_id: 'S005', quantity: 1 }] })), 'SKU_UNAVAILABLE')
  await expectError(order.createOrder(Object.assign({}, base, { items: [{ product_id: 'P004', sku_id: 'S004', quantity: 0 }] })), 'INVALID_QUANTITY')
  await expectError(order.createOrder(Object.assign({}, base, { items: [{ product_id: 'P004', sku_id: 'S004', quantity: 29 }] })), 'OUT_OF_STOCK')
  await expectError(order.createOrder(Object.assign({}, base, { address_snapshot: Object.assign({}, ADDRESS, { district: '' }) })), 'INVALID_ADDRESS')
  await expectError(order.createOrder(Object.assign({}, base, { address_snapshot: Object.assign({}, ADDRESS, { phone: 'abc' }) })), 'INVALID_ADDRESS')
  await expectError(order.createOrder(Object.assign({}, base, { request_id: '' })), 'MISSING_REQUEST_ID')
  await expectError(order.createOrder(Object.assign({}, base, { items: [{ product_id: 'P999', sku_id: 'S999', quantity: 1 }] })), 'NOT_FOUND')
  assert.equal((await order.listOrders()).length, 3)
})

test('支付失败保持待支付，重复失败不追加，重试成功不重复支付', async () => {
  resetStorage()
  const created = await order.createOrder({ items: [{ product_id: 'P004', sku_id: 'S004', quantity: 1 }], address_snapshot: ADDRESS, request_id: 'REQ-PAY-1' })
  const id = created.order.order_id
  assert.equal(created.order.payable_amount_cents, 4390)
  const failed = await order.payOrder(id, { outcome: 'fail', payment_request_id: 'PAY-FAIL-1' })
  assert.equal(failed.result, 'failed')
  assert.equal(failed.order.status, 'created')
  assert.equal(failed.order.paid_at, null)
  assert.equal(failed.order.payment_attempts.length, 1)
  const failedDuplicated = await order.payOrder(id, { outcome: 'fail', payment_request_id: 'PAY-FAIL-1' })
  assert.equal(failedDuplicated.duplicate, true)
  assert.equal((await order.getOrder(id)).payment_attempts.length, 1)
  const success = await order.payOrder(id, { outcome: 'success', payment_request_id: 'PAY-SUCCESS-1' })
  assert.equal(success.result, 'success')
  assert.equal(success.order.status, 'paid')
  assert.ok(success.order.paid_at)
  assert.equal(success.order.last_payment_failure, null)
  assert.equal(success.order.payment_attempts.length, 2)
  const duplicated = await order.payOrder(id, { outcome: 'success', payment_request_id: 'PAY-SUCCESS-1' })
  assert.equal(duplicated.duplicate, true)
  assert.equal(duplicated.already_paid, true)
  assert.equal(duplicated.order.payment_attempts.length, 2)
})

test('待支付订单可取消并回补库存，重复取消幂等', async () => {
  resetStorage()
  const created = await order.createOrder({ items: [{ product_id: 'P004', sku_id: 'S004', quantity: 1 }], address_snapshot: ADDRESS, request_id: 'REQ-CANCEL-1' })
  const id = created.order.order_id
  assert.equal((await inventory.readInventory()).S004.stock, 27)
  const cancelled = await order.cancelOrder(id)
  assert.equal(cancelled.order.status, 'closed')
  assert.ok(cancelled.order.closed_at)
  assert.equal(cancelled.order.cancelled_by_user, true)
  assert.equal((await inventory.readInventory()).S004.stock, 28)
  const duplicated = await order.cancelOrder(id)
  assert.equal(duplicated.duplicate, true)
  assert.equal((await inventory.readInventory()).S004.stock, 28)
  await expectError(order.payOrder(id, { outcome: 'success', payment_request_id: 'PAY-CANCELLED-1' }), 'INVALID_ORDER_STATUS')
})

test('后台可模拟发货/完成，用户申请售后，后台可拒绝或退款并回补库存', async () => {
  resetStorage()
  const created = await order.createOrder({ items: items, address_snapshot: ADDRESS, request_id: 'REQ-AFTER-1' })
  const id = created.order.order_id
  await order.payOrder(id, { outcome: 'success', payment_request_id: 'PAY-AFTER-1' })
  await expectError(order.applyAfterSale(id, ''), 'INVALID_AFTER_SALE_REASON')
  await expectError(order.shipOrder(id, ''), 'INVALID_TRACKING_NO')
  const shipped = await order.shipOrder(id, 'DEMO-SF-0001')
  assert.equal(shipped.order.status, 'shipped')
  assert.equal(shipped.order.tracking_no, 'DEMO-SF-0001')
  assert.ok(shipped.order.shipped_at)
  await expectError(order.cancelOrder(id), 'INVALID_ORDER_STATUS')
  const afterSale = await order.applyAfterSale(id, '口感不合适（演示）')
  assert.equal(afterSale.order.status, 'refunding')
  assert.equal(afterSale.order.after_sale.previous_status, 'shipped')
  const duplicate = await order.applyAfterSale(id, '再次申请')
  assert.equal(duplicate.duplicate, true)
  await order.resolveAfterSale(id, false)
  assert.equal((await order.getOrder(id)).status, 'shipped')
  const second = await order.applyAfterSale(id, '退款演示')
  assert.equal(second.duplicate, false)
  await order.resolveAfterSale(id, true)
  const refunded = await order.getOrder(id)
  assert.equal(refunded.status, 'refunded')
  assert.equal(refunded.after_sale.status, 'approved')
  assert.ok(refunded.refunded_at)
  assert.equal((await inventory.readInventory()).S001.stock, 42)
  assert.equal((await inventory.readInventory()).S003.stock, 35)
  const completed = await order.completeOrder('O003')
  assert.equal(completed.order.status, 'completed')
})

test('后台改价改库存会同步到商品、购物车和下单校验', async () => {
  resetStorage()
  await order.updateSku('S001', { price_cents: 3290, stock: 5 })
  const catalog = require(path.join(root, 'miniprogram/services/catalog.js'))
  const product = (await catalog.getProduct('P001')).detail
  assert.equal(product.skus[0].price_cents, 3290)
  assert.equal(product.skus[0].stock, 5)
  assert.equal(product.price_cents, 3290)
  await cart.addToCart({ product_id: 'P001', sku_id: 'S001', quantity: 2 })
  let cartList = await cart.listCart()
  assert.equal(cartList[0].price_cents, 3290)
  assert.equal(cartList[0].subtotal_cents, 6580)
  let tooMany = null
  try { await cart.updateCartQuantity('P001', 'S001', 6) } catch (err) { tooMany = err }
  assert.ok(tooMany && /超过/.test(tooMany.message))
  await expectError(order.createOrder({ items: [{ product_id: 'P001', sku_id: 'S001', quantity: 6 }], address_snapshot: ADDRESS, request_id: 'REQ-PRICE-1' }), 'OUT_OF_STOCK')
  await order.updateSku('S001', { price_cents: 2990, stock: 0 })
  cartList = await cart.listCart()
  assert.equal(cartList[0].available, false)
})

test('订单列表可按订单号查询、按状态筛选并分页', async () => {
  resetStorage()
  for (let i = 1; i <= 3; i++) {
    await order.createOrder({
      items: [{ product_id: 'P006', sku_id: 'S007', quantity: 1 }],
      address_snapshot: ADDRESS,
      request_id: 'REQ-PAGE-' + i
    })
  }
  const page = loadPage('miniprogram/pages/order/list.js')
  await page.onShow()
  assert.equal(page.data.total, 6)
  assert.equal(page.data.totalPages, 2)
  assert.equal(page.data.list.length, 5)
  assert.equal(page.data.page, 1)
  assert.equal(page.data.hasPrev, false)
  assert.equal(page.data.hasNext, true)
  page.onNextPage()
  assert.equal(page.data.page, 2)
  assert.equal(page.data.list.length, 1)
  page.onPrevPage()
  assert.equal(page.data.page, 1)
  page.onSearchInput({ detail: { value: 'o001' } })
  page.onConfirmSearch()
  assert.equal(page.data.total, 1)
  assert.equal(page.data.list[0].order_id, 'O001')
  page.onClearSearch()
  page.onTapFilter({ currentTarget: { dataset: { key: 'shipped' } } })
  assert.equal(page.data.list.length, 1)
  assert.equal(page.data.list[0].order_id, 'O003')
  page.onTapFilter({ currentTarget: { dataset: { key: 'created' } } })
  assert.ok(page.data.list.every((item) => item.status === 'created'))
})

test('订单详情页、后台页面与我的汇总正常联动', async () => {
  resetStorage()
  const created = await order.createOrder({ items: [{ product_id: 'P004', sku_id: 'S004', quantity: 1 }], address_snapshot: ADDRESS, request_id: 'REQ-PAGE-DETAIL' })
  const id = created.order.order_id
  const page = loadPage('miniprogram/pages/order/detail.js')
  page.onLoad({ id: id })
  await page.onShow()
  assert.equal(page.data.canPay, true)
  assert.equal(page.data.canCancel, true)
  assert.equal(page.data.canApplyAfterSale, false)
  assert.equal(page.data.totalText, '43.90')
  await Promise.all([page.onPayFail(), page.onPayFail()])
  await new Promise((resolve) => setTimeout(resolve, 20))
  assert.equal((await order.getOrder(id)).status, 'created')
  assert.equal(page.data.paymentFailure.reason, '模拟支付失败（演示用），订单仍为待支付')
  const success = await page.onPaySuccess()
  assert.equal(success.result, 'success')
  assert.equal(page.data.statusText, '待发货')
  assert.equal(page.data.canPay, false)
  assert.equal(page.data.canCancel, false)
  assert.equal(page.data.canApplyAfterSale, true)
  assert.equal(page.data.showSuccessNotice, true)
  assert.equal((await page.onPaySuccess()), null)

  const adminOrders = loadPage('miniprogram/pages/admin/orders.js')
  await adminOrders.onShow()
  assert.ok(adminOrders.data.orders.length >= 2)
  const target = adminOrders.data.orders.find((item) => item.order_id === id)
  assert.equal(target.status, 'paid')
  adminOrders.onTrackingInput({ currentTarget: { dataset: { id: id } }, detail: { value: 'DEMO-SF-0099' } })
  await adminOrders.onShip({ currentTarget: { dataset: { id: id } } })
  assert.equal((await order.getOrder(id)).status, 'shipped')
  const shippedPage = loadPage('miniprogram/pages/order/detail.js')
  shippedPage.onLoad({ id: id })
  await shippedPage.onShow()
  assert.equal(shippedPage.data.canApplyAfterSale, true)

  const catalogPage = loadPage('miniprogram/pages/admin/catalog.js')
  await catalogPage.onShow()
  assert.equal(catalogPage.data.rows.length, 7, JSON.stringify({
    loading: catalogPage.data.loading,
    error: catalogPage.data.error,
    rows: catalogPage.data.rows.length
  }))
  const row = catalogPage.data.rows.find((item) => item.sku_id === 'S004')
  catalogPage.onInput({ currentTarget: { dataset: { skuId: 'S004', field: 'priceInput' } }, detail: { value: '39.90' } })
  catalogPage.onInput({ currentTarget: { dataset: { skuId: 'S004', field: 'stockInput' } }, detail: { value: '20' } })
  await catalogPage.onSave({ currentTarget: { dataset: { skuId: 'S004' } } })
  const changed = (await require(path.join(root, 'miniprogram/services/catalog.js')).getProduct('P004')).detail
  assert.equal(changed.skus[0].price_cents, 3990)
  assert.equal(changed.skus[0].stock, 20)

  await cart.addToCart({ product_id: 'P001', sku_id: 'S001', quantity: 1 })
  const mine = loadPage('miniprogram/pages/mine/index.js')
  await mine.onShow()
  assert.equal(mine.data.orderCount, 4)
  assert.equal(mine.data.cartCount, 1)
  assert.equal(mine.data.cloudMode, false)
  assert.equal(mine.data.pendingPayCount, 1)
  assert.equal(mine.data.pendingShipCount, 1)
  mine.onTapCart()
  assert.deepEqual(calls[calls.length - 1], ['navigateTo', '/pages/cart/index'])
})

;(async () => {
  let passed = 0
  const failures = []
  for (const item of tests) {
    try {
      await item.fn()
      passed += 1
      console.log('PASS  ' + item.name)
    } catch (err) {
      failures.push(item.name)
      console.error('FAIL  ' + item.name + '：' + (err && err.stack ? err.stack : err))
    }
  }
  console.log('SUMMARY ' + passed + '/' + tests.length + ' passed')
  if (failures.length) process.exitCode = 1
})()
