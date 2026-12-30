/**
 * 知识详情页
 * 必须同时可见：来源、审核状态、更新时间、免责声明（验收第 10 条）。
 * 未发布内容不进入详情（即使知道 id 也拦截）。
 */
const { getKnowledge, listRecipes, listProducts } = require('../../services/catalog')
const { formatDate, reviewStatusText } = require('../../utils/format')
const { KNOWLEDGE_CATEGORY_TEXT, DISCLAIMER } = require('../../utils/constants')

Page({
  data: {
    loading: true,
    notFound: false,
    detail: null,
    paragraphs: [],
    sourceText: '',
    reviewerText: '',
    statusText: '',
    dateText: '',
    categoryText: '',
    relatedRecipes: [],
    relatedProducts: [],
    disclaimer: DISCLAIMER
  },

  onLoad(options) {
    const id = (options && options.id) || ''
    if (!id) {
      this.setData({ loading: false, notFound: true })
      return
    }
    this.loadDetail(id)
  },

  async loadDetail(id) {
    const res = await getKnowledge(id)
    if (!res.detail) {
      this.setData({ loading: false, notFound: true })
      return
    }

    const d = res.detail
    // 正文按空行分段，避免整段 text 没有行距
    const paragraphs = String(d.content || '')
      .split('\n')
      .map((s) => s.trim())
      .filter((s) => !!s)

    this.setData({
      loading: false,
      detail: d,
      paragraphs: paragraphs,
      sourceText: d.source || '未标注来源',
      reviewerText: d.reviewer || '待补充审核人',
      statusText: reviewStatusText(d.review_status),
      dateText: formatDate(d.published_at) || '未发布',
      categoryText: KNOWLEDGE_CATEGORY_TEXT[d.category] || '知识'
    })

    wx.setNavigationBarTitle({ title: d.title || '知识详情' })
    this.loadRelated(d)
  },

  /** 关联配方 / 商品：只做轻量匹配，不额外建接口 */
  async loadRelated(d) {
    const recipeIds = d.related_recipe_ids || []
    const productIds = d.related_product_ids || []
    if (!recipeIds.length && !productIds.length) return

    if (recipeIds.length) {
      const res = await listRecipes()
      const map = {}
      res.list.forEach((r) => {
        map[r.recipe_id] = r
      })
      const picked = recipeIds
        .map((id) => map[id])
        .filter((r) => !!r)
        .map((r) => ({ recipe_id: r.recipe_id, name: r.name, taste: r.taste, scene: r.scene }))
      this.setData({ relatedRecipes: picked })
    }

    if (productIds.length) {
      const res = await listProducts()
      const map = {}
      res.list.forEach((p) => {
        map[p.product_id] = p
      })
      const picked = productIds
        .map((id) => map[id])
        .filter((p) => !!p)
        .map((p) => ({ product_id: p.product_id, name: p.name, price_text: p.price_text }))
      this.setData({ relatedProducts: picked })
    }
  },

  onTapProductCard(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: '/pages/product/detail?id=' + id })
  },

  onTapRecipe(e) {
    const name = e.currentTarget.dataset.name
    // 配方详情页在第 3 周开发，这里先给明确提示，不假装能跳
    wx.showModal({
      title: name,
      content: '配方详情页在第 3 周开发完成，当前可先在「选茶」页按口味与场景筛选查看。',
      showCancel: false,
      confirmText: '知道了'
    })
  },

  onBackHome() {
    wx.switchTab({ url: '/pages/index/index' })
  }
})
