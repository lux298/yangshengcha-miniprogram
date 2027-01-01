/**
 * 商品详情页
 *
 * 首页验收要求入口可点，且第 6 条要求「SKU 切换正确、价格库存与后台一致、零库存阻止下单」，
 * 这里把 SKU 切换、零库存拦截和模拟下单入口做完整；下单确认在 pages/order/confirm。
 *
 * 所有交易相关文案带「模拟」前缀（验收第 10 条）。
 */
const { getProduct } = require('../../services/catalog')
const { addToCart, getCartCount } = require('../../services/cart')
const { fenToYuan, stockText, canBuy } = require('../../utils/format')
const { DISCLAIMER, MOCK_TRADE_PREFIX } = require('../../utils/constants')
const { buildPriceBreakdown } = require('../../utils/product-pricing')

Page({
  data: {
    loading: true,
    notFound: false,
    product: null,
    skus: [],
    ingredientsText: '',
    activeSkuId: '',
    priceText: '0.00',
    priceLabel: '整盒价',
    packageCountText: '待核实',
    singlePackWeightText: '待核实',
    perBrewPriceText: '待核实',
    pricingNote: '',
    stockText: '',
    buyable: false,
    buyText: '',
    cartCount: 0,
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

  onShow() {
    this.setData({ cartCount: getCartCount() })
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
      package_count: s.package_count,
      package_unit: s.package_unit,
      single_pack_weight_g: s.single_pack_weight_g,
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
    const sourceSku =
      ((this.data.product && this.data.product.skus) || []).find((item) => item.sku_id === skuId) ||
      sku
    const pricing = buildPriceBreakdown(this.data.product, sourceSku)
    const buyable = canBuy(product)
    this.setData({
      priceText: sku.price_text,
      priceLabel: pricing.box_price_label,
      packageCountText: pricing.package_count_text,
      singlePackWeightText: pricing.single_pack_weight_text,
      perBrewPriceText: pricing.per_brew_price_text,
      pricingNote: pricing.pricing_note,
      stockText: sku.status !== 'on_sale' ? '已下架' : stockText(sku.stock, sku.status),
      buyable: buyable,
      buyText: buyable ? MOCK_TRADE_PREFIX + '下单' : (sku.status !== 'on_sale' ? '已下架' : '补货中')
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
    const product = this.data.product
    const skuId = this.data.activeSkuId
    if (!product || !skuId) return
    wx.navigateTo({
      url:
        '/pages/order/confirm?mode=direct&product_id=' +
        product.product_id +
        '&sku_id=' +
        encodeURIComponent(skuId)
    })
  },

  async onAddCart() {
    if (!this.data.buyable) {
      wx.showToast({ title: '零库存暂不可加入购物车', icon: 'none' })
      return
    }
    const product = this.data.product
    const skuId = this.data.activeSkuId
    if (!product || !skuId) return
    try {
      const count = await addToCart({
        product_id: product.product_id,
        sku_id: skuId,
        quantity: 1
      })
      this.setData({ cartCount: count })
      wx.showToast({ title: '已加入模拟购物车', icon: 'none' })
    } catch (err) {
      wx.showToast({ title: (err && err.message) || '加入购物车失败', icon: 'none' })
    }
  },

  onGoCart() {
    wx.navigateTo({ url: '/pages/cart/index' })
  },

  onTapRecipe() {
    const product = this.data.product
    if (!product || !product.recipe_id) return
    wx.navigateTo({ url: '/pages/recipe/detail?id=' + product.recipe_id })
  },

  onBackHome() {
    wx.switchTab({ url: '/pages/index/index' })
  }
})
