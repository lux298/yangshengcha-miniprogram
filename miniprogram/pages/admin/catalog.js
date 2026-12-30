const { listProducts } = require('../../services/catalog')
const { updateSku } = require('../../services/order')
const { fenToYuan } = require('../../utils/format')
const { DISCLAIMER } = require('../../utils/constants')
const { FREE_SHIPPING_THRESHOLD_CENTS } = require('../../utils/order-rules')

function flatten(products) {
  const rows = []
  ;(products || []).forEach((product) => {
    ;(product.skus || []).forEach((sku) => {
      rows.push({
        rowKey: sku.sku_id,
        product_id: product.product_id,
        sku_id: sku.sku_id,
        name: product.name,
        specs: sku.specs,
        cover_text: product.cover_text || (product.name || '茶').slice(0, 1),
        cover_tone: product.cover_tone || 'green',
        status_text: sku.status === 'on_sale' ? '在售' : '已下架',
        priceInput: fenToYuan(sku.price_cents),
        stockInput: String(sku.stock),
        savedText: '¥' + fenToYuan(sku.price_cents) + ' · 库存 ' + sku.stock
      })
    })
  })
  return rows
}

Page({
  data: {
    loading: true,
    error: false,
    rows: [],
    busySku: '',
    freeThresholdText: (FREE_SHIPPING_THRESHOLD_CENTS / 100).toFixed(2),
    disclaimer: DISCLAIMER
  },

  onShow() {
    return this.loadData()
  },

  async loadData() {
    this.setData({ loading: true, error: false })
    try {
      const res = await listProducts()
      this.setData({ loading: false, rows: flatten(res.list) })
    } catch (err) {
      this.setData({ loading: false, error: true, rows: [] })
    }
  },

  onInput(e) {
    const skuId = e.currentTarget.dataset.skuId
    const field = e.currentTarget.dataset.field
    const index = this.data.rows.findIndex((item) => item.sku_id === skuId)
    if (index < 0) return
    this.setData({ ['rows[' + index + '].' + field]: e.detail.value })
  },

  async onSave(e) {
    const skuId = e.currentTarget.dataset.skuId
    if (!skuId || this.data.busySku) return
    const row = this.data.rows.find((item) => item.sku_id === skuId)
    if (!row) return
    const priceYuan = Number(row.priceInput)
    const stock = Number(row.stockInput)
    if (!Number.isFinite(priceYuan) || priceYuan < 0) {
      wx.showToast({ title: '请输入正确的演示价格', icon: 'none' })
      return
    }
    if (!Number.isInteger(stock) || stock < 0) {
      wx.showToast({ title: '库存必须是非负整数', icon: 'none' })
      return
    }
    this.setData({ busySku: skuId })
    try {
      await updateSku(skuId, {
        price_cents: Math.round(priceYuan * 100),
        stock: stock
      })
      wx.showToast({ title: '演示价格/库存已更新', icon: 'none' })
      await this.loadData()
    } catch (err) {
      wx.showToast({ title: (err && err.message) || '保存失败', icon: 'none' })
    } finally {
      this.setData({ busySku: '' })
    }
  },

  onRetry() {
    return this.loadData()
  }
})
