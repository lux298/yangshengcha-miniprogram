/**
 * 我的（Tab 5）
 *
 * 入口包括模拟订单查询（本地存储）、演示控制台、当前数据源和验收信息。
 * 这样评审时不用记参数，点一下就能切换着看，满足"可重复演示"的要求。
 */
const { DISCLAIMER } = require('../../utils/constants')
const { USE_CLOUD, CLOUD_ENV_ID } = require('../../config/env')
const { listOrders, resetDemoOrders, isCloudReady } = require('../../services/order')
const { getCartCount } = require('../../services/cart')

Page({
  data: {
    version: 'v1.3.0-experience',
    dataSourceText: '',
    cloudEnvText: '',
    orderCount: 0,
    cartCount: 0,
    pendingPayCount: 0,
    pendingShipCount: 0,
    cloudMode: false,
    disclaimer: DISCLAIMER,
    scenes: [
      { key: '', label: '默认（正常内容）', desc: '知识 2 条 + 推荐 2 款' },
      { key: 'loading', label: '加载中', desc: '骨架与呼吸点，2 秒内出内容' },
      { key: 'offline', label: '无网络', desc: '整页断网态 + 重新加载' },
      { key: 'emptyKnowledge', label: '知识为空', desc: '仅知识区块空态' },
      { key: 'emptyProducts', label: '商品为空', desc: '仅商品区块空态' }
    ]
  },

  onShow() {
    const app = getApp()
    const isCloud = app && app.globalData && app.globalData.dataSource === 'cloud'
    this.setData({
      dataSourceText: isCloud ? '云开发（云端数据）' : '本地 mock（演示数据）',
      cloudEnvText: USE_CLOUD ? CLOUD_ENV_ID : '未配置（config/env.js）',
      cartCount: getCartCount(),
      cloudMode: isCloudReady()
    })
    return this.refreshOrders()
  },

  async refreshOrders() {
    try {
      const orders = await listOrders()
      this.setData({
        orderCount: orders.length,
        pendingPayCount: orders.filter((item) => item.status === 'created').length,
        pendingShipCount: orders.filter((item) => item.status === 'paid').length
      })
    } catch (err) {
      this.setData({ orderCount: 0, pendingPayCount: 0, pendingShipCount: 0 })
    }
  },

  onTapOrders() {
    wx.navigateTo({ url: '/pages/order/list' })
  },

  onTapCart() {
    wx.navigateTo({ url: '/pages/cart/index' })
  },

  onTapAdminOrders() {
    wx.navigateTo({ url: '/pages/admin/orders' })
  },

  onTapAdminCatalog() {
    wx.navigateTo({ url: '/pages/admin/catalog' })
  },

  onResetOrders() {
    wx.showModal({
      title: '重置本地演示订单',
      content: '将清除本机新增的模拟订单和支付记录，恢复 O001—O003 三条初始样例。',
      confirmText: '确认重置',
      success: (res) => {
        if (res.confirm) this.resetOrders()
      }
    })
  },

  async resetOrders() {
    try {
      await resetDemoOrders()
      await this.refreshOrders()
      wx.showToast({ title: '已恢复初始演示订单', icon: 'none' })
    } catch (err) {
      wx.showToast({ title: '重置失败，请重试', icon: 'none' })
    }
  },

  onTapScene(e) {
    const key = e.currentTarget.dataset.key
    const url = key ? '/pages/index/index?scene=' + key : '/pages/index/index'
    // 首页是 tab 页，switchTab 不能带参数，用 reLaunch 保证参数生效
    wx.reLaunch({ url: url })
  },

  onTapKnowledge() {
    wx.switchTab({ url: '/pages/knowledge/index' })
  },

  onTapAbout() {
    wx.showModal({
      title: '关于体验版',
      content:
        '这是一份体验版，用于演示「知识 → 选茶 → 商品 → 模拟下单 → 模拟支付 → 订单查询」。' +
        '订单与支付均为模拟，本地模式保存在当前设备、云端模式保存在云数据库，不提供疾病诊断与处方，也不产生真实交易。' +
        '内容来源与审核状态可在每条知识详情中查看。',
      showCancel: false,
      confirmText: '知道了'
    })
  },

  onTapHandover() {
    wx.showModal({
      title: '交接说明',
      content:
        '代码结构与文档见项目仓库 docs/ 目录。接手后先看 docs/01-环境搭建.md，' +
        '再改 config/env.js 里的云环境 ID。',
      showCancel: false,
      confirmText: '知道了'
    })
  }
})
