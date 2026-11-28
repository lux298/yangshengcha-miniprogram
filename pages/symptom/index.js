/**
 * 症状词科普页（合规重点页）
 *
 * 设计约束（2.3 产品原则 / 3.4 第 4 条）：
 *   - 不判断体质、不推断疾病、不给处方或用药建议
 *   - 只做三件事：解释这个说法是什么、可以先做什么、什么情况该就医
 *   - 页面必须常驻出现「不诊断、不替代医生」
 *
 * 因此本页没有"可能是什么病""推荐吃什么"这类内容，也没有任何商品推荐位。
 * 这是刻意的：一旦在症状页挂商品，等于变相暗示疗效。
 */
const { getSymptom, getKnowledge } = require('../../services/catalog')
const { DISCLAIMER } = require('../../utils/constants')

Page({
  data: {
    keyword: '',
    loading: true,
    detail: null,
    relatedKnowledge: [],
    disclaimer: DISCLAIMER
  },

  onLoad(options) {
    const keyword = options && options.keyword ? decodeURIComponent(options.keyword) : ''
    this.setData({ keyword: keyword })
    wx.setNavigationBarTitle({ title: keyword ? keyword + ' · 科普' : '症状词科普' })
    this.loadDetail(keyword)
  },

  async loadDetail(keyword) {
    if (!keyword) {
      this.setData({ loading: false })
      return
    }
    const res = await getSymptom(keyword)
    if (!res.detail) {
      this.setData({ loading: false })
      return
    }
    this.setData({ loading: false, detail: res.detail })
    this.loadRelated(res.detail.related_knowledge_ids || [])
  },

  async loadRelated(ids) {
    if (!ids.length) return
    const picked = []
    for (let i = 0; i < ids.length; i++) {
      const res = await getKnowledge(ids[i])
      if (res.detail) {
        picked.push({ id: res.detail.id, title: res.detail.title, summary: res.detail.summary })
      }
    }
    this.setData({ relatedKnowledge: picked })
  },

  onTapKnowledge(e) {
    wx.navigateTo({ url: '/pages/knowledge/detail?id=' + e.currentTarget.dataset.id })
  },

  onGoSearch() {
    wx.navigateTo({ url: '/pages/search/index' })
  },

  onBackHome() {
    wx.switchTab({ url: '/pages/index/index' })
  }
})
