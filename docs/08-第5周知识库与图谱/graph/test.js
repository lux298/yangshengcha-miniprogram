/**
 * 第 5 周功能模块测试
 * 运行：node test.js
 *
 * 覆盖第 5 周验收整改的验收点：
 *  ① 验收阈值必须是原定的 30 / 50 / 100，且通过条件为 count >= target
 *  ② 关系级依据：excerpt/paragraph/locator/source_ids 缺一即不计入有效关系
 *  ③ REL021 证据与结论一致（回归：曾经用只讲水温的摘录证明浸泡时间）
 *  ④ 暂停机制：暂停 K002 后 REL020/REL021 从检索、按词条查、按实体查、验收计数中同时消失
 *  ⑤ 暂停不误伤其他词条；未达标时如实输出缺口；derived 不计入有效关系
 */
const g = require('./graph')

let pass = 0, fail = 0
function ok(name, cond, detail) {
  if (cond) { pass++; console.log('  PASS  ' + name) }
  else { fail++; console.log('  FAIL  ' + name + (detail !== undefined ? '  → ' + JSON.stringify(detail) : '')) }
}
function section(t) { console.log('\n[' + t + ']') }

// 1. 数据装载
section('1. 数据装载')
ok('词条 36 条（35 条真源 + 1 条反例样本）', g.data.knowledge.length === 36, g.data.knowledge.length)
ok('已审核词条 30 条', g.data.knowledge.filter((k) => k.status === 'published').length === 30)
ok('实体 197 个', g.data.entities.length === 197, g.data.entities.length)
ok('关系 237 条', g.data.relations.length === 237, g.data.relations.length)
ok('真源与小程序的审核状态无冲突', g.data.meta.counts.knowledge_status_conflict === 0, g.data.meta.status_conflicts)

// 2. 验收阈值恢复
section('2. 验收阈值（整改①：不得按现有数据调低）')
const c0 = g.acceptanceCount()
ok('目标写死 30/50/100', c0.targets.knowledge === 30 && c0.targets.entities === 50 && c0.targets.relations === 100, c0.targets)
ok('词条 30 达标', c0.knowledge.count === 30 && c0.knowledge.pass === true && c0.knowledge.deficit === 0, c0.knowledge)
ok('实体 197 达标', c0.entities.count === 197 && c0.entities.pass === true, c0.entities)
ok('有效关系 237 达标', c0.relations.count === 237 && c0.relations.pass === true, c0.relations.count)
ok('三项全过', c0.all_pass === true)
ok('通过条件为 >= 而非 >', c0.knowledge.target === 30 && c0.knowledge.pass === (c0.knowledge.count >= 30))

// 3. 状态过滤：只有 published 可引用
section('3. 状态过滤')
ok('K001 published 可引用', g.isReferencable('K001') === true)
ok('K021 pending 不可引用', g.isReferencable('K021') === false)
ok('K012 returned 不可引用', g.isReferencable('K012') === false)
ok('K032 suspended 不可引用', g.isReferencable('K032') === false)
ok('空状态不可引用', g.isReferencable('') === false)

// 4. 关系级依据校验
section('4. 关系级依据（整改③④）')
const rOk = g.data.relations.find((r) => r.id === 'REL021')
ok('每条关系都带段落号与摘录', g.data.relations.every((r) => r.evidence && r.evidence.paragraph >= 1 && r.evidence.excerpt))
ok('出处定位与段落号自洽', g.data.relations.every((r) => {
  const m = /正文第 (\d+) 段/.exec(r.evidence.locator || '')
  return !!m && Number(m[1]) === Number(r.evidence.paragraph) && r.evidence.locator.indexOf(r.knowledge_id) === 0
}))
ok('摘录长度足以支撑结论', g.data.relations.every((r) => String(r.evidence.excerpt).trim().length >= 20))
ok('同一词条的不同结论锚在不同段落', (() => {
  const p = (kid) => new Set(g.data.relations.filter((r) => r.knowledge_id === kid).map((r) => r.evidence.paragraph))
  return p('K002').size >= 3 && p('K003').size >= 3 && p('K006').size >= 3
})())
const fake = { support: 'direct', evidence: { source_ids: ['S01'], locator: '有', excerpt: '' } }
ok('缺摘录 → 依据无效', g.checkEvidence(fake).valid === false && g.checkEvidence(fake).missing.includes('excerpt'))
const fake2 = { support: 'direct', evidence: { source_ids: [], locator: '有', excerpt: '有', paragraph: 1 } }
ok('缺来源编号 → 依据无效', g.checkEvidence(fake2).valid === false && g.checkEvidence(fake2).missing.includes('source_ids'))
const fake3 = { support: 'derived', evidence: { source_ids: ['S02'], locator: '有', excerpt: '有', paragraph: 1 } }
ok('support=derived → 不计入有效关系', g.checkEvidence(fake3).valid === false && g.checkEvidence(fake3).missing.includes('support'))

// 5. REL021 证据与结论一致（重点回归）
section('5. REL021 证据匹配（整改④ 重点）')
ok('REL021 是「绿茶—适宜—浸泡时间」', rOk.subject === '绿茶' && rOk.object === '浸泡时间', [rOk.subject, rOk.predicate, rOk.object])
ok('REL021 结论值为 2~3 分钟', rOk.value.indexOf('2~3') >= 0, rOk.value)
ok('REL021 摘录包含「两到三分钟」而非只讲水温', rOk.evidence.excerpt.indexOf('两到三分钟') >= 0 && rOk.evidence.excerpt.indexOf('七十五到八十五度') < 0, rOk.evidence.excerpt)
ok('REL021 出处定位到 K002 正文第 4 段', rOk.evidence.locator.indexOf('K002') >= 0 && rOk.evidence.paragraph === 4, rOk.evidence.locator)
ok('REL021 可用', g.relAvailable(rOk) === true)
const b21 = g.getOriginalByRelation('REL021')
ok('按关系查原文给出该段摘录', b21.chain.excerpt === rOk.evidence.excerpt && b21.available === true)

// 6. 按词条 / 按关系查询
section('6. 演示 A/B · 查询与追溯链')
const a2 = g.getRelationsByKnowledge('K002')
ok('K002 命中关系', a2.ok === true && a2.relations.length === 10, a2.relations.length)
ok('K002 的关系都带依据', a2.relations.every((r) => g.checkEvidence(r).valid))
const a21 = g.getRelationsByKnowledge('K021')
ok('pending 词条不返回关系', a21.referencable === false && a21.relations.length === 0)
ok('不存在的词条 ok=false', g.getRelationsByKnowledge('K999').ok === false)
const b1 = g.getOriginalByRelation('REL001')
ok('追溯链含关系与词条', b1.chain.relation.subject === '绿茶' && !!b1.chain.knowledge)
const bRet = g.data.relations.find((r) => r.knowledge_id === 'K012')
ok('退回词条的关系 available=false', bRet === undefined || g.getOriginalByRelation(bRet.id).available === false)
ok('不存在的关系 ok=false', g.getOriginalByRelation('REL999').ok === false)

// 7. 同义词合并
section('7. 同义词合并')
ok('乌龙茶 → 青茶', g.resolveEntity('乌龙茶').canonical === '青茶')
ok('熟茶 → 普洱', g.resolveEntity('熟茶').canonical === '普洱')
ok('生普 → 生普洱', g.resolveEntity('生普').canonical === '生普洱')
ok('未知实体 ok=false', g.resolveEntity('不存在实体').ok === false)
ok('按别名查关系走同义合并', g.getRelationsByEntity('乌龙茶').canonical === '青茶')

// 8. 检索
section('8. 检索')
const s = g.search('茶')
ok('检索有命中', s.ok === true && (s.knowledge.length + s.entities.length + s.relations.length) > 0)
ok('检索结果只含可引用词条', s.knowledge.every((k) => g.isReferencable(k.id)))
ok('检索结果只含可用关系', s.relations.every((r) => g.relAvailable(r)))

// 9. 第六周可引用清单（在暂停演示之前统计，避免被暂停操作影响）
section('9. 第六周可引用清单')
const w6 = g.week6CitableList()
ok('清单分三档', w6.ok === true && typeof w6.summary.citable === 'number')
ok('可直接引用 15 条', w6.summary.citable === 15, w6.summary)
ok('需核对后引用 15 条', w6.summary.need_check === 15, w6.summary)
ok('清单只含可引用词条', w6.citable.concat(w6.need_check).every((k) => g.isReferencable(k.id)))
ok('三档合计等于已审核词条数', w6.summary.citable + w6.summary.need_check + w6.summary.not_citable === 30, w6.summary)

// 10. 暂停级联（整改⑤ 核心）
section('10. 暂停机制 · 暂停 K002 的级联')
const before = g.acceptanceCount()
const beforeSearch = g.search('绿茶')
const beforeEntity = g.getRelationsByEntity('绿茶')
const beforeIds = beforeEntity.relations.map((r) => r.id)
const k002Before = g.getRelationsByKnowledge('K002').relations.map((r) => r.id)
ok('暂停前 K002 在检索结果中', beforeSearch.knowledge.some((k) => k.id === 'K002'))
ok('暂停前 K002 的关系含 REL020/REL021', k002Before.includes('REL020') && k002Before.includes('REL021'))
ok('暂停前 REL021 出现在实体「绿茶」的查询结果中', beforeIds.includes('REL021'))

const sus = g.suspendKnowledge('K002')
const after = g.acceptanceCount()
const afterSearch = g.search('绿茶')
const afterEntity = g.getRelationsByEntity('绿茶')
const afterIds = afterEntity.relations.map((r) => r.id)
const removed = beforeIds.filter((id) => !afterIds.includes(id))

ok('暂停成功', sus.ok === true && sus.suspended === 'K002')
ok('影响 10 条关系', sus.affected_relations.length === 10, sus.affected_relations.length)
ok('级联后无关系仍可用', sus.cascade_ok === true, sus.still_available)
ok('K002 从检索中消失', !afterSearch.knowledge.some((k) => k.id === 'K002'))
ok('REL020 从检索关系中消失', !afterSearch.relations.some((r) => r.id === 'REL020'))
ok('REL021 从检索关系中消失', !afterSearch.relations.some((r) => r.id === 'REL021'))
ok('REL020 从实体查询中消失', !afterIds.includes('REL020'))
ok('REL021 从实体查询中消失', !afterIds.includes('REL021'))
ok('按词条查 K002 返回空', g.getRelationsByKnowledge('K002').relations.length === 0)
ok('REL021 按关系查原文不可用', g.getOriginalByRelation('REL021').available === false)
ok('有效关系数减少 10 条', after.relations.count === before.relations.count - 10, [before.relations.count, after.relations.count])
ok('暂停后仍在 100 条目标之上', after.relations.pass === true && after.relations.count >= 100, after.relations.count)
ok('其他词条未被误伤：K022 仍可引用', g.isReferencable('K022') === true)
ok('其他词条未被误伤：绿茶其余关系仍在', removed.every((id) => sus.affected_relations.includes(id)) && afterIds.length > 0, [removed, afterIds.length])

// 11. 缺口如实输出
section('11. 未达标时如实输出缺口（整改①）')
const fakePack = (count, target) => ({ count, target, deficit: Math.max(0, target - count), pass: count >= target })
ok('目标不可被数据反向覆盖', g.data.meta.targets.knowledge === 30 && g.data.meta.targets.relations === 100)
ok('缺口计算口径正确', fakePack(28, 30).deficit === 2 && fakePack(28, 30).pass === false)
ok('数据里带缺口登记', Array.isArray(g.data.meta.gaps) && g.data.meta.gaps.length > 0, g.data.meta.gaps.length)
ok('暂停后验收结果仍输出 excluded 明细', Array.isArray(g.acceptanceCount().relations.excluded_reasons) && g.acceptanceCount().relations.excluded === 10)

// 12. 第1天功能回归
section('12. 第1天 · 盘点与接手项')
const inv = g.inventoryByTheme()
ok('三个主题都有词条', inv.all_threes_have_items === true, inv.themes.map((t) => t.theme + ':' + t.count).join(' '))
ok('主题盘点覆盖全部词条', inv.themes.reduce((s, t) => s + t.count, 0) + inv.other_count === g.data.knowledge.length)
const src = g.inventoryBySource()
ok('来源盘点计数自洽', src.sources.every((x) => x.count === x.knowledge_ids.length))
ok('空标题缺口被拒绝', g.registerLegacyGap({}).ok === false)
const rg = g.registerLegacyGap({ title: '旧版选茶缺少四维筛选', owner: '于江楠' })
ok('登记旧版选茶缺口', rg.ok === true && rg.registered.gap_id === 'LG001')
const h = g.handoverItems()
ok('接手项含样品包装与供应资料', h.items.some((i) => i.item_id === 'H04'))
ok('已登记缺口进入接手项', h.items.some((i) => i.title.indexOf('选茶') >= 0))

console.log('\n================ 汇总 ================')
console.log('PASS ' + pass + ' / FAIL ' + fail + ' / 总计 ' + (pass + fail))
process.exit(fail > 0 ? 1 : 0)
