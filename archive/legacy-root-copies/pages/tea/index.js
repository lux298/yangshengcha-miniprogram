/**
 * 选茶页（Tab 3）
 *
 * 第 4 周会做完整的口味 / 场景 / 原料 / 有无茶叶四维筛选与推荐理由。
 * 当前先把「按场景筛选 + 商品列表」跑通，让首页的场景标签点了有反馈。
 *
 * 首页跳过来时通过 app.globalData.teaFilter 传参（switchTab 不支持 query）。
 */
const { listProducts, listRecipes } = require('../../services/catalog')
const { DISCLAIMER } = require('../../utils/constants')

// 首页场景 key -> 配方 scene 字段
const SCENE_MAP = {
  office: { label: '办公室', recipeScene: '办公室' },
  after_meal: { label: '饭后一杯', recipeScene: '饭后' },
  late_night: { label: '熬夜后', recipeScene: '睡前' },
  season: { label: '换季', recipeScene: '换季' }
}

const FILTERS = [
  { key: 'all', label: '全部' },
  { key: 'office', label: '办公室' },
  { key: 'after_meal', label: '饭后一杯' },
  { key: 'late_night', label: '熬夜后' },
  { key: 'season', label: '换季' }
]

Page({
  data: {
    filters: FILTERS,
    activeScene: 'all',
    all: [],
    list: [],
    loading: true,
    disclaimer: DISCLAIMER
  },

  onLoad() {
    this.loadData()
  },

  onShow() {
    // 消费首页传来的场景筛选
    const app = getApp()
    const filter = app.globalData && app.globalData.teaFilter
    if (filter) {
      app.globalData.teaFilter = null
      const key = filter.scene || 'all'
      this.setData({ activeScene: key })
      this.applyFilter(key)
    }
  },

  async loadData() {
    this.setData({ loading: true })
    const [pRes, rRes] = await Promise.all([listProducts(), listRecipes()])
    const recipeMap = {}
    rRes.list.forEach((r) => {
      recipeMap[r.recipe_id] = r
    })
    // 把配方场景挂到商品上，用于场景筛选
    const all = pRes.list.map((p) => {
      const r = recipeMap[p.recipe_id] || {}
      return Object.assign({}, p, { recipe_scene: r.scene || '', recipe_taste: r.taste || '' })
    })
    this.setData({ loading: false, all: all })
    this.applyFilter(this.data.activeScene)
  },

  applyFilter(key) {
    const all = this.data.all
    if (key === 'all') {
      this.setData({ list: all })
      return
    }
    const conf = SCENE_MAP[key]
    const list = conf ? all.filter((p) => p.recipe_scene === conf.recipeScene) : all
    this.setData({ list: list })
  },

  onTapFilter(e) {
    const key = e.currentTarget.dataset.key
    this.setData({ activeScene: key })
    this.applyFilter(key)
  },

  onTapProduct(e) {
    wx.navigateTo({ url: '/pages/product/detail?id=' + e.detail.product.product_id })
  },

  onReset() {
    this.setData({ activeScene: 'all' })
    this.applyFilter('all')
  }
})
