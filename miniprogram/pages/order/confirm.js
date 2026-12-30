const { getProduct } = require('../../services/catalog')
const { listCart, clearCart } = require('../../services/cart')
const { createOrder, makeRequestId } = require('../../services/order')
const { fenToYuan } = require('../../utils/format')
const { shippingFeeFor, FREE_SHIPPING_THRESHOLD_CENTS } = require('../../utils/order-rules')
const { DISCLAIMER } = require('../../utils/constants')

const DEFAULT_ADDRESS = {
  name: '演示用户',
  phone: '138****0001',
  province: '演示省',
  city: '演示市',
  district: '演示区',
  detail: '养生路 1 号（演示地址）'
}

Page({
  data: {
    loading: true,
    notFound: false,
    errorTitle: '暂不可结算',
    errorDesc: '请返回重新选择商品',
    mode: 'direct',
    items: [],
    totalQuantity: 0,
    goodsText: '0.00',
    shippingText: '0.00',
    totalText: '0.00',
    freeThresholdText: (FREE_SHIPPING_THRESHOLD_CENTS / 100).toFixed(2),
    address: Object.assign({}, DEFAULT_ADDRESS),
    requestId: '',
    submitting: false,
    disclaimer: DISCLAIMER
  },

  onLoad(options) {
    this._submitting = false
    const productId = (options && (options.product_id || options.id)) || ''
    const skuId = (options && (options.sku_id || options.sku)) || ''
    const mode = (options && options.mode) || 'direct'
    this.setData({ mode: mode, requestId: makeRequestId('ORDER') })
    this.loadData(mode, productId, skuId)
  },

  async loadData(mode, productId, skuId) {
    this.setData({ loading: true, notFound: false })
    try {
      let items = []
      if (mode === 'cart') {
        const cart = await listCart()
        if (!cart.length) {
          this.setData({ loading: false, notFound: true, errorTitle: '购物车为空', errorDesc: '请先去商城选择商品加入购物车' })
          return
        }
        if (cart.some((item) => !item.available)) {
          this.setData({ loading: false, notFound: true, errorTitle: '购物车商品暂不可结算', errorDesc: '有商品已下架、售罄或库存不足，请返回购物车调整' })
          return
        }
        items = cart.map((item) => ({
          product_id: item.product_id,
          sku_id: item.sku_id,
          name: item.name,
          specs: item.specs,
          quantity: item.quantity,
          price_text: item.price_text,
          subtotal_text: item.subtotal_text,
          subtotal_cents: item.subtotal_cents,
          cover_text: item.cover_text,
          cover_tone: item.cover_tone,
          recipe_name: item.recipe_name
        }))
      } else {
        if (!productId || !skuId) throw new Error('缺少商品或规格信息')
        const res = await getProduct(productId)
        const product = res.detail
        const sku = product && (product.skus || []).find((item) => item.sku_id === skuId)
        if (!product || product.status !== 'on_sale' || !sku || sku.status !== 'on_sale' || Number(sku.stock) <= 0) {
          this.setData({ loading: false, notFound: true, errorTitle: '该规格暂不可下单', errorDesc: '商品已下架或演示库存不足，请返回重新选择' })
          return
        }
        const priceCents = Number(sku.price_cents)
        items = [{
          product_id: product.product_id,
          sku_id: sku.sku_id,
          name: product.name,
          specs: sku.specs,
          quantity: 1,
          price_text: fenToYuan(priceCents),
          subtotal_text: fenToYuan(priceCents),
          subtotal_cents: priceCents,
          cover_text: product.cover_text || (product.name || '茶').slice(0, 1),
          cover_tone: product.cover_tone || 'green',
          recipe_name: product.recipe_name || ''
        }]
      }
      const goods = items.reduce((sum, item) => sum + item.subtotal_cents, 0)
      const shipping = shippingFeeFor(goods)
      this.setData({
        loading: false,
        notFound: false,
        items: items,
        totalQuantity: items.reduce((sum, item) => sum + item.quantity, 0),
        goodsText: fenToYuan(goods),
        shippingText: fenToYuan(shipping),
        totalText: fenToYuan(goods + shipping)
      })
    } catch (err) {
      this.setData({
        loading: false,
        notFound: true,
        errorTitle: '无法加载结算商品',
        errorDesc: (err && err.message) || '请返回重新选择商品'
      })
    }
  },

  onAddressInput(e) {
    if (this.data.submitting) return
    const field = e.currentTarget.dataset.field
    if (!field) return
    const address = Object.assign({}, this.data.address)
    address[field] = e.detail.value
    this.setData({ address: address })
  },

  async onSubmit() {
    if (this._submitting) return
    if (!this.data.items.length) return
    this._submitting = true
    this.setData({ submitting: true })
    try {
      const res = await createOrder({
        items: this.data.items.map((item) => ({
          product_id: item.product_id,
          sku_id: item.sku_id,
          quantity: item.quantity
        })),
        address_snapshot: this.data.address,
        request_id: this.data.requestId
      })
      if (this.data.mode === 'cart') clearCart()
      this.setData({ submitting: false })
      wx.showToast({
        title: res.duplicate ? '已提交，无需重复下单' : '模拟订单已创建',
        icon: 'none'
      })
      wx.redirectTo({
        url: '/pages/order/detail?id=' + res.order.order_id + '&created=1'
      })
    } catch (err) {
      this.setData({ submitting: false })
      wx.showToast({
        title: (err && err.message) || '模拟下单失败，请重试',
        icon: 'none'
      })
    } finally {
      this._submitting = false
    }
  },

  onGoShop() {
    wx.switchTab({ url: '/pages/shop/index' })
  }
})
