/**
 * 云函数 catalog：内容目录查询（action 分发）
 *
 * action:
 *   list_knowledge / get_knowledge
 *   list_recipes   / get_recipe
 *   list_products  / get_product
 *   list_symptoms  / get_symptom
 *   search          { keyword }
 *
 * 返回结构对齐 miniprogram/mock/index.js 的同名方法。
 * 所有查询都强制 review_status = published，未审核内容不会通过接口泄露。
 * 真实商品入口还要求 is_simulated = false 且 verification_status = verified：
 * 模拟样例、待核实记录和缺核验字段的旧记录不进入列表、搜索和详情。
 */
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

const COL = {
  knowledge: 'knowledge',
  recipes: 'recipes',
  products: 'products',
  symptoms: 'symptoms'
}

function ok(data) {
  return { ok: true, data: data }
}

function fail(message) {
  return { ok: false, message: message || 'FAILED' }
}

/** 详情门槛：只允许明确标记为非模拟且真实资料已核实的商品 */
function isReadableRealProduct(p) {
  return !!(
    p &&
    p.is_simulated === false &&
    p.verification_status === 'verified'
  )
}

/** 列表 / 搜索门槛：除核验通过外，商品自身还必须在售 */
function isDisplayableRealProduct(p) {
  return !!(p && p.status === 'on_sale' && isReadableRealProduct(p))
}

/** 商品装饰：与本地 decorateProduct 保持一致 */
function decorateProduct(p, recipeNameMap) {
  const onSale = (p.skus || []).filter((s) => s.status === 'on_sale')
  const prices = onSale.map((s) => s.price_cents).filter((n) => typeof n === 'number')
  return Object.assign({}, p, {
    recipe_name: (recipeNameMap || {})[p.recipe_id] || '',
    price_cents: prices.length ? Math.min.apply(null, prices) : 0,
    stock: onSale.reduce((sum, s) => sum + (s.stock || 0), 0)
  })
}

async function recipeNameMap() {
  const res = await db.collection(COL.recipes).limit(100).get()
  const map = {}
  ;(res.data || []).forEach((r) => {
    map[r.recipe_id] = r.name
  })
  return map
}

exports.main = async (event) => {
  const action = (event && event.action) || ''
  try {
    switch (action) {
      case 'list_knowledge': {
        const res = await db
          .collection(COL.knowledge)
          .where({ review_status: 'published' })
          .limit(100)
          .get()
        const list = (res.data || []).slice().sort((a, b) => {
          if (a.published_at !== b.published_at) return a.published_at < b.published_at ? 1 : -1
          if (a.id === b.id) return 0
          return a.id < b.id ? 1 : -1
        })
        return ok(list)
      }

      case 'get_knowledge': {
        // 用 where 而不是 doc().get()，文档不存在时不会抛异常
        const res = await db.collection(COL.knowledge).where({ _id: event.id }).limit(1).get()
        const doc = res.data && res.data[0]
        if (!doc || doc.review_status !== 'published') return ok(null)
        return ok(doc)
      }

      case 'list_recipes': {
        const res = await db
          .collection(COL.recipes)
          .where({ review_status: 'published' })
          .limit(50)
          .get()
        return ok(res.data || [])
      }

      case 'get_recipe': {
        const res = await db.collection(COL.recipes).where({ _id: event.id }).limit(1).get()
        const doc = res.data && res.data[0]
        if (!doc || doc.review_status !== 'published') return ok(null)
        return ok(doc)
      }

      case 'list_products': {
        const [res, names] = await Promise.all([
          db
            .collection(COL.products)
            .where({ status: 'on_sale', is_simulated: false, verification_status: 'verified' })
            .limit(50)
            .get(),
          recipeNameMap()
        ])
        return ok(
          (res.data || [])
            .filter(isDisplayableRealProduct)
            .map((p) => decorateProduct(p, names))
        )
      }

      case 'get_product': {
        const [res, names] = await Promise.all([
          db.collection(COL.products).where({ _id: event.id }).limit(1).get(),
          recipeNameMap()
        ])
        const doc = res.data && res.data[0]
        if (!doc || !isReadableRealProduct(doc)) return ok(null)
        return ok(decorateProduct(doc, names))
      }

      case 'list_symptoms': {
        const res = await db
          .collection(COL.symptoms)
          .where({ review_status: 'published' })
          .limit(100)
          .get()
        return ok(res.data || [])
      }

      case 'get_symptom': {
        const kw = event.keyword || ''
        // 症状词表很小，先按审核状态收紧，再在内存中匹配主词和别名
        const res = await db
          .collection(COL.symptoms)
          .where({ review_status: 'published' })
          .limit(100)
          .get()
        const list = res.data || []
        const hit = list.find(
          (s) => s.keyword === kw || (s.aliases || []).indexOf(kw) >= 0
        )
        return ok(hit || null)
      }

      case 'search': {
        const kw = (event.keyword || '').trim()
        if (!kw) return ok({ keyword: '', knowledge: [], recipes: [], products: [], symptoms: [] })

        // 本地 mock 与云端必须使用同一匹配口径。数据量较小，先按状态筛选后
        // 全量取回并在内存中做包含匹配，避免云端只搜标题造成结果不一致。
        const [kRes, rRes, pRes, sRes, names] = await Promise.all([
          db
            .collection(COL.knowledge)
            .where({ review_status: 'published' })
            .limit(100)
            .get(),
          db
            .collection(COL.recipes)
            .where({ review_status: 'published' })
            .limit(100)
            .get(),
          db
            .collection(COL.products)
            .where({ status: 'on_sale', is_simulated: false, verification_status: 'verified' })
            .limit(100)
            .get(),
          db
            .collection(COL.symptoms)
            .where({ review_status: 'published' })
            .limit(100)
            .get(),
          recipeNameMap()
        ])

        const textHit = (text) => String(text || '').indexOf(kw) >= 0
        const listHit = (arr) => (arr || []).some((text) => textHit(text))

        const knowledge = (kRes.data || []).filter(
          (k) =>
            textHit(k.title) ||
            textHit(k.summary) ||
            listHit(k.tags) ||
            textHit(k.content)
        )
        const recipes = (rRes.data || []).filter(
          (r) =>
            textHit(r.name) ||
            textHit(r.taste) ||
            textHit(r.scene) ||
            (r.ingredients || []).some((item) => textHit(item.name))
        )
        const products = (pRes.data || [])
          .filter(isDisplayableRealProduct)
          .filter(
            (p) =>
              textHit(p.name) ||
              listHit(p.tags) ||
              listHit(p.ingredients)
          )
          .map((p) => decorateProduct(p, names))
        const symptoms = (sRes.data || []).filter(
          (s) => textHit(s.keyword) || listHit(s.aliases) || textHit(s.brief)
        )

        return ok({
          keyword: kw,
          knowledge: knowledge,
          recipes: recipes,
          products: products,
          symptoms: symptoms
        })
      }

      default:
        return fail('UNKNOWN_ACTION:' + action)
    }
  } catch (err) {
    console.error('[catalog] ' + action + ' 失败', err)
    return fail(err.message)
  }
}
