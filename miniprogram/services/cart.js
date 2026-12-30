/** 模拟购物车：本机保存，支持多 SKU，多商品合并结算 */
const { getProduct } = require('./catalog')
const { MAX_ITEM_QUANTITY } = require('../utils/order-rules')

const STORAGE_KEY = 'yangshengcha_cart_v1'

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

function readCart() {
  if (!storageAvailable()) return []
  let stored
  try {
    stored = wx.getStorageSync(STORAGE_KEY)
  } catch (err) {
    return []
  }
  return Array.isArray(stored) ? stored : []
}

function writeCart(items) {
  if (!storageAvailable()) return
  wx.setStorageSync(STORAGE_KEY, clone(items))
}

function sameItem(a, productId, skuId) {
  return a.product_id === productId && a.sku_id === skuId
}

function keyOf(item) {
  return item.product_id + ':' + item.sku_id
}

async function getCheckedProduct(productId, skuId) {
  const res = await getProduct(productId)
  const product = res.detail
  const sku = product && (product.skus || []).find((item) => item.sku_id === skuId)
  return { product, sku }
}

async function listCart() {
  const raw = readCart()
  const items = []
  for (let i = 0; i < raw.length; i++) {
    const entry = raw[i]
    const found = await getCheckedProduct(entry.product_id, entry.sku_id)
    const product = found.product
    const sku = found.sku
    const exists = !!(
      product &&
      sku &&
      product.status === 'on_sale' &&
      sku.status === 'on_sale' &&
      Number(sku.stock) > 0
    )
    const quantity = Math.min(Math.max(1, Number(entry.quantity) || 1), MAX_ITEM_QUANTITY)
    const stock = sku ? Number(sku.stock) || 0 : 0
    const priceCents = sku ? Number(sku.price_cents) : 0
    items.push({
      key: keyOf(entry),
      product_id: entry.product_id,
      sku_id: entry.sku_id,
      quantity: quantity,
      maxQuantity: Math.min(stock, MAX_ITEM_QUANTITY),
      available: exists && quantity <= stock,
      reason: !exists ? '已下架或售罄' : quantity > stock ? '库存不足' : '',
      name: product ? product.name : '商品已失效',
      cover_text: product ? product.cover_text || (product.name || '茶').slice(0, 1) : '?',
      cover_tone: product ? product.cover_tone || 'green' : 'green',
      recipe_id: product ? product.recipe_id || '' : '',
      recipe_name: product ? product.recipe_name || '' : '',
      specs: sku ? sku.specs : '',
      stock: stock,
      price_cents: priceCents,
      price_text: (priceCents / 100).toFixed(2),
      subtotal_cents: priceCents * quantity,
      subtotal_text: ((priceCents * quantity) / 100).toFixed(2)
    })
  }
  return items
}

async function addToCart(payload) {
  const input = payload || {}
  const quantity = Number(input.quantity) || 1
  if (!Number.isInteger(quantity) || quantity < 1) throw new Error('加入购物车数量必须为正整数')
  const found = await getCheckedProduct(input.product_id, input.sku_id)
  if (!found.product || found.product.status !== 'on_sale' || !found.sku || found.sku.status !== 'on_sale') {
    throw new Error('商品或规格已下架')
  }
  const stock = Number(found.sku.stock) || 0
  if (stock <= 0) throw new Error('零库存暂不可加入购物车')
  const items = readCart()
  const existing = items.find((item) => sameItem(item, input.product_id, input.sku_id))
  if (existing) {
    const next = Number(existing.quantity) + quantity
    if (next > stock) throw new Error('购物车数量超过当前可用库存')
    existing.quantity = Math.min(next, MAX_ITEM_QUANTITY)
  } else {
    if (quantity > stock) throw new Error('购物车数量超过当前可用库存')
    items.push({
      product_id: input.product_id,
      sku_id: input.sku_id,
      quantity: Math.min(quantity, MAX_ITEM_QUANTITY),
      added_at: new Date().toISOString()
    })
  }
  writeCart(items)
  return getCartCountFromRaw(items)
}

function getCartCountFromRaw(items) {
  return (items || readCart()).reduce((sum, item) => sum + (Number(item.quantity) || 0), 0)
}

function getCartCount() {
  return getCartCountFromRaw(readCart())
}

async function updateCartQuantity(productId, skuId, quantity) {
  const next = Number(quantity)
  if (!Number.isInteger(next) || next < 1) throw new Error('购买数量至少为 1')
  const found = await getCheckedProduct(productId, skuId)
  const sku = found.sku
  if (!found.product || !sku || sku.status !== 'on_sale') throw new Error('规格已下架')
  if (next > Number(sku.stock)) throw new Error('购买数量超过当前可用库存')
  const items = readCart()
  const existing = items.find((item) => sameItem(item, productId, skuId))
  if (!existing) throw new Error('购物车中没有该规格')
  existing.quantity = Math.min(next, MAX_ITEM_QUANTITY)
  writeCart(items)
  return existing
}

function removeCartItem(productId, skuId) {
  const items = readCart().filter((item) => !sameItem(item, productId, skuId))
  writeCart(items)
  return items
}

function clearCart() {
  writeCart([])
  return []
}

module.exports = {
  STORAGE_KEY,
  listCart,
  addToCart,
  getCartCount,
  updateCartQuantity,
  removeCartItem,
  clearCart
}
