/**
 * 可溯源问答编排（规则组织回答）
 *
 * 生产入口：pages/qa/index -> askQuestion()
 * 证据入口：services/qa-evidence.js（只读本地问答图谱快照）
 *
 * 顺序：
 *   1. 先判断症状 / 体质分流；
 *   2. 普通问法按意图路由到已审核词条，再实时检查可引用性；
 *   3. 追问只继承“话题标识”，不继承旧答案或旧引用，每次都重新读取证据；
 *   4. 指代不清只要求澄清；无匹配 / 待核 / 暂停 / 出处不全分别给出依据不足原因。
 *
 * 本文件不 require services/catalog.js 或商品、配方服务，问答不触发商品筛选。
 */
const evidence = require('./qa-evidence')
const routeConfig = require('../data/qa-routes')
const { SYMPTOMS } = require('../mock/symptoms')

const ROUTES = routeConfig.NORMAL_ROUTES.map((route) => Object.assign({}, route, {
  _regex: route.patterns.map((pattern) => new RegExp(pattern, 'i'))
}))
const ROUTE_BY_ID = {}
ROUTES.forEach((route) => { ROUTE_BY_ID[route.id] = route })

const SYMPTOM_BY_KEYWORD = {}
SYMPTOMS.forEach((symptom) => { SYMPTOM_BY_KEYWORD[symptom.keyword] = symptom })

const SYMPTOM_TRIGGERS = []
SYMPTOMS.forEach((symptom, order) => {
  if (routeConfig.NON_SYMPTOM_ROUTED_KEYWORDS.indexOf(symptom.keyword) >= 0) return
  const terms = [symptom.keyword].concat(Array.isArray(symptom.aliases) ? symptom.aliases : [])
  terms.forEach((term) => {
    // 单字“累”只在“很累 / 好累 / 累了”等明确语境中识别，避免误伤“积累”等普通词。
    if (term === '累') return
    if (term) SYMPTOM_TRIGGERS.push({ term: String(term), keyword: symptom.keyword, symptom: symptom, order: order })
  })
})
SYMPTOM_TRIGGERS.sort((a, b) => (b.term.length - a.term.length) || (a.order - b.order))

routeConfig.CONSTITUTION_TERMS.forEach((term) => {
  SYMPTOM_TRIGGERS.push({ term: term, keyword: term, symptom: null, constitution: true, order: 999 })
})
SYMPTOM_TRIGGERS.sort((a, b) => (b.term.length - a.term.length) || (a.order - b.order))

const TIRED_PATTERN = /(有点累|有些累|很累|好累|太累|特别累|非常累|感觉累|觉得累|总是累|累了|累得|疲累|疲惫)/
const GENERIC_CONSTITUTION_TERMS = routeConfig.CONSTITUTION_TERMS
const GENERIC_DISCOMFORT_TERMS = ['不舒服', '难受', '症状']
const FOLLOW_UP_PRONOUN = /(它|这个|那个|这种|这款|这些|上面|刚才|前面|上述)/
const FOLLOW_UP_START = /^(那|那么|然后|还有|所以|接着|再问|另外|不过)/
const RECOMMENDATION_INTENT = /(喝什么茶|喝哪种茶|推荐.*茶|推荐一款|能治|治疗|治好|根治|调理|养生茶|喝浓茶|可以喝.*茶|能喝.*茶|怎么喝)/

function normalizeQuestion(value) {
  return String(value === undefined || value === null ? '' : value).replace(/\s+/g, ' ').trim()
}

function compactText(value) {
  return normalizeQuestion(value).replace(/[，。！？、,.!?；;：:"“”'‘’（）()\s]/g, '')
}

function symptomModeText(symptomKeyword, recommendationIntent, followUp) {
  const parts = []
  parts.push('已将问题分流到「' + symptomKeyword + '」的已审核科普：本页只做常识科普与就医提示，不做诊断，也不提供商品、配方或购买入口。')
  if (recommendationIntent) parts.push('当前依据不能支持用茶治疗或调理，不能据此推荐具体茶饮。')
  else if (followUp) parts.push('本轮已按追问重新检索，未沿用上一轮引用。')
  return parts.join(' ')
}

function normalFollowUpLead(followUp) {
  return followUp ? '已按新问题重新检索，以下依据来自本轮检索，未沿用上一轮引用。' : ''
}

function relationLine(relation) {
  return [
    relation.subject,
    relation.predicate,
    relation.value || relation.object
  ].filter(Boolean).join(' · ')
}

function makeKnowledgeCitation(knowledge) {
  return {
    key: 'K:' + knowledge.id,
    kind: 'knowledge',
    id: knowledge.id,
    label: knowledge.id,
    kind_label: '审核词条',
    title: knowledge.title,
    display: knowledge.id + ' · ' + knowledge.title
  }
}

function makeRelationCitation(relation) {
  const line = relationLine(relation)
  return {
    key: 'R:' + relation.id,
    kind: 'relation',
    id: relation.id,
    label: relation.id,
    kind_label: '图谱关系',
    title: line,
    relation_line: line,
    display: relation.id + ' · ' + line
  }
}

function buildExcludedKnowledge(knowledge, info) {
  return {
    key: 'X:K:' + (knowledge ? knowledge.id : 'unknown'),
    kind: 'knowledge',
    id: knowledge ? knowledge.id : '',
    label: knowledge ? knowledge.id : '未知词条',
    title: knowledge ? knowledge.title : '',
    reason_code: info.code,
    reason: info.reason
  }
}

function buildExcludedRelation(relation, original) {
  return {
    key: 'X:R:' + relation.id,
    kind: 'relation',
    id: relation.id,
    label: relation.id,
    title: relationLine(relation),
    reason_code: original.reason_code || 'unavailable',
    reason: original.reason || '当前不可用'
  }
}

function inspectRelations(route, knowledgeId, state) {
  const citations = []
  const excluded = []
  const valid = []
  ;(route.relation_ids || []).forEach((relationId) => {
    const relation = evidence.relationById(relationId)
    if (!relation || relation.knowledge_id !== knowledgeId) {
      excluded.push({
        key: 'X:R:' + relationId,
        kind: 'relation',
        id: relationId,
        label: relationId,
        title: '',
        reason_code: 'not_found',
        reason: '关系不存在或不属于当前词条'
      })
      return
    }
    const original = evidence.getOriginalByRelation(relationId, state)
    if (!original.available) {
      excluded.push(buildExcludedRelation(relation, original))
      return
    }
    const parent = evidence.inspectKnowledge(knowledgeId, state)
    if (!parent.usable) {
      excluded.push({
        key: 'X:R:' + relation.id,
        kind: 'relation',
        id: relation.id,
        label: relation.id,
        title: relationLine(relation),
        reason_code: parent.code,
        reason: '关联词条引用信息不完整：' + parent.reason
      })
      return
    }
    valid.push(relation)
    citations.push(makeRelationCitation(relation))
  })
  return { citations: citations, excluded: excluded, valid: valid }
}

function routeContext(route, knowledge) {
  return {
    mode: 'normal',
    route_id: route.id,
    knowledge_id: route.knowledge_id,
    topic_label: knowledge ? knowledge.id + ' · ' + knowledge.title : route.knowledge_id
  }
}

function symptomContext(keyword, mapping, knowledge) {
  return {
    mode: 'symptom',
    symptom_keyword: keyword,
    knowledge_id: mapping ? mapping.knowledge_id : null,
    topic_label: knowledge ? knowledge.id + ' · ' + knowledge.title : '症状 / 体质分流'
  }
}

function makeResponse(status, payload) {
  return Object.assign({
    ok: true,
    status: status,
    answer: null,
    citations: [],
    excluded: [],
    triage: null,
    reason: null,
    clarify: null,
    context: null,
    suggestions: [],
    follow_up: false,
    mode: '',
    trace: null
  }, payload || {})
}

function insufficientPayload(code, title, message, excluded, mode, context, trace, suggestions, followUp) {
  return makeResponse('insufficient', {
    mode: mode || '',
    reason: { code: code, title: title, message: message },
    excluded: excluded || [],
    context: context || null,
    trace: trace || null,
    suggestions: suggestions || [],
    follow_up: followUp === true
  })
}

function clarifyResponse(question, context, trace, mode) {
  return makeResponse('clarify', {
    mode: mode || '',
    clarify: {
      title: '需要明确对象',
      message: '这个问题里的指代不够清楚，请直接写出你想问的茶类、成分或主题。开启新对话后不会沿用上一轮答案或引用。',
      examples: ['红茶和绿茶主要差在哪？', '咖啡因一天最多能摄入多少？', '睡前三小时能喝茶吗？']
    },
    context: context || null,
    follow_up: true,
    trace: trace || null
  })
}

function detectSymptom(question) {
  const raw = normalizeQuestion(question)
  const text = compactText(question).toLowerCase()
  let matched = null
  for (let i = 0; i < SYMPTOM_TRIGGERS.length; i++) {
    const trigger = SYMPTOM_TRIGGERS[i]
    const term = trigger.term.toLowerCase()
    if (text.indexOf(compactText(term)) >= 0) {
      matched = trigger
      break
    }
  }
  if (!matched) {
    for (let i = 0; i < GENERIC_DISCOMFORT_TERMS.length; i++) {
      if (text.indexOf(compactText(GENERIC_DISCOMFORT_TERMS[i])) >= 0) {
        matched = { term: GENERIC_DISCOMFORT_TERMS[i], keyword: GENERIC_DISCOMFORT_TERMS[i], symptom: null, discomfort: true }
        break
      }
    }
  }
  if (!matched && TIRED_PATTERN.test(raw)) {
    matched = { term: '很累', keyword: '乏力', symptom: SYMPTOM_BY_KEYWORD['乏力'] || null, order: 998 }
  }
  return matched
}

function matchNormalRoute(question) {
  const text = normalizeQuestion(question)
  let best = null
  let bestPriority = -1
  ROUTES.forEach((route) => {
    if (route._regex.some((regex) => regex.test(text))) {
      if ((route.priority || 0) > bestPriority) {
        best = route
        bestPriority = route.priority || 0
      }
    }
  })
  return best
}

function isFollowUpLike(question) {
  const text = compactText(question)
  if (!text) return false
  if (FOLLOW_UP_START.test(text)) return true
  if (FOLLOW_UP_PRONOUN.test(text)) return true
  if (text.length <= 14 && /(呢|怎么办|推荐一款|喝什么|还能喝吗|可以喝吗|能喝吗|怎么喝|还有什么)$/.test(text)) return true
  if (/^(推荐|喝什么|怎么办)/.test(text)) return true
  return false
}

function isBarePronounReference(question) {
  return FOLLOW_UP_PRONOUN.test(compactText(question))
}

/** 判断是否为“那咖啡因呢”这类很短的省略式追问，用于症状背景下的安全澄清。 */
function isShortEllipticalFollowUp(question) {
  const text = compactText(question)
    .replace(/^(那|那么|然后|还有|所以|接着|再问|另外|不过)/, '')
    .replace(/(呢|吗)$/, '')
  if (!text || text.length > 8) return false
  if (/(怎么|能|可以|会|是|有|喝|吃|治|调理|推荐|为什么|多少|如何|需要|该|要|建议)/.test(text)) return false
  return true
}

function resolveRouteFromContext(question, context) {
  if (!context || context.mode !== 'normal') return null
  const route = ROUTE_BY_ID[context.route_id]
  if (!route) return null
  const text = compactText(question).toLowerCase()
  const terms = route.follow_up_terms || []
  for (let i = 0; i < terms.length; i++) {
    if (text.indexOf(compactText(terms[i]).toLowerCase()) >= 0) return route
  }
  return null
}

function hasRecommendationIntent(question) {
  return RECOMMENDATION_INTENT.test(compactText(question))
}

/**
 * 处理一个已识别主题。
 * 无论是否沿用上一轮话题，都会重新调用 qa-evidence 读取当前状态。
 */
function resolveTopic(topic, options) {
  const state = options.state
  const question = options.question
  const followUp = options.followUp
  const mode = topic.mode
  const traceBase = {
    entry: 'qa-evidence',
    mode: mode,
    route_id: topic.route ? topic.route.id : '',
    knowledge_id: topic.knowledgeId || '',
    follow_up: followUp,
    inherited_context: options.inherited === true,
    evidence_state: 'live'
  }

  let knowledge = topic.knowledgeId ? evidence.knowledgeById(topic.knowledgeId) : null
  let info = knowledge ? evidence.inspectKnowledge(knowledge.id, state) : {
    code: 'not_found',
    citable: false,
    usable: false,
    reason: '没有对应的已审核词条',
    knowledge: null
  }
  const relationInspection = topic.route
    ? inspectRelations(topic.route, topic.knowledgeId, state)
    : { citations: [], excluded: [], valid: [] }

  const topicContext = mode === 'symptom'
    ? symptomContext(topic.symptomKeyword, topic.knowledgeId ? routeConfig.SYMPTOM_KNOWLEDGE[topic.symptomKeyword] : null, knowledge)
    : (topic.route ? routeContext(topic.route, knowledge) : null)

  if (!info.usable) {
    const excluded = []
    if (knowledge) excluded.push(buildExcludedKnowledge(knowledge, info))
    else if (topic.mode === 'symptom') {
      excluded.push({
        key: 'X:S:' + (topic.symptomKeyword || 'unknown'),
        kind: 'symptom',
        id: topic.symptomKeyword || '',
        label: topic.symptomKeyword || '症状 / 体质',
        title: topic.symptomKeyword || '',
        reason_code: info.code,
        reason: info.reason
      })
    }
    relationInspection.excluded.forEach((item) => excluded.push(item))
    let code = info.code === 'pending'
      ? 'pending'
      : info.code === 'suspended'
        ? 'suspended'
        : info.code === 'unpublished'
          ? 'unpublished'
          : info.code === 'citation_incomplete' || info.code === 'source_invalid'
            ? 'source_invalid'
            : 'no_evidence'
    let title = '依据不足 · 出处不完整'
    let message = '相关词条没有完整的来源、定位和摘录，不能作为回答依据。未核实内容不会出现在答案或有效引用中。'
    if (code === 'pending') {
      title = '依据不足 · 出处待核'
      message = '检索到了相关候选，但它的出处定位仍待核对，不能作为可溯源回答的依据。'
    } else if (code === 'suspended') {
      title = '依据不足 · 来源已暂停'
      message = '相关词条已被暂停，检索、图谱关系和引用详情都不再把它作为可用依据。'
    } else if (code === 'unpublished') {
      title = '依据不足 · 尚未通过审核'
      message = '相关词条尚未通过审核或已经退回，不能作为回答依据。'
    } else if (topic.mode === 'symptom' && topic.symptomRecord && topic.symptomRecord.review_status !== 'published') {
      title = '依据不足 · 暂无已审核科普'
      message = '相关症状词条尚未通过审核，当前不展示它的内容，也不能据此推荐茶饮。'
      code = 'unpublished'
    } else if (topic.mode === 'symptom' && topic.constitution) {
      title = '依据不足 · 不做体质辨识'
      message = '本页不做体质辨识，也没有可引用的体质科普；不能据此推荐茶饮或调理方案。'
      code = 'no_evidence'
    } else if (topic.mode === 'symptom' && topic.symptomKeyword) {
      title = '依据不足 · 缺少对应科普'
      message = '当前没有与「' + topic.symptomKeyword + '」对应的已审核问答依据，不能给出判断或茶饮推荐。'
      code = 'no_evidence'
    } else if (topic.mode === 'symptom' && !knowledge) {
      title = '依据不足 · 缺少对应科普'
      message = '当前没有与这个症状或体质问题对应的已审核问答依据，不能给出判断或茶饮推荐。'
      code = 'no_evidence'
    }
    return insufficientPayload(code, title, message, excluded, mode, topicContext, traceBase, [], followUp)
  }

  const citations = [makeKnowledgeCitation(knowledge)].concat(relationInspection.citations)
  const lead = mode === 'symptom'
    ? symptomModeText(topic.symptomKeyword, hasRecommendationIntent(question), followUp)
    : normalFollowUpLead(followUp)
  const triage = mode === 'symptom' && topic.symptomRecord && topic.symptomRecord.review_status === 'published'
    ? {
        keyword: topic.symptomRecord.keyword,
        brief: topic.symptomRecord.brief,
        view_url: '/pages/symptom/index?keyword=' + encodeURIComponent(topic.symptomRecord.keyword),
        notice: '完整已审核科普与就医提示见症状词条页。'
      }
    : null

  return makeResponse('answered', {
    mode: mode,
    follow_up: followUp,
    lead: lead,
    answer: knowledge.conclusion,
    citations: citations,
    excluded: relationInspection.excluded,
    triage: triage,
    context: topicContext,
    suggestions: topic.suggestions || [],
    trace: traceBase
  })
}

function makeSymptomTopic(match, inherited) {
  const record = match.symptom || (match.keyword ? SYMPTOM_BY_KEYWORD[match.keyword] : null) || null
  const mapping = record ? routeConfig.SYMPTOM_KNOWLEDGE[record.keyword] : null
  return {
    mode: 'symptom',
    route: null,
    knowledgeId: mapping ? mapping.knowledge_id : null,
    relationIds: mapping ? mapping.relation_ids : [],
    suggestions: mapping ? mapping.suggestions || [] : [],
    symptomKeyword: match.keyword || (record ? record.keyword : ''),
    symptomRecord: record,
    constitution: match.constitution === true || (GENERIC_CONSTITUTION_TERMS.indexOf(match.keyword) >= 0),
    inherited: inherited === true
  }
}

/**
 * 一次问答检索。
 * @param {string} question 用户输入
 * @param {{context?: object}} options 上一轮只保存话题标识，不保存答案和引用
 */
function askQuestion(question, options) {
  const input = normalizeQuestion(question)
  const opts = options || {}
  if (!input) {
    const err = new Error('请输入问题')
    err.code = 'QA_EMPTY_QUESTION'
    throw err
  }
  if (input.length > 200) {
    const err = new Error('问题最多 200 字，请缩短后重试')
    err.code = 'QA_QUESTION_TOO_LONG'
    throw err
  }

  const state = evidence.assertEvidenceLoadable()
  const previous = opts.context || null
  const directSymptom = detectSymptom(input)
  const directRoute = directSymptom ? null : matchNormalRoute(input)
  const followUpLike = isFollowUpLike(input)
  const followUp = !!(previous && followUpLike)

  if (directSymptom) {
    const topic = makeSymptomTopic(directSymptom, false)
    topic.route = {
      id: 'symptom-' + (topic.symptomKeyword || 'body'),
      relation_ids: topic.relationIds
    }
    return resolveTopic(topic, {
      question: input,
      state: state,
      followUp: followUp,
      inherited: false
    })
  }

  if (directRoute) {
    // 症状/体质对话中出现极短的省略式追问（如“那咖啡因呢”）时，
    // 不冒然把上下文切成普通茶饮问答，也不沿用旧依据，而是要求明确对象。
    if (previous && previous.mode === 'symptom' && followUpLike && isShortEllipticalFollowUp(input)) {
      return clarifyResponse(input, previous, {
        entry: 'qa-evidence',
        mode: 'symptom',
        route_id: '',
        knowledge_id: '',
        follow_up: true,
        inherited_context: false,
        evidence_state: 'clarify'
      }, 'symptom')
    }
    return resolveTopic({
      mode: 'normal',
      route: directRoute,
      knowledgeId: directRoute.knowledge_id,
      suggestions: directRoute.suggestions || [],
      inherited: false
    }, {
      question: input,
      state: state,
      followUp: followUp,
      inherited: false
    })
  }

  if (followUpLike) {
    const trace = {
      entry: 'qa-evidence',
      mode: previous ? previous.mode : '',
      route_id: '',
      knowledge_id: '',
      follow_up: true,
      inherited_context: false,
      evidence_state: 'not_retrieved'
    }
    if (!previous) {
      return clarifyResponse(input, null, trace, '')
    }
    if (isBarePronounReference(input)) {
      return clarifyResponse(input, previous, trace, previous.mode)
    }
    if (previous.mode === 'symptom') {
      const previousMatch = detectSymptom(previous.symptom_keyword || '')
      const match = previousMatch || {
        keyword: previous.symptom_keyword || '',
        symptom: previous.symptom_keyword ? SYMPTOM_BY_KEYWORD[previous.symptom_keyword] || null : null,
        constitution: genericConstitutionKeyword(previous.symptom_keyword)
      }
      const topic = makeSymptomTopic(match, true)
      topic.symptomKeyword = previous.symptom_keyword || topic.symptomKeyword
      topic.symptomRecord = SYMPTOM_BY_KEYWORD[topic.symptomKeyword] || topic.symptomRecord
      const mapping = routeConfig.SYMPTOM_KNOWLEDGE[topic.symptomKeyword]
      topic.knowledgeId = mapping ? mapping.knowledge_id : null
      topic.relationIds = mapping ? mapping.relation_ids : []
      topic.suggestions = mapping ? mapping.suggestions || [] : []
      topic.route = {
        id: 'symptom-' + (topic.symptomKeyword || 'body'),
        relation_ids: topic.relationIds
      }
      return resolveTopic(topic, {
        question: input,
        state: state,
        followUp: true,
        inherited: true
      })
    }
    const route = resolveRouteFromContext(input, previous)
    if (!route) {
      return clarifyResponse(input, previous, trace, previous.mode)
    }
    return resolveTopic({
      mode: 'normal',
      route: route,
      knowledgeId: route.knowledge_id,
      suggestions: route.suggestions || [],
      inherited: true
    }, {
      question: input,
      state: state,
      followUp: true,
      inherited: true
    })
  }

  return insufficientPayload(
    'no_match',
    '依据不足',
    '没有检索到与此问题对应的、可复核的已审核依据。可以换一种问法或直接提出新的问题；本页不会编造答案或链接。',
    [],
    '',
    null,
    {
      entry: 'qa-evidence',
      mode: '',
      route_id: '',
      knowledge_id: '',
      follow_up: false,
      inherited_context: false,
      evidence_state: 'no_match'
    },
    []
  )
}

function genericConstitutionKeyword(keyword) {
  return GENERIC_CONSTITUTION_TERMS.indexOf(keyword) >= 0
}

module.exports = {
  askQuestion,
  detectSymptom,
  matchNormalRoute,
  isFollowUpLike,
  isBarePronounReference,
  isShortEllipticalFollowUp,
  normalizeQuestion,
  hasRecommendationIntent,
  _routes: ROUTES,
  _symptomTriggers: SYMPTOM_TRIGGERS
}
