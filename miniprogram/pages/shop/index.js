/**
 * 商城页（Tab 4）
 * 展示在售商品，已接入购物车、商品详情和模拟下单入口。
 * 页面顶部固定标注体验版模拟交易说明，避免被误认为已上线销售。
 */
const { listProducts } = require('../../services/catalog')
const { getCartCount } = require('../../services/cart')
const { DISCLAIMER } = require('../../utils/constants')

Page({
  data: {
    list: [],
    cartCount: 0,
    loading: true,
    disclaimer: DISCLAIMER
  },

  onLoad() {
    this.loadData()
  },

  onShow() {
    this.setData({ cartCount: getCartCount() })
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
  },

  onGoCart() {
    wx.navigateTo({ url: '/pages/cart/index' })
  }
})
