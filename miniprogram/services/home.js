/**
 * 首页数据服务
 *
 * 职责只有两件：
 * 1. 决定数据从云端来还是从本地 mock 来（云优先、失败降级、超时降级）
 * 2. 把原始数据归一化成"渲染就绪"的结构（价格文案、库存文案、状态文案）
 *
 * 页面拿到的永远是同一种结构，所以切换数据源不需要改页面。
 */
const mock = require('../mock/index')
const { callFunction, isOnline, setRuntimeDataSource } = require('./remote')
const { fenToYuan, stockText, reviewStatusText, formatDate, canBuy } = require('../utils/format')
const {
  KNOWLEDGE_CATEGORY_TEXT,
  PRODUCT_VERIFICATION_STATUS_TEXT,
  MOCK_PRODUCT_LABEL
} = require('../utils/constants')
const { USE_CLOUD, SKELETON_MIN_MS } = require('../config/env')
const { applyLocalInventory } = require('./inventory')
const { isDisplayableProduct } = require('../utils/product-gate')

/** 让骨架屏停留一小会儿，避免闪一下反而更卡顿 */
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/** 知识卡片归一化 */
function normalizeKnowledge(k) {
  return {
    id: k.id,
    title: k.title,
    summary: k.summary || '',
    source: k.source || '',
    tags: (k.tags || []).slice(0, 2),
    category: k.category || '',
    category_text: KNOWLEDGE_CATEGORY_TEXT[k.category] || '知识',
    review_status_text: reviewStatusText(k.review_status),
    review_ok: k.review_status === 'published',
    date_text: formatDate(k.published_at)
  }
}

/** 商品卡片归一化 */
function normalizeProduct(p) {
  return {
    product_id: p.product_id,
    name: p.name,
    recipe_id: p.recipe_id,
    recipe_name: p.recipe_name || '',
    cover_text: p.cover_text || (p.name || '茶').slice(0, 1),
    cover_tone: p.cover_tone || 'green',
    price_text: fenToYuan(p.price_cents),
    price_cents: p.price_cents,
    stock: p.stock,
    stock_text: stockText(p.stock, p.status),
    can_buy: canBuy(p),
    status: p.status || '',
    is_simulated: p.is_simulated === true,
    verification_status: p.verification_status || '',
    verification_status_text: PRODUCT_VERIFICATION_STATUS_TEXT[p.verification_status] || '待核实',
    sample_label: p.is_simulated === true ? MOCK_PRODUCT_LABEL : '',
    ingredients: (p.ingredients || []).slice(),
    skus: p.skus || [],
    tags: (p.tags || []).slice(0, 2)
  }
}

function normalizeHome(raw, options) {
  const allowSimulated = !!(options && options.allowSimulated)
  const knowledge = (raw.knowledge || []).map(normalizeKnowledge)
  const products = (raw.products || [])
    .filter((item) => isDisplayableProduct(item, allowSimulated))
    .map(normalizeProduct)
  return {
    banner: raw.banner,
    knowledge: knowledge,
    symptoms: raw.symptoms || [],
    scenes: raw.scenes || [],
    products: products
  }
}

function mockHome() {
  const raw = mock.getHomeRaw()
  return Object.assign({}, raw, {
    products: (raw.products || []).map(applyLocalInventory)
  })
}

/**
 * 拉首页数据
 * @param {object} options { forceMock: boolean } 演示状态下强制本地数据
 * @returns {Promise<{data: object, dataSource: string, degraded: boolean, online: boolean}>}
 */
async function fetchHome(options) {
  const opts = options || {}
  const online = await isOnline()
  const startedAt = Date.now()

  // 演示/离线场景，或未配置云环境：直接本地数据
  if (opts.forceMock || !USE_CLOUD) {
    await delay(SKELETON_MIN_MS)
    setRuntimeDataSource('mock')
    return {
      data: normalizeHome(mockHome(), { allowSimulated: true }),
      dataSource: 'mock',
      degraded: false,
      online: online
    }
  }

  const app = getApp()
  const cloudReady = app && app.globalData && app.globalData.cloudReady

  if (!cloudReady) {
    await delay(SKELETON_MIN_MS)
    setRuntimeDataSource('mock')
    return {
      data: normalizeHome(mockHome(), { allowSimulated: true }),
      dataSource: 'mock',
      degraded: true,
      online: online
    }
  }

  try {
    const result = await callFunction('home', {}, 2500)
    // 云端成功但要保证骨架屏不闪
    const cost = Date.now() - startedAt
    if (cost < SKELETON_MIN_MS) await delay(SKELETON_MIN_MS - cost)
    setRuntimeDataSource('cloud')
    return {
      data: normalizeHome(result.data || {}, { allowSimulated: false }),
      dataSource: 'cloud',
      degraded: false,
      online: online
    }
  } catch (err) {
    console.warn('[home] 云端取数失败，降级本地 mock：', err && err.message)
    const cost = Date.now() - startedAt
    if (cost < SKELETON_MIN_MS) await delay(SKELETON_MIN_MS - cost)
    setRuntimeDataSource('mock')
    return {
      data: normalizeHome(mockHome(), { allowSimulated: true }),
      dataSource: 'mock',
      degraded: true,
      online: online
    }
  }
}

module.exports = {
  fetchHome,
  normalizeKnowledge,
  normalizeProduct
}
