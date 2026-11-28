/**
 * 商城页（Tab 4）
 * 体验版只做「浏览 + 商品详情」，购物车 / 下单 / 支付在第 6—7 周。
 * 页面顶部固定标注"体验版 · 不产生真实交易"，避免被误认为已上线销售。
 */
const { listProducts } = require('../../services/catalog')
const { DISCLAIMER } = require('../../utils/constants')

Page({
  data: {
    list: [],
    loading: true,
    disclaimer: DISCLAIMER
  },

  onLoad() {
    this.loadData()
  },

  onPullDownRefresh() {
    this.loadData().then(() => wx.stopPullDownRefresh())
  },

  async loadData() {
    this.setData({ loading: true })
    const res = await listProducts()
    this.setData({ loading: false, list: res.list })
  },

  onTapProduct(e) {
    wx.navigateTo({ url: '/pages/product/detail?id=' + e.detail.product.product_id })
  }
})
