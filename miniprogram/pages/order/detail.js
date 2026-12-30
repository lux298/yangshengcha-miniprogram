const {
  getOrder,
  payOrder,
  cancelOrder,
  applyAfterSale,
  makeRequestId
} = require('../../services/order')
const { fenToYuan, formatDateTime, orderStatusText } = require('../../utils/format')
const { DISCLAIMER, ORDER_STATUS, MOCK_TRADE_PREFIX } = require('../../utils/constants')

const STATUS_HINT = {
  created: '等待模拟支付。支付成功后进入待发货，失败可继续重试。',
  paid: '模拟支付成功，等待后续演示发货。',
  shipped: '模拟订单已发货，以下单号仅为演示。',
  completed: '模拟订单已完成。',
  closed: '模拟订单已关闭。',
  refunding: '模拟售后申请已提交，等待演示后台处理。',
  refunded: '模拟退款已完成，库存已按演示规则回补。'
}

const AFTER_SALE_STATUS_TEXT = {
  pending: '待处理',
  approved: '已同意退款',
  rejected: '已拒绝'
}

Page({
  data: {
    loading: true,
    notFound: false,
    orderId: '',
    order: null,
    statusText: '',
    statusHint: '',
    createdText: '',
    paidText: '',
    shippedText: '',
    completedText: '',
    closedText: '',
    items: [],
    addressText: '',
    totalQuantity: 0,
    subtotalText: '0.00',
    shippingText: '0.00',
    totalText: '0.00',
    trackingNo: '',
    canPay: false,
    canCancel: false,
    canApplyAfterSale: false,
    afterSale: null,
    paying: false,
    paymentFailure: null,
    attempts: [],
    showSuccessNotice: false,
    mockPrefix: MOCK_TRADE_PREFIX,
    disclaimer: DISCLAIMER
  },

  onLoad(options) {
    this._paying = false
    this.setData({ orderId: (options && options.id) || '' })
  },

  onShow() {
    if (!this.data.orderId) return Promise.resolve()
    return this.loadOrder()
  },

  async loadOrder() {
    this.setData({ loading: true, notFound: false, showSuccessNotice: false })
    try {
      const order = await getOrder(this.data.orderId)
      if (!order) {
        this.setData({ loading: false, notFound: true, order: null })
        return
      }
      this.applyOrder(order, false)
    } catch (err) {
      this.setData({ loading: false, notFound: true, order: null })
    }
  },

  applyOrder(order, showSuccessNotice) {
    const items = (order.items || []).map((item) =>
      Object.assign({}, item, {
        price_text: fenToYuan(item.price_cents),
        subtotal_text: fenToYuan(item.subtotal_cents)
      })
    )
    const totalQuantity = items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0)
    const address = order.address_snapshot || {}
    const addressText = [address.province, address.city, address.district, address.detail]
      .filter(Boolean)
      .join(' ')
    const failure = order.last_payment_failure
      ? {
          reason: order.last_payment_failure.reason || '模拟支付失败',
          failedText: formatDateTime(order.last_payment_failure.failed_at)
        }
      : null
    const attempts = (order.payment_attempts || [])
      .slice()
      .reverse()
      .map((item) =>
        Object.assign({}, item, {
          result_text: item.result === 'success' ? '模拟支付成功' : '模拟支付失败',
          at_text: formatDateTime(item.at)
        })
      )
    const after = order.after_sale
      ? {
          status_text: AFTER_SALE_STATUS_TEXT[order.after_sale.status] || '处理中',
          reason: order.after_sale.reason || '',
          appliedText: formatDateTime(order.after_sale.applied_at),
          resolvedText: formatDateTime(order.after_sale.resolved_at)
        }
      : null
    this.setData({
      loading: false,
      notFound: false,
      order: order,
      statusText: orderStatusText(order.status),
      statusHint: STATUS_HINT[order.status] || '',
      createdText: formatDateTime(order.created_at),
      paidText: formatDateTime(order.paid_at),
      shippedText: formatDateTime(order.shipped_at),
      completedText: formatDateTime(order.completed_at),
      closedText: formatDateTime(order.closed_at),
      items: items,
      addressText: addressText,
      totalQuantity: totalQuantity,
      subtotalText: fenToYuan(order.goods_amount_cents),
      shippingText: fenToYuan(order.shipping_fee_cents),
      totalText: fenToYuan(order.payable_amount_cents),
      trackingNo: order.tracking_no || '',
      canPay: order.status === ORDER_STATUS.CREATED,
      canCancel: order.status === ORDER_STATUS.CREATED,
      canApplyAfterSale:
        order.status === ORDER_STATUS.PAID ||
        order.status === ORDER_STATUS.SHIPPED ||
        order.status === ORDER_STATUS.COMPLETED,
      afterSale: after,
      paymentFailure: failure,
      attempts: attempts,
      showSuccessNotice: !!showSuccessNotice
    })
  },

  async pay(outcome) {
    if (this._paying || !this.data.canPay || !this.data.order) return null
    this._paying = true
    this.setData({ paying: true, showSuccessNotice: false })
    try {
      const res = await payOrder(this.data.orderId, {
        outcome: outcome,
        payment_request_id: makeRequestId('PAY')
      })
      const success = res.result === 'success'
      this.applyOrder(res.order, success)
      wx.showToast({
        title: success ? '模拟支付成功' : '模拟支付失败，仍待支付',
        icon: 'none'
      })
      return res
    } catch (err) {
      wx.showToast({
        title: (err && err.message) || '模拟支付失败，请重试',
        icon: 'none'
      })
      return null
    } finally {
      this._paying = false
      this.setData({ paying: false })
    }
  },

  onPaySuccess() {
    return this.pay('success')
  },

  onPayFail() {
    return this.pay('fail')
  },

  onCancelOrder() {
    if (!this.data.canCancel) return
    wx.showModal({
      title: '取消模拟订单',
      content: '取消后订单关闭并释放该订单预占的演示库存，确认继续？',
      confirmText: '确认取消',
      success: async (res) => {
        if (!res.confirm) return
        try {
          const result = await cancelOrder(this.data.orderId)
          this.applyOrder(result.order, false)
          wx.showToast({ title: '模拟订单已取消', icon: 'none' })
        } catch (err) {
          wx.showToast({ title: (err && err.message) || '取消失败', icon: 'none' })
        }
      }
    })
  },

  onApplyAfterSale() {
    if (!this.data.canApplyAfterSale) return
    wx.showModal({
      title: '申请模拟售后',
      editable: true,
      placeholderText: '请输入模拟售后原因（最多100字）',
      confirmText: '提交申请',
      success: async (res) => {
        if (!res.confirm) return
        const reason = String(res.content || '').trim() || '不想要了（演示原因）'
        try {
          const result = await applyAfterSale(this.data.orderId, reason)
          this.applyOrder(result.order, false)
          wx.showToast({ title: result.duplicate ? '售后申请已存在' : '模拟售后已申请', icon: 'none' })
        } catch (err) {
          wx.showToast({ title: (err && err.message) || '申请售后失败', icon: 'none' })
        }
      }
    })
  },

  onTapProduct(e) {
    const id = e.currentTarget.dataset.id
    if (!id) return
    wx.navigateTo({ url: '/pages/product/detail?id=' + id })
  },

  onGoOrders() {
    wx.redirectTo({ url: '/pages/order/list' })
  }
})
