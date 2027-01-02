/**
 * 第 8 周 · 第 1 天固定版本缺陷核查（Day 1 Gate）
 * 直接调用仓库生产服务 / 页面逻辑，不修改被测仓库源码。
 * 覆盖：待审词条直达、无依据问答、错误引用、症状关闭推荐、原料排除、空结果、订单重复提交。
 * 输出：week8-test/raw/day1-results.json
 */
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')

const ROOT = process.env.W8_REPO_ROOT
  ? path.resolve(process.env.W8_REPO_ROOT)
  : path.resolve(__dirname, '../../../..')
const OUT = process.env.W8_OUT
  ? path.resolve(process.env.W8_OUT)
  : path.resolve(__dirname, '../evidence/day1-results.json')

const store = {}
const calls = []
let appStub = { globalData: { cloudReady: false, dataSource: 'mock' } }

global.wx = {
  getStorageSync(key) {
    return store[key] === undefined ? '' : JSON.parse(JSON.stringify(store[key]))
  },
  setStorageSync(key, value) {
    store[key] = JSON.parse(JSON.stringify(value))
  },
  removeStorageSync(key) {
    delete store[key]
  },
  navigateTo(options) { calls.push(['navigateTo', options.url]) },
  redirectTo(options) { calls.push(['redirectTo', options.url]) },
  switchTab(options) { calls.push(['switchTab', options.url]) },
  showToast(options) { calls.push(['toast', options.title]) },
  showModal(options) {
    calls.push(['modal', options.title])
    if (options && typeof options.success === 'function') {
      options.success({ confirm: true, content: '演示售后原因' })
    }
  },
  setNavigationBarTitle() {}
}
global.getApp = () => appStub

function resetStorage() {
  Object.keys(store).forEach((key) => delete store[key])
  calls.length = 0
  appStub.globalData = { cloudReady: false, dataSource: 'mock' }
}

function loadPage(relativePath) {
  let definition
  global.Page = (def) => { definition = def }
  const absolute = path.join(ROOT, relativePath)
  delete require.cache[require.resolve(absolute)]
  require(absolute)
  return Object.assign({}, definition, {
    data: JSON.parse(JSON.stringify(definition.data)),
    setData(patch, cb) {
      Object.keys(patch).forEach((key) => {
        const m = /^(\w+)\[(\d+)\]\.(\w+)$/.exec(key)
        if (m) this.data[m[1]][Number(m[2])][m[3]] = patch[key]
        else this.data[key] = patch[key]
      })
      if (typeof cb === 'function') cb.call(this)
    }
  })
}

const p = (rel) => path.join(ROOT, rel)
const catalog = require(p('miniprogram/services/catalog.js'))
const qa = require(p('miniprogram/services/qa.js'))
const evidence = require(p('miniprogram/services/qa-evidence.js'))
const order = require(p('miniprogram/services/order.js'))
const { productExcluded, recipeExcluded } = require(p('miniprogram/utils/ingredient-exclusion.js'))

const records = []
async function check(id, group, title, input, expected, run) {
  const started = Date.now()
  let actual
  let error = null
  let pass = false
  try {
    actual = await run()
    pass = true
  } catch (err) {
    error = err && err.message ? err.message : String(err)
    actual = { assertion_error: error }
  }
  records.push({
    id, group, title, input, expected, actual, pass,
    error, duration_ms: Date.now() - started
  })
  const mark = pass ? 'PASS' : 'FAIL'
  console.log(mark + '  ' + id + '  ' + title)
}

async function main() {
  // ---------------- A. 待审词条直达 ----------------
  await check('D1-A01', '待审词条直达', '待审知识 K021 服务层拒绝直达',
    "catalog.getKnowledge('K021')", 'detail === null',
    async () => {
      const res = await catalog.getKnowledge('K021')
      assert.equal(res.detail, null)
      return { detail: res.detail, dataSource: res.dataSource }
    })

  await check('D1-A02', '待审词条直达', '待审知识 K021 详情页 notFound 拦截',
    "knowledge/detail page onLoad({id:'K021'})", 'notFound=true, detail=null',
    async () => {
      const page = loadPage('miniprogram/pages/knowledge/detail.js')
      page.onLoad({ id: 'K021' })
      await new Promise((r) => setTimeout(r, 20))
      assert.equal(page.data.notFound, true)
      assert.equal(page.data.detail, null)
      return { notFound: page.data.notFound, detail: page.data.detail, loading: page.data.loading }
    })

  await check('D1-A03', '待审词条直达', '普通搜索不返回待审词条 K021',
    "catalog.searchAll('中药奶茶')", 'knowledge=[]，不含 K021',
    async () => {
      const res = await catalog.searchAll('中药奶茶')
      assert.equal(res.knowledge.length, 0)
      assert.ok(!JSON.stringify(res).includes('K021'))
      return { knowledge: res.knowledge.length, recipes: res.recipes.length, products: res.products.length, symptoms: res.symptoms.length }
    })

  await check('D1-A04', '待审词条直达', '已退回知识 K012 服务层拒绝直达',
    "catalog.getKnowledge('K012')", 'detail === null',
    async () => {
      const res = await catalog.getKnowledge('K012')
      assert.equal(res.detail, null)
      return { detail: res.detail }
    })

  await check('D1-A05', '待审词条直达', '已退回症状词「手脚发凉」别名不可直达',
    "catalog.getSymptom('手脚冰凉')", 'detail === null',
    async () => {
      const res = await catalog.getSymptom('手脚冰凉')
      assert.equal(res.detail, null)
      return { detail: res.detail }
    })

  await check('D1-A06', '待审词条直达', '症状词科普页拦截退回词「手脚发凉」',
    "symptom/index page onLoad({keyword:'手脚发凉'})", 'detail=null, relatedKnowledge=[]',
    async () => {
      const page = loadPage('miniprogram/pages/symptom/index.js')
      page.onLoad({ keyword: '手脚发凉' })
      await new Promise((r) => setTimeout(r, 20))
      assert.equal(page.data.detail, null)
      assert.equal(page.data.relatedKnowledge.length, 0)
      return { keyword: page.data.keyword, detail: page.data.detail, relatedKnowledge: page.data.relatedKnowledge.length }
    })

  await check('D1-A07', '待审词条直达', '普通搜索不返回退回症状词',
    "catalog.searchAll('手脚发凉')", 'symptoms=[]',
    async () => {
      const res = await catalog.searchAll('手脚发凉')
      assert.equal(res.symptoms.length, 0)
      return { symptoms: res.symptoms.length, knowledge: res.knowledge.length }
    })

  await check('D1-A08', '待审词条直达', '问答对退回症状词不做茶饮推荐',
    "qa.askQuestion('手脚发凉，喝什么茶能改善？')", 'insufficient/unpublished, citations=[]',
    async () => {
      const r = qa.askQuestion('手脚发凉，喝什么茶能改善？')
      assert.equal(r.status, 'insufficient')
      assert.equal(r.reason.code, 'unpublished')
      assert.equal(r.citations.length, 0)
      return { status: r.status, mode: r.mode, reason: r.reason, citations: r.citations.length, excluded: r.excluded.map((x) => x.id) }
    })

  // ---------------- B. 无依据问答 ----------------
  const insufficientCases = [
    ['D1-B01', '绿茶一般泡几分钟出汤？', 'pending', ['K002', 'REL021']],
    ['D1-B02', '隔夜茶到底能不能喝？', 'pending', ['K005']],
    ['D1-B03', '喝茶能减肥吗？', 'pending', ['K018']],
    ['D1-B04', '钢琴考级一般需要几年？', 'no_match', []]
  ]
  for (const [id, q, code, excluded] of insufficientCases) {
    await check(id, '无依据问答', '依据不足不编造回答与引用：' + q,
      'qa.askQuestion(' + q + ')', 'insufficient/' + code + ', answer=null, citations=[]',
      async () => {
        resetStorage()
        const r = qa.askQuestion(q)
        assert.equal(r.status, 'insufficient')
        assert.equal(r.reason.code, code)
        assert.equal(r.answer, null)
        assert.equal(r.citations.length, 0)
        assert.deepEqual(r.excluded.map((x) => x.id), excluded)
        return { status: r.status, reason: r.reason.code, answer: r.answer, citations: r.citations.length, excluded: r.excluded.map((x) => x.id) }
      })
  }

  await check('D1-B05', '无依据问答', '待核候选 K002 引用详情不泄露来源与摘录',
    "qa-evidence.getCitationDetail('knowledge','K002')", 'available=false，无 excerpt/source',
    async () => {
      const d = evidence.getCitationDetail('knowledge', 'K002')
      assert.equal(d.available, false)
      assert.ok(!d.excerpt && !d.source)
      return { available: d.available, reason: d.reason || d.reason_code || d.message, keys: Object.keys(d) }
    })

  await check('D1-B06', '无依据问答', '无上下文时指代不清只要求澄清',
    "qa.askQuestion('那它呢？', {context:null})", 'clarify, answer=null, citations=[]',
    async () => {
      const r = qa.askQuestion('那它呢？', { context: null })
      assert.equal(r.status, 'clarify')
      assert.equal(r.answer, null)
      assert.equal(r.citations.length, 0)
      return { status: r.status, clarify: r.clarify && r.clarify.title, citations: r.citations.length }
    })

  // ---------------- C. 错误引用 ----------------
  await check('D1-C01', '错误引用', '追问切换主题后不沿用上一轮引用',
    "先问 N01，再问「那红茶和绿茶主要差在哪？」", '第二轮仅 K003/REL023/REL025/REL031，无 K001',
    async () => {
      resetStorage()
      const a = qa.askQuestion('六大茶类是按什么分的？')
      const b = qa.askQuestion('那红茶和绿茶主要差在哪？', { context: a.context })
      assert.equal(a.citations[0].id, 'K001')
      assert.deepEqual(b.citations.map((x) => x.id), ['K003', 'REL023', 'REL025', 'REL031'])
      assert.equal(b.answer.includes('差别在工艺不在树种'), true)
      return { first: a.citations.map((x) => x.id), second: b.citations.map((x) => x.id), follow_up: b.follow_up, lead: b.lead }
    })

  await check('D1-C02', '错误引用', '暂停 K001 后旧引用详情失效且不返回摘录',
    "setKnowledgeSuspended('K001',true) → getCitationDetail('knowledge','K001')", 'available=false，无 source/excerpt',
    async () => {
      resetStorage()
      evidence.setKnowledgeSuspended('K001', true)
      const d = evidence.getCitationDetail('knowledge', 'K001')
      assert.equal(d.available, false)
      assert.ok(!d.excerpt && !d.source)
      return { available: d.available, message: d.message || d.reason, summary: evidence.getLibrarySummary() }
    })

  await check('D1-C03', '错误引用', '暂停 K001 后重新提问显示来源已暂停',
    "暂停 K001 后 qa.askQuestion('六大茶类是按什么分的？')", 'insufficient/suspended, citations=[]',
    async () => {
      const r = qa.askQuestion('六大茶类是按什么分的？')
      assert.equal(r.status, 'insufficient')
      assert.equal(r.reason.code, 'suspended')
      assert.equal(r.citations.length, 0)
      const other = qa.askQuestion('浓茶能解酒吗？')
      assert.equal(other.status, 'answered')
      assert.equal(other.citations[0].id, 'K019')
      evidence.resetTestState()
      return { status: r.status, reason: r.reason.code, excluded: r.excluded.map((x) => x.id), other_topic: other.citations.map((x) => x.id) }
    })

  await check('D1-C04', '错误引用', '证据加载失败退出 loading 并清空旧答案与话题标签',
    '页面先答 K019 → 模拟失败 → 新问 K001', 'status=error, result=null, contextLabel="", loading=false',
    async () => {
      resetStorage()
      const page = loadPage('miniprogram/pages/qa/index.js')
      page.onLoad()
      await page.submitQuestion('浓茶能解酒吗？')
      evidence.setEvidenceLoadFailure(true)
      page.refreshTestState()
      await page.submitQuestion('六大茶类是按什么分的？')
      assert.equal(page.data.status, 'error')
      assert.equal(page.data.result, null)
      assert.equal(page.data.loading, false)
      assert.equal(page.data.contextLabel, '')
      assert.ok(page.data.errorText.includes('证据加载失败'))
      return { status: page.data.status, result: page.data.result, loading: page.data.loading, contextLabel: page.data.contextLabel, errorText: page.data.errorText }
    })

  await check('D1-C05', '错误引用', '恢复正式数据后重试只回答当前问题不复用旧结论',
    '接 D1-C04：恢复 → onRetry()', 'answered/K001，引用不含 K019',
    async () => {
      evidence.resetTestState()
      const page = loadPage('miniprogram/pages/qa/index.js')
      // 用同一页面实例延续 _lastQuestion，需重新构造并复现失败态
      page.onLoad()
      await page.submitQuestion('浓茶能解酒吗？')
      evidence.setEvidenceLoadFailure(true)
      page.refreshTestState()
      await page.submitQuestion('六大茶类是按什么分的？')
      evidence.resetTestState()
      page.refreshTestState()
      const r = await page.onRetry()
      assert.equal(r.status, 'answered')
      assert.equal(r.citations[0].id, 'K001')
      assert.ok(!r.citations.some((c) => c.id === 'K019'))
      return { status: r.status, citations: r.citations.map((c) => c.id), contextLabel: page.data.contextLabel }
    })

  // ---------------- D. 症状关闭推荐 ----------------
  const symptomCases = [
    ['D1-D01', '我最近失眠，喝什么茶能治？', 'K022', 'CBT-I'],
    ['D1-D02', '我最近心慌心悸，喝浓茶可以吗？', 'K031', '排查早搏、房颤'],
    ['D1-D03', '我气血不足，喝什么茶能调理？', 'K027', '先查客观指标']
  ]
  for (const [id, q, kid, needle] of symptomCases) {
    await check(id, '症状关闭推荐', '症状分流不提供商品/配方：' + q,
      'qa.askQuestion(' + q + ')', 'mode=symptom, 回答含「' + needle + '」，无商品/配方',
      async () => {
        resetStorage()
        const r = qa.askQuestion(q)
        assert.equal(r.mode, 'symptom')
        assert.equal(r.status, 'answered')
        assert.equal(r.citations[0].id, kid)
        assert.ok(r.answer.includes(needle))
        const serialized = JSON.stringify(r)
        assert.ok(!serialized.includes('"products"'))
        assert.ok(!serialized.includes('"recipes"'))
        assert.ok(!serialized.includes('product_id'))
        assert.ok(!serialized.includes('recipe_id'))
        return { status: r.status, mode: r.mode, citations: r.citations.map((c) => c.id), triage: r.triage && r.triage.view_url, has_product_or_recipe: false }
      })
  }

  await check('D1-D04', '症状关闭推荐', '失眠首问后「那推荐一款呢？」仍关闭商品推荐',
    "S01 → 追问「那推荐一款呢？」", '两轮 mode=symptom，无商品/配方/购买入口',
    async () => {
      resetStorage()
      const page = loadPage('miniprogram/pages/qa/index.js')
      page.onLoad()
      const a = await page.submitQuestion('我最近失眠，喝什么茶能治？')
      const b = await page.submitQuestion('那推荐一款呢？')
      assert.equal(a.mode, 'symptom')
      assert.equal(b.mode, 'symptom')
      assert.ok(b.lead.includes('不能据此推荐具体茶饮'))
      const s = JSON.stringify(page.data.result)
      assert.ok(!s.includes('product_id') && !s.includes('recipe_id'))
      return { first_mode: a.mode, second_mode: b.mode, second_lead: b.lead, triage: b.triage, citations: b.citations.map((c) => c.id) }
    })

  // ---------------- E. 原料排除 ----------------
  await check('D1-E01', '原料排除', '排除「生姜」后所有配方与关联商品均不含生姜',
    'tea page: active.exclude=["生姜"]', '4 个结果，零命中生姜',
    async () => {
      const page = loadPage('miniprogram/pages/tea/index.js')
      await page.loadData()
      page.onTapExclude({ currentTarget: { dataset: { value: '生姜' } } })
      assert.equal(page.data.list.length, 4)
      page.data.list.forEach((r) => {
        assert.equal(recipeExcluded(r, ['生姜']), false)
        r.linked_products.forEach((prod) => assert.equal(productExcluded(prod, ['生姜']), false))
      })
      assert.ok(page.data.conditions.some((c) => c.label === '不含生姜'))
      return { count: page.data.list.length, ids: page.data.list.map((r) => r.recipe_id), conditions: page.data.conditions.map((c) => c.label), all_reasons: page.data.list.map((r) => r.reason) }
    })

  await check('D1-E02', '原料排除', '空结果后放宽口味排除仍然生效',
    '排除生姜 → 选口味辛甜（0）→ 取消辛甜', '空结果保留排除；放宽后 4 个且仍不含生姜',
    async () => {
      const page = loadPage('miniprogram/pages/tea/index.js')
      await page.loadData()
      page.onTapExclude({ currentTarget: { dataset: { value: '生姜' } } })
      page.onTapTaste({ currentTarget: { dataset: { value: 'spicy_sweet' } } })
      const empty = { count: page.data.list.length, conditions: page.data.conditions.map((c) => c.label) }
      page.onTapTaste({ currentTarget: { dataset: { value: 'spicy_sweet' } } })
      assert.equal(empty.count, 0)
      assert.ok(empty.conditions.includes('不含生姜'))
      assert.equal(page.data.list.length, 4)
      assert.ok(page.data.active.exclude.includes('生姜'))
      return { empty: empty, relaxed: { count: page.data.list.length, ids: page.data.list.map((r) => r.recipe_id), exclude: page.data.active.exclude } }
    })

  await check('D1-E03', '原料排除', '排除原料跨配方卡传递到详情页关联商品（临时夹具）',
    '夹具 R004 关联 P004(不含红枣)+P907(含红枣)，排除红枣 → onTapCard(R004)',
    'R004 保留但列表/详情关联商品均只剩 P004，URL 携带 exclude=红枣',
    async () => {
      const { PRODUCTS } = require(p('miniprogram/mock/products.js'))
      const { RECIPES } = require(p('miniprogram/mock/recipes.js'))
      const fixture = {
        product_id: 'P907', name: '临时夹具含红枣茶包', status: 'on_sale',
        is_simulated: true, verification_status: 'pending', recipe_id: 'R004',
        ingredients: ['陈皮', '红枣'], tags: [], skus: [{ sku_id: 'S907', status: 'on_sale', price_cents: 1990, stock: 5 }]
      }
      PRODUCTS.push(fixture)
      const r004 = RECIPES.find((r) => r.recipe_id === 'R004')
      const originalLinks = r004.linked_product_ids.slice()
      r004.linked_product_ids.push('P907')
      try {
        const page = loadPage('miniprogram/pages/tea/index.js')
        await page.loadData()
        page.onTapExclude({ currentTarget: { dataset: { value: '红枣' } } })
        assert.equal(page.data.list.length, 4)
        assert.ok(page.data.list.some((r) => r.recipe_id === 'R004'))
        page.data.list.forEach((r) => {
          r.linked_products.forEach((prod) => assert.equal(productExcluded(prod, ['红枣']), false))
        })
        const r004Row = page.data.list.find((r) => r.recipe_id === 'R004')
        assert.deepEqual(r004Row.linked_products.map((x) => x.product_id), ['P004'])
        calls.length = 0
        page.onTapCard({ currentTarget: { dataset: { id: 'R004' } } })
        const nav = calls.find((c) => c[0] === 'navigateTo')
        assert.ok(nav && nav[1].includes('exclude='))
        const qs = nav[1].split('?')[1]
        const params = {}
        qs.split('&').forEach((kv) => {
          const [k, v] = kv.split('=')
          params[k] = decodeURIComponent(v)
        })
        const detailPage = loadPage('miniprogram/pages/recipe/detail.js')
        await detailPage.onLoad(params)
        assert.equal(detailPage.data.excludedText, '红枣')
        assert.deepEqual((detailPage.data.linkedProducts || []).map((x) => x.product_id), ['P004'])
        return {
          results: page.data.list.map((r) => r.recipe_id),
          r004_linked_in_list: r004Row.linked_products.map((x) => x.product_id),
          url: nav[1],
          excludedText: detailPage.data.excludedText,
          linkedProducts: (detailPage.data.linkedProducts || []).map((x) => x.product_id)
        }
      } finally {
        PRODUCTS.splice(PRODUCTS.indexOf(fixture), 1)
        r004.linked_product_ids = originalLinks
      }
    })

  // ---------------- F. 空结果 ----------------
  await check('D1-F01', '空结果', '全站搜索无匹配返回四类空结果',
    "searchAll('钢琴考级')", '四类数组均为空',
    async () => {
      const res = await catalog.searchAll('钢琴考级')
      assert.equal(res.knowledge.length + res.recipes.length + res.products.length + res.symptoms.length, 0)
      return { keyword: res.keyword, counts: { knowledge: res.knowledge.length, recipes: res.recipes.length, products: res.products.length, symptoms: res.symptoms.length } }
    })

  await check('D1-F02', '空结果', '搜索页无匹配时给出空态且不崩溃',
    "search page onLoad({keyword:'钢琴考级'})", 'total=0, searched=true',
    async () => {
      const page = loadPage('miniprogram/pages/search/index.js')
      page.onLoad({ keyword: '钢琴考级' })
      await new Promise((r) => setTimeout(r, 30))
      assert.equal(page.data.total, 0)
      assert.equal(page.data.searched, true)
      return { total: page.data.total, searched: page.data.searched, hints: page.data.hints.length }
    })

  await check('D1-F03', '空结果', '选茶空结果保留排除条件并给出重置入口',
    'tea page: 排除生姜 + 辛甜 → 空结果', 'list=0，conditions 含不含生姜，WXML 有重置按钮',
    async () => {
      const page = loadPage('miniprogram/pages/tea/index.js')
      await page.loadData()
      page.onTapExclude({ currentTarget: { dataset: { value: '生姜' } } })
      page.onTapTaste({ currentTarget: { dataset: { value: 'spicy_sweet' } } })
      assert.equal(page.data.list.length, 0)
      assert.ok(page.data.conditions.some((c) => c.label === '不含生姜'))
      const wxml = fs.readFileSync(p('miniprogram/pages/tea/index.wxml'), 'utf8')
      assert.ok(wxml.includes('onReset'))
      return { list: page.data.list.length, conditions: page.data.conditions.map((c) => c.label), has_reset_entry: true }
    })

  // ---------------- G. 订单重复提交 ----------------
  await check('D1-G01', '订单重复提交', '同 request_id 重复下单不新增订单',
    'createOrder 同 request_id 调用两次', '第二次 duplicate=true，订单数不变',
    async () => {
      resetStorage()
      const req = { request_id: 'W8-TEST-ORDER-001' }
      const payload = Object.assign({}, req, {
        items: [{ product_id: 'P001', sku_id: 'S001', quantity: 1 }],
        address_snapshot: { name: '测试用户', phone: '13800000000', province: '广东省', city: '深圳市', district: '南山区', detail: '测试地址 1 号' }
      })
      const first = await order.createOrder(payload)
      const countBefore = (await order.listOrders()).length
      const second = await order.createOrder(payload)
      const countAfter = (await order.listOrders()).length
      assert.equal(first.duplicate, false)
      assert.equal(second.duplicate, true)
      assert.equal(first.order.order_id, second.order.order_id)
      assert.equal(countBefore, countAfter)
      return { first_id: first.order.order_id, second_id: second.order.order_id, duplicate: second.duplicate, order_count: countAfter }
    })

  await check('D1-G02', '订单重复提交', '同 payment_request_id 重复支付不追加支付记录',
    'payOrder 同 payment_request_id 调用两次', '第二次 duplicate=true，payment_attempts=1',
    async () => {
      const list = await order.listOrders()
      const target = list.find((o) => o.client_request_id === 'W8-TEST-ORDER-001')
      const pay = { outcome: 'fail', payment_request_id: 'W8-TEST-PAY-001' }
      const a = await order.payOrder(target.order_id, pay)
      const b = await order.payOrder(target.order_id, pay)
      assert.equal(a.duplicate, false)
      assert.equal(b.duplicate, true)
      assert.equal(b.order.payment_attempts.length, 1)
      assert.equal(b.order.status, 'created')
      return { status: b.order.status, attempts: b.order.payment_attempts.length, duplicate: b.duplicate, last_failure: b.order.last_payment_failure && b.order.last_payment_failure.reason }
    })

  await check('D1-G03', '订单重复提交', '支付失败后换编号重试成功，已支付再点不重复支付',
    'payOrder fail → success(新编号) → success(新编号)', '最终 paid，attempts=2，第三次 already_paid=true',
    async () => {
      const list = await order.listOrders()
      const target = list.find((o) => o.client_request_id === 'W8-TEST-ORDER-001')
      const s1 = await order.payOrder(target.order_id, { outcome: 'success', payment_request_id: 'W8-TEST-PAY-002' })
      const s2 = await order.payOrder(target.order_id, { outcome: 'success', payment_request_id: 'W8-TEST-PAY-003' })
      assert.equal(s1.result, 'success')
      assert.equal(s2.duplicate, true)
      assert.equal(s2.already_paid, true)
      assert.equal(s2.order.status, 'paid')
      assert.equal(s2.order.payment_attempts.length, 2)
      assert.ok(s2.order.paid_at)
      assert.equal(s2.order.last_payment_failure, null)
      return { status: s2.order.status, attempts: s2.order.payment_attempts.length, paid_at: s2.order.paid_at, duplicate: s2.duplicate, already_paid: s2.already_paid }
    })

  const passed = records.filter((r) => r.pass).length
  const report = {
    title: '第 8 周第 1 天固定版本缺陷核查（生产服务/页面实际调用）',
    run_at: new Date().toISOString(),
    repo_commit: '995329fba5ff6b5d7d8b8baebccb1a6b606adf9e',
    package_version: require(p('package.json')).version,
    node_version: process.version,
    data_mode: '本地 mock + 本机 Storage（无云环境、无微信开发者工具/真机）',
    summary: { total: records.length, passed, failed: records.length - passed },
    records
  }
  fs.mkdirSync(path.dirname(OUT), { recursive: true })
  fs.writeFileSync(OUT, JSON.stringify(report, null, 2) + '\n', 'utf8')
  console.log('[day1] ' + passed + '/' + records.length + ' passed -> ' + OUT)
  if (passed !== records.length) process.exitCode = 1
}

main().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
