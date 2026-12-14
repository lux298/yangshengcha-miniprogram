/**
 * 选茶页（Tab 3）· 第 4 周版本
 *
 * 四维组合筛选：场景 / 口味 / 原料 / 有无茶叶。
 * 维度内单选（再点一次取消），维度间取交集。
 *
 * 展示主体从商品列表切换为配方卡：点卡片进配方详情页（配料/冲泡/禁忌/来源），
 * 每张卡给出推荐理由（只引用实际标签，不暗示功效）。
 * 无匹配时复用 state-view 空态并给一键重置。
 *
 * 首页跳过来时通过 app.globalData.teaFilter 传参（switchTab 不支持 query）。
 */
const { listRecipes, listProducts } = require('../../services/catalog')
const { DISCLAIMER, TASTE_TAG_TEXT } = require('../../utils/constants')

// 首页场景 key -> 配方 scene 字段
const SCENE_MAP = {
  office: '办公室',
  after_meal: '饭后',
  late_night: '睡前',
  season: '换季'
}

const SCENE_OPTIONS = ['换季', '办公室', '饭后', '睡前']

const TEA_OPTIONS = [
  { key: 'no', label: '不含茶叶' },
  { key: 'yes', label: '含茶叶' }
]

const EMPTY_ACTIVE = { scene: '', taste: '', material: '', tea: '' }

Page({
  data: {
    sceneOptions: SCENE_OPTIONS,
    tasteOptions: [],
    materialOptions: [],
    teaOptions: TEA_OPTIONS,
    active: Object.assign({}, EMPTY_ACTIVE),
    conditions: [],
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
      const active = Object.assign({}, EMPTY_ACTIVE)
      active.scene = SCENE_MAP[filter.scene] || ''
      this.setData({ active: active })
      this.applyFilter()
    }
  },

  async loadData() {
    this.setData({ loading: true })
    const [rRes, pRes] = await Promise.all([listRecipes(), listProducts()])
    const productMap = {}
    pRes.list.forEach((p) => {
      productMap[p.product_id] = p
    })
    const all = rRes.list.map((r) => {
      const linked = (r.linked_product_ids || [])
        .map((id) => productMap[id])
        .filter(Boolean)
        .map((p) => ({ product_id: p.product_id, name: p.name }))
      return Object.assign({}, r, { linked_products: linked })
    })
    // 原料选项取全部配方 material_tags 的并集，保持出现顺序
    const materials = []
    all.forEach((r) => {
      ;(r.material_tags || []).forEach((m) => {
        if (materials.indexOf(m) === -1) materials.push(m)
      })
    })
    const tasteOptions = Object.keys(TASTE_TAG_TEXT).map((k) => ({
      key: k,
      label: TASTE_TAG_TEXT[k]
    }))
    this.setData({
      loading: false,
      all: all,
      materialOptions: materials,
      tasteOptions: tasteOptions
    })
    this.applyFilter()
  },

  applyFilter() {
    const active = this.data.active
    const list = this.data.all
      .filter((r) => {
        if (active.scene && r.scene !== active.scene) return false
        if (active.taste && (r.taste_tags || []).indexOf(active.taste) === -1) return false
        if (active.material && (r.material_tags || []).indexOf(active.material) === -1) return false
        if (active.tea === 'yes' && !r.has_tea) return false
        if (active.tea === 'no' && r.has_tea) return false
        return true
      })
      .map((r) => Object.assign({}, r, { reason: this.buildReason(r) }))
    this.setData({ list: list, conditions: this.buildConditions() })
  },

  // 推荐理由只引用实际标签，不描述功效（验收第 5 条）：
  // 有筛选条件时拼装命中条件；无筛选时说明口感与场景（第一周文档 2.6）
  buildReason(r) {
    const active = this.data.active
    const parts = []
    if (active.scene) parts.push(active.scene)
    if (active.taste) parts.push(TASTE_TAG_TEXT[active.taste])
    if (active.material) parts.push('含' + active.material)
    if (active.tea === 'yes') parts.push('含茶叶')
    if (active.tea === 'no') parts.push('不含茶叶')
    if (parts.length) return '符合你的选择：' + parts.join(' · ')
    return '口感' + r.taste + ' · 适合' + r.scene
  },

  buildConditions() {
    const active = this.data.active
    const list = []
    if (active.scene) list.push({ dim: 'scene', label: active.scene })
    if (active.taste) list.push({ dim: 'taste', label: TASTE_TAG_TEXT[active.taste] })
    if (active.material) list.push({ dim: 'material', label: active.material })
    if (active.tea) {
      const opt = TEA_OPTIONS.find((o) => o.key === active.tea)
      list.push({ dim: 'tea', label: opt ? opt.label : '' })
    }
    return list
  },

  toggleDim(dim, value) {
    const active = Object.assign({}, this.data.active)
    active[dim] = active[dim] === value ? '' : value
    this.setData({ active: active })
    this.applyFilter()
  },

  onTapScene(e) {
    this.toggleDim('scene', e.currentTarget.dataset.value)
  },

  onTapTaste(e) {
    this.toggleDim('taste', e.currentTarget.dataset.value)
  },

  onTapMaterial(e) {
    this.toggleDim('material', e.currentTarget.dataset.value)
  },

  onTapTea(e) {
    this.toggleDim('tea', e.currentTarget.dataset.value)
  },

  onRemoveCondition(e) {
    const active = Object.assign({}, this.data.active)
    active[e.currentTarget.dataset.dim] = ''
    this.setData({ active: active })
    this.applyFilter()
  },

  onReset() {
    this.setData({ active: Object.assign({}, EMPTY_ACTIVE) })
    this.applyFilter()
  },

  onTapCard(e) {
    wx.navigateTo({ url: '/pages/recipe/detail?id=' + e.currentTarget.dataset.id })
  },

  onTapProduct(e) {
    wx.navigateTo({ url: '/pages/product/detail?id=' + e.currentTarget.dataset.id })
  }
})
