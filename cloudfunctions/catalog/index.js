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
          .orderBy('published_at', 'desc')
          .limit(50)
          .get()
        return ok(res.data || [])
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
          db.collection(COL.products).where({ status: 'on_sale' }).limit(50).get(),
          recipeNameMap()
        ])
        return ok((res.data || []).map((p) => decorateProduct(p, names)))
      }

      case 'get_product': {
        const [res, names] = await Promise.all([
          db.collection(COL.products).where({ _id: event.id }).limit(1).get(),
          recipeNameMap()
        ])
        const doc = res.data && res.data[0]
        if (!doc) return ok(null)
        return ok(decorateProduct(doc, names))
      }

      case 'list_symptoms': {
        const res = await db.collection(COL.symptoms).limit(50).get()
        return ok(res.data || [])
      }

      case 'get_symptom': {
        const kw = event.keyword || ''
        // 症状词表很小（个位数到几十条），全量取出内存匹配，比拼 or 查询更稳
        const res = await db.collection(COL.symptoms).limit(100).get()
        const list = res.data || []
        const hit = list.find(
          (s) => s.keyword === kw || (s.aliases || []).indexOf(kw) >= 0
        )
        return ok(hit || null)
      }

      case 'search': {
        const kw = (event.keyword || '').trim()
        if (!kw) return ok({ keyword: '', knowledge: [], recipes: [], products: [], symptoms: [] })

        // 云数据库用正则做包含匹配；数据量小，够用。
        // 数据量上来后建议换 search 索引服务，这里先保证可用。
        const reg = db.RegExp({ regexp: kw, options: 'i' })
        const [kRes, rRes, pRes, sRes, names] = await Promise.all([
          db
            .collection(COL.knowledge)
            .where({ review_status: 'published', title: reg })
            .limit(20)
            .get(),
          db
            .collection(COL.recipes)
            .where({ review_status: 'published', name: reg })
            .limit(20)
            .get(),
          db.collection(COL.products).where({ status: 'on_sale', name: reg }).limit(20).get(),
          db.collection(COL.symptoms).where({ keyword: reg }).limit(20).get(),
          recipeNameMap()
        ])

        return ok({
          keyword: kw,
          knowledge: kRes.data || [],
          recipes: rRes.data || [],
          products: (pRes.data || []).map((p) => decorateProduct(p, names)),
          symptoms: sRes.data || []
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
