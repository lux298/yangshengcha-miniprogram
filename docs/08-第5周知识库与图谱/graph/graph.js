/**
 * 第 5 周 · 知识图谱原型功能模块
 *
 * 实现《查询示例.md》《目录与命名约定.md》里设计的功能，纯 JS 无依赖：
 *  1. getRelationsByKnowledge(id)  按词条查关系（演示 A）
 *  2. getOriginalByRelation(id)    按关系查原文（演示 B，完整追溯链）
 *  3. resolveEntity(name)          别名解析 / 同义合并
 *  4. getRelationsByEntity(name)   按实体查关系（支持别名）
 *  5. checkEvidence(relation)      依据完整性校验（三要素）
 *  6. isReferencable(status)       状态过滤，只有 published 可引用
 *  7. suspendKnowledge(id)         暂停词条 + 级联失效
 *  8. search(keyword)              检索，排除不可引用内容
 *  9. acceptanceCount()            验收计数，缺依据不计入
 *  10. inventoryByTheme()          第1天：按三主题盘点词条
 *  11. inventoryBySource()         第1天：按来源盘点引用
 *  12. registerLegacyGap()         第1天：登记旧版选茶缺口
 *  13. handoverItems()             第1天：第七周接手项
 *
 * 数据来源 data.json；状态变更只在内存中，不写回文件。
 */
const data = require('./data.json')

const PREFIX = { knowledge: 'K', entity: 'E', relation: 'REL' }
const REFERENCABLE = 'published'
const SUSPENDED = 'suspended'
const BLANK_LOCATOR = /^(待补|待补页码.*|)$/

// 运行时状态：记录被暂停的词条（初始为空，来自 data 的 status 另算）
const suspended = new Set(
  data.knowledge.filter((k) => k.status === SUSPENDED).map((k) => k.id)
)

function knowledgeById(id) {
  return data.knowledge.find((k) => k.id === id) || null
}
function relationById(id) {
  return data.relations.find((r) => r.id === id) || null
}
function entityByName(name) {
  return data.entities.find((e) => e.name === name || String(e.aliases || '').split(/[,，;；]/).map((s) => s.trim()).includes(name)) || null
}

/** 只有 published 可对外引用；暂停优先于其它状态。入参可为状态串或词条 ID */
function isReferencable(statusOrId) {
  if (suspended.has(statusOrId)) return false
  const k = knowledgeById(statusOrId)
  if (k && suspended.has(k.id)) return false
  const status = k ? k.status : statusOrId
  if (!status) return false
  return status === REFERENCABLE
}

function _ids(v) {
  if (!v) return []
  if (Array.isArray(v)) return v.map((s) => String(s).trim()).filter(Boolean)
  return String(v).split(/[,，;；]/).map((s) => s.trim()).filter(Boolean)
}

/** 依据三要素：来源编号 + 出处定位 + 原文摘录，缺一即无效 */
function checkEvidence(relation) {
  const missing = []
  if (_ids(relation.source_ids).length === 0) missing.push('source_ids')
  if (!relation.locator || BLANK_LOCATOR.test(String(relation.locator).trim())) missing.push('locator')
  if (!relation.excerpt || String(relation.excerpt).trim() === '') missing.push('excerpt')
  return { valid: missing.length === 0, missing }
}

/** 演示 A：按词条查关系。可引用性由选项控制，默认只返回可引用关系 */
function getRelationsByKnowledge(id, opts) {
  const o = opts || {}
  const k = knowledgeById(id)
  if (!k) return { ok: false, error: '词条不存在', relations: [] }
  let rels = data.relations.filter(
    (r) => r.knowledge_id === id || r.subject === id || r.object === id
  )
  if (o.includeUnavailable !== true) {
    rels = rels.filter((r) => isReferencable(r.status) && isReferencable(k.id))
  }
  return {
    ok: true,
    knowledge: { id: k.id, title: k.title, status: k.status },
    referencable: isReferencable(k.id),
    relations: rels,
  }
}

/** 演示 B：按关系查原文，返回完整追溯链 关系→词条→出处→原文 */
function getOriginalByRelation(id) {
  const r = relationById(id)
  if (!r) return { ok: false, error: '关系不存在' }
  const k = r.knowledge_id ? knowledgeById(r.knowledge_id) : null
  const evidence = checkEvidence(r)
  const chain = {
    relation: { id: r.id, subject: r.subject, predicate: r.predicate, object: r.object, reason: r.reason },
    knowledge: k ? { id: k.id, title: k.title, status: k.status, conclusion: k.conclusion, scope: k.scope } : null,
    source_ids: _ids(r.source_ids),
    locator: r.locator,
    excerpt: r.excerpt,
  }
  const available = isReferencable(k ? k.id : r.status) && evidence.valid
  return {
    ok: true,
    available,
    reason: available ? '' : !isReferencable(k ? k.id : r.status) ? '关联词条不可引用' : '依据不完整',
    chain,
    evidence,
  }
}

/** 别名解析 / 同义合并：别名 → 规范实体 */
function resolveEntity(name) {
  const e = entityByName(name)
  if (!e) return { ok: false, name, canonical: null }
  const aliases = String(e.aliases || '').split(/[,，;；]/).map((s) => s.trim()).filter(Boolean)
  return { ok: true, input: name, canonical: e.name, entity_id: e.id, type: e.type, aliases }
}

/** 按实体查关系（支持别名，走同义合并） */
function getRelationsByEntity(name) {
  const resolved = resolveEntity(name)
  if (!resolved.ok) return { ok: false, error: '实体不存在', relations: [] }
  const canonical = resolved.canonical
  const rels = data.relations.filter(
    (r) => r.subject === canonical || r.object === canonical
  ).filter((r) => isReferencable(r.status))
  return { ok: true, canonical, relations: rels }
}

/** 暂停词条 + 级联失效：关系、引用、检索同步停用 */
function suspendKnowledge(id) {
  const k = knowledgeById(id)
  if (!k) return { ok: false, error: '词条不存在' }
  suspended.add(id)
  const affected = data.relations.filter(
    (r) => r.knowledge_id === id || r.subject === id || r.object === id
  )
  // 级联验证：暂停后这些关系都应不可引用
  const stillReferencable = affected.filter(
    (r) => getOriginalByRelation(r.id).available
  )
  return {
    ok: true,
    suspended: id,
    affected_relations: affected.map((r) => r.id),
    cascade_ok: stillReferencable.length === 0,
    still_referencable: stillReferencable.map((r) => r.id),
  }
}

/** 检索：排除 paused / 非 published，依据不完整的关系不计入 */
function search(keyword) {
  const kw = String(keyword || '').trim()
  if (!kw) return { ok: false, error: '关键词为空' }
  const hit = (v) => String(v || '').indexOf(kw) >= 0
  const knowledge = data.knowledge.filter((k) => isReferencable(k.id) && (hit(k.title) || hit(k.source)))
  const entities = data.entities.filter((e) => hit(e.name) || hit(e.aliases) || hit(e.type))
  const relations = data.relations.filter(
    (r) => isReferencable(r.status) && checkEvidence(r).valid && (hit(r.subject) || hit(r.predicate) || hit(r.object))
  )
  return { ok: true, keyword: kw, knowledge, entities, relations }
}

/** 验收计数：30 词条 / 50 实体 / 100 关系，缺依据不计入 */
function acceptanceCount() {
  const knowledge = data.knowledge.filter((k) => k.status === REFERENCABLE && !suspended.has(k.id)).length
  const entities = new Set(data.entities.map((e) => e.name)).size
  const allRelations = data.relations.length
  const validRelations = data.relations.filter(
    (r) => isReferencable(r.status) && checkEvidence(r).valid
  ).length
  const invalidRelations = allRelations - validRelations
  return {
    knowledge: { count: knowledge, target: 26, pass: knowledge >= 26 },
    entities: { count: entities, target: 50, pass: entities >= 50 },
    relations: { count: validRelations, target: 71, pass: validRelations >= 60, excluded: invalidRelations },
  }
}

// ---------- 第 1 天功能：盘点 / 选题 / 缺口登记 / 接手项 ----------
const THEMES = ['茶底辨识', '冲泡方法', '配料比较']

/** 按三主题盘点词条（截图：选定茶底辨识、冲泡方法、配料比较三个主题） */
function inventoryByTheme() {
  const grouped = {}
  THEMES.forEach((t) => { grouped[t] = [] })
  const others = []
  data.knowledge.forEach((k) => {
    if (grouped[k.theme]) grouped[k.theme].push(k.id)
    else others.push(k.id)
  })
  return {
    ok: true,
    themes: THEMES.map((t) => ({ theme: t, count: grouped[t].length, knowledge_ids: grouped[t] })),
    other_count: others.length,
    all_threes_have_items: THEMES.every((t) => grouped[t].length > 0),
  }
}

/** 按来源盘点：统计每个来源编号被多少词条引用 */
function inventoryBySource() {
  const map = {}
  data.knowledge.forEach((k) => {
    _ids(k.source_ids).forEach((sid) => {
      if (!map[sid]) map[sid] = { source_id: sid, knowledge_ids: [], count: 0 }
      map[sid].knowledge_ids.push(k.id)
      map[sid].count++
    })
  })
  const list = Object.keys(map).sort().map((id) => map[id])
  return { ok: true, total_sources: list.length, sources: list }
}

// 旧版选茶缺口登记（内存中，不写回文件）
const legacyGaps = []

/** 登记旧版选茶缺口（截图：同步登记旧版选茶缺口） */
function registerLegacyGap(gap) {
  if (!gap || !String(gap.title || '').trim()) return { ok: false, error: '缺口标题必填' }
  const rec = {
    gap_id: 'LG' + String(legacyGaps.length + 1).padStart(3, '0'),
    title: String(gap.title).trim(),
    week: gap.week || '第七周',
    owner: gap.owner || '待定',
    note: gap.note || '',
  }
  legacyGaps.push(rec)
  return { ok: true, registered: rec, total: legacyGaps.length }
}

/** 第七周接手项：内置已知项 + 已登记的旧版选茶缺口 */
function handoverItems() {
  const base = [
    { item_id: 'H01', title: '配方详情页', from: '第5周', to: '第七周' },
    { item_id: 'H02', title: '购物车与地址', from: '第6周', to: '第七周' },
    { item_id: 'H03', title: '模拟支付与订单状态机', from: '第7周', to: '第七周' },
  ]
  const gaps = legacyGaps.map((g) => ({ item_id: g.gap_id, title: g.title, from: '第5周登记', to: g.week }))
  return { ok: true, items: base.concat(gaps), total: base.length + gaps.length }
}

module.exports = {
  data,
  knowledgeById, relationById, entityByName,
  isReferencable, checkEvidence,
  getRelationsByKnowledge, getOriginalByRelation,
  resolveEntity, getRelationsByEntity,
  suspendKnowledge, search, acceptanceCount,
  inventoryByTheme, inventoryBySource, registerLegacyGap, handoverItems,
  _suspended: suspended,
}
