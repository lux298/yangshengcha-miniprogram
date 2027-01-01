/**
 * 本地数据访问层（mock）
 *
 * 这一层对外暴露的方法，与云函数 home 的返回结构一一对应（详见 docs/03-数据与云开发.md）。
 * 好处是：页面只认一种数据结构，切云开发时页面代码零改动。
 *
 * 业务规则在这里就生效，和云端保持一致：
 *   - 首页只展示 review_status = 'published' 的知识
 *   - 首页、搜索和症状详情只展示 review_status = 'published' 的症状词
 *   - 商品价格取「在售 SKU 的最低价」，库存为「在售 SKU 库存之和」
 *   - 商品 / SKU 上下架状态与资料核验状态分开判断
 *   - 本地演示入口只放行明确标记的模拟样例，以及真实已核实商品；
 *     待核实、缺核验状态、缺模拟标记的旧记录一律不展示
 */
const { KNOWLEDGE } = require('./knowledge')
const { RECIPES } = require('./recipes')
const { PRODUCTS } = require('./products')
const { ORDERS } = require('./orders')
const { SYMPTOMS } = require('./symptoms')
const { SCENES, BANNER } = require('./scenes')
const { isDisplayableProduct, isReadableProduct } = require('../utils/product-gate')

/** 只保留已发布 */
function publishedKnowledge() {
  return KNOWLEDGE.filter((k) => k.review_status === 'published')
}

function publishedRecipes() {
  return RECIPES.filter((r) => r.review_status === 'published')
}

/** 只保留已审核通过的症状词 */
function publishedSymptoms() {
  return SYMPTOMS.filter((s) => s.review_status === 'published')
}

/** 发布时间倒序；时间相同时按 ID 倒序，保证本地与云端结果稳定一致 */
function byPublishedAtDesc(a, b) {
  if (a.published_at !== b.published_at) return a.published_at < b.published_at ? 1 : -1
  if (a.id === b.id) return 0
  return a.id < b.id ? 1 : -1
}

function recipeNameOf(recipeId) {
  const r = RECIPES.find((item) => item.recipe_id === recipeId)
  return r ? r.name : ''
}

/** 商品聚合：补上 recipe_name / price_cents / stock，供卡片直接渲染 */
function decorateProduct(p) {
  const onSaleSkus = (p.skus || []).filter((s) => s.status === 'on_sale')
  const priceList = onSaleSkus.map((s) => s.price_cents).filter((n) => typeof n === 'number')
  const priceCents = priceList.length ? Math.min.apply(null, priceList) : 0
  const stock = onSaleSkus.reduce((sum, s) => sum + (s.stock || 0), 0)
  return Object.assign({}, p, {
    recipe_name: recipeNameOf(p.recipe_id),
    price_cents: priceCents,
    stock: stock,
    sku_count: (p.skus || []).length
  })
}

/**
 * 首页聚合数据
 * 结构即接口契约：{ banner, knowledge, symptoms, scenes, products }
 */
function getHomeRaw() {
  const kn = publishedKnowledge()
    .sort(byPublishedAtDesc)
    .slice(0, 2)

  // 首页推荐 2 个：优先有货的，再补一个缺货的用于演示"补货中"状态
  const inStock = PRODUCTS.filter((p) => isDisplayableProduct(p, true))
    .map(decorateProduct)
    .filter((p) => p.stock > 0)
  const outOfStock = PRODUCTS.filter((p) => isDisplayableProduct(p, true))
    .map(decorateProduct)
    .filter((p) => p.stock <= 0)
  const recommend = inStock.slice(0, 1).concat(outOfStock.slice(0, 1))
  // 只有一个商品时补齐到 2 个，避免首页看起来像出错
  if (recommend.length < 2) {
    const extra = inStock.slice(1, 2 - recommend.length + 1)
    recommend.push.apply(recommend, extra)
  }

  return {
    banner: BANNER,
    knowledge: kn,
    symptoms: publishedSymptoms().map((s) => ({ keyword: s.keyword, brief: s.brief })),
    scenes: SCENES,
    products: recommend
  }
}

function listKnowledge() {
  return publishedKnowledge().sort(byPublishedAtDesc)
}

function getKnowledge(id) {
  const k = KNOWLEDGE.find((item) => item.id === id)
  // 未发布的知识即使拿到 id 也不展示
  if (!k || k.review_status !== 'published') return null
  return k
}

function listRecipes() {
  return publishedRecipes()
}

function getRecipe(id) {
  const r = RECIPES.find((item) => item.recipe_id === id)
  if (!r || r.review_status !== 'published') return null
  return r
}

function listProducts() {
  return PRODUCTS.filter((p) => isDisplayableProduct(p, true)).map(decorateProduct)
}

function getProduct(id) {
  const p = PRODUCTS.find((item) => item.product_id === id)
  if (!p || !isReadableProduct(p, true)) return null
  return decorateProduct(p)
}

function listOrders() {
  return ORDERS
}

function getOrder(id) {
  return ORDERS.find((item) => item.order_id === id) || null
}

function getSymptoms() {
  return publishedSymptoms()
}

function getSymptom(keyword) {
  return (
    publishedSymptoms().find(
      (s) => s.keyword === keyword || (s.aliases || []).indexOf(keyword) >= 0
    ) || null
  )
}

/**
 * 全站搜索：知识 / 配方 / 商品 / 症状词
 * 只搜已发布内容，命中字段：标题、摘要、标签、名称、原料
 */
function searchAll(keyword) {
  const kw = (keyword || '').trim()
  if (!kw) {
    return { keyword: '', knowledge: [], recipes: [], products: [], symptoms: [] }
  }
  const hit = (text) => (text || '').indexOf(kw) >= 0
  const hitArr = (arr) => (arr || []).some((t) => hit(t))

  const knowledge = publishedKnowledge().filter(
    (k) => hit(k.title) || hit(k.summary) || hitArr(k.tags) || hit(k.content)
  )
  const recipes = publishedRecipes().filter(
    (r) => hit(r.name) || hit(r.taste) || hit(r.scene) || (r.ingredients || []).some((i) => hit(i.name))
  )
  const products = listProducts().filter(
    (p) => hit(p.name) || hitArr(p.tags) || hitArr(p.ingredients)
  )
  const symptoms = publishedSymptoms().filter(
    (s) => hit(s.keyword) || hitArr(s.aliases) || hit(s.brief)
  )

  return { keyword: kw, knowledge: knowledge, recipes: recipes, products: products, symptoms: symptoms }
}

module.exports = {
  getHomeRaw,
  listKnowledge,
  getKnowledge,
  listRecipes,
  getRecipe,
  listProducts,
  getProduct,
  listOrders,
  getOrder,
  getSymptoms,
  getSymptom,
  searchAll
}
