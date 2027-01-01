/**
 * 配方详情页（第 4 周）
 *
 * 页面定义对齐第一周文档 TABLE 16：讲清配方适合谁 / 怎么泡。
 * 关键元素：原料与用量、份量、冲泡参数、口味、提示与禁忌、来源、关联商品。
 * 空状态：配方下架 / 未发布时给「配方已下架」提示（getRecipe 只返回已发布）。
 * 关联商品遵循 CNT-03：无关联商品时不展示购买入口。
 */
const { getRecipe, listProducts } = require('../../services/catalog')
const { DISCLAIMER, TASTE_TAG_TEXT } = require('../../utils/constants')
const { reviewStatusText } = require('../../utils/format')
const { productExcluded, parseExcluded } = require('../../utils/ingredient-exclusion')

Page({
  data: {
    loading: true,
    notFound: false,
    detail: null,
    tasteTagText: '',
    statusText: '',
    linkedProducts: [],
    linkedProductsLoaded: false,
    excludedIngredients: [],
    excludedText: '',
    disclaimer: DISCLAIMER
  },

  onLoad(options) {
    const id = (options && options.id) || ''
    if (!id) {
      this.setData({ loading: false, notFound: true })
      return
    }
    const excludedIngredients = parseExcluded(options && options.exclude)
    this.setData({
      excludedIngredients: excludedIngredients,
      excludedText: excludedIngredients.join('、')
    })
    return this.loadDetail(id)
  },

  async loadDetail(id) {
    const res = await getRecipe(id)
    if (!res.detail) {
      this.setData({ loading: false, notFound: true })
      return
    }
    const d = res.detail
    const tasteTags = (d.taste_tags || [])
      .map((t) => TASTE_TAG_TEXT[t])
      .filter(Boolean)
    this.setData({
      loading: false,
      detail: d,
      tasteTagText: tasteTags.join(' / '),
      statusText: reviewStatusText(d.review_status)
    })
    wx.setNavigationBarTitle({ title: d.name || '配方详情' })
    await this.loadLinkedProducts(d)
  },

  async loadLinkedProducts(d) {
    const ids = d.linked_product_ids || []
    this.setData({ linkedProductsLoaded: false })
    if (!ids.length) {
      this.setData({ linkedProducts: [], linkedProductsLoaded: true })
      return
    }
    const res = await listProducts()
    const map = {}
    res.list.forEach((p) => {
      map[p.product_id] = p
    })
    const linked = ids
      .map((id) => map[id])
      .filter(Boolean)
      .filter((p) => !productExcluded(p, this.data.excludedIngredients || []))
      .map((p) => ({
        product_id: p.product_id,
        name: p.name,
        price_text: p.price_text,
        is_simulated: p.is_simulated === true,
        sample_label: p.sample_label || ''
      }))
    this.setData({ linkedProducts: linked, linkedProductsLoaded: true })
  },

  onTapProduct(e) {
    wx.navigateTo({ url: '/pages/product/detail?id=' + e.currentTarget.dataset.id })
  },

  onGoTea() {
    wx.switchTab({ url: '/pages/tea/index' })
  }
})
