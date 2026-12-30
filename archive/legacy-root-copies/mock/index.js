/**
 * 本地数据访问层（mock）
 *
 * 这一层对外暴露的方法，与云函数 home 的返回结构一一对应（详见 docs/03-数据与云开发.md）。
 * 好处是：页面只认一种数据结构，切云开发时页面代码零改动。
 *
 * 业务规则在这里就生效，和云端保持一致：
 *   - 首页只展示 review_status = 'published' 的知识
 *   - 商品价格取「在售 SKU 的最低价」，库存为「在售 SKU 库存之和」
 *   - 下架商品不出现在首页推荐
 */
const { KNOWLEDGE } = require('./knowledge')
const { RECIPES } = require('./recipes')
const { PRODUCTS } = require('./products')
const { SYMPTOMS, GENERAL_SEE_DOCTOR_TIP } = require('./symptoms')
const { SCENES, BANNER } = require('./scenes')

/** 只保留已发布 */
function publishedKnowledge() {
  return KNOWLEDGE.filter((k) => k.review_status === 'published')
}

function publishedRecipes() {
  return RECIPES.filter((r) => r.review_status === 'published')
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
    .sort((a, b) => (a.published_at < b.published_at ? 1 : -1))
    .slice(0, 2)

  // 首页推荐 2 个：优先有货的，再补一个缺货的用于演示"补货中"状态
  const inStock = PRODUCTS.filter((p) => p.status === 'on_sale')
    .map(decorateProduct)
    .filter((p) => p.stock > 0)
  const outOfStock = PRODUCTS.filter((p) => p.status === 'on_sale')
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
    symptoms: SYMPTOMS.filter((s) => s.review_status === 'approved').map((s) => ({ keyword: s.keyword, brief: s.brief })),
    scenes: SCENES,
    products: recommend
  }
}

function listKnowledge() {
  return publishedKnowledge().sort((a, b) => (a.published_at < b.published_at ? 1 : -1))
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
  return PRODUCTS.filter((p) => p.status === 'on_sale').map(decorateProduct)
}

function getProduct(id) {
  const p = PRODUCTS.find((item) => item.product_id === id)
  if (!p) return null
  const decorated = decorateProduct(p)
  // 商品详情页要展示完整配方（原料用量 / 冲泡参数 / 禁忌 / 来源），
  // 按 recipe_id 把对应配方卡一起返回，页面不用再二次查询
  const recipe = RECIPES.find((r) => r.recipe_id === p.recipe_id)
  if (recipe && recipe.review_status === 'published') {
    decorated.recipe_detail = recipe
  }
  return decorated
}

function getSymptoms() {
  return SYMPTOMS.filter((s) => s.review_status === 'approved')
}

function getSymptom(keyword) {
  const hit = SYMPTOMS.find((s) => s.keyword === keyword || (s.aliases || []).indexOf(keyword) >= 0)
  // 待审词条即使拿到直达链接也不展示
  if (!hit || hit.review_status !== 'approved') return null
  return hit
}

/**
 * 全站搜索：知识 / 配方 / 商品 / 症状词
 * 只搜已发布内容，命中字段：标题、摘要、标签、名称、原料
 *
 * 合规边界（保守方案）：
 *   - 症状详情页（pages/symptom）永远不挂商品，保留"本页不含商品推荐"的红线
 *   - 搜索结果页允许把"原料相近的茶包"作为相关项展示，必须配强免责
 *   - 关联关系通过 symptoms[].related_recipe_ids 派生到 products（product.recipe_id），
 *     不在 symptoms.js 里手写 product 映射，避免数据漂移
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
  const symptoms = SYMPTOMS.filter((s) => s.review_status === 'approved' && (hit(s.keyword) || hitArr(s.aliases) || hit(s.brief)))

  // 命中的症状挂上"原料相近"的商品卡片，供搜索结果页渲染；
  // 严格按 related_recipe_ids 顺序匹配，找不到 recipe 关联的商品自动跳过
  const symptomsWithProducts = symptoms.map((s) => {
    const related = (s.related_recipe_ids || [])
      .map((rid) => PRODUCTS.find((p) => p.recipe_id === rid))
      .filter((p) => p && p.status === 'on_sale')
      .map(decorateProduct)
    return Object.assign({}, s, { related_products: related })
  })

  return { keyword: kw, knowledge: knowledge, recipes: recipes, products: products, symptoms: symptomsWithProducts }
}

module.exports = {
  getHomeRaw,
  listKnowledge,
  getKnowledge,
  listRecipes,
  getRecipe,
  listProducts,
  getProduct,
  getSymptoms,
  getSymptom,
  searchAll,
  GENERAL_SEE_DOCTOR_TIP
}
