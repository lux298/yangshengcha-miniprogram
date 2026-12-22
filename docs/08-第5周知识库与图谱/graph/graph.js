/**
 * 第 5 周 · 知识图谱原型功能模块
 *
 * 纯 JS 无依赖，数据来自 data.json；状态变更只在内存中，不写回文件。
 *
 * 整改说明（第 5 周验收整改 ①⑤⑦）：
 *  - acceptanceCount() 恢复原定目标 30 条已审核词条 / 50 个去重实体 / 100 条有效去重关系，
 *    通过条件一律 count >= target，未达标时同时输出实际值、缺口与明细，不再回改阈值。
 *  - 关系可用性不再看关系自己的 status 字段，而是随「所属词条的实时状态」判定：
 *    词条一旦暂停/退回，其关系立即从检索、实体查询、按词条查询和验收计数中消失。
 *  - 依据校验改用关系级依据（r.evidence：段落号 + 原文摘录 + 出处定位 + 来源编号），
 *    并要求 support=direct/card；derived 单列，不计入有效关系。
 *
 * 导出：
 *  1. getRelationsByKnowledge(id)  按词条查关系
 *  2. getOriginalByRelation(id)    按关系查原文（关系→词条→出处→原文）
 *  3. resolveEntity(name)          别名解析 / 同义合并
 *  4. getRelationsByEntity(name)   按实体查关系（支持别名）
 *  5. checkEvidence(relation)      关系级依据完整性校验
 *  6. isReferencable(id)   已发布且来源核实的词条可引用
 *  7. relAvailable(relation)       关系是否可用（随所属词条实时状态）
 *  8. suspendKnowledge(id)         暂停词条 + 级联失效
 *  9. search(keyword)              检索，排除不可引用内容
 * 10. acceptanceCount()            验收计数，未达标输出缺口
 * 11. inventoryByTheme()           按三主题盘点词条
 * 12. inventoryBySource()          按来源盘点引用
 * 13. registerLegacyGap()          登记旧版选茶缺口
 * 14. handoverItems()              第七周接手项
 */
const data = require('./data.json')

const REFERENCABLE = 'published'
const SUSPENDED = 'suspended'
const VALID_SUPPORT = ['direct', 'card']

// 运行时暂停集合：初始包含数据里已是 suspended 的词条
const suspended = new Set(data.knowledge.filter((k) => k.status === SUSPENDED).map((k) => k.id))

function knowledgeById(id) {
  return data.knowledge.find((k) => k.id === id) || null
}
function relationById(id) {
  return data.relations.find((r) => r.id === id) || null
}
function entityByName(name) {
  return (
    data.entities.find((e) => {
      if (e.name === name) return true
      const aliases = Array.isArray(e.aliases) ? e.aliases : String(e.aliases || '').split(/[,，;；]/)
      return aliases.map((s) => String(s).trim()).includes(name)
    }) || null
  )
}
function _ids(v) {
  if (!v) return []
  if (Array.isArray(v)) return v.map((s) => String(s).trim()).filter(Boolean)
  return String(v).split(/[,，;；]/).map((s) => s.trim()).filter(Boolean)
}

function isPublished(k) {
  return !!k && k.status === REFERENCABLE && !suspended.has(k.id)
}

function isReferencable(id) {
  const k = knowledgeById(id)
  return isPublished(k) && k.locator_status === 'verified' &&
    _ids(k.source_ids).length > 0 && !!String(k.locator || '').trim()
}

/** 关系级依据：段落号 + 原文摘录 + 出处定位 + 来源编号，缺一即无效 */
function checkEvidence(relation) {
  const ev = (relation && relation.evidence) || {}
  const missing = []
  if (_ids(ev.source_ids).length === 0) missing.push('source_ids')
  if (typeof ev.locator !== 'string' || !ev.locator.trim()) missing.push('locator')
  if (typeof ev.excerpt !== 'string' || !ev.excerpt.trim()) missing.push('excerpt')
  if (!Number.isInteger(ev.paragraph) || ev.paragraph < 1) missing.push('paragraph')
  const supportOk = VALID_SUPPORT.indexOf(relation && relation.support) >= 0
  if (!supportOk) missing.push('support')
  return { valid: missing.length === 0, missing, support: relation ? relation.support : null }
}

/**
 * 关系是否可用：
 *  1) 所属词条存在且当前可引用（暂停/退回/待审都不行）
 *  2) support 为 direct 或 card（derived 不计入有效关系）
 *  3) 关系级依据完整
 */
function relAvailable(relation) {
  if (!relation || relation.status !== REFERENCABLE) return false
  const k = relation.knowledge_id ? knowledgeById(relation.knowledge_id) : null
  if (!k || !isReferencable(k.id)) return false
  return checkEvidence(relation).valid
}

/** 按词条查关系 */
function getRelationsByKnowledge(id, opts) {
  const o = opts || {}
  const k = knowledgeById(id)
  if (!k) return { ok: false, error: '词条不存在', relations: [] }
  let rels = data.relations.filter((r) => r.knowledge_id === id)
  if (o.includeUnavailable !== true) rels = rels.filter(relAvailable)
  return {
    ok: true,
    knowledge: { id: k.id, title: k.title, status: k.status },
    referencable: isReferencable(k.id),
    relations: rels,
  }
}

/** 按关系查原文：关系 → 词条 → 出处 → 原文（完整追溯链） */
function getOriginalByRelation(id) {
  const r = relationById(id)
  if (!r) return { ok: false, error: '关系不存在' }
  const k = r.knowledge_id ? knowledgeById(r.knowledge_id) : null
  const ev = r.evidence || {}
  const evidence = checkEvidence(r)
  const available = relAvailable(r)
  let reason = ''
  if (!available) {
    if (r.status !== REFERENCABLE) reason = '关系未发布'
    else if (!k || !isReferencable(k.id)) reason = '关联词条不可引用'
    else if (VALID_SUPPORT.indexOf(r.support) < 0) reason = '依据等级为 ' + r.support + '，不计入有效关系'
    else reason = '依据不完整：缺 ' + evidence.missing.join('/')
  }
  return {
    ok: true,
    available,
    reason,
    chain: available ? {
      relation: { id: r.id, subject: r.subject, predicate: r.predicate, object: r.object, value: r.value || '' },
      knowledge: k ? { id: k.id, title: k.title, status: k.status, conclusion: k.conclusion, scope: k.scope } : null,
      source_ids: _ids(ev.source_ids),
      locator: ev.locator || '',
      paragraph: ev.paragraph || null,
      excerpt: ev.excerpt || '',
    } : null,
    evidence,
  }
}

/** 别名解析 / 同义合并：别名 → 规范实体 */
function resolveEntity(name) {
  const e = entityByName(name)
  if (!e) return { ok: false, name, canonical: null }
  const aliases = Array.isArray(e.aliases) ? e.aliases : String(e.aliases || '').split(/[,，;；]/).map((s) => s.trim()).filter(Boolean)
  return { ok: true, input: name, canonical: e.name, entity_id: e.id, type: e.type, aliases }
}

/** 按实体查关系（支持别名，只返回可用关系） */
function getRelationsByEntity(name) {
  const resolved = resolveEntity(name)
  if (!resolved.ok) return { ok: false, error: '实体不存在', relations: [] }
  const canonical = resolved.canonical
  const rels = data.relations
    .filter((r) => r.subject === canonical || r.object === canonical)
    .filter(relAvailable)
  return { ok: true, canonical, relations: rels }
}

/** 暂停词条 + 级联失效：关系、引用、检索同步停用 */
function suspendKnowledge(id) {
  const k = knowledgeById(id)
  if (!k) return { ok: false, error: '词条不存在' }
  suspended.add(id)
  const affected = data.relations.filter((r) => r.knowledge_id === id)
  const stillAvailable = affected.filter((r) => relAvailable(r))
  return {
    ok: true,
    suspended: id,
    affected_relations: affected.map((r) => r.id),
    cascade_ok: stillAvailable.length === 0,
    still_available: stillAvailable.map((r) => r.id),
  }
}

/** 检索：排除非 published / 已暂停的词条，关系按词条实时状态过滤 */
function search(keyword) {
  const kw = String(keyword || '').trim()
  if (!kw) return { ok: false, error: '关键词为空' }
  const hit = (v) => String(v || '').indexOf(kw) >= 0
  const knowledge = data.knowledge.filter((k) => isReferencable(k.id) && (hit(k.title) || hit(k.conclusion) || hit(k.source)))
  const visible = new Set()
  data.relations.filter(relAvailable).forEach((r) => {
    visible.add(r.subject)
    visible.add(r.object)
  })
  const entities = data.entities.filter((e) => visible.has(e.name) && (hit(e.name) || hit(e.aliases) || hit(e.type)))
  const relations = data.relations.filter(
    (r) => relAvailable(r) && (hit(r.subject) || hit(r.predicate) || hit(r.object) || hit(r.value))
  )
  return { ok: true, keyword: kw, knowledge, entities, relations }
}

/** 验收计数：原定目标 30 / 50 / 100，未达标如实输出缺口 */
function acceptanceCount() {
  const targets = { knowledge: 30, entities: 50, relations: 100 }
  const knowledge = new Set(data.knowledge.filter(isPublished).map((k) => k.id)).size
  const citable = new Set(data.knowledge.filter((k) => isReferencable(k.id)).map((k) => k.id)).size
  const entities = new Set(data.entities.map((e) => e.name)).size
  const seen = new Set()
  const excluded = []
  for (const r of data.relations) {
    const key = JSON.stringify([r.subject, r.predicate, r.object])
    if (!relAvailable(r)) {
      excluded.push({ id: r.id, reason: getOriginalByRelation(r.id).reason })
    } else if (seen.has(key)) {
      excluded.push({ id: r.id, reason: '重复关系' })
    } else {
      seen.add(key)
    }
  }
  const validRelations = seen.size
  const pack = (count, target) => ({
    count,
    target,
    deficit: Math.max(0, target - count),
    pass: count >= target,
  })
  return {
    targets,
    knowledge: { ...pack(knowledge, targets.knowledge), citable },
    entities: pack(entities, targets.entities),
    relations: Object.assign(pack(validRelations, targets.relations), {
      excluded: excluded.length,
      excluded_reasons: excluded,
    }),
    all_pass: knowledge >= targets.knowledge && entities >= targets.entities && validRelations >= targets.relations,
  }
}

// ---------- 第 1 天功能：盘点 / 缺口登记 / 接手项 ----------
const THEMES = ['茶底辨识', '冲泡方法', '配料比较']

/** 按三主题盘点词条 */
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
    { item_id: 'H04', title: '样品包装与供应资料收集', from: '第5周启动', to: '第七周' },
  ]
  const gaps = legacyGaps.map((g) => ({ item_id: g.gap_id, title: g.title, from: '第5周登记', to: g.week }))
  return { ok: true, items: base.concat(gaps), total: base.length + gaps.length }
}

/** 第六周可引用清单：verified 可直接引用，partial 需核对后引用，其余不可引用 */
function week6CitableList() {
  const bucket = { verified: [], partial: [], missing: [] }
  data.knowledge.forEach((k) => {
    if (!isPublished(k)) return
    const key = isReferencable(k.id) ? 'verified' : k.locator_status === 'partial' ? 'partial' : 'missing'
    bucket[key].push({ id: k.id, title: k.title, source_ids: k.source_ids, locator: k.locator })
  })
  return {
    ok: true,
    citable: bucket.verified,
    need_check: bucket.partial,
    not_citable: bucket.missing,
    summary: { citable: bucket.verified.length, need_check: bucket.partial.length, not_citable: bucket.missing.length },
  }
}

module.exports = {
  data,
  knowledgeById, relationById, entityByName,
  isReferencable, relAvailable, checkEvidence,
  getRelationsByKnowledge, getOriginalByRelation,
  resolveEntity, getRelationsByEntity,
  suspendKnowledge, search, acceptanceCount,
  inventoryByTheme, inventoryBySource, registerLegacyGap, handoverItems,
  week6CitableList,
  _suspended: suspended,
}
