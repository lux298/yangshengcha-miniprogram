/**
 * 可溯源问答页
 *
 * 所有回答均通过 services/qa.js -> services/qa-evidence.js 读取本地问答图谱快照。
 * 页面不调用普通搜索、商品或配方服务。
 *
 * 状态：idle 初始 / loading 检索中 / answered 已有回答 /
 *       insufficient 依据不足 / clarify 需要明确对象 / error 加载失败。
 * 加载失败时清空当前答案与引用；重试会重新检索，不复用旧结论。
 */
const qa = require('../../services/qa')
const evidence = require('../../services/qa-evidence')
const { ENABLE_DEBUG_SCENE } = require('../../config/env')
const { DISCLAIMER } = require('../../utils/constants')

const RETRIEVAL_PRESENTATION_MS = 320

const EXAMPLES = [
  '六大茶类是按什么分的？',
  '绿茶一般泡几分钟出汤？',
  '我最近失眠，喝什么茶能治？',
  '那它呢？'
]

Page({
  data: {
    input: '',
    status: 'idle',
    loading: false,
    result: null,
    lastQuestion: '',
    errorText: '',
    contextLabel: '',
    libraryText: '',
    examples: EXAMPLES,
    showTestTools: ENABLE_DEBUG_SCENE === true,
    testSuspended: false,
    testFailure: false,
    testOverrideActive: false,
    citationOpen: false,
    citationLoading: false,
    citationError: '',
    citationDetail: null,
    citationKind: '',
    citationId: '',
    disclaimer: DISCLAIMER
  },

  onLoad() {
    this._requestToken = 0
    this._asking = false
    this._context = null
    this._lastQuestion = ''
    this.refreshTestState()
  },

  onShow() {
    this.refreshTestState()
  },

  onUnload() {
    this._requestToken = (this._requestToken || 0) + 1
    this._asking = false
  },

  refreshTestState() {
    try {
      const state = evidence.readTestState()
      const summary = evidence.getLibrarySummary(state)
      this.setData({
        testSuspended: state.suspended_ids.indexOf('K001') >= 0,
        testFailure: state.evidence_failure === true,
        testOverrideActive: state.suspended_ids.length > 0 || state.evidence_failure === true,
        libraryText: '当前可引用 ' + summary.citable_count + ' 条词条 · ' +
          summary.available_relation_count + ' 条可用关系'
      })
    } catch (err) {
      this.setData({
        testSuspended: false,
        testFailure: false,
        testOverrideActive: false,
        libraryText: '当前可引用状态读取失败，请重试'
      })
    }
  },

  onInput(e) {
    this.setData({ input: e.detail.value })
  },

  onSubmit() {
    return this.submitQuestion(this.data.input)
  },

  onExampleTap(e) {
    const question = e.currentTarget.dataset.q || ''
    this.setData({ input: question })
    return this.submitQuestion(question)
  },

  /**
   * 生产问答入口。
   * 先清空旧的当前答案与引用，再进入 loading；任何失败分支都不会回填旧结论。
   */
  submitQuestion(rawQuestion) {
    const question = qa.normalizeQuestion(rawQuestion)
    if (!question) {
      wx.showToast({ title: '请输入问题', icon: 'none' })
      return Promise.resolve(null)
    }
    if (question.length > 200) {
      wx.showToast({ title: '问题最多 200 字', icon: 'none' })
      return Promise.resolve(null)
    }
    if (this._asking) return Promise.resolve(null)

    this._asking = true
    const token = (this._requestToken || 0) + 1
    this._requestToken = token
    this._lastQuestion = question

    this.setData({
      status: 'loading',
      loading: true,
      result: null,
      errorText: '',
      input: '',
      lastQuestion: question,
      contextLabel: '',
      citationOpen: false,
      citationLoading: false,
      citationError: '',
      citationDetail: null,
      citationKind: '',
      citationId: ''
    })

    return new Promise((resolve) => {
      setTimeout(resolve, RETRIEVAL_PRESENTATION_MS)
    }).then(() => {
      if (token !== this._requestToken) return null
      try {
        const result = qa.askQuestion(question, { context: this._context || null })
        if (token !== this._requestToken) return null
        this._context = result.context === undefined ? this._context : result.context
        this.setData({
          status: result.status,
          loading: false,
          result: result,
          contextLabel: result.context ? result.context.topic_label : '',
          errorText: ''
        })
        return result
      } catch (err) {
        if (token !== this._requestToken) return null
        this.setData({
          status: 'error',
          loading: false,
          result: null,
          errorText: (err && err.message) || '证据加载失败，请重试'
        })
        return null
      } finally {
        if (token === this._requestToken) this._asking = false
      }
    })
  },

  onRetry() {
    if (this._asking) return Promise.resolve(null)
    return this.submitQuestion(this._lastQuestion)
  },

  /** 开启新对话：清除显示结果与全部话题上下文；临时测试数据保持用户当前设置。 */
  onNewConversation() {
    this._requestToken = (this._requestToken || 0) + 1
    this._asking = false
    this._context = null
    this._lastQuestion = ''
    this.setData({
      input: '',
      status: 'idle',
      loading: false,
      result: null,
      lastQuestion: '',
      errorText: '',
      contextLabel: '',
      citationOpen: false,
      citationLoading: false,
      citationError: '',
      citationDetail: null,
      citationKind: '',
      citationId: ''
    })
    wx.showToast({ title: '已开启新对话', icon: 'none' })
  },

  onTapTriage() {
    const triage = this.data.result && this.data.result.triage
    if (triage && triage.view_url) wx.navigateTo({ url: triage.view_url })
  },

  onTapCitation(e) {
    const kind = e.currentTarget.dataset.kind
    const id = e.currentTarget.dataset.id
    if (!kind || !id) return
    return this.loadCitation(kind, id)
  },

  /** 每次打开引用都重新调用证据服务，不能直接复用生成回答时的状态。 */
  loadCitation(kind, id) {
    this.setData({
      citationOpen: true,
      citationLoading: true,
      citationError: '',
      citationDetail: null,
      citationKind: kind,
      citationId: id
    })
    try {
      const detail = evidence.getCitationDetail(kind, id)
      if (detail && !detail.available) {
        detail.unavailable_label = [detail.id, detail.title].filter(Boolean).join(' · ')
      }
      this.setData({ citationLoading: false, citationDetail: detail })
    } catch (err) {
      this.setData({
        citationLoading: false,
        citationError: (err && err.message) || '引用详情加载失败，请重试'
      })
    }
  },

  onRetryCitation() {
    if (!this.data.citationKind || !this.data.citationId) return
    return this.loadCitation(this.data.citationKind, this.data.citationId)
  },

  onCloseCitation() {
    this.setData({
      citationOpen: false,
      citationLoading: false,
      citationError: '',
      citationDetail: null,
      citationKind: '',
      citationId: ''
    })
  },

  refreshOpenCitationIfAny() {
    if (this.data.citationOpen && this.data.citationKind && this.data.citationId) {
      this.loadCitation(this.data.citationKind, this.data.citationId)
    }
  },

  onToggleSuspendK001() {
    try {
      const next = !this.data.testSuspended
      evidence.setKnowledgeSuspended('K001', next)
      this.refreshTestState()
      this.refreshOpenCitationIfAny()
      wx.showToast({ title: next ? '已临时暂停 K001' : '已恢复 K001', icon: 'none' })
    } catch (err) {
      wx.showToast({ title: (err && err.message) || '测试数据设置失败', icon: 'none' })
    }
  },

  onToggleEvidenceFailure() {
    try {
      const next = !this.data.testFailure
      evidence.setEvidenceLoadFailure(next)
      this.refreshTestState()
      this.refreshOpenCitationIfAny()
      wx.showToast({ title: next ? '已模拟证据加载失败' : '已恢复证据加载', icon: 'none' })
    } catch (err) {
      wx.showToast({ title: (err && err.message) || '测试数据设置失败', icon: 'none' })
    }
  },

  onResetTestData() {
    try {
      evidence.resetTestState()
      this.refreshTestState()
      this.refreshOpenCitationIfAny()
      wx.showToast({ title: '已恢复正式数据', icon: 'none' })
    } catch (err) {
      wx.showToast({ title: (err && err.message) || '恢复失败，请重试', icon: 'none' })
    }
  },

  noop() {}
})
