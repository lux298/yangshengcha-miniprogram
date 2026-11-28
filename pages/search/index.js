/**
 * 搜索结果页
 * 一次搜四类：知识 / 配方 / 商品 / 症状词。只搜已发布内容。
 * 搜索框为空时给"可以搜什么"的引导，而不是空白页。
 */
const { searchAll, listSymptoms } = require('../../services/catalog')
const { DISCLAIMER } = require('../../utils/constants')

Page({
  data: {
    keyword: '',
    searched: false,
    loading: false,
    result: { knowledge: [], recipes: [], products: [], symptoms: [] },
    total: 0,
    hints: [],
    disclaimer: DISCLAIMER
  },

  onLoad(options) {
    const kw = options && options.keyword ? decodeURIComponent(options.keyword) : ''
    this.loadHints()
    if (kw) {
      this.setData({ keyword: kw })
      this.doSearch(kw)
    }
  },

  async loadHints() {
    const res = await listSymptoms()
    this.setData({ hints: (res.list || []).map((s) => s.keyword) })
  },

  onInput(e) {
    this.setData({ keyword: e.detail.value })
  },

  onConfirm() {
    this.doSearch(this.data.keyword)
  },

  onTapHint(e) {
    const kw = e.currentTarget.dataset.kw
    this.setData({ keyword: kw })
    this.doSearch(kw)
  },

  async doSearch(keyword) {
    const kw = String(keyword || '').trim()
    if (!kw) {
      this.setData({ searched: false })
      return
    }
    this.setData({ loading: true, searched: true })
    const res = await searchAll(kw)
    const total = res.knowledge.length + res.recipes.length + res.products.length + res.symptoms.length
    this.setData({
      loading: false,
      result: {
        knowledge: res.knowledge,
        recipes: res.recipes,
        products: res.products,
        symptoms: res.symptoms
      },
      total: total
    })
  },

  onTapKnowledge(e) {
    wx.navigateTo({ url: '/pages/knowledge/detail?id=' + e.currentTarget.dataset.id })
  },

  onTapSymptom(e) {
    wx.navigateTo({
      url: '/pages/symptom/index?keyword=' + encodeURIComponent(e.currentTarget.dataset.kw)
    })
  },

  onTapProduct(e) {
    wx.navigateTo({ url: '/pages/product/detail?id=' + e.currentTarget.dataset.id })
  },

  onTapRecipe(e) {
    wx.showModal({
      title: e.currentTarget.dataset.name,
      content: '配方详情页在第 3 周开发完成，暂时先在「选茶」页按口味浏览。',
      showCancel: false,
      confirmText: '知道了'
    })
  },

  onClear() {
    this.setData({ keyword: '', searched: false, total: 0 })
  }
})
