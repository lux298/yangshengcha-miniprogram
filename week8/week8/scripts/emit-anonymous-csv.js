/**
 * 生成第 8 周匿名对照数据 CSV。
 * 严格区分 AUTO_ORACLE（自动化客观预检）与 HUMAN_PENDING（真人空白模板，不填任何虚构数值）。
 */
const fs = require('node:fs')
const path = require('node:path')

const BASE = path.resolve(__dirname, '..')
const pilot = require(path.join(BASE, 'evidence/pilot-automated.json'))
const OUT = process.env.W8_OUT
  ? path.resolve(process.env.W8_OUT)
  : path.join(BASE, '03-匿名对照数据.csv')

function esc(v) {
  const s = v === undefined || v === null ? '' : String(v)
  return '"' + s.replace(/"/g, '""') + '"'
}

const header = [
  'record_type', 'user_id_anonymous', 'group', 'day', 'task_id', 'task_difficulty',
  'condition_or_route', 'order_position', 'input_or_prompt', 'expected_answer',
  'actual_answer', 'conclusion_recall', 'source_lookup', 'citation_supports_conclusion',
  'transfer_application', 'correct_selection', 'reason_comprehension',
  'service_elapsed_ms_NOT_USER_TIME', 'user_time_sec', 'simulated_purchase_intent',
  'notes'
]

const rows = []

// 第 2~3 天：三对任务的自动化客观 oracle（固定科普页 / 问答原型各一行）
for (const pair of pilot.day23_pairs) {
  const corePoints = pair.qa_prototype.core_points.map((c) => c.point)
  for (const arm of [
    { key: 'fixed_page', name: '固定科普页', pos: '1或2(按A/B交替)' },
    { key: 'qa_prototype', name: '问答原型', pos: '2或1(按A/B交替)' }
  ]) {
    const data = pair[arm.key]
    const points = data.core_points || []
    const present = points.filter((x) => x.present).length
    const supports = arm.key === 'fixed_page'
      ? (data.all_points_present ? '是(内容要点齐全)' : '否')
      : (data.all_citations_support_conclusion ? '是' : '待核(逐条结论覆盖见问题清单)')
    rows.push([
      'AUTO_ORACLE', 'N/A_自动化预检', 'N/A', 'D2-D3', pair.pair_id, pair.difficulty,
      arm.name, arm.pos,
      arm.key === 'qa_prototype' ? data.question + (data.follow_up ? ' → ' + data.follow_up : '') : data.route,
      corePoints.join('；'),
      arm.key === 'qa_prototype' ? (data.citations || []).join('、') : (data.source_visible || ''),
      present + '/' + points.length,
      arm.key === 'qa_prototype' ? '引用详情可用=' + data.all_citations_support_conclusion : '来源字段可见',
      arm.key === 'qa_prototype' ? (data.no_product_or_recipe_leak ? '无商品配方泄露' : '存在泄露') : '不适用',
      pair.transfer.expected.applies + '适用 / ' + pair.transfer.expected.not_applies + '不适用',
      '', '',
      data.timed ? data.timed.elapsed_ms : '',
      '', '',
      arm.key === 'fixed_page' && data.surface_notation_diff_vs_qa ? '数值为汉字表述，与问答阿拉伯数字语义等价' : '服务调用耗时非真人用时'
    ])
  }
}

// 第 4 天：同批商品普通列表 vs 规则筛选
for (const t of pilot.day4_tasks) {
  rows.push([
    'AUTO_ORACLE', 'N/A_自动化预检', 'N/A', 'D4', t.id, t.difficulty,
    '普通列表', '1或2(按A/B交替)', t.prompt,
    t.normal_list.oracle_answer ? t.normal_list.oracle_answer.join('、') : '无规则排除机制，按同批原始数据人工核对',
    t.normal_list.displayed_product_count + ' 款展示（无筛选）', '', '', '', '', '', '',
    t.normal_list.timed ? t.normal_list.timed.elapsed_ms : '', '', '',
    '同一批 P001—P006 / R001—R006；模拟样例，真实商品对照受阻'
  ])
  rows.push([
    'AUTO_ORACLE', 'N/A_自动化预检', 'N/A', 'D4', t.id, t.difficulty,
    '规则筛选', '2或1(按A/B交替)', t.prompt + ' | 事件=' + JSON.stringify(t.rule_filter.events),
    t.rule_filter.expected_recipes.join('、'),
    t.rule_filter.actual_recipes.join('、'),
    '', '',
    t.rule_filter.reason_comprehension_oracle ? '理由文本含全部命中/排除条件' : '理由缺条件',
    '',
    t.rule_filter.target_set_ok ? '1' : '0',
    t.rule_filter.reason_comprehension_oracle ? '1' : '0',
    t.rule_filter.timed ? t.rule_filter.timed.elapsed_ms : '', '', '',
    '条件条=' + t.rule_filter.conditions.join('；') + '；服务调用耗时非真人用时'
  ])
}

// 20 名真人匿名空白模板：不填任何虚构结果
for (let i = 1; i <= 20; i++) {
  const uid = 'U' + String(i).padStart(2, '0')
  const group = i % 2 === 1 ? 'A' : 'B'
  rows.push([ 'HUMAN_PENDING', uid, group, 'D2-D4', 'P-A1/P-A2/P-A3;S1-S4', '按协议固定',
    '待现场记录', '按A/B交替', '待现场记录', '', '', '', '', '', '', '', '', '', '', '',
    '真人实录待补测，本行为空白模板，不代表已采集数据' ])
}

const csv = '\uFEFF' + [header, ...rows].map((r) => r.map(esc).join(',')).join('\r\n') + '\r\n'
fs.mkdirSync(path.dirname(OUT), { recursive: true })
fs.writeFileSync(OUT, csv, 'utf8')
console.log('[anonymous-csv] rows=' + rows.length + ' (AUTO_ORACLE=' + rows.filter((r) => r[0] === 'AUTO_ORACLE').length +
  ', HUMAN_PENDING=' + rows.filter((r) => r[0] === 'HUMAN_PENDING').length + ') -> ' + OUT)
