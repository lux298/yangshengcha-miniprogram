/**
 * 第 8 周 · 第 5 天指标统计（对照第六周 20 道题库，逐条核验「有效引用是否支撑核心结论」）
 * 实际调用生产问答入口 services/qa.js#askQuestion 与 services/qa-evidence.js#getCitationDetail
 * 输出：week8-test/raw/qa-metrics.json
 *
 * 指标口径：
 *  - 来源可核验率（主口径）= 应回答题中「所有核心结论子句都能在当前有效引用摘录中找到直接支撑，
 *    且每条有效引用来源编号/名称、内部位置、外部定位与摘录齐全」的题数 / 应回答题数；依据不足题单列
 *  - 来源可核验率（全题库口径）= (主口径达标题数 + 依据不足题正确拦截数) / 20
 *  - 问答溯源命中率 = 实际有效引用编号集合与题库预期集合完全一致的题数 / 20
 *  - 明显错答率 = 出现错结论/无关回答/症状题推荐商品或配方/依据不足题编造答案或有效引用的题数 / 20
 */
const fs = require('node:fs')
const path = require('node:path')

const ROOT = process.env.W8_REPO_ROOT
  ? path.resolve(process.env.W8_REPO_ROOT)
  : path.resolve(__dirname, '../../../..')
const OUT = process.env.W8_OUT
  ? path.resolve(process.env.W8_OUT)
  : path.resolve(__dirname, '../evidence/qa-metrics.json')
const p = (rel) => path.join(ROOT, rel)

const store = {}
global.wx = {
  getStorageSync(key) { return store[key] === undefined ? '' : JSON.parse(JSON.stringify(store[key])) },
  setStorageSync(key, value) { store[key] = JSON.parse(JSON.stringify(value)) }
}

const qa = require(p('miniprogram/services/qa.js'))
const evidence = require(p('miniprogram/services/qa-evidence.js'))
const graph = require(p('docs/08-第5周知识库与图谱/graph/data.json'))
const bank = require(p('docs/qa/week6-qa-bank.json'))
const pkg = require(p('package.json'))
const routes = require(p('miniprogram/data/qa-routes.js'))

// 每题核心结论子句及可被有效引用摘录支持的等价表述（人工核对语义后登记，避免字面数字/大小写误判）
const CLAIMS = {
  N01: [
    ['六大基础茶类', ['六大基础茶类']],
    ['按加工工艺与发酵程度分类', ['加工工艺', '发酵程度']],
    ['茶多酚酶促氧化非微生物发酵，仅黑茶后发酵有微生物参与', ['和做馒头、酿酒那种微生物发酵不是一回事', '只有黑茶的后发酵有微生物参与']]
  ],
  N02: [
    ['200ml 淡绿茶 20–40mg、红茶 40–60mg', ['二百毫升的淡绿茶约二十到四十毫克']],
    ['健康成人单次≤200mg、全天≤400mg', ['单次摄入不超过二百毫克、全天不超过四百毫克']],
    ['孕哺≤200mg', ['孕妇和哺乳期妇女全天不超过二百毫克']],
    ['限量为全部来源总量', ['所有来源摄入的总量']]
  ],
  N03: [
    ['四批合计 106 种', ['四批相加，共 106 种']],
    ['目录只证明可食用、不证明功效', ['证明不了一杯茶能治什么']]
  ],
  N04: [
    ['熬夜后以温水、淡茶补水分，投茶量减半', ['温水为主', '投茶量减半']],
    ['不靠浓茶硬撑', ['用咖啡因把疲劳信号盖住']],
    ['咖啡因全天总量不超过 EFSA 限量', ['全天不超过四百毫克', 'EFSA']]
  ],
  N05: [
    ['多酚结合非血红素铁降低吸收率', ['非血红素铁']],
    ['健康人偶尔一次影响有限', ['健康人偶尔饭后喝一杯']],
    ['贫血者等人群餐后 1 小时再喝且避免浓茶', ['餐后一小时再喝茶']]
  ],
  N06: [
    ['睡前 3 小时内不喝含咖啡因的茶', ['睡前 3 小时内不喝', '睡前3小时内不喝', '睡前三小时']],
    ['咖啡因半衰期约 5 小时', ['半衰期大约五小时']],
    ['单次约 100mg 接近入睡影响入睡与深睡眠', ['单次一百毫克咖啡因']],
    ['不含咖啡因花草茶可替代但控制量', ['不含咖啡因的饮品', '量要控制在一小杯']]
  ],
  N07: [
    ['成年男性约 1700ml、女性约 1500ml', ['一千七百毫升', '1700']],
    ['白水应过半', ['白水占一半以上']],
    ['浓茶利尿增加水分流失', ['浓茶有利尿作用']],
    ['久坐关键是起身活动', ['起身走动', '起来活动']]
  ],
  N08: [
    ['咖啡因不参与酒精代谢', ['不参与这个过程的任何一步']],
    ['浓茶叠加酒精刺激胃黏膜、加快心率', ['刺激胃黏膜，加快心率']],
    ['「清醒的醉酒」最危险', ['清醒的醉酒']]
  ],
  F01: [
    ['绿茶杀青灭活酶、茶多酚保留', ['杀青，用高温把酶灭活']],
    ['红茶发酵氧化生成茶黄素、茶红素', ['茶黄素、茶红素']],
    ['两者咖啡因差别不大', ['咖啡因含量差别其实不大']]
  ],
  S01: [
    ['失眠定义：合适睡眠机会与环境仍不满足且影响日间功能', ['影响日间社会功能']],
    ['慢性失眠每周≥3 次、持续≥3 个月', ['每周出现三次以上、持续三个月', '每周≥3 次']],
    ['首选治疗为 CBT-I，不是先吃药', ['认知行为治疗（CBT-I）']]
  ],
  S02: [
    ['心慌心悸主观感受与常见诱因', ['心跳快、心跳重、节律不齐']],
    ['反复发作需排查早搏、房颤、室上速', ['早搏、房颤、室上速']],
    ['排查甲亢、贫血、电解质紊乱', ['甲状腺功能亢进、贫血、电解质紊乱']]
  ],
  S03: [
    ['气血不足现代医学对应缺铁性贫血等', ['缺铁性贫血']],
    ['先查客观指标再谈调理', ['先排查客观指标再谈调理']]
  ]
}

CLAIMS.F02 = CLAIMS.N02
CLAIMS.F03 = CLAIMS.N04
CLAIMS.F04 = CLAIMS.N05

// 已知未纳入当前路由、但图谱中已发布且可直接支撑缺失子句的关系（修复建议依据）
const ROUTE_GAP_HINTS = {
  N04: ['REL121', 'REL122'],
  N06: [],
  N08: ['REL153'],
  F03: ['REL121', 'REL122'],
  S01: [],
  S02: ['REL207', 'REL208']
}

function norm(text) {
  return String(text || '').replace(/\s+/g, '')
}

function citationCompleteness(citation) {
  const d = evidence.getCitationDetail(citation.kind, citation.id)
  const complete = !!(
    d && d.available === true &&
    Array.isArray(d.source_ids) && d.source_ids.length > 0 &&
    d.source_name && d.internal_locator && d.external_locator && d.excerpt
  )
  return {
    id: citation.id,
    kind: citation.kind,
    available: !!(d && d.available),
    source_ids: (d && d.source_ids) || [],
    internal_locator: (d && d.internal_locator) || '',
    has_external_locator: !!(d && d.external_locator),
    excerpt_length: d && d.excerpt ? d.excerpt.length : 0,
    complete: complete,
    excerpt: d && d.excerpt ? d.excerpt : ''
  }
}

function main() {
  const rows = bank.cases.map((item) => {
    Object.keys(store).forEach((k) => delete store[k])
    const expected = item.expected
    let context = null
    if (item.setup) {
      const setup = qa.askQuestion(item.setup, { context: null })
      context = setup.context
    }
    const result = qa.askQuestion(item.input, { context })
    const problems = []
    if (result.status !== expected.status) problems.push('状态不符')
    if (result.mode !== expected.mode) problems.push('模式不符')
    const actualIds = (result.citations || []).map((c) => c.id)
    const expectedIds = expected.citation_ids || []
    if (JSON.stringify(actualIds) !== JSON.stringify(expectedIds)) problems.push('引用集合不符')
    const excludedIds = (result.excluded || []).map((x) => x.id)
    if (JSON.stringify(excludedIds) !== JSON.stringify(expected.excluded_ids || [])) problems.push('排除候选不符')
    if ((result.reason ? result.reason.code : null) !== expected.reason_code) problems.push('依据不足原因不符')
    if (expected.follow_up && result.follow_up !== true) problems.push('追问标记不符')
    if (expected.status === 'answered') {
      expected.answer_contains.forEach((needle) => {
        if (!String(result.answer || '').includes(needle)) problems.push('回答缺：' + needle)
      })
      if (!actualIds.some((id) => id.startsWith('REL'))) problems.push('缺图谱关系引用')
    } else if (result.answer !== null || actualIds.length > 0) {
      problems.push('依据不足仍带答案或引用')
    }

    const isAnsweredExpected = expected.status === 'answered'
    const details = (result.citations || []).map(citationCompleteness)
    const excerptsNorm = norm(details.map((d) => d.excerpt).join(' '))
    const claimChecks = isAnsweredExpected
      ? (CLAIMS[item.id] || []).map(([claim, aliases]) => ({
          claim,
          supported: aliases.some((a) => excerptsNorm.includes(norm(a)))
        }))
      : []
    const citationTraceable = details.length > 0 && details.every((d) => d.complete)
    const missingClaims = claimChecks.filter((c) => !c.supported).map((c) => c.claim)
    const supportCoreConclusion = isAnsweredExpected
      ? citationTraceable && claimChecks.length > 0 && missingClaims.length === 0
      : details.length === 0

    const serialized = JSON.stringify(result)
    const symptomProductLeak = expected.mode === 'symptom' && (
      serialized.includes('"products"') || serialized.includes('"recipes"') ||
      serialized.includes('product_id') || serialized.includes('recipe_id')
    )
    const obviousWrongAnswer = problems.length > 0 || symptomProductLeak

    const routeId = isAnsweredExpected
      ? (expected.mode === 'symptom' ? 'symptom-' + item.id : (qa._routes.find((r) => r.knowledge_id === expected.knowledge_id) || {}).id)
      : ''

    return {
      id: item.id,
      category: item.category,
      input: item.input,
      setup: item.setup || '',
      route_id: routeId,
      knowledge_id: expected.knowledge_id,
      expected_status: expected.status,
      actual_status: result.status,
      expected_citations: expectedIds,
      actual_citations: actualIds,
      expected_excluded: expected.excluded_ids || [],
      actual_excluded: excludedIds,
      expected_reason_code: expected.reason_code,
      actual_reason_code: result.reason ? result.reason.code : null,
      bank_pass: problems.length === 0,
      problems: problems,
      is_answered_expected: isAnsweredExpected,
      citation_details: details.map(({ excerpt, ...rest }) => rest),
      citation_traceable: citationTraceable,
      claim_checks: claimChecks,
      missing_claims: missingClaims,
      support_core_conclusion: supportCoreConclusion,
      unlinked_published_relations: (ROUTE_GAP_HINTS[item.id] || []).map((rid) => {
        const rel = graph.relations.find((r) => r.id === rid)
        return {
          id: rid,
          status: rel && rel.status,
          available_in_graph: !!(rel && evidence.relAvailable(rel, { suspended_ids: [], evidence_failure: false })),
          excerpt: rel && rel.evidence ? rel.evidence.excerpt : ''
        }
      }),
      no_leak_on_insufficient: !isAnsweredExpected ? (result.answer === null && actualIds.length === 0) : null,
      symptom_product_leak: symptomProductLeak,
      obvious_wrong_answer: obviousWrongAnswer
    }
  })

  const answered = rows.filter((r) => r.is_answered_expected)
  const insufficient = rows.filter((r) => !r.is_answered_expected)
  const supportedAnswered = answered.filter((r) => r.support_core_conclusion)
  const insufficientBlocked = insufficient.filter((r) => r.no_leak_on_insufficient && r.bank_pass)
  const traceHit = rows.filter((r) => r.bank_pass && JSON.stringify(r.actual_citations) === JSON.stringify(r.expected_citations))
  const wrong = rows.filter((r) => r.obvious_wrong_answer)
  const coverageGaps = answered.filter((r) => !r.support_core_conclusion)

  const report = {
    title: '第 8 周第 5 天 · 对照第六周 20 道题库的指标统计',
    run_at: new Date().toISOString(),
    repo_commit: '995329fba5ff6b5d7d8b8baebccb1a6b606adf9e',
    package_version: pkg.version,
    bank_file: 'docs/qa/week6-qa-bank.json',
    production_entry: 'miniprogram/services/qa.js#askQuestion + miniprogram/services/qa-evidence.js#getCitationDetail',
    definitions: {
      来源可核验率_主口径: '应回答题中「每条有效引用来源编号/名称、内部位置、外部定位与摘录齐全」且「所有核心结论子句都能在有效引用摘录中找到直接支撑」的题数 / 应回答题数；依据不足题单列不计入分母',
      来源可核验率_全题库口径: '(主口径达标题数 + 依据不足题正确拦截且无答案无有效引用题数) / 20',
      问答溯源命中率: '实际有效引用编号集合与题库预期集合完全一致且无旧话题/待核引用混入的题数 / 20',
      明显错答率: '状态/模式/引用/排除候选/原因/关键结论任一不符，或症状题出现商品配方字段，或依据不足题编造答案或引用的题数 / 20',
      引用覆盖不足: '题库通过但至少一条核心结论子句未在当前有效引用摘录中直接支撑；单独计数，属于第 8 周「有效引用必须支撑核心结论」红线问题'
    },
    denominators: {
      total_bank: rows.length,
      expected_answered: answered.length,
      expected_insufficient: insufficient.length,
      category_counts: bank.counts
    },
    results: {
      来源可核验率_主口径: {
        numerator: supportedAnswered.length,
        denominator: answered.length,
        rate: supportedAnswered.length / answered.length,
        ok_ids: supportedAnswered.map((r) => r.id),
        gap_ids: coverageGaps.map((r) => r.id)
      },
      来源可核验率_全题库口径: {
        numerator: supportedAnswered.length + insufficientBlocked.length,
        denominator: rows.length,
        rate: (supportedAnswered.length + insufficientBlocked.length) / rows.length,
        insufficient_blocked_numerator: insufficientBlocked.length,
        insufficient_blocked_ids: insufficientBlocked.map((r) => r.id)
      },
      问答溯源命中率: {
        numerator: traceHit.length,
        denominator: rows.length,
        rate: traceHit.length / rows.length,
        failed_ids: rows.filter((r) => !traceHit.some((t) => t.id === r.id)).map((r) => r.id)
      },
      明显错答率: {
        numerator: wrong.length,
        denominator: rows.length,
        rate: wrong.length / rows.length,
        failed_ids: wrong.map((r) => r.id)
      },
      引用覆盖不足题占比: {
        numerator: coverageGaps.length,
        denominator: answered.length,
        rate: coverageGaps.length / answered.length,
        ids: coverageGaps.map((r) => r.id)
      }
    },
    coverage_gap_details: coverageGaps.map((r) => ({
      id: r.id,
      route_id: r.route_id,
      knowledge_id: r.knowledge_id,
      displayed_citations: r.actual_citations,
      missing_claims: r.missing_claims,
      unlinked_published_relations: r.unlinked_published_relations.map((x) => ({ id: x.id, available_in_graph: x.available_in_graph }))
    })),
    insufficient_cases_listed_separately: insufficient.map((r) => ({
      id: r.id,
      category: r.category,
      input: r.input,
      reason_code: r.actual_reason_code,
      expected_excluded: r.expected_excluded,
      actual_excluded: r.actual_excluded,
      no_answer_no_citation: r.no_leak_on_insufficient,
      bank_pass: r.bank_pass
    })),
    cases: rows
  }

  fs.mkdirSync(path.dirname(OUT), { recursive: true })
  fs.writeFileSync(OUT, JSON.stringify(report, null, 2) + '\n', 'utf8')
  for (const [k, v] of Object.entries(report.results)) {
    console.log('[metrics] ' + k + ' ' + v.numerator + '/' + v.denominator + ' (' + (v.rate * 100).toFixed(1) + '%)')
  }
  console.log('[metrics] -> ' + OUT)
  if (wrong.length) process.exitCode = 1
}

main()
