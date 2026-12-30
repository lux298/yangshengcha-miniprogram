const { listOrders } = require('../../services/order')
const { fenToYuan, formatDateTime, orderStatusText } = require('../../utils/format')
const { DISCLAIMER } = require('../../utils/constants')

const PAGE_SIZE = 5
const FILTERS = [
  { key: 'all', label: '全部' },
  { key: 'created', label: '待支付' },
  { key: 'paid', label: '待发货' },
  { key: 'shipped', label: '已发货' },
  { key: 'completed', label: '已完成' },
  { key: 'refunding', label: '售后中' },
  { key: 'refunded', label: '已退款' },
  { key: 'closed', label: '已关闭' }
]

const STATUS_HINT = {
  created: '等待模拟支付，可继续完成演示',
  paid: '模拟支付成功，等待演示后台发货',
  shipped: '模拟订单已发货',
  completed: '模拟订单已完成',
  closed: '模拟订单已取消或关闭',
  refunding: '模拟售后申请等待演示后台处理',
  refunded: '模拟退款已完成'
}

function decorateOrder(order) {
  const items = order.items || []
  const first = items[0] || { name: '商品信息缺失', specs: '', quantity: 0 }
  const totalQuantity = items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0)
  return Object.assign({}, order, {
    status_text: orderStatusText(order.status),
    status_hint: STATUS_HINT[order.status] || '',
    created_text: formatDateTime(order.created_at),
    first: first,
    more_count: Math.max(0, items.length - 1),
    total_quantity: totalQuantity,
    amount_text: fenToYuan(order.payable_amount_cents)
  })
}

Page({
  data: {
    filters: FILTERS,
    activeFilter: 'all',
    query: '',
    appliedQuery: '',
    all: [],
    list: [],
    total: 0,
    totalPages: 1,
    page: 1,
    hasPrev: false,
    hasNext: false,
    loading: true,
    error: false,
    emptyTitle: '暂无相关模拟订单',
    emptyDesc: '去商城选择商品，体验模拟下单与支付',
    emptyActionText: '去商城',
    disclaimer: DISCLAIMER
  },

  onShow() {
    return this.loadOrders()
  },

  async loadOrders() {
    this.setData({ loading: true, error: false })
    try {
      const orders = await listOrders()
      this.setData({ all: orders.map(decorateOrder), loading: false })
      this.applyFilter(true)
    } catch (err) {
      this.setData({ loading: false, error: true, all: [], list: [], total: 0, totalPages: 1 })
    }
  },

  applyFilter(resetPage) {
    const activeFilter = this.data.activeFilter
    const keyword = String(this.data.appliedQuery || '').trim().toUpperCase()
    let filtered = this.data.all
    if (activeFilter !== 'all') filtered = filtered.filter((item) => item.status === activeFilter)
    if (keyword) filtered = filtered.filter((item) => String(item.order_id || '').toUpperCase().indexOf(keyword) >= 0)
    const total = filtered.length
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))
    let page = resetPage ? 1 : this.data.page
    page = Math.min(Math.max(1, page), totalPages)
    const start = (page - 1) * PAGE_SIZE
    const searchMode = activeFilter !== 'all' || !!keyword
    this.setData({
      list: filtered.slice(start, start + PAGE_SIZE),
      total: total,
      totalPages: totalPages,
      page: page,
      hasPrev: page > 1,
      hasNext: page < totalPages,
      emptyTitle: searchMode ? '没有匹配的模拟订单' : '暂无相关模拟订单',
      emptyDesc: searchMode ? '换个订单号或筛选条件再试试' : '去商城选择商品，体验模拟下单与支付',
      emptyActionText: searchMode ? '' : '去商城'
    })
  },

  onTapFilter(e) {
    this.setData({ activeFilter: e.currentTarget.dataset.key || 'all' })
    this.applyFilter(true)
  },

  onSearchInput(e) {
    this.setData({ query: e.detail.value })
  },

  onConfirmSearch() {
    this.setData({ appliedQuery: String(this.data.query || '').trim() })
    this.applyFilter(true)
  },

  onClearSearch() {
    this.setData({ query: '', appliedQuery: '' })
    this.applyFilter(true)
  },

  onPrevPage() {
    if (!this.data.hasPrev) return
    this.setData({ page: this.data.page - 1 })
    this.applyFilter(false)
  },

  onNextPage() {
    if (!this.data.hasNext) return
    this.setData({ page: this.data.page + 1 })
    this.applyFilter(false)
  },

  onTapOrder(e) {
    const id = e.currentTarget.dataset.id
    if (!id) return
    wx.navigateTo({ url: '/pages/order/detail?id=' + id })
  },

  onRetry() {
    return this.loadOrders()
  },

  onGoShop() {
    wx.switchTab({ url: '/pages/shop/index' })
  }
})
