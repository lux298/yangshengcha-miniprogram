/**
 * 将第五周知识图谱快照适配进小程序打包目录，供“可溯源问答”本地检索使用。
 *
 * 真源：docs/08-第5周知识库与图谱/graph/data.json
 * 产物：miniprogram/data/qa-graph.js（小程序内可直接 require 的 JS 数据模块）
 *
 * 只生成数据，不手改产物。词条状态与关系证据在运行时由
 * miniprogram/services/qa-evidence.js 按同一套规则实时判定。
 *
 * 运行：npm run sync:qa
 */
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')

const root = path.resolve(__dirname, '..')
const SOURCE_PATH = path.join(root, 'docs/08-第5周知识库与图谱/graph/data.json')
const GRAPH_MODULE_PATH = path.join(root, 'docs/08-第5周知识库与图谱/graph/graph.js')
const OUTPUT_PATH = path.join(root, 'miniprogram/data/qa-graph.js')

function pickEvidence(evidence) {
  const ev = evidence || {}
  return {
    paragraph: ev.paragraph,
    excerpt: ev.excerpt || '',
    locator: ev.locator || '',
    source_ids: Array.isArray(ev.source_ids) ? ev.source_ids.slice() : []
  }
}

function buildExport() {
  const graph = require(GRAPH_MODULE_PATH)
  const source = JSON.parse(fs.readFileSync(SOURCE_PATH, 'utf8'))
  const citable = graph.week6CitableList()

  const knowledge = source.knowledge.map((item) => ({
    id: item.id,
    title: item.title,
    category: item.category,
    theme: item.theme,
    status: item.status,
    conclusion: item.conclusion,
    scope: item.scope || null,
    source: item.source,
    source_ids: Array.isArray(item.source_ids) ? item.source_ids.slice() : [],
    locator: item.locator || '',
    locator_status: item.locator_status,
    excerpt: item.excerpt || '',
    related_recipe_ids: Array.isArray(item.related_recipe_ids) ? item.related_recipe_ids.slice() : [],
    version: item.version || '',
    status_reason: item.status_reason || ''
  }))

  const relations = source.relations.map((item) => ({
    id: item.id,
    subject: item.subject,
    predicate: item.predicate,
    object: item.object,
    value: item.value || '',
    knowledge_id: item.knowledge_id,
    support: item.support,
    status: item.status,
    evidence: pickEvidence(item.evidence)
  }))

  const digestInput = JSON.stringify({ knowledge, relations })
  const sourceDigest = crypto.createHash('sha256').update(digestInput).digest('hex')

  return {
    meta: {
      schema_version: 'qa-graph-v1',
      generated_by: 'scripts/export-qa-data.js',
      source_path: 'docs/08-第5周知识库与图谱/graph/data.json',
      graph_generated_at: source.meta && source.meta.generated_at,
      source_of_truth: (source.meta && source.meta.source_of_truth) || '',
      source_digest: sourceDigest,
      exported_at: null,
      citable_ids_at_export: citable.citable.map((item) => item.id),
      citable_summary_at_export: citable.summary,
      counts: {
        knowledge: knowledge.length,
        relations: relations.length
      },
      note: '本文件由脚本生成，请勿手改；更新图谱数据后运行 npm run sync:qa。'
    },
    knowledge,
    relations
  }
}

function serialize(payload) {
  return [
    '/**',
    ' * 本文件由 scripts/export-qa-data.js 自动生成，请勿手改。',
    ' * 真源：docs/08-第5周知识库与图谱/graph/data.json',
    ' * 更新方式：npm run sync:qa',
    ' */',
    'module.exports = ' + JSON.stringify(payload, null, 2),
    ''
  ].join('\n')
}

function main() {
  const payload = buildExport()
  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true })
  fs.writeFileSync(OUTPUT_PATH, serialize(payload), 'utf8')
  console.log('[export-qa] 已生成 ' + path.relative(root, OUTPUT_PATH))
  console.log('[export-qa] 词条 ' + payload.knowledge.length + '，关系 ' + payload.relations.length +
    '，可引用词条 ' + payload.meta.citable_summary_at_export.citable +
    '，可在问答中追溯的关系 ' + payload.relations.filter((relation) => (
      relation.status === 'published' &&
      payload.knowledge.some((knowledge) => (
        knowledge.id === relation.knowledge_id &&
        knowledge.status === 'published' &&
        knowledge.locator_status === 'verified'
      ))
    )).length)
  console.log('[export-qa] source_digest=' + payload.meta.source_digest)
}

if (require.main === module) main()

module.exports = { SOURCE_PATH, OUTPUT_PATH, buildExport, serialize }
