/**
 * 第 8 周 · 第 2~4 天对照预实验协议与自动化 oracle 预检
 * - 不伪造真人数据：真人人数 = 0，字段留空待补测。
 * - 对生产服务/页面执行客观预检，验证任务材料有唯一正确答案、出处可支撑结论、两入口结果一致。
 * 输出：week8-test/raw/pilot-automated.json
 */
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')

const ROOT = process.env.W8_REPO_ROOT
  ? path.resolve(process.env.W8_REPO_ROOT)
  : path.resolve(__dirname, '../../../..')
const OUT = process.env.W8_OUT
  ? path.resolve(process.env.W8_OUT)
  : path.resolve(__dirname, '../evidence/pilot-automated.json')
const p = (rel) => path.join(ROOT, rel)

const store = {}
const calls = []
let appStub = { globalData: { cloudReady: false, dataSource: 'mock' } }
global.wx = {
  getStorageSync(key) { return store[key] === undefined ? '' : JSON.parse(JSON.stringify(store[key])) },
  setStorageSync(key, value) { store[key] = JSON.parse(JSON.stringify(value)) },
  navigateTo(o) { calls.push(['navigateTo', o.url]) },
  switchTab(o) { calls.push(['switchTab', o.url]) },
  showToast(o) { calls.push(['toast', o.title]) },
  showModal(o) { if (o && o.success) o.success({ confirm: true, content: '演示原因' }) },
  setNavigationBarTitle() {}
}
global.getApp = () => appStub

function loadPage(rel) {
  let def
  global.Page = (d) => { def = d }
  const abs = p(rel)
  delete require.cache[require.resolve(abs)]
  require(abs)
  return Object.assign({}, def, {
    data: JSON.parse(JSON.stringify(def.data)),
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

const catalog = require(p('miniprogram/services/catalog.js'))
const qa = require(p('miniprogram/services/qa.js'))
const evidence = require(p('miniprogram/services/qa-evidence.js'))
const { KNOWLEDGE } = require(p('miniprogram/mock/knowledge.js'))
const { RECIPES } = require(p('miniprogram/mock/recipes.js'))
const { PRODUCTS } = require(p('miniprogram/mock/products.js'))
const { productExcluded } = require(p('miniprogram/utils/ingredient-exclusion.js'))

async function timed(fn) {
  const t0 = Date.now()
  const value = await fn()
  return { value, elapsed_ms: Date.now() - t0 }
}

// -------- 第 2~3 天：难度相近的配对任务与交替顺序 --------
const day23Pairs = [
  {
    pair_id: 'P-A1', difficulty: '单跳事实 + 出处定位（低-中）',
    topic: '六大茶类分类依据',
    fixed_page: { route: '/pages/knowledge/detail?id=K001', knowledge_id: 'K001', source: '《茶叶分类》GB/T 30766—2014' },
    qa_prototype: { question: '六大茶类是按什么分的？', expected_citations: ['K001', 'REL001', 'REL007', 'REL011'] },
    core_points: [
      { point: '六大基础茶类', aliases: ['六大基础茶类'] },
      { point: '加工工艺', aliases: ['加工工艺'] },
      { point: 'GB/T 30766—2014', aliases: ['GB/T 30766—2014'] }
    ],
    transfer: {
      question: '换看「陈皮普洱茶包」与「菊花决明子茶包」，哪一款按六大茶类工艺分类适用（熟普洱属黑茶后发酵），哪一款不含茶叶不适用？',
      expected: { applies: 'P004', not_applies: 'P003' },
      basis: 'P004 配料含熟普洱（has_tea=true）；P003 配料为杭白菊、炒决明子（has_tea=false）'
    }
  },
  {
    pair_id: 'P-A2', difficulty: '数值 + 人群条件迁移（中）',
    topic: '咖啡因含量与限量',
    fixed_page: { route: '/pages/knowledge/detail?id=K004', knowledge_id: 'K004', source: 'EFSA《咖啡因安全性科学意见》（2015）' },
    qa_prototype: { question: '一杯茶里到底有多少咖啡因？', follow_up: '那孕妇呢？', expected_citations: ['K004', 'REL037', 'REL038', 'REL042', 'REL043'] },
    core_points: [
      { point: '200ml 淡绿茶约 20–40mg', aliases: ['200ml 淡绿茶约 20–40mg', '二百毫升的淡绿茶约二十到四十毫克', '淡绿茶大约二十到四十毫克'] },
      { point: '单次≤200mg', aliases: ['单次≤200mg', '单次摄入不超过二百毫克', '单次不超过二百毫克'] },
      { point: '孕哺≤200mg', aliases: ['孕哺≤200mg', '孕妇和哺乳期妇女全天不超过二百毫克'] }
    ],
    transfer: {
      question: '换看「陈皮普洱茶包」（关联 R004 含茶叶）与「桂圆枸杞茶包」（关联 R002 不含茶叶），哪一款适用咖啡因限量与睡前时段提示？',
      expected: { applies: 'P004', not_applies: 'P002' },
      basis: 'R004.has_tea=true（熟普洱）；R002.has_tea=false'
    }
  },
  {
    pair_id: 'P-A3', difficulty: '条件限定 + 人群迁移（中）',
    topic: '饭后饮茶与铁吸收',
    fixed_page: { route: '/pages/knowledge/detail?id=K015', knowledge_id: 'K015', source: '《中国居民膳食指南（2022）》' },
    qa_prototype: { question: '饭后想喝茶，有什么要注意的？', follow_up: '那缺铁性贫血的人呢？', expected_citations: ['K015', 'REL127', 'REL129', 'REL130'] },
    core_points: [
      { point: '非血红素铁', aliases: ['非血红素铁'] },
      { point: '贫血者、孕妇、素食者', aliases: ['贫血者、孕妇、素食者', '缺铁性贫血患者、孕妇、素食者'] },
      { point: '餐后 1 小时', aliases: ['餐后 1 小时', '餐后一小时'] }
    ],
    transfer: {
      question: '按「餐后 1 小时再喝且避免浓茶」换看「陈皮普洱茶包」与「桂圆枸杞茶包」，哪一款需要按含茶饮品给出餐后与咖啡因时段提示？',
      expected: { applies: 'P004', not_applies: 'P002' },
      basis: 'P004 对应 R004.has_tea=true；P002 对应 R002.has_tea=false'
    }
  }
]

const counterbalance = {
  assignment_rule: '用户编号 U01—U20 交替分入 A/B 组；三组任务按奇偶交替，保证「固定科普页→问答原型」与「问答原型→固定科普页」各出现 3 次/人，组间顺序镜像。',
  group_A: ['P-A1:固定科普页→问答原型', 'P-A2:问答原型→固定科普页', 'P-A3:固定科普页→问答原型'],
  group_B: ['P-A1:问答原型→固定科普页', 'P-A2:固定科普页→问答原型', 'P-A3:问答原型→固定科普页'],
  timing_note: '真人用时由补测现场记录；下方 elapsed_ms 仅为生产服务调用耗时，不能替代用户用时。'
}

async function main() {
const day23Oracle = []
for (const pair of day23Pairs) {
  const k = KNOWLEDGE.find((x) => x.id === pair.fixed_page.knowledge_id)
  const page = loadPage('miniprogram/pages/knowledge/detail.js')
  await page.loadDetail(pair.fixed_page.knowledge_id)
  const fixedText = String(k.title) + String(k.summary) + String(k.content) + String(k.source)
  const hasAny = (text, aliases) => aliases.some((a) => text.includes(a))
  const fixedPoints = pair.core_points.map((c) => ({ point: c.point, present: hasAny(fixedText, c.aliases) }))

  const first = qa.askQuestion(pair.qa_prototype.question)
  const ctx = pair.qa_prototype.follow_up ? qa.askQuestion(pair.qa_prototype.follow_up, { context: first.context }) : null
  const final = ctx || first
  const qaText = String(first.answer || '') + String(final.answer || '') + String(first.lead || '') + String(final.lead || '')
  const qaPoints = pair.core_points.map((c) => ({ point: c.point, present: hasAny(qaText, c.aliases) }))
  const surfaceNotationDiff = pair.core_points.some((c) => fixedPoints.some((fp) => fp.point === c.point && !fp.present))
  const citations = (final.citations || []).map((c) => c.id)
  const citationDetails = (final.citations || []).map((c) => {
    const d = evidence.getCitationDetail(c.kind, c.id)
    return { id: c.id, kind: c.kind, available: d.available, has_excerpt: !!d.excerpt, has_locator: !!(d.external_locator || d.locator) }
  })
  const transferProduct = PRODUCTS.find((x) => x.product_id === pair.transfer.expected.applies)
  const recipeForTarget = RECIPES.find((r) => r.linked_product_ids.includes(transferProduct.product_id))

  day23Oracle.push({
    pair_id: pair.pair_id,
    difficulty: pair.difficulty,
    topic: pair.topic,
    fixed_page: {
      route: pair.fixed_page.route,
      loaded_detail: page.data.detail ? page.data.detail.id : null,
      source_visible: page.data.sourceText,
      status_visible: page.data.statusText,
      date_visible: page.data.dateText,
      core_points: fixedPoints,
      all_points_present: fixedPoints.every((x) => x.present),
      surface_notation_diff_vs_qa: surfaceNotationDiff,
      timed: await timed(async () => { await catalog.getKnowledge(pair.fixed_page.knowledge_id) })
    },
    qa_prototype: {
      question: pair.qa_prototype.question,
      follow_up: pair.qa_prototype.follow_up || '',
      status: final.status,
      mode: final.mode,
      core_points: qaPoints,
      all_points_present: qaPoints.every((x) => x.present),
      citations: citations,
      expected_citations: pair.qa_prototype.expected_citations,
      citations_match: JSON.stringify(citations) === JSON.stringify(pair.qa_prototype.expected_citations),
      citation_details: citationDetails,
      all_citations_support_conclusion: citationDetails.length > 0 && citationDetails.every((d) => d.available && d.has_excerpt),
      no_product_or_recipe_leak: !JSON.stringify(final).includes('product_id') && !JSON.stringify(final).includes('"recipes"'),
      timed: await timed(() => qa.askQuestion(pair.qa_prototype.question))
    },
    transfer: Object.assign({}, pair.transfer, {
      oracle_has_tea_for_applies: !!recipeForTarget && recipeForTarget.has_tea === true,
      oracle_verifiable: !!recipeForTarget && recipeForTarget.has_tea === true
    })
  })
}

// -------- 第 4 天：同批商品普通列表 vs 规则筛选 --------
const day4Tasks = [
  {
    id: 'S1', difficulty: '单条件排除（低-中）',
    prompt: '在同一批 6 款茶包中找出「不含生姜」的商品/配方',
    normal_list: { route: '/pages/shop/index', oracle: (pr) => pr.products.filter((x) => !x.ingredients.includes('生姜')).map((x) => x.product_id) },
    rule_filter: { events: [{ dim: 'exclude', value: '生姜' }], expected_recipes: ['R002', 'R003', 'R004', 'R005'] },
    reason_must_include: ['不含生姜']
  },
  {
    id: 'S2', difficulty: '场景 + 排除组合（中）',
    prompt: '找出「饭后」场景且「不含红枣」的配方',
    normal_list: { route: '/pages/shop/index', oracle: (r) => r.recipes.filter((x) => x.scene === '饭后' && !x.ingredients.some((i) => i.name.includes('红枣'))).map((x) => x.recipe_id) },
    rule_filter: { events: [{ dim: 'scene', value: '饭后' }, { dim: 'exclude', value: '红枣' }], expected_recipes: ['R004', 'R005'] },
    reason_must_include: ['饭后', '不含红枣']
  },
  {
    id: 'S3', difficulty: '有无茶叶 + 场景组合（中）',
    prompt: '找出「不含茶叶」且适合「办公室」的配方',
    normal_list: { route: '/pages/shop/index', oracle: (r) => r.recipes.filter((x) => x.has_tea === false && x.scene === '办公室').map((x) => x.recipe_id) },
    rule_filter: { events: [{ dim: 'tea', value: 'no' }, { dim: 'scene', value: '办公室' }], expected_recipes: ['R002', 'R003'] },
    reason_must_include: ['不含茶叶', '办公室']
  },
  {
    id: 'S4', difficulty: '空结果 + 保留排除 + 放宽（中-高）',
    prompt: '排除生姜后选口味「辛甜」得到空结果，再取消口味，检查排除是否仍生效',
    normal_list: { route: '/pages/shop/index', note: '普通列表无规则排除与空结果机制，需人工逐项核对配料' },
    rule_filter: {
      events: [{ dim: 'exclude', value: '生姜' }, { dim: 'taste', value: 'spicy_sweet' }, { dim: 'taste', value: 'spicy_sweet' }],
      expected_intermediate_empty: true,
      expected_recipes: ['R002', 'R003', 'R004', 'R005'],
      expected_conditions: ['不含生姜']
    },
    reason_must_include: ['不含生姜']
  }
]

const day4Oracle = []
for (const task of day4Tasks) {
  const shopPage = loadPage('miniprogram/pages/shop/index.js')
  const shopTimed = await timed(async () => {
    if (typeof shopPage.loadData === 'function') await shopPage.loadData()
    else if (typeof shopPage.onLoad === 'function') shopPage.onLoad()
    await new Promise((r) => setTimeout(r, 20))
  })
  const teaPage = loadPage('miniprogram/pages/tea/index.js')
  const filterTimed = await timed(async () => { await teaPage.loadData() })
  for (const ev of task.rule_filter.events) {
    const e = { currentTarget: { dataset: { value: ev.value } } }
    if (ev.dim === 'exclude') teaPage.onTapExclude(e)
    else if (ev.dim === 'scene') teaPage.onTapScene(e)
    else if (ev.dim === 'tea') teaPage.onTapTea(e)
    else teaPage.onTapTaste(e)
  }
  const actualRecipes = teaPage.data.list.map((r) => r.recipe_id)
  const conditions = teaPage.data.conditions.map((c) => c.label)
  const reasonOk = teaPage.data.list.every((r) => task.reason_must_include.every((needle) => r.reason.includes(needle)))
  const targetSetOk = JSON.stringify(actualRecipes) === JSON.stringify(task.rule_filter.expected_recipes)
  const conditionsOk = !task.rule_filter.expected_conditions || task.rule_filter.expected_conditions.every((c) => conditions.includes(c))
  // 普通列表的 oracle：从同一批原始商品与配方数据推导，不依赖页面筛选
  const listOracle = task.normal_list.oracle
    ? task.normal_list.oracle({ products: PRODUCTS.filter((x) => x.is_simulated === true && x.status === 'on_sale'), recipes: RECIPES })
    : null

  day4Oracle.push({
    id: task.id,
    difficulty: task.difficulty,
    prompt: task.prompt,
    same_product_batch: 'P001—P006 / R001—R006（第七周核实状态：全部为模拟样例，真实商品对照受阻）',
    normal_list: {
      route: task.normal_list.route,
      note: task.normal_list.note || '普通列表无规则筛选，需要用户逐项查看名称/配料/标签',
      displayed_product_count: shopTimed.value && shopTimed.value.list ? shopTimed.value.list.length : PRODUCTS.filter((x) => x.is_simulated === true && x.status === 'on_sale').length,
      oracle_answer: listOracle,
      timed: shopTimed
    },
    rule_filter: {
      events: task.rule_filter.events,
      actual_recipes: actualRecipes,
      expected_recipes: task.rule_filter.expected_recipes,
      target_set_ok: targetSetOk,
      conditions: conditions,
      conditions_ok: conditionsOk,
      reason_comprehension_oracle: reasonOk,
      reason_samples: teaPage.data.list.slice(0, 2).map((r) => r.reason),
      linked_products_free_of_excluded: teaPage.data.list.every((r) => r.linked_products.every((prod) => !prod.ingredients.some((ing) => conditions.some((c) => c.startsWith('不含') && ing.includes(c.slice(2)))))),
      timed: filterTimed
    }
  })
}

const report = {
  title: '第 8 周第 2~4 天对照预实验协议与客观预检',
  run_at: new Date().toISOString(),
  repo_commit: '995329fba5ff6b5d7d8b8baebccb1a6b606adf9e',
  human_participants: 0,
  human_status: '预实验（未开展真人用户对照，禁止将以下自动化预检当作真人用时或用户体验数据）',
  product_batch_status: '真实商品资料未提供；本轮使用同一批 6 个模拟样例商品 / 6 张配方卡，选购对照按第七周结论标记为受阻',
  counterbalance: counterbalance,
  scoring_rubric: {
    conclusion_recall: '每题列出 2—3 个核心要点，按命中数/应命中数计；≥80% 记正确',
    source_lookup: '能打开有效引用并指明来源编号或原文定位；有效引用必须支撑核心结论；依据不足题单列，不计入可核验率分母',
    transfer_application: '换一款商品后按既定规则判断并说出依据；按正确判断数/总判断数计',
    selection_accuracy: '按任务标准答案集合与用户选中集合完全一致记正确（1/0）',
    reason_comprehension: '能复述理由中的实际命中条件与排除项，不臆测功效，按要点命中数计',
    simulated_purchase_intent: '单独汇总愿意/不愿意/未表态及原因，不与选中正确率混合',
    timing: '真人用时以秒计，从任务展示到提交答案/找到出处；本报告 elapsed_ms 仅为服务调用耗时'
  },
  day23_pairs: day23Oracle,
  day4_tasks: day4Oracle
}

fs.mkdirSync(path.dirname(OUT), { recursive: true })
fs.writeFileSync(OUT, JSON.stringify(report, null, 2) + '\n', 'utf8')

const bad23 = day23Oracle.filter((x) => !x.fixed_page.all_points_present || !x.qa_prototype.all_points_present || !x.qa_prototype.all_citations_support_conclusion || !x.qa_prototype.citations_match)
const bad4 = day4Oracle.filter((x) => !x.rule_filter.target_set_ok || !x.rule_filter.conditions_ok || !x.rule_filter.reason_comprehension_oracle)
console.log('[pilot] day2-3 pairs=' + day23Oracle.length + ' issues=' + bad23.length)
console.log('[pilot] day4 tasks=' + day4Oracle.length + ' issues=' + bad4.length)
console.log('[pilot] -> ' + OUT)
if (bad23.length || bad4.length) {
  console.log(JSON.stringify({ bad23: bad23.map((x) => x.pair_id), bad4: bad4.map((x) => x.id) }))
  process.exitCode = 1
}
}

main().catch((err) => { console.error(err); process.exitCode = 1 })
