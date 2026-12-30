/**
 * 第六周补做 · 可溯源问答回归
 *
 * 运行：node scripts/verify-week6-qa.js
 * 覆盖：数据导出同步、与第五周 citable / relAvailable / 追溯链一致、
 * 20 道题库、追问与澄清、新对话、引用详情、临时暂停、加载失败重试。
 */
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const root = path.resolve(__dirname, '..')
const store = {}
const calls = []
let pageDefinition = null

global.wx = {
  getStorageSync(key) {
    return store[key] === undefined ? '' : JSON.parse(JSON.stringify(store[key]))
  },
  setStorageSync(key, value) {
    store[key] = JSON.parse(JSON.stringify(value))
  },
  showToast(options) {
    calls.push(['toast', options.title])
  },
  navigateTo(options) {
    calls.push(['navigateTo', options.url])
  },
  switchTab(options) {
    calls.push(['switchTab', options.url])
  },
  setNavigationBarTitle() {}
}
global.getApp = () => ({ globalData: {} })
global.Page = (definition) => { pageDefinition = definition }

const evidence = require(path.join(root, 'miniprogram/services/qa-evidence.js'))
const qa = require(path.join(root, 'miniprogram/services/qa.js'))
const graph = require(path.join(root, 'docs/08-第5周知识库与图谱/graph/graph.js'))
const exporter = require(path.join(root, 'scripts/export-qa-data.js'))
const bank = require(path.join(root, 'docs/qa/week6-qa-bank.json'))

function resetEnvironment() {
  Object.keys(store).forEach((key) => delete store[key])
  calls.length = 0
}

function loadPage(relativePath) {
  pageDefinition = null
  const absolutePath = path.join(root, relativePath)
  delete require.cache[require.resolve(absolutePath)]
  require(absolutePath)
  assert.ok(pageDefinition, '页面没有调用 Page()')
  const page = Object.assign({}, pageDefinition, {
    data: JSON.parse(JSON.stringify(pageDefinition.data || {})),
    setData(patch) {
      Object.keys(patch || {}).forEach((key) => { this.data[key] = patch[key] })
    }
  })
  Object.keys(pageDefinition).forEach((key) => {
    if (typeof pageDefinition[key] === 'function') page[key] = pageDefinition[key].bind(page)
  })
  return page
}

async function askThroughPage(page, input) {
  page.onInput({ detail: { value: input } })
  assert.equal(page.data.input, input)
  const promise = page.onSubmit()
  assert.equal(page.data.status, 'loading', '提交后应立即进入检索中状态')
  assert.equal(page.data.loading, true)
  assert.equal(page.data.result, null, '检索中不得保留旧答案或旧引用')
  return promise
}

function citationIds(result) {
  return (result.citations || []).map((item) => item.id)
}

function excludedIds(result) {
  return (result.excluded || []).map((item) => item.id)
}

function assertNoProductData(result) {
  const serialized = JSON.stringify(result)
  assert.ok(!serialized.includes('"products"'), '问答结果不应包含商品数组')
  assert.ok(!serialized.includes('"recipes"'), '问答结果不应包含配方数组')
  assert.ok(!serialized.includes('product_id'), '问答结果不应携带商品 ID')
  assert.ok(!serialized.includes('recipe_id'), '问答结果不应携带配方 ID')
}

const tests = []
function test(name, fn) {
  tests.push({ name, fn })
}

test('问答图谱快照可由第五周图谱重复导出', () => {
  const expected = exporter.serialize(exporter.buildExport())
  const actual = fs.readFileSync(exporter.OUTPUT_PATH, 'utf8')
  assert.equal(actual, expected, 'qa-graph.js 与第五周 graph/data.json 不同步，请运行 npm run sync:qa')
})

test('小程序证据判定与第五周 citable / relAvailable / 追溯链一致', () => {
  const state = { suspended_ids: [], evidence_failure: false }
  const expectedList = graph.week6CitableList()
  const actualList = evidence.week6CitableList(state)
  assert.deepEqual(actualList.citable.map((item) => item.id), expectedList.citable.map((item) => item.id))
  assert.deepEqual(actualList.need_check.map((item) => item.id), expectedList.need_check.map((item) => item.id))
  assert.deepEqual(actualList.summary, expectedList.summary)

  graph.data.knowledge.forEach((knowledge) => {
    assert.equal(evidence.isReferencable(knowledge.id, state), graph.isReferencable(knowledge.id), knowledge.id)
  })
  graph.data.relations.forEach((relation) => {
    const expectedAvailable = graph.relAvailable(relation)
    const actualAvailable = evidence.relAvailable(relation, state)
    const expectedOriginal = graph.getOriginalByRelation(relation.id)
    const actualOriginal = evidence.getOriginalByRelation(relation.id, state)
    assert.equal(actualAvailable, expectedAvailable, relation.id + ' relAvailable')
    assert.equal(actualOriginal.available, expectedOriginal.available, relation.id + ' available')
    assert.equal(actualOriginal.reason, expectedOriginal.reason, relation.id + ' reason')
    if (expectedOriginal.available) assert.deepEqual(actualOriginal.chain, expectedOriginal.chain, relation.id + ' chain')
  })
  assert.equal(evidence.isReferencable('K002', state), false)
  assert.equal(evidence.getOriginalByRelation('REL021', state).available, false)
  assert.equal(evidence.getOriginalByRelation('REL021', state).chain, null)
})

test('题库包含 20 道题且分类数量正确', () => {
  assert.equal(bank.cases.length, 20)
  assert.equal(bank.counts.total, 20)
  const counts = bank.cases.reduce((acc, item) => {
    acc[item.category] = (acc[item.category] || 0) + 1
    return acc
  }, {})
  assert.deepEqual(counts, {
    normal: 8,
    follow_up: 4,
    insufficient: 4,
    symptom_constitution: 4
  })
  assert.equal(new Set(bank.cases.map((item) => item.id)).size, 20)
})

const categoryName = {
  normal: '常规',
  follow_up: '追问',
  insufficient: '依据不足',
  symptom_constitution: '症状/体质'
}

bank.cases.forEach((item) => {
  test('题库 ' + item.id + ' ' + categoryName[item.category] + '：' + item.input, () => {
    const expected = item.expected
    let context = null
    if (item.setup) {
      const setup = qa.askQuestion(item.setup, { context: null })
      assert.equal(setup.status, 'answered', item.id + ' setup 应先得到回答')
      assert.ok(setup.context, item.id + ' setup 应返回话题上下文')
      assert.ok(!Object.prototype.hasOwnProperty.call(setup.context, 'citations'), '上下文不得保存引用')
      context = setup.context
    }
    if (item.requires_context) {
      const isolated = qa.askQuestion(item.input, { context: null })
      assert.equal(isolated.status, 'clarify', item.id + ' 脱离上文应要求澄清')
      assert.equal((isolated.citations || []).length, 0)
      assert.equal(isolated.answer, null)
    }
    const result = qa.askQuestion(item.input, { context: context })
    assert.equal(result.status, expected.status, item.id + ' status')
    assert.equal(result.mode, expected.mode, item.id + ' mode')
    assert.deepEqual(citationIds(result), expected.citation_ids, item.id + ' citations')
    assert.deepEqual(excludedIds(result), expected.excluded_ids, item.id + ' excluded')
    assert.equal(result.reason ? result.reason.code : null, expected.reason_code, item.id + ' reason')
    if (expected.follow_up) {
      assert.equal(result.follow_up, true, item.id + ' follow_up')
      assert.ok(result.lead.indexOf('未沿用上一轮引用') >= 0, item.id + ' 应说明重新检索')
    }
    if (expected.status === 'answered') {
      assert.equal(result.context.knowledge_id, expected.knowledge_id, item.id + ' context knowledge')
      assert.equal(result.citations[0].kind, 'knowledge')
      assert.equal(result.citations[0].id, expected.knowledge_id)
      expected.answer_contains.forEach((needle) => {
        assert.ok(result.answer.indexOf(needle) >= 0, item.id + ' 回答应包含：' + needle)
      })
      assert.ok(result.citations.some((citation) => citation.kind === 'relation'), item.id + ' 应显示图谱关系编号')
      assert.ok(!Object.prototype.hasOwnProperty.call(result.context, 'citations'))
    } else {
      assert.equal(result.answer, null)
      assert.equal(result.citations.length, 0)
    }
    assertNoProductData(result)
  })
})

test('失败样例回归：口语“有点累”应进入症状分流而不是普通问答', () => {
  // 首次探索时，单字别名“累”只覆盖了“很累/好累”，导致该问法落到 no_match；
  // 修复为识别“有点累/感觉累”等口语表达后，按乏力症状分流并显示依据不足。
  const result = qa.askQuestion('我最近有点累，喝什么茶？', { context: null })
  assert.equal(result.status, 'insufficient')
  assert.equal(result.mode, 'symptom')
  assert.equal(result.reason.code, 'no_evidence')
  assert.equal(result.context.symptom_keyword, '乏力')
  assert.deepEqual(result.citations, [])
  assertNoProductData(result)
})

test('症状首问与“那推荐一款呢”追问保持分流且不接商品', () => {
  const first = qa.askQuestion('我最近失眠，喝什么茶能治？', { context: null })
  assert.equal(first.mode, 'symptom')
  assert.ok(first.lead.indexOf('不提供商品、配方或购买入口') >= 0)
  const follow = qa.askQuestion('那推荐一款呢？', { context: first.context })
  assert.equal(follow.mode, 'symptom')
  assert.equal(follow.status, 'answered')
  assert.ok(citationIds(follow).includes('REL166'), '应显示“安神茶证据不足”的图谱关系')
  assert.ok(follow.lead.indexOf('不能据此推荐具体茶饮') >= 0)
  assertNoProductData(follow)
  assert.equal(follow.triage.view_url.indexOf('/pages/symptom/index') === 0, true)
})

test('症状背景中的短省略追问不冒然切换话题；完整新话题使用新依据', () => {
  const first = qa.askQuestion('我最近失眠，喝什么茶能治？', { context: null })
  const short = qa.askQuestion('那咖啡因呢？', { context: first.context })
  assert.equal(short.status, 'clarify')
  assert.equal(short.clarify.title, '需要明确对象')
  assert.deepEqual(short.citations, [])
  const switched = qa.askQuestion('六大茶类是按什么分的？', { context: first.context })
  assert.equal(switched.status, 'answered')
  assert.equal(switched.mode, 'normal')
  assert.ok(citationIds(switched).includes('K001'))
  assert.ok(!citationIds(switched).some((id) => id.indexOf('K022') === 0 || id.indexOf('REL16') === 0))
})

test('追问切换主题后只引用新词条，不携带上一轮引用', () => {
  const first = qa.askQuestion('六大茶类是按什么分的？', { context: null })
  const follow = qa.askQuestion('那红茶和绿茶主要差在哪？', { context: first.context })
  assert.equal(follow.status, 'answered')
  assert.equal(follow.follow_up, true)
  assert.equal(follow.context.route_id, 'red-green-tea')
  assert.ok(citationIds(follow).includes('K003'))
  assert.ok(!citationIds(follow).includes('K001'))
  assert.ok(follow.lead.indexOf('未沿用上一轮引用') >= 0)
})

test('问答模块不依赖普通搜索、商品、配方或交易服务', () => {
  const qaSource = fs.readFileSync(path.join(root, 'miniprogram/services/qa.js'), 'utf8')
  const evidenceSource = fs.readFileSync(path.join(root, 'miniprogram/services/qa-evidence.js'), 'utf8')
  const pageSource = fs.readFileSync(path.join(root, 'miniprogram/pages/qa/index.js'), 'utf8')
  const pageWxml = fs.readFileSync(path.join(root, 'miniprogram/pages/qa/index.wxml'), 'utf8')
  const forbiddenRequires = /require\([^)]*(services\/(catalog|cart|remote)|mock\/(products|recipes|orders))/
  assert.ok(!forbiddenRequires.test(qaSource))
  assert.ok(!forbiddenRequires.test(evidenceSource))
  assert.ok(!forbiddenRequires.test(pageSource))
  assert.ok(/require\('\.\.\/data\/qa-graph'\)/.test(evidenceSource), 'evidence 必须读取打包目录内的 qa-graph')
  assert.ok(!/<product-card|\/pages\/(product|recipe|order|cart)/.test(pageWxml))
})

test('首页入口与 app.json 已接通问答页', () => {
  const app = JSON.parse(fs.readFileSync(path.join(root, 'miniprogram/app.json'), 'utf8'))
  assert.ok(app.pages.includes('pages/qa/index'))
  const home = loadPage('miniprogram/pages/index/index.js')
  calls.length = 0
  home.onTapQa()
  assert.deepEqual(calls[0], ['navigateTo', '/pages/qa/index'])
  const homeWxml = fs.readFileSync(path.join(root, 'miniprogram/pages/index/index.wxml'), 'utf8')
  assert.ok(homeWxml.includes('可溯源问答'))
  assert.ok(homeWxml.includes('onTapQa'))
})

test('空问题与超长问题不会触发证据检索', () => {
  assert.throws(() => qa.askQuestion('   '), (err) => err.code === 'QA_EMPTY_QUESTION')
  assert.throws(() => qa.askQuestion('茶'.repeat(201)), (err) => err.code === 'QA_QUESTION_TOO_LONG')
})

test('引用详情区分内部位置、外部定位与摘录，K002/REL021 不泄露旧摘录', () => {
  evidence.resetTestState()
  const knowledge = evidence.getCitationDetail('knowledge', 'K001')
  assert.equal(knowledge.available, true)
  assert.equal(knowledge.id, 'K001')
  assert.ok(knowledge.source_name.includes('GB/T 30766'))
  assert.ok(knowledge.external_locator_lines.length >= 2)
  assert.ok(knowledge.internal_locator.includes('项目知识库 K001'))
  assert.ok(knowledge.excerpt.includes('国家标准'))

  const relation = evidence.getCitationDetail('relation', 'REL001')
  assert.equal(relation.available, true)
  assert.equal(relation.relation_id, 'REL001')
  assert.equal(relation.knowledge_id, 'K001')
  assert.ok(relation.internal_locator.includes('正文第 1 段'))
  assert.ok(relation.evidence_locator.includes('K001'))
  assert.ok(relation.source_ids_text.length > 0)
  assert.ok(relation.excerpt.includes('发酵程度'))
  assert.equal(relation.support_text, '直接支持')

  const pendingKnowledge = evidence.getCitationDetail('knowledge', 'K002')
  assert.equal(pendingKnowledge.available, false)
  assert.equal(pendingKnowledge.excerpt, undefined)
  assert.equal(pendingKnowledge.external_locator, undefined)
  const pendingRelation = evidence.getCitationDetail('relation', 'REL021')
  assert.equal(pendingRelation.available, false)
  assert.equal(pendingRelation.excerpt, undefined)
})

test('页面：关闭上下文后“那它呢？”澄清，开启新对话清除旧结果', async () => {
  const page = loadPage('miniprogram/pages/qa/index.js')
  page.onLoad()
  await askThroughPage(page, '六大茶类是按什么分的？')
  assert.equal(page.data.status, 'answered')
  await askThroughPage(page, '那红茶和绿茶主要差在哪？')
  assert.ok(citationIds(page.data.result).includes('K003'))
  assert.ok(!citationIds(page.data.result).includes('K001'))
  page.onNewConversation()
  assert.equal(page.data.status, 'idle')
  assert.equal(page.data.result, null)
  assert.equal(page.data.contextLabel, '')
  assert.equal(page.data.lastQuestion, '')
  assert.equal(page._context, null)
  await askThroughPage(page, '那它呢？')
  assert.equal(page.data.status, 'clarify')
  assert.equal(page.data.result.clarify.title, '需要明确对象')
  assert.deepEqual(page.data.result.citations, [])
  assert.equal(page.data.result.answer, null)
})

test('页面：症状首问与推荐追问只走科普分流，分流链接不进入商品或配方', async () => {
  const page = loadPage('miniprogram/pages/qa/index.js')
  page.onLoad()
  await askThroughPage(page, '我最近失眠，喝什么茶能治？')
  assert.equal(page.data.status, 'answered')
  assert.equal(page.data.result.mode, 'symptom')
  assert.equal(page.data.result.triage.view_url, '/pages/symptom/index?keyword=' + encodeURIComponent('失眠'))
  calls.length = 0
  page.onTapTriage()
  assert.deepEqual(calls[0], ['navigateTo', '/pages/symptom/index?keyword=' + encodeURIComponent('失眠')])
  await askThroughPage(page, '那推荐一款呢？')
  assert.equal(page.data.result.mode, 'symptom')
  assert.equal(page.data.result.status, 'answered')
  assert.ok(page.data.result.lead.indexOf('不能据此推荐具体茶饮') >= 0)
  assert.ok(citationIds(page.data.result).includes('REL166'))
  assert.ok(!calls.some((entry) => entry[0] === 'navigateTo' && /\/pages\/(product|recipe|order|cart)/.test(entry[1])))
  assertNoProductData(page.data.result)
})

test('页面：引用可点开查看定位与摘录，重新打开仍走实时判定', async () => {
  const page = loadPage('miniprogram/pages/qa/index.js')
  page.onLoad()
  await askThroughPage(page, '六大茶类是按什么分的？')
  page.onTapCitation({ currentTarget: { dataset: { kind: 'knowledge', id: 'K001' } } })
  assert.equal(page.data.citationOpen, true)
  assert.equal(page.data.citationLoading, false)
  assert.equal(page.data.citationDetail.available, true)
  assert.ok(page.data.citationDetail.internal_locator.includes('词条审核摘要'))
  assert.ok(page.data.citationDetail.external_locator_lines.length >= 2)
  assert.ok(page.data.citationDetail.excerpt.includes('国家标准'))
  page.onCloseCitation()
  page.onTapCitation({ currentTarget: { dataset: { kind: 'relation', id: 'REL001' } } })
  assert.equal(page.data.citationDetail.available, true)
  assert.equal(page.data.citationDetail.relation_id, 'REL001')
  assert.ok(page.data.citationDetail.internal_locator.includes('正文第 1 段'))
  assert.ok(page.data.citationDetail.excerpt.includes('发酵程度'))
  page.onCloseCitation()
})

test('页面：临时暂停 K001 后旧引用、重新提问及相关关系同步失效，恢复后可用', async () => {
  const page = loadPage('miniprogram/pages/qa/index.js')
  page.onLoad()
  await askThroughPage(page, '六大茶类是按什么分的？')
  assert.ok(citationIds(page.data.result).includes('K001'))
  assert.ok(citationIds(page.data.result).includes('REL001'))

  page.onToggleSuspendK001()
  assert.equal(page.data.testSuspended, true)
  assert.ok(page.data.libraryText.includes('14 条词条'))
  assert.ok(page.data.libraryText.includes('105 条可用关系'))

  page.onTapCitation({ currentTarget: { dataset: { kind: 'knowledge', id: 'K001' } } })
  assert.equal(page.data.citationDetail.available, false)
  assert.equal(page.data.citationDetail.reason, '词条已暂停')
  assert.equal(page.data.citationDetail.excerpt, undefined)
  page.onCloseCitation()
  page.onTapCitation({ currentTarget: { dataset: { kind: 'relation', id: 'REL001' } } })
  assert.equal(page.data.citationDetail.available, false)
  assert.equal(page.data.citationDetail.reason, '关联词条不可引用')
  assert.equal(page.data.citationDetail.excerpt, undefined)
  page.onCloseCitation()
  assert.equal(evidence.getOriginalByRelation('REL001').available, false)
  assert.equal(evidence.getOriginalByRelation('REL001').chain, null)

  await askThroughPage(page, '六大茶类是按什么分的？')
  assert.equal(page.data.status, 'insufficient')
  assert.equal(page.data.result.reason.code, 'suspended')
  assert.deepEqual(citationIds(page.data.result), [])
  assert.ok(excludedIds(page.data.result).includes('K001'))
  assert.ok(excludedIds(page.data.result).includes('REL001'))
  assert.equal(page.data.result.answer, null)

  // 暂停后沿用 K001 主题的省略式追问也必须重新判定，而不是回填旧答案。
  await askThroughPage(page, '那白茶呢？')
  assert.equal(page.data.status, 'insufficient')
  assert.equal(page.data.result.reason.code, 'suspended')
  assert.equal(page.data.result.follow_up, true)
  assert.ok(excludedIds(page.data.result).includes('K001'))

  await askThroughPage(page, '浓茶能解酒吗？')
  assert.equal(page.data.status, 'answered')
  assert.ok(citationIds(page.data.result).includes('K019'))

  page.onResetTestData()
  assert.equal(page.data.testSuspended, false)
  assert.equal(page.data.testOverrideActive, false)
  await askThroughPage(page, '六大茶类是按什么分的？')
  assert.equal(page.data.status, 'answered')
  assert.ok(citationIds(page.data.result).includes('K001'))
  page.loadCitation('knowledge', 'K001')
  assert.equal(page.data.citationDetail.available, true)
})

test('页面：证据加载失败退出加载并清空旧结果，恢复后重试返回新问题而不是旧结论', async () => {
  const page = loadPage('miniprogram/pages/qa/index.js')
  page.onLoad()
  await askThroughPage(page, '浓茶能解酒吗？')
  assert.ok(citationIds(page.data.result).includes('K019'))

  page.onToggleEvidenceFailure()
  assert.equal(page.data.testFailure, true)
  await askThroughPage(page, '六大茶类是按什么分的？')
  assert.equal(page.data.status, 'error')
  assert.equal(page.data.loading, false)
  assert.equal(page.data.result, null)
  assert.equal(page.data.contextLabel, '', '新问题失败时不得继续显示上一轮话题标签')
  assert.ok(page.data.errorText.includes('证据加载失败'))

  page.onToggleEvidenceFailure()
  assert.equal(page.data.testFailure, false)
  const promise = page.onRetry()
  assert.equal(page.data.status, 'loading')
  await promise
  assert.equal(page.data.status, 'answered')
  assert.ok(citationIds(page.data.result).includes('K001'))
  assert.ok(!citationIds(page.data.result).includes('K019'), '重试不得回填上一次 K019 的结论或引用')
  assertNoProductData(page.data.result)
})

;(async () => {
  let passed = 0
  const failures = []
  for (const item of tests) {
    resetEnvironment()
    try {
      await item.fn()
      passed += 1
      console.log('PASS  ' + item.name)
    } catch (err) {
      failures.push(item.name)
      console.error('FAIL  ' + item.name + '：' + (err && err.stack ? err.stack : err))
      process.exitCode = 1
    }
  }
  resetEnvironment()
  console.log('SUMMARY ' + passed + '/' + tests.length + ' passed')
  if (failures.length) console.error('FAILED_TESTS=' + failures.join(' | '))
})()
