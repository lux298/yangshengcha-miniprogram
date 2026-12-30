/**
 * 知识列表页（Tab 2）
 * 只展示已发布内容；分类筛选在前端完成，V1 数据量小（6 条）不值得上分页。
 */
const { listKnowledge } = require('../../services/catalog')
const { DISCLAIMER } = require('../../utils/constants')

const CATEGORIES = [
  { key: 'all', label: '全部' },
  { key: 'tea', label: '茶类' },
  { key: 'recipe', label: '配方' },
  { key: 'scene', label: '场景' },
  { key: 'myth', label: '误区' }
]

Page({
  data: {
    categories: CATEGORIES,
    activeCat: 'all',
    all: [],
    list: [],
    loading: true,
    error: false,
    disclaimer: DISCLAIMER
  },

  onLoad() {
    this.loadData()
  },

  onPullDownRefresh() {
    this.loadData().then(() => wx.stopPullDownRefresh())
  },

  async loadData() {
    this.setData({ loading: true, error: false })
    try {
      const res = await listKnowledge()
      this.setData({ all: res.list, loading: false })
      this.filter(this.data.activeCat)
    } catch (err) {
      console.error('[knowledge] 加载失败', err)
      this.setData({ loading: false, error: true })
    }
  },

  onTapCat(e) {
    const key = e.currentTarget.dataset.key
    this.setData({ activeCat: key })
    this.filter(key)
  },

  filter(cat) {
    const all = this.data.all
    const list = cat === 'all' ? all : all.filter((k) => k.category === cat)
    this.setData({ list: list })
  },

  onTapItem(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: '/pages/knowledge/detail?id=' + id })
  },

  onRetry() {
    this.loadData()
  }
})
