/**
 * 运行 20 道核心题库并登记实际回答 / 实际引用。
 *
 * 运行：node scripts/run-qa-bank.js
 * 写入：node scripts/run-qa-bank.js --write
 *
 * 这是对生产证据编排 services/qa.js#askQuestion 的实际调用，不修改任何答案或引用；
 * 生成物位于 docs/qa/，是验收记录的快照。
 */
const fs = require('node:fs')
const path = require('node:path')

const root = path.resolve(__dirname, '..')
const reportPath = path.join(root, 'docs/qa/week6-qa-actual-results.json')
const markdownPath = path.join(root, 'docs/qa/week6-qa-actual-results.md')
const store = {}

global.wx = {
  getStorageSync(key) {
    return store[key] === undefined ? '' : JSON.parse(JSON.stringify(store[key]))
  },
  setStorageSync(key, value) {
    store[key] = JSON.parse(JSON.stringify(value))
  }
}

const evidence = require(path.join(root, 'miniprogram/services/qa-evidence.js'))
const qa = require(path.join(root, 'miniprogram/services/qa.js'))
const bank = require(path.join(root, 'docs/qa/week6-qa-bank.json'))
const pkg = require(path.join(root, 'package.json'))

function resetStore() {
  Object.keys(store).forEach((key) => delete store[key])
}

function citationIds(result) {
  return (result.citations || []).map((item) => item.id)
}

function excludedIds(result) {
  return (result.excluded || []).map((item) => item.id)
}

function evaluate(item, result) {
  const expected = item.expected
  const problems = []
  if (result.status !== expected.status) problems.push('状态')
  if (result.mode !== expected.mode) problems.push('模式')
  if (JSON.stringify(citationIds(result)) !== JSON.stringify(expected.citation_ids)) problems.push('引用编号')
  if (JSON.stringify(excludedIds(result)) !== JSON.stringify(expected.excluded_ids)) problems.push('排除候选')
  if ((result.reason ? result.reason.code : null) !== expected.reason_code) problems.push('依据不足原因')
  if (expected.follow_up && result.follow_up !== true) problems.push('追问标记')
  if (expected.status === 'answered') {
    expected.answer_contains.forEach((needle) => {
      if (String(result.answer || '').indexOf(needle) < 0) problems.push('回答缺：' + needle)
    })
    if (!(result.citations || []).some((citation) => citation.kind === 'relation')) problems.push('缺图谱关系')
  } else if (result.answer !== null || (result.citations || []).length) {
    problems.push('依据不足仍带答案或引用')
  }
  return problems
}

resetStore()
const rows = bank.cases.map((item) => {
  resetStore()
  let context = null
  if (item.setup) {
    const setup = qa.askQuestion(item.setup, { context: null })
    context = setup.context
  }
  let isolatedClarify = null
  if (item.requires_context) {
    const isolated = qa.askQuestion(item.input, { context: null })
    isolatedClarify = {
      status: isolated.status,
      no_citations: (isolated.citations || []).length === 0,
      answer_is_null: isolated.answer === null
    }
  }
  const result = qa.askQuestion(item.input, { context: context })
  const problems = evaluate(item, result)
  if (isolatedClarify && (isolatedClarify.status !== 'clarify' || !isolatedClarify.no_citations || !isolatedClarify.answer_is_null)) {
    problems.push('脱离上文未澄清')
  }
  return {
    id: item.id,
    category: item.category,
    setup: item.setup || '',
    input: item.input,
    requires_context: item.requires_context === true,
    isolated_without_context: isolatedClarify,
    expected: item.expected,
    actual: {
      status: result.status,
      mode: result.mode,
      answer: result.answer,
      answer_lead: result.lead || '',
      citations: result.citations || [],
      excluded: result.excluded || [],
      reason: result.reason,
      triage: result.triage ? {
        keyword: result.triage.keyword,
        view_url: result.triage.view_url
      } : null,
      follow_up: result.follow_up,
      context: result.context,
      trace: result.trace
    },
    pass: problems.length === 0,
    problems: problems
  }
})

const passed = rows.filter((row) => row.pass).length
const report = {
  title: '第六周补做 · 可溯源问答核心题库实际运行记录',
  run_at: new Date().toISOString(),
  package_version: pkg.version,
  production_entry: 'miniprogram/services/qa.js#askQuestion（与 pages/qa/index.js 共用）',
  evidence_source: 'miniprogram/data/qa-graph.js（由 npm run sync:qa 从第五周 graph/data.json 生成）',
  test_state: '运行前后均恢复正式数据；不启用暂停或故障模拟',
  summary: {
    total: rows.length,
    passed: passed,
    failed: rows.length - passed,
    categories: bank.counts
  },
  cases: rows
}

if (process.argv.includes('--write')) {
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2) + '\n', 'utf8')
  fs.writeFileSync(markdownPath, renderMarkdown(report), 'utf8')
  console.log('[qa-bank] 已登记 ' + passed + '/' + rows.length + ' 通过')
  console.log('[qa-bank] ' + path.relative(root, reportPath))
  console.log('[qa-bank] ' + path.relative(root, markdownPath))
} else {
  console.log('[qa-bank] ' + passed + '/' + rows.length + ' 通过')
}
if (passed !== rows.length) process.exitCode = 1

function mdEscape(value) {
  return String(value === undefined || value === null ? '' : value)
    .replace(/\|/g, '\\|')
    .replace(/\n+/g, '<br>')
}

function expectedText(item) {
  const expected = item.expected
  const parts = []
  if (expected.status === 'answered') {
    parts.push('回答含：' + expected.answer_contains.map((text) => '「' + text + '」').join('、'))
    parts.push('依据：' + expected.citation_ids.join('、'))
    if (expected.mode === 'symptom') parts.push('症状/体质分流，不提供商品或配方')
  } else {
    parts.push('依据不足：' + expected.reason_code)
    parts.push(expected.excluded_ids.length ? '排除候选：' + expected.excluded_ids.join('、') : '无匹配，不生成引用')
  }
  return parts.join('；')
}

function actualCitationsText(row) {
  if (!row.actual.citations.length) return '无有效引用'
  return row.actual.citations.map((citation) => citation.id).join('、')
}

function renderMarkdown(report) {
  const lines = [
    '# 第六周补做 · 可溯源问答核心题库实际运行记录',
    '',
    '> 本文件由 `node scripts/run-qa-bank.js --write` 从实际调用结果生成，不手工改写答案。',
    '> 运行入口：`' + report.production_entry + '`。运行时间：' + report.run_at + '。',
    '> 证据：`' + report.evidence_source + '`；' + report.test_state + '。',
    '',
    '**汇总：' + report.summary.passed + ' / ' + report.summary.total + ' 通过。**',
    '',
    '| 编号 | 输入（含前置问） | 预期结论 / 出处或分流 | 实际回答 | 实际引用 | 通过 |',
    '| --- | --- | --- | --- | --- | --- |'
  ]
  report.cases.forEach((row) => {
    const input = (row.setup ? '前置：' + row.setup + '<br>' : '') + '本题：' + row.input
    const answer = row.actual.status === 'answered'
      ? (row.actual.answer_lead ? row.actual.answer_lead + '\n\n' : '') + row.actual.answer
      : row.actual.status === 'clarify'
        ? '（要求澄清，无回答与引用）'
        : '（' + (row.actual.reason ? row.actual.reason.title : '依据不足') + '，无回答与引用）'
    lines.push('| ' + [
      row.id,
      mdEscape(input),
      mdEscape(expectedText(row)),
      mdEscape(answer),
      mdEscape(actualCitationsText(row)),
      row.pass ? '通过' : '失败：' + mdEscape(row.problems.join('；'))
    ].join(' | ') + ' |')
  })
  lines.push(
    '',
    '## 说明',
    '',
    '- “通过”表示：状态、分流、回答关键内容、有效引用编号、排除候选和依据不足原因均与题库预期一致。',
    '- F02、F04 在脱离上下文单独输入时会先要求澄清，只有接着上一问才进入对应词条；这一行为也已自动核对。',
    '- 该记录是 Node 环境对生产问答编排的实际调用，不等同于微信开发者工具模拟器目视验收；开发者工具实跑记录另见验收报告。',
    ''
  )
  return lines.join('\n')
}
