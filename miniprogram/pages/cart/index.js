const { listCart, updateCartQuantity, removeCartItem, clearCart, getCartCount } = require('../../services/cart')
const { fenToYuan } = require('../../utils/format')
const { shippingFeeFor, FREE_SHIPPING_THRESHOLD_CENTS } = require('../../utils/order-rules')
const { DISCLAIMER } = require('../../utils/constants')

Page({
  data: {
    loading: true,
    items: [],
    totalQuantity: 0,
    goodsText: '0.00',
    shippingText: '0.00',
    totalText: '0.00',
    hasInvalid: false,
    freeThresholdText: (FREE_SHIPPING_THRESHOLD_CENTS / 100).toFixed(2),
    disclaimer: DISCLAIMER
  },

  onShow() {
    return this.loadCart()
  },

  async loadCart() {
    this.setData({ loading: true })
    try {
      const items = await listCart()
      this.setData({ loading: false, items: items })
      this.summarize(items)
    } catch (err) {
      this.setData({ loading: false, items: [] })
      this.summarize([])
      wx.showToast({ title: '购物车加载失败', icon: 'none' })
    }
  },

  summarize(items) {
    const validItems = items.filter((item) => item.available)
    const goods = validItems.reduce((sum, item) => sum + item.subtotal_cents, 0)
    const shipping = validItems.length ? shippingFeeFor(goods) : 0
    this.setData({
      totalQuantity: validItems.reduce((sum, item) => sum + item.quantity, 0),
      goodsText: fenToYuan(goods),
      shippingText: fenToYuan(shipping),
      totalText: fenToYuan(goods + shipping),
      hasInvalid: items.length === 0 || validItems.length !== items.length
    })
  },

  async onChangeQuantity(e) {
    const productId = e.currentTarget.dataset.productId
    const skuId = e.currentTarget.dataset.skuId
    const delta = Number(e.currentTarget.dataset.delta)
    const item = this.data.items.find((entry) => entry.product_id === productId && entry.sku_id === skuId)
    if (!item) return
    const next = item.quantity + delta
    if (next < 1) {
      wx.showToast({ title: '至少购买 1 件，可点移除', icon: 'none' })
      return
    }
    try {
      await updateCartQuantity(productId, skuId, next)
      await this.loadCart()
    } catch (err) {
      wx.showToast({ title: (err && err.message) || '数量修改失败', icon: 'none' })
    }
  },

  onRemove(e) {
    const productId = e.currentTarget.dataset.productId
    const skuId = e.currentTarget.dataset.skuId
    wx.showModal({
      title: '移除购物车商品',
      content: '确认从模拟购物车移除该规格？',
      success: (res) => {
        if (!res.confirm) return
        removeCartItem(productId, skuId)
        this.loadCart()
      }
    })
  },

  onClear() {
    wx.showModal({
      title: '清空模拟购物车',
      content: '确认清空本机购物车中的全部商品？',
      success: (res) => {
        if (!res.confirm) return
        clearCart()
        this.loadCart()
      }
    })
  },

  onCheckout() {
    if (this.data.hasInvalid) {
      wx.showToast({ title: '请先处理库存不足或已失效的商品', icon: 'none' })
      return
    }
    wx.navigateTo({ url: '/pages/order/confirm?mode=cart' })
  },

  onGoShop() {
    wx.switchTab({ url: '/pages/shop/index' })
  }
})
