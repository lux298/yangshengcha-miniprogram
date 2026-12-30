/**
 * 可溯源问答的证据读取与可引用判定（小程序本地版）
 *
 * 规则来自第五周图谱模块 graph.js：
 *   - 词条：已发布、来源核验 verified、来源编号与出处定位齐全、未暂停；
 *   - 关系：自身已发布 + 所属词条可引用 + support 为 direct/card + 关系级依据完整。
 *
 * 本模块只读写 miniprogram/data/qa-graph.js（由 npm run sync:qa 生成），
 * 不访问 docs/ 目录，也不调用普通搜索 / 商品检索。
 *
 * 暂停与证据加载失败是本机验收用的临时测试数据，存放在独立 Storage 键中。
 * 每次检索、追问和打开引用详情都会重新读取并判定，不缓存可引用结果。
 */
const DATA = require('../data/qa-graph')

const TEST_STORAGE_KEY = 'yangshengcha_qa_test_state_v1'
const VALID_SUPPORT = ['direct', 'card']
const DEFAULT_SUSPENDED_IDS = DATA.knowledge
  .filter((item) => item.status === 'suspended')
  .map((item) => item.id)

function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

function evidenceError(code, message) {
  const err = new Error(message)
  err.code = code
  return err
}

function ids(value) {
  if (!value) return []
  if (Array.isArray(value)) return value.map((item) => String(item).trim()).filter(Boolean)
  return String(value).split(/[,，;；]/).map((item) => item.trim()).filter(Boolean)
}

function knowledgeById(id) {
  return DATA.knowledge.find((item) => item.id === id) || null
}

function relationById(id) {
  return DATA.relations.find((item) => item.id === id) || null
}

function defaultTestState() {
  return { suspended_ids: [], evidence_failure: false }
}

function normalizeTestState(value) {
  const state = defaultTestState()
  if (value && typeof value === 'object') {
    if (Array.isArray(value.suspended_ids)) {
      value.suspended_ids.forEach((id) => {
        const text = String(id || '').trim()
        if (text && state.suspended_ids.indexOf(text) < 0) state.suspended_ids.push(text)
      })
    }
    state.evidence_failure = value.evidence_failure === true
  }
  return state
}

function readTestState() {
  if (typeof wx === 'undefined' || typeof wx.getStorageSync !== 'function') {
    return defaultTestState()
  }
  let stored
  try {
    stored = wx.getStorageSync(TEST_STORAGE_KEY)
  } catch (err) {
    throw evidenceError('QA_TEST_STATE_READ_FAILED', '读取问答验收测试数据失败，请重试')
  }
  return normalizeTestState(stored)
}

function writeTestState(state) {
  if (typeof wx === 'undefined' || typeof wx.setStorageSync !== 'function') {
    throw evidenceError('QA_TEST_STATE_WRITE_FAILED', '当前环境无法保存问答测试数据')
  }
  try {
    wx.setStorageSync(TEST_STORAGE_KEY, clone(state))
  } catch (err) {
    throw evidenceError('QA_TEST_STATE_WRITE_FAILED', '保存问答测试数据失败，请检查本机存储')
  }
  return clone(state)
}

function setKnowledgeSuspended(id, suspended) {
  const knowledge = knowledgeById(id)
  if (!knowledge) throw evidenceError('QA_UNKNOWN_KNOWLEDGE', '测试词条不存在：' + id)
  const state = readTestState()
  const next = state.suspended_ids.filter((item) => item !== id)
  if (suspended) next.push(id)
  state.suspended_ids = next
  return writeTestState(state)
}

function setEvidenceLoadFailure(enabled) {
  const state = readTestState()
  state.evidence_failure = enabled === true
  return writeTestState(state)
}

function resetTestState() {
  return writeTestState(defaultTestState())
}

function assertEvidenceLoadable(state) {
  if (!DATA || !Array.isArray(DATA.knowledge) || !Array.isArray(DATA.relations)) {
    throw evidenceError('QA_EVIDENCE_LOAD_FAILED', '证据数据不完整，暂无法回答')
  }
  const current = state || readTestState()
  if (current.evidence_failure) {
    throw evidenceError('QA_EVIDENCE_LOAD_FAILED', '证据加载失败（验收测试数据），请恢复数据后重试')
  }
  return current
}

function suspendedIds(state) {
  const result = DEFAULT_SUSPENDED_IDS.slice()
  ;(state && state.suspended_ids ? state.suspended_ids : []).forEach((id) => {
    if (result.indexOf(id) < 0) result.push(id)
  })
  return result
}

function isSuspended(id, state) {
  return suspendedIds(state).indexOf(id) >= 0
}

/**
 * 词条可引用性：
 *   citable 与第五周 isReferencable 对齐（用于清单与关系判断）；
 *   usable 额外要求来源名称与词条摘录齐全，问答生成引用时使用。
 */
function inspectKnowledge(id, state) {
  const current = state || readTestState()
  const knowledge = knowledgeById(id)
  if (!knowledge) {
    return {
      code: 'not_found',
      citable: false,
      usable: false,
      reason: '词条不存在',
      knowledge: null
    }
  }
  if (knowledge.status === 'suspended' || isSuspended(id, current)) {
    return {
      code: 'suspended',
      citable: false,
      usable: false,
      reason: '词条已暂停',
      knowledge: knowledge
    }
  }
  if (knowledge.status !== 'published') {
    return {
      code: 'unpublished',
      citable: false,
      usable: false,
      reason: '词条未发布（' + (knowledge.status || 'unknown') + '）',
      knowledge: knowledge
    }
  }
  if (knowledge.locator_status !== 'verified') {
    return {
      code: knowledge.locator_status === 'partial' ? 'pending' : 'source_invalid',
      citable: false,
      usable: false,
      reason: knowledge.locator_status === 'partial' ? '出处定位待核' : '出处定位缺失或未核验',
      knowledge: knowledge
    }
  }
  if (!ids(knowledge.source_ids).length) {
    return { code: 'source_invalid', citable: false, usable: false, reason: '缺少来源编号', knowledge: knowledge }
  }
  if (!String(knowledge.locator || '').trim()) {
    return { code: 'source_invalid', citable: false, usable: false, reason: '缺少出处定位', knowledge: knowledge }
  }

  const complete = !!(String(knowledge.source || '').trim() && String(knowledge.excerpt || '').trim())
  return {
    code: complete ? 'ok' : 'citation_incomplete',
    citable: true,
    usable: complete,
    reason: complete ? '' : '缺少来源名称或支持摘录',
    knowledge: knowledge
  }
}

function isPublished(knowledge, state) {
  return !!(
    knowledge &&
    knowledge.status === 'published' &&
    !isSuspended(knowledge.id, state)
  )
}

/** 与第五周 isReferencable 同口径：已发布、verified、来源编号和定位齐全、未暂停 */
function isReferencable(id, state) {
  return inspectKnowledge(id, state).citable
}

/** 与第五周 checkEvidence 同口径：段落号、摘录、定位、来源编号、support 均完整 */
function checkEvidence(relation) {
  const evidence = (relation && relation.evidence) || {}
  const missing = []
  if (!ids(evidence.source_ids).length) missing.push('source_ids')
  if (typeof evidence.locator !== 'string' || !evidence.locator.trim()) missing.push('locator')
  if (typeof evidence.excerpt !== 'string' || !evidence.excerpt.trim()) missing.push('excerpt')
  if (!Number.isInteger(evidence.paragraph) || evidence.paragraph < 1) missing.push('paragraph')
  const supportOk = VALID_SUPPORT.indexOf(relation && relation.support) >= 0
  if (!supportOk) missing.push('support')
  return { valid: missing.length === 0, missing: missing, support: relation ? relation.support : null }
}

function relAvailable(relation, state) {
  if (!relation || relation.status !== 'published') return false
  const knowledge = relation.knowledge_id ? knowledgeById(relation.knowledge_id) : null
  if (!knowledge || !isReferencable(knowledge.id, state)) return false
  return checkEvidence(relation).valid
}

function getRelationsByKnowledge(id, options, state) {
  const opts = options || {}
  const current = state || readTestState()
  const knowledge = knowledgeById(id)
  if (!knowledge) return { ok: false, error: '词条不存在', relations: [] }
  let relations = DATA.relations.filter((item) => item.knowledge_id === id)
  if (opts.includeUnavailable !== true) {
    relations = relations.filter((item) => relAvailable(item, current))
  }
  return {
    ok: true,
    knowledge: { id: knowledge.id, title: knowledge.title, status: knowledge.status },
    referencable: isReferencable(knowledge.id, current),
    relations: relations
  }
}

/** 关系 → 词条 → 出处 → 摘录；不可用时 chain 为 null，绝不返回旧摘录 */
function getOriginalByRelation(id, state) {
  const relation = relationById(id)
  if (!relation) return { ok: false, error: '关系不存在' }
  const current = state || readTestState()
  const knowledge = relation.knowledge_id ? knowledgeById(relation.knowledge_id) : null
  const evidence = relation.evidence || {}
  const evidenceCheck = checkEvidence(relation)
  const available = relAvailable(relation, current)
  let reason = ''
  let reasonCode = ''

  if (!available) {
    if (relation.status !== 'published') {
      reason = '关系未发布'
      reasonCode = 'unpublished'
    } else if (!knowledge) {
      reason = '关联词条不可引用'
      reasonCode = 'missing_parent'
    } else {
      const info = inspectKnowledge(knowledge.id, current)
      if (!info.citable) {
        reason = '关联词条不可引用'
        reasonCode = info.code
      } else if (VALID_SUPPORT.indexOf(relation.support) < 0) {
        reason = '依据等级为 ' + relation.support + '，不计入有效关系'
        reasonCode = 'support'
      } else {
        reason = '依据不完整：缺 ' + evidenceCheck.missing.join('/')
        reasonCode = 'evidence_incomplete'
      }
    }
  }

  return {
    ok: true,
    available: available,
    reason: reason,
    reason_code: reasonCode,
    chain: available ? {
      relation: {
        id: relation.id,
        subject: relation.subject,
        predicate: relation.predicate,
        object: relation.object,
        value: relation.value || ''
      },
      knowledge: knowledge ? {
        id: knowledge.id,
        title: knowledge.title,
        status: knowledge.status,
        conclusion: knowledge.conclusion,
        scope: knowledge.scope
      } : null,
      source_ids: ids(evidence.source_ids),
      locator: evidence.locator || '',
      paragraph: evidence.paragraph || null,
      excerpt: evidence.excerpt || ''
    } : null,
    evidence: evidenceCheck
  }
}

/** 第六周可引用清单；待核条目仅供复核，不能作为问答依据 */
function week6CitableList(state) {
  const current = state || readTestState()
  const bucket = { verified: [], partial: [], missing: [] }
  DATA.knowledge.forEach((knowledge) => {
    if (!isPublished(knowledge, current)) return
    const key = isReferencable(knowledge.id, current)
      ? 'verified'
      : knowledge.locator_status === 'partial'
        ? 'partial'
        : 'missing'
    bucket[key].push({
      id: knowledge.id,
      title: knowledge.title,
      source_ids: knowledge.source_ids,
      locator: knowledge.locator
    })
  })
  return {
    ok: true,
    citable: bucket.verified,
    need_check: bucket.partial,
    not_citable: bucket.missing,
    summary: {
      citable: bucket.verified.length,
      need_check: bucket.partial.length,
      not_citable: bucket.missing.length
    }
  }
}

function splitLocator(value) {
  return String(value || '')
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, index) => ({ key: 'locator-' + index, text: line }))
}

/**
 * 引用详情：每次打开都重新检查当前状态，因此暂停后的旧引用会返回 available:false，
 * 并且不返回旧来源、定位或摘录。
 */
function getCitationDetail(kind, id) {
  assertEvidenceLoadable()
  const state = readTestState()
  if (kind === 'knowledge') {
    const info = inspectKnowledge(id, state)
    const knowledge = info.knowledge
    if (!info.citable || !info.usable) {
      return {
        ok: true,
        available: false,
        kind: 'knowledge',
        id: id,
        title: knowledge ? knowledge.title : '',
        reason_code: info.code,
        reason: info.reason
      }
    }
    return {
      ok: true,
      available: true,
      kind: 'knowledge',
      id: knowledge.id,
      title: knowledge.title,
      relation_id: '',
      relation_line: '',
      knowledge_id: knowledge.id,
      source_name: knowledge.source,
      source_ids: ids(knowledge.source_ids),
      source_ids_text: ids(knowledge.source_ids).join('、'),
      internal_kind: 'knowledge_summary',
      internal_label: '项目知识库内部位置',
      internal_locator: '项目知识库 ' + knowledge.id + ' 词条审核摘要',
      external_label: '外部原文定位（已存）',
      external_locator: knowledge.locator,
      external_locator_lines: splitLocator(knowledge.locator),
      excerpt: knowledge.excerpt,
      support: '',
      support_text: ''
    }
  }

  if (kind === 'relation') {
    const relation = relationById(id)
    if (!relation) {
      return { ok: false, available: false, kind: 'relation', id: id, reason_code: 'not_found', reason: '关系不存在' }
    }
    const original = getOriginalByRelation(id, state)
    const knowledge = knowledgeById(relation.knowledge_id)
    const info = knowledge ? inspectKnowledge(knowledge.id, state) : null
    const available = !!(original.available && info && info.usable)
    if (!available) {
      let reason = original.reason
      let reasonCode = original.reason_code
      if (original.available && info && !info.usable) {
        reason = '关联词条引用信息不完整：' + info.reason
        reasonCode = info.code
      }
      return {
        ok: true,
        available: false,
        kind: 'relation',
        id: id,
        title: knowledge ? knowledge.title : '',
        knowledge_id: relation.knowledge_id,
        reason_code: reasonCode,
        reason: reason
      }
    }
    const evidence = relation.evidence || {}
    return {
      ok: true,
      available: true,
      kind: 'relation',
      id: relation.id,
      relation_id: relation.id,
      relation_line: [
        relation.subject,
        relation.predicate,
        relation.value || relation.object
      ].filter(Boolean).join(' · '),
      title: knowledge.title,
      knowledge_id: knowledge.id,
      source_name: knowledge.source,
      source_ids: ids(evidence.source_ids),
      source_ids_text: ids(evidence.source_ids).join('、'),
      internal_kind: 'knowledge_paragraph',
      internal_label: '项目知识库内部段落',
      internal_locator: '项目知识库 ' + knowledge.id + ' 正文第 ' + evidence.paragraph + ' 段',
      evidence_locator: evidence.locator || '',
      external_label: '外部原文定位（已存）',
      external_locator: knowledge.locator,
      external_locator_lines: splitLocator(knowledge.locator),
      excerpt: evidence.excerpt,
      support: relation.support,
      support_text: relation.support === 'direct' ? '直接支持' : relation.support === 'card' ? '知识卡支持' : relation.support || ''
    }
  }

  throw evidenceError('QA_UNKNOWN_CITATION_KIND', '未知的引用类型：' + kind)
}

/** 当前词条与关系可用概况，用于问答页展示“按当前状态实时判定”的数量。 */
function getLibrarySummary(state) {
  const current = state || readTestState()
  const citable = week6CitableList(current).summary.citable
  const availableRelations = DATA.relations.filter((relation) => relAvailable(relation, current)).length
  return {
    citable_count: citable,
    available_relation_count: availableRelations,
    knowledge_total: DATA.knowledge.length,
    relation_total: DATA.relations.length,
    suspended_ids: suspendedIds(current),
    evidence_failure: current.evidence_failure
  }
}

module.exports = {
  DATA: DATA,
  TEST_STORAGE_KEY: TEST_STORAGE_KEY,
  knowledgeById: knowledgeById,
  relationById: relationById,
  readTestState: readTestState,
  setKnowledgeSuspended: setKnowledgeSuspended,
  setEvidenceLoadFailure: setEvidenceLoadFailure,
  resetTestState: resetTestState,
  assertEvidenceLoadable: assertEvidenceLoadable,
  inspectKnowledge: inspectKnowledge,
  isPublished: isPublished,
  isReferencable: isReferencable,
  checkEvidence: checkEvidence,
  relAvailable: relAvailable,
  getRelationsByKnowledge: getRelationsByKnowledge,
  getOriginalByRelation: getOriginalByRelation,
  week6CitableList: week6CitableList,
  getCitationDetail: getCitationDetail,
  getLibrarySummary: getLibrarySummary
}
