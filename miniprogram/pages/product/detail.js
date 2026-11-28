/**
 * 商品详情页（轻量版，用于让首页商品卡"点得进去"）
 *
 * 首页验收要求入口可点，且第 6 条要求「SKU 切换正确、价格库存与后台一致、零库存阻止下单」，
 * 所以这里把 SKU 切换和零库存拦截做完整，购物车/下单流程仍在第 6—7 周。
 *
 * 所有交易相关文案带「模拟」前缀（验收第 10 条）。
 */
const { getProduct } = require('../../services/catalog')
const { fenToYuan, stockText, canBuy } = require('../../utils/format')
const { DISCLAIMER, MOCK_TRADE_PREFIX } = require('../../utils/constants')

Page({
  data: {
    loading: true,
    notFound: false,
    product: null,
    skus: [],
    ingredientsText: '',
    activeSkuId: '',
    priceText: '0.00',
    stockText: '',
    buyable: false,
    buyText: '',
    disclaimer: DISCLAIMER,
    mockPrefix: MOCK_TRADE_PREFIX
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
    const res = await getProduct(id)
    if (!res.detail) {
      this.setData({ loading: false, notFound: true })
      return
    }

    const p = res.detail
    const skus = (p.skus || []).map((s) => ({
      sku_id: s.sku_id,
      specs: s.specs,
      price_cents: s.price_cents,
      price_text: fenToYuan(s.price_cents),
      stock: s.stock,
      status: s.status,
      disabled: s.status !== 'on_sale',
      status_text: s.status === 'on_sale' ? stockText(s.stock, s.status) : '已下架'
    }))

    // 默认选第一个在售 SKU，没有则选第一个
    const firstOnSale = skus.find((s) => !s.disabled)
    const activeSkuId = firstOnSale ? firstOnSale.sku_id : (skus[0] ? skus[0].sku_id : '')

    this.setData({
      loading: false,
      product: p,
      skus: skus,
      ingredientsText: (p.ingredients || []).join('、'),
      activeSkuId: activeSkuId
    })
    wx.setNavigationBarTitle({ title: p.name || '商品详情' })
    this.refreshSkuState(activeSkuId)
  },

  refreshSkuState(skuId) {
    const sku = this.data.skus.find((s) => s.sku_id === skuId)
    if (!sku) return
    const product = Object.assign({}, this.data.product, {
      stock: sku.stock,
      status: sku.status
    })
    const buyable = canBuy(product)
    this.setData({
      priceText: sku.price_text,
      stockText: sku.status !== 'on_sale' ? '已下架' : stockText(sku.stock, sku.status),
      buyable: buyable,
      buyText: buyable ? MOCK_TRADE_PREFIX + '加入购物车' : (sku.status !== 'on_sale' ? '已下架' : '补货中')
    })
  },

  onTapSku(e) {
    const sku = this.data.skus.find((s) => s.sku_id === e.currentTarget.dataset.id)
    if (!sku) return
    if (sku.disabled) {
      wx.showToast({ title: '该规格已下架', icon: 'none' })
      return
    }
    this.setData({ activeSkuId: sku.sku_id })
    this.refreshSkuState(sku.sku_id)
  },

  onBuy() {
    if (!this.data.buyable) {
      // 零库存 / 下架一律拦住，文案说明原因而不是静默失败
      wx.showToast({ title: '零库存暂不可下单', icon: 'none' })
      return
    }
    wx.showModal({
      title: MOCK_TRADE_PREFIX + '加购成功',
      content: '当前为体验版，不会产生真实订单与支付。购物车与下单流程在第 6—7 周开发。',
      showCancel: false,
      confirmText: '知道了'
    })
  },

  onBackHome() {
    wx.switchTab({ url: '/pages/index/index' })
  }
})
