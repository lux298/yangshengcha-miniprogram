/**
 * 本机模拟后台库存与价格
 *
 * 本地体验版没有云端时，用 Storage 模拟商品/SKU 的当前价格与库存。
 * 商品查询、购物车、下单、取消、售后退款和演示后台共用这一份状态。
 * 云端模式下由 cloudfunctions/order 直接事务读写 products 集合，本模块不参与。
 */
const { PRODUCTS } = require('../mock/products')

const STORAGE_KEY = 'yangshengcha_inventory_v1'

function storageAvailable() {
  return (
    typeof wx !== 'undefined' &&
    typeof wx.getStorageSync === 'function' &&
    typeof wx.setStorageSync === 'function'
  )
}

function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

function seedInventory() {
  const state = {}
  PRODUCTS.forEach((product) => {
    ;(product.skus || []).forEach((sku) => {
      state[sku.sku_id] = {
        product_id: product.product_id,
        sku_id: sku.sku_id,
        price_cents: sku.price_cents,
        stock: sku.stock,
        status: sku.status
      }
    })
  })
  return state
}

function readInventory() {
  if (!storageAvailable()) return seedInventory()
  let stored
  try {
    stored = wx.getStorageSync(STORAGE_KEY)
  } catch (err) {
    stored = null
  }
  if (!stored || typeof stored !== 'object' || Array.isArray(stored)) {
    const seeded = seedInventory()
    try {
      wx.setStorageSync(STORAGE_KEY, seeded)
    } catch (err) {
      // 读取场景下写入失败时继续使用默认库存
    }
    return seeded
  }
  const result = seedInventory()
  Object.keys(result).forEach((skuId) => {
    if (stored[skuId] && typeof stored[skuId] === 'object') {
      result[skuId] = Object.assign({}, result[skuId], stored[skuId], {
        product_id: result[skuId].product_id,
        sku_id: skuId
      })
    }
  })
  return result
}

function writeInventory(state) {
  if (!storageAvailable()) return
  wx.setStorageSync(STORAGE_KEY, clone(state))
}

function decorateProduct(product, state) {
  if (!product) return product
  const skus = (product.skus || []).map((sku) => {
    const current = state[sku.sku_id]
    if (!current) return Object.assign({}, sku)
    return Object.assign({}, sku, {
      price_cents: Number(current.price_cents),
      stock: Number(current.stock),
      status: current.status || sku.status
    })
  })
  const onSale = skus.filter((sku) => sku.status === 'on_sale')
  const prices = onSale.map((sku) => sku.price_cents).filter((n) => typeof n === 'number')
  const priceCents = prices.length ? Math.min.apply(null, prices) : 0
  const stock = onSale.reduce((sum, sku) => sum + (Number(sku.stock) || 0), 0)
  return Object.assign({}, product, {
    skus: skus,
    price_cents: priceCents,
    stock: stock,
    sku_count: skus.length
  })
}

/** 给列表或详情叠加本机最新价格/库存（云端模式下 catalog 不会走这里） */
function applyLocalInventory(product) {
  if (!storageAvailable() || !product) return product
  return decorateProduct(product, readInventory())
}

/** 下单预占库存（全量校验通过后才写入，避免部分扣减） */
function reserve(items) {
  if (!storageAvailable()) return
  const state = readInventory()
  items.forEach((item) => {
    const current = state[item.sku_id]
    if (!current) throw new Error('库存记录缺失：' + item.sku_id)
    if (current.status !== 'on_sale') throw new Error('规格已下架：' + item.sku_id)
    if (Number(current.stock) < Number(item.quantity)) {
      throw new Error('库存不足：' + item.name)
    }
  })
  items.forEach((item) => {
    state[item.sku_id].stock = Number(state[item.sku_id].stock) - Number(item.quantity)
  })
  writeInventory(state)
}

/** 取消/售后退款时还库存，可重复调用而不重复增加 */
function restore(items) {
  if (!storageAvailable()) return
  const state = readInventory()
  items.forEach((item) => {
    const current = state[item.sku_id]
    if (!current) return
    current.stock = Number(current.stock) + Number(item.quantity)
  })
  writeInventory(state)
}

/** 演示后台：修改 SKU 的演示价格/库存/上下架状态 */
function updateSku(skuId, patch) {
  const state = readInventory()
  const current = state[skuId]
  if (!current) throw new Error('规格不存在')
  const next = Object.assign({}, current, patch || {})
  if (!Number.isInteger(Number(next.price_cents)) || Number(next.price_cents) < 0) {
    throw new Error('价格必须是非负整数（分）')
  }
  if (!Number.isInteger(Number(next.stock)) || Number(next.stock) < 0) {
    throw new Error('库存必须是非负整数')
  }
  if (next.status !== 'on_sale' && next.status !== 'off_shelf') {
    throw new Error('上下架状态无效')
  }
  state[skuId] = {
    product_id: current.product_id,
    sku_id: skuId,
    price_cents: Number(next.price_cents),
    stock: Number(next.stock),
    status: next.status
  }
  writeInventory(state)
  return state[skuId]
}

function resetInventory() {
  const seeded = seedInventory()
  writeInventory(seeded)
  return seeded
}

function listSkuState() {
  const state = readInventory()
  return Object.keys(state).map((skuId) => Object.assign({}, state[skuId]))
}

module.exports = {
  STORAGE_KEY,
  storageAvailable,
  readInventory,
  applyLocalInventory,
  reserve,
  restore,
  updateSku,
  resetInventory,
  listSkuState
}
