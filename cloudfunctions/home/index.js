/**
 * 云函数 home：首页聚合
 *
 * 返回结构与 miniprogram/mock/index.js 的 getHomeRaw() 完全一致，
 * 前端 services/home.js 用同一套归一化逻辑处理，所以切数据源不用改页面。
 *
 * 集合依赖：knowledge / products / recipes / symptoms / scenes
 * 首次部署后请先执行一次 seed 云函数灌演示数据。
 */
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

const COL = {
  knowledge: 'knowledge',
  products: 'products',
  recipes: 'recipes',
  symptoms: 'symptoms',
  scenes: 'scenes'
}

/** 首页只取已发布知识，按发布时间倒序取 2 条 */
async function fetchKnowledge() {
  const res = await db
    .collection(COL.knowledge)
    .where({ review_status: 'published' })
    .limit(100)
    .get()
  return (res.data || [])
    .slice()
    .sort((a, b) => {
      if (a.published_at !== b.published_at) return a.published_at < b.published_at ? 1 : -1
      if (a.id === b.id) return 0
      return a.id < b.id ? 1 : -1
    })
    .slice(0, 2)
}

/** 场景标签按 order 排序，固定 4 个 */
async function fetchScenes() {
  const res = await db.collection(COL.scenes).orderBy('order', 'asc').limit(4).get()
  return res.data || []
}

async function fetchSymptoms() {
  const res = await db
    .collection(COL.symptoms)
    .where({ review_status: 'published' })
    .limit(100)
    .get()
  return (res.data || []).map((s) => ({ keyword: s.keyword, brief: s.brief }))
}

/** 商品：取在售，价格取在售 SKU 最低价，库存为在售 SKU 之和 */
async function fetchProducts() {
  const res = await db.collection(COL.products).where({ status: 'on_sale' }).limit(20).get()
  return (res.data || []).map((p) => {
    const onSale = (p.skus || []).filter((s) => s.status === 'on_sale')
    const prices = onSale.map((s) => s.price_cents).filter((n) => typeof n === 'number')
    return Object.assign({}, p, {
      price_cents: prices.length ? Math.min.apply(null, prices) : 0,
      stock: onSale.reduce((sum, s) => sum + (s.stock || 0), 0)
    })
  })
}

async function fetchRecipeNames() {
  const res = await db.collection(COL.recipes).limit(50).get()
  const map = {}
  ;(res.data || []).forEach((r) => {
    map[r.recipe_id] = r.name
  })
  return map
}

exports.main = async () => {
  try {
    const results = await Promise.all([
      fetchKnowledge(),
      fetchScenes(),
      fetchSymptoms(),
      fetchProducts(),
      fetchRecipeNames()
    ])
    const knowledge = results[0]
    const scenes = results[1]
    const symptoms = results[2]
    const products = results[3]
    const recipeNames = results[4]

    // 推荐策略与本地一致：优先有货，再补一个缺货用于演示"补货中"
    const inStock = products.filter((p) => p.stock > 0)
    const outOfStock = products.filter((p) => p.stock <= 0)
    const recommend = inStock.slice(0, 1).concat(outOfStock.slice(0, 1))

    const decorated = recommend.map((p) =>
      Object.assign({}, p, { recipe_name: recipeNames[p.recipe_id] || '' })
    )

    return {
      ok: true,
      data: {
        banner: {
          title: '先了解，再选茶',
          subtitle: '看懂茶类与冲泡，再按口味挑一包合适的',
          primary: { text: '看知识', url: '/pages/knowledge/index' },
          secondary: { text: '去选茶', url: '/pages/tea/index' }
        },
        knowledge: knowledge,
        symptoms: symptoms,
        scenes: scenes.map((s) => ({ key: s.key, label: s.label, desc: s.desc })),
        products: decorated
      }
    }
  } catch (err) {
    console.error('[home] 查询失败', err)
    return { ok: false, message: err.message || 'QUERY_FAILED' }
  }
}
