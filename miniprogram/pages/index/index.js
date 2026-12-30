/**
 * 首页
 *
 * 对应文档《4.4 首页区域说明》：品牌头 + 搜索 + Banner + 知识精选 + 症状词 + 场景选茶 + 推荐茶包 + 5 Tab
 * 对应文档《4.5 首页状态》：默认 / 加载中 / 无网络 / 知识为空 / 商品为空
 *
 * 状态机只有三个顶层状态：loading -> ready | offline
 * "知识为空 / 商品为空"是 ready 下的局部空态，不整页报错——这是刻意的，
 * 因为一块内容缺失不代表整页不可用。
 */
const { fetchHome } = require('../../services/home')
const { ENABLE_DEBUG_SCENE } = require('../../config/env')
const { DISCLAIMER } = require('../../utils/constants')

Page({
  data: {
    statusBarHeight: 20,
    navPaddingTop: 28,

    pageState: 'loading', // loading | ready | offline
    online: true,
    degraded: false, // 云端失败降级到本地数据
    dataSource: 'mock',
    debugScene: '',

    banner: null,
    knowledge: [],
    symptoms: [],
    scenes: [],
    products: [],

    knowledgeEmpty: false,
    productsEmpty: false,

    disclaimer: DISCLAIMER
  },

  onLoad(options) {
    const app = getApp()
    const statusBarHeight = (app && app.globalData && app.globalData.statusBarHeight) || 20

    // 演示状态：?scene=loading|offline|emptyKnowledge|emptyProducts|emptyAll
    const debugScene = ENABLE_DEBUG_SCENE && options && options.scene ? options.scene : ''

    this.setData({
      statusBarHeight: statusBarHeight,
      navPaddingTop: statusBarHeight + 8,
      debugScene: debugScene
    })

    if (debugScene === 'loading') {
      // 停在加载态，用于给评审/录屏展示"加载中不超过 2 秒"的表现；下拉刷新可恢复
      this.setData({ pageState: 'loading' })
      return
    }
    if (debugScene === 'offline') {
      this.setData({ pageState: 'offline', online: false })
      return
    }

    this.loadHome()
  },

  onPullDownRefresh() {
    this.loadHome().then(() => {
      wx.stopPullDownRefresh()
    })
  },

  onShareAppMessage() {
    return {
      title: '养生茶 · 先了解，再选茶',
      path: '/pages/index/index'
    }
  },

  /**
   * 取首页数据。三种结果：ready / offline（无网且无缓存）/ ready + degraded
   */
  async loadHome() {
    this.setData({ pageState: 'loading' })

    let res
    try {
      res = await fetchHome({ forceMock: false })
    } catch (err) {
      console.error('[index] 取数异常', err)
      this.setData({ pageState: 'offline', online: false })
      return
    }

    // 云端模式 + 断网 + 无可用数据 -> 整页断网态
    const noData = !res.data.knowledge.length && !res.data.products.length
    if (!res.online && noData) {
      this.setData({ pageState: 'offline', online: false, degraded: res.degraded })
      return
    }

    const knowledge = this.applyScene(res.data.knowledge, 'knowledge')
    const products = this.applyScene(res.data.products, 'products')

    this.setData({
      pageState: 'ready',
      online: res.online,
      degraded: res.degraded,
      dataSource: res.dataSource,
      banner: res.data.banner,
      symptoms: res.data.symptoms,
      scenes: res.data.scenes,
      knowledge: knowledge,
      products: products,
      knowledgeEmpty: knowledge.length === 0,
      productsEmpty: products.length === 0
    })
  },

  /** 演示空态：按 scene 参数裁掉对应区块 */
  applyScene(list, kind) {
    const scene = this.data.debugScene
    if (scene === 'emptyAll') return []
    if (scene === 'emptyKnowledge' && kind === 'knowledge') return []
    if (scene === 'emptyProducts' && kind === 'products') return []
    return list || []
  },

  onRetry() {
    this.setData({ debugScene: '' })
    this.loadHome()
  },

  /* ---------------- 交互：4 个入口 + 商品卡 ---------------- */

  onTapSearch() {
    wx.navigateTo({ url: '/pages/search/index' })
  },

  onTapBannerPrimary() {
    // Banner 主按钮：看知识（tab 页，必须用 switchTab）
    wx.switchTab({ url: '/pages/knowledge/index' })
  },

  onTapBannerSecondary() {
    wx.switchTab({ url: '/pages/tea/index' })
  },

  onTapQa() {
    wx.navigateTo({ url: '/pages/qa/index' })
  },

  onTapKnowledge(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: '/pages/knowledge/detail?id=' + id })
  },

  onTapSymptom(e) {
    const keyword = e.currentTarget.dataset.kw
    // 症状词只做科普检索，页面上不会有"可能是什么病"这类判断
    wx.navigateTo({ url: '/pages/symptom/index?keyword=' + encodeURIComponent(keyword) })
  },

  onTapScene(e) {
    const key = e.currentTarget.dataset.key
    const label = e.currentTarget.dataset.label
    // switchTab 不支持 query，用 globalData 传递筛选条件，选茶页 onShow 消费后清空
    const app = getApp()
    app.globalData.teaFilter = { scene: key, sceneLabel: label }
    wx.switchTab({ url: '/pages/tea/index' })
  },

  onTapProduct(e) {
    const product = e.detail.product
    if (!product) return
    wx.navigateTo({ url: '/pages/product/detail?id=' + product.product_id })
  },

  goKnowledgeList() {
    wx.switchTab({ url: '/pages/knowledge/index' })
  },

  goTeaList() {
    wx.switchTab({ url: '/pages/tea/index' })
  }
})
