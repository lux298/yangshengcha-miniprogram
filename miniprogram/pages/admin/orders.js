const {
  adminListOrders,
  shipOrder,
  completeOrder,
  resolveAfterSale
} = require('../../services/order')
const { fenToYuan, formatDateTime, orderStatusText } = require('../../utils/format')
const { DISCLAIMER } = require('../../utils/constants')

const AFTER_SALE_TEXT = { pending: '待处理', approved: '已同意退款', rejected: '已拒绝' }

function decorate(order) {
  const items = order.items || []
  return Object.assign({}, order, {
    status_text: orderStatusText(order.status),
    created_text: formatDateTime(order.created_at),
    total_text: fenToYuan(order.payable_amount_cents),
    goods_text: fenToYuan(order.goods_amount_cents),
    shipping_text: fenToYuan(order.shipping_fee_cents),
    first_item: items[0] || { name: '商品信息缺失' },
    more_count: Math.max(0, items.length - 1),
    trackingDraft: order.tracking_no || '',
    after_sale_text: order.after_sale ? AFTER_SALE_TEXT[order.after_sale.status] || '处理中' : ''
  })
}

Page({
  data: {
    loading: true,
    error: false,
    orders: [],
    busyId: '',
    disclaimer: DISCLAIMER
  },

  onShow() {
    return this.loadOrders()
  },

  async loadOrders() {
    this.setData({ loading: true, error: false })
    try {
      const orders = await adminListOrders()
      this.setData({ loading: false, orders: orders.map(decorate) })
    } catch (err) {
      this.setData({ loading: false, error: true, orders: [] })
    }
  },

  onTrackingInput(e) {
    const id = e.currentTarget.dataset.id
    const index = this.data.orders.findIndex((item) => item.order_id === id)
    if (index < 0) return
    this.setData({ ['orders[' + index + '].trackingDraft']: e.detail.value })
  },

  async onShip(e) {
    const id = e.currentTarget.dataset.id
    if (this.data.busyId) return
    const order = this.data.orders.find((item) => item.order_id === id)
    if (!order) return
    this.setData({ busyId: id })
    try {
      await shipOrder(id, order.trackingDraft)
      wx.showToast({ title: '模拟发货完成', icon: 'none' })
      await this.loadOrders()
    } catch (err) {
      wx.showToast({ title: (err && err.message) || '模拟发货失败', icon: 'none' })
    } finally {
      this.setData({ busyId: '' })
    }
  },

  onComplete(e) {
    const id = e.currentTarget.dataset.id
    if (!id || this.data.busyId) return
    wx.showModal({
      title: '确认模拟收货',
      content: '将把该已发货订单标记为已完成，仅用于演示。',
      success: async (res) => {
        if (!res.confirm) return
        this.setData({ busyId: id })
        try {
          await completeOrder(id)
          wx.showToast({ title: '模拟订单已完成', icon: 'none' })
          await this.loadOrders()
        } catch (err) {
          wx.showToast({ title: (err && err.message) || '操作失败', icon: 'none' })
        } finally {
          this.setData({ busyId: '' })
        }
      }
    })
  },

  onResolveAfterSale(e) {
    const id = e.currentTarget.dataset.id
    const approve = e.currentTarget.dataset.approve === '1'
    if (!id || this.data.busyId) return
    wx.showModal({
      title: approve ? '同意模拟退款' : '拒绝模拟售后',
      content: approve
        ? '同意后订单变为已退款，并按演示规则回补该订单预占的库存。'
        : '拒绝后订单恢复到申请售后前的状态。',
      confirmText: approve ? '同意退款' : '确认拒绝',
      success: async (res) => {
        if (!res.confirm) return
        this.setData({ busyId: id })
        try {
          await resolveAfterSale(id, approve)
          wx.showToast({ title: approve ? '模拟退款完成' : '售后已拒绝', icon: 'none' })
          await this.loadOrders()
        } catch (err) {
          wx.showToast({ title: (err && err.message) || '操作失败', icon: 'none' })
        } finally {
          this.setData({ busyId: '' })
        }
      }
    })
  },

  onViewOrder(e) {
    const id = e.currentTarget.dataset.id
    if (id) wx.navigateTo({ url: '/pages/order/detail?id=' + id })
  },

  onRetry() {
    return this.loadOrders()
  }
})
