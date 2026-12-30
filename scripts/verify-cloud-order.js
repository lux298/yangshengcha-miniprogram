/**
 * 云端订单函数事务回归（以内存数据库替换 wx-server-sdk，不访问真实腾讯云）
 * 运行：node scripts/verify-cloud-order.js
 */
const assert = require('node:assert/strict')
const Module = require('module')
const path = require('node:path')
const { PRODUCTS } = require('../miniprogram/mock/products.js')

const root = path.resolve(__dirname, '..')
const originalLoad = Module._load
const dbState = {
  products: PRODUCTS.map((product) => Object.assign({ _id: product.product_id }, JSON.parse(JSON.stringify(product)))),
  orders: []
}
let currentOpenid = 'user-openid'

function clone(value) { return JSON.parse(JSON.stringify(value)) }
function matches(doc, cond) {
  return !cond || Object.keys(cond).every((key) => doc[key] === cond[key])
}

class DocRef {
  constructor(state, name, id) { this.state = state; this.name = name; this.id = id }
  async get() {
    const doc = (this.state[this.name] || []).find((item) => item._id === this.id)
    if (!doc) throw Object.assign(new Error('document does not exist'), { errMsg: 'document.get:fail document does not exist' })
    return { data: clone(doc) }
  }
  async set(options) {
    const data = clone(options.data)
    this.state[this.name] = (this.state[this.name] || []).filter((item) => item._id !== this.id)
    this.state[this.name].push(Object.assign({ _id: this.id }, data))
    return { stats: { updated: 1 } }
  }
  async update(options) {
    const doc = (this.state[this.name] || []).find((item) => item._id === this.id)
    if (!doc) throw new Error('document does not exist')
    Object.assign(doc, clone(options.data))
    return { stats: { updated: 1 } }
  }
}

class Query {
  constructor(state, name) { this.state = state; this.name = name; this.cond = null; this.max = 100; this.sort = null }
  where(cond) { const q = new Query(this.state, this.name); q.cond = cond; q.max = this.max; q.sort = this.sort; return q }
  orderBy(field, dir) { const q = new Query(this.state, this.name); q.cond = this.cond; q.max = this.max; q.sort = { field, dir }; return q }
  limit(n) { const q = new Query(this.state, this.name); q.cond = this.cond; q.max = n; q.sort = this.sort; return q }
  async get() {
    let list = (this.state[this.name] || []).filter((item) => matches(item, this.cond)).map(clone)
    if (this.sort) {
      const { field, dir } = this.sort
      list.sort((a, b) => (a[field] < b[field] ? -1 : a[field] > b[field] ? 1 : 0) * (dir === 'desc' ? -1 : 1))
    }
    return { data: list.slice(0, this.max) }
  }
}

class Collection {
  constructor(state, name) { this.state = state; this.name = name }
  doc(id) { return new DocRef(this.state, this.name, id) }
  where(cond) { return new Query(this.state, this.name).where(cond) }
  orderBy(field, dir) { return new Query(this.state, this.name).orderBy(field, dir) }
  limit(n) { return new Query(this.state, this.name).limit(n) }
  async get() { return new Query(this.state, this.name).get() }
}

const transaction = {
  collection(name) { return new Collection(dbState, name) }
}

const fakeCloud = {
  DYNAMIC_CURRENT_ENV: 'test-env',
  init() {},
  getWXContext() { return { OPENID: currentOpenid } },
  database() {
    return {
      collection(name) { return new Collection(dbState, name) },
      async runTransaction(callback) {
        const work = clone(dbState)
        const tx = { collection(name) { return new Collection(work, name) } }
        const result = await callback(tx)
        dbState.products = work.products
        dbState.orders = work.orders
        return result
      }
    }
  }
}

Module._load = function (request, parent, isMain) {
  if (request === 'wx-server-sdk') return fakeCloud
  return originalLoad.apply(this, arguments)
}

process.env.ORDER_ADMIN_OPENIDS = 'admin-openid'
const orderFunction = require(path.join(root, 'cloudfunctions/order/index.js'))

async function call(action, payload, openid) {
  currentOpenid = openid || 'user-openid'
  return orderFunction.main(Object.assign({ action: action }, payload || {}))
}
/** 预期失败用例：暂时收起云函数业务日志，避免把权限拒绝误看成测试失败 */
async function callExpectingFailure(action, payload, openid) {
  const originalError = console.error
  console.error = () => {}
  try {
    return await call(action, payload, openid)
  } finally {
    console.error = originalError
  }
}
function productStock(skuId) {
  return dbState.products.flatMap((product) => product.skus).find((sku) => sku.sku_id === skuId).stock
}
const address = {
  name: '演示收货人', phone: '138****0001', province: '云省', city: '云市', district: '云区', detail: '云端演示路 1 号'
}

;(async () => {
  let passed = 0
  const tests = []
  const test = (name, fn) => tests.push({ name, fn })

  test('云端多商品下单预占库存并服务端计算运费', async () => {
    const result = await call('create_order', {
      request_id: 'CLOUD-REQ-1',
      items: [
        { product_id: 'P001', sku_id: 'S001', quantity: 1 },
        { product_id: 'P003', sku_id: 'S003', quantity: 1 }
      ],
      address_snapshot: address
    })
    assert.equal(result.ok, true)
    const order = result.data.order
    assert.equal(result.data.duplicate, false)
    assert.equal(order.items.length, 2)
    assert.equal(order.goods_amount_cents, 5680)
    assert.equal(order.shipping_fee_cents, 800)
    assert.equal(order.payable_amount_cents, 6480)
    assert.equal(order.status, 'created')
    assert.equal(productStock('S001'), 41)
    assert.equal(productStock('S003'), 34)
    const again = await call('create_order', {
      request_id: 'CLOUD-REQ-1',
      items: [{ product_id: 'P004', sku_id: 'S004', quantity: 1 }],
      address_snapshot: address
    })
    assert.equal(again.data.duplicate, true)
    assert.equal(again.data.order.order_id, order.order_id)
    assert.equal(productStock('S001'), 41)
    assert.equal(productStock('S003'), 34)
  })

  test('云端支付失败/成功与重复请求均幂等', async () => {
    const orderId = dbState.orders[0]._id
    const failed = await call('pay_order', { order_id: orderId, outcome: 'fail', payment_request_id: 'CLOUD-PAY-F1' })
    assert.equal(failed.ok, true)
    assert.equal(failed.data.result, 'failed')
    assert.equal(failed.data.order.status, 'created')
    assert.equal(failed.data.order.payment_attempts.length, 1)
    const failedAgain = await call('pay_order', { order_id: orderId, outcome: 'fail', payment_request_id: 'CLOUD-PAY-F1' })
    assert.equal(failedAgain.data.duplicate, true)
    assert.equal(failedAgain.data.order.payment_attempts.length, 1)
    const success = await call('pay_order', { order_id: orderId, outcome: 'success', payment_request_id: 'CLOUD-PAY-S1' })
    assert.equal(success.data.result, 'success')
    assert.equal(success.data.order.status, 'paid')
    assert.equal(success.data.order.payment_attempts.length, 2)
    const successAgain = await call('pay_order', { order_id: orderId, outcome: 'fail', payment_request_id: 'CLOUD-PAY-F2' })
    assert.equal(successAgain.data.already_paid, true)
    assert.equal(successAgain.data.order.status, 'paid')
    assert.equal(successAgain.data.order.payment_attempts.length, 2)
  })

  test('云端用户隔离、取消回补库存与后台发货/完成/退款', async () => {
    const second = await call('create_order', {
      request_id: 'CLOUD-REQ-2',
      items: [{ product_id: 'P004', sku_id: 'S004', quantity: 1 }],
      address_snapshot: address
    })
    const id = second.data.order.order_id
    assert.equal(productStock('S004'), 27)
    const forbidden = await callExpectingFailure('get_order', { order_id: id }, 'other-openid')
    assert.equal(forbidden.ok, false)
    assert.equal(forbidden.code, 'FORBIDDEN')
    const forbiddenShip = await callExpectingFailure('ship_order', { order_id: id, tracking_no: 'DEMO-SF-1' }, 'user-openid')
    assert.equal(forbiddenShip.ok, false)
    assert.equal(forbiddenShip.code, 'ADMIN_REQUIRED')
    const cancelled = await call('cancel_order', { order_id: id })
    assert.equal(cancelled.data.order.status, 'closed')
    assert.equal(productStock('S004'), 28)
    const cancelledAgain = await call('cancel_order', { order_id: id })
    assert.equal(cancelledAgain.data.duplicate, true)
    assert.equal(productStock('S004'), 28)

    const list = await call('list_orders', {}, 'user-openid')
    assert.equal(list.data.length, 2)
    assert.ok(list.data.some((item) => item.status === 'closed'))
    const firstId = dbState.orders.find((item) => item.status === 'paid')._id
    const shipped = await call('ship_order', { order_id: firstId, tracking_no: 'DEMO-SF-0001' }, 'admin-openid')
    assert.equal(shipped.data.order.status, 'shipped')
    assert.equal(shipped.data.order.tracking_no, 'DEMO-SF-0001')
    const completed = await call('complete_order', { order_id: firstId }, 'admin-openid')
    assert.equal(completed.data.order.status, 'completed')
    const afterSale = await call('apply_after_sale', { order_id: firstId, reason: '口感不合适（演示）' }, 'user-openid')
    assert.equal(afterSale.data.order.status, 'refunding')
    const rejected = await call('resolve_after_sale', { order_id: firstId, approve: false }, 'admin-openid')
    assert.equal(rejected.data.order.status, 'completed')
    await call('apply_after_sale', { order_id: firstId, reason: '退款演示' }, 'user-openid')
    const approved = await call('resolve_after_sale', { order_id: firstId, approve: true }, 'admin-openid')
    assert.equal(approved.data.order.status, 'refunded')
    assert.equal(productStock('S001'), 42)
    assert.equal(productStock('S003'), 35)
    const adminList = await call('admin_list_orders', {}, 'admin-openid')
    assert.equal(adminList.ok, true)
    assert.equal(adminList.data.length, 2)
  })

  test('云端后台管理员可改价改库存，普通用户无权修改', async () => {
    const denied = await callExpectingFailure('admin_update_sku', {
      sku_id: 'S001', patch: { price_cents: 3290, stock: 5 }
    }, 'user-openid')
    assert.equal(denied.ok, false)
    assert.equal(denied.code, 'ADMIN_REQUIRED')
    const updated = await call('admin_update_sku', {
      sku_id: 'S001', patch: { price_cents: 3290, stock: 5 }
    }, 'admin-openid')
    assert.equal(updated.ok, true)
    const sku = dbState.products.find((product) => product.product_id === 'P001').skus.find((item) => item.sku_id === 'S001')
    assert.equal(sku.price_cents, 3290)
    assert.equal(sku.stock, 5)
  })

  for (const item of tests) {
    try {
      await item.fn()
      passed += 1
      console.log('PASS  ' + item.name)
    } catch (err) {
      console.error('FAIL  ' + item.name + '：' + (err && err.stack ? err.stack : err))
      process.exitCode = 1
    }
  }
  console.log('SUMMARY ' + passed + '/' + tests.length + ' passed')
})()
