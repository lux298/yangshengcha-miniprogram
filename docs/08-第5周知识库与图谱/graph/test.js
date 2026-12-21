/**
 * 第 5 周功能模块测试
 * 运行：node test.js
 * 每条断言对应文档设计的一个功能点，输出 PASS / FAIL 与汇总。
 */
const g = require('./graph')

let pass = 0, fail = 0
function ok(name, cond, detail) {
  if (cond) { pass++; console.log('  PASS  ' + name) }
  else { fail++; console.log('  FAIL  ' + name + (detail ? '  → ' + detail : '')) }
}
function section(t) { console.log('\n[' + t + ']') }

// 1. 数据装载
section('1. 数据装载')
ok('词条 32 条', g.data.knowledge.length === 32, g.data.knowledge.length)
ok('实体 56 个', g.data.entities.length === 56, g.data.entities.length)
ok('关系 71 条', g.data.relations.length === 71, g.data.relations.length)

// 2. 状态过滤：只有 published 可引用
section('2. 状态过滤')
ok('K001 published 可引用', g.isReferencable('K001') === true)
ok('K021 pending 不可引用', g.isReferencable('K021') === false)
ok('空状态不可引用', g.isReferencable('') === false)

// 3. 依据校验：三要素缺一即无效
section('3. 依据校验')
const badRel = { source_ids: ['S01'], locator: '', excerpt: '绿茶不发酵' }
const ev = g.checkEvidence(badRel)
ok('缺出处定位 → 依据无效', ev.valid === false && ev.missing.includes('locator'), JSON.stringify(ev.missing))
const fakeGood = { source_ids: 'S02', locator: '《中国茶经》第3章 P.45', excerpt: '细嫩绿茶用75-85度' }
ok('三要素齐全 → 依据有效', g.checkEvidence(fakeGood).valid === true)

// 4. 演示 A：按词条查关系
section('4. 演示 A · 按词条查关系')
const a = g.getRelationsByKnowledge('K002')
ok('K002 查询成功', a.ok === true)
ok('K002 可引用', a.referencable === true)
ok('K002 命中关系（绿茶水温等）', a.relations.length > 0, a.relations.length)
const a21 = g.getRelationsByKnowledge('K021')
ok('K021 不可引用时不返回可引用关系', a21.referencable === false && a21.relations.length === 0)
const a404 = g.getRelationsByKnowledge('K999')
ok('不存在的词条返回 ok=false', a404.ok === false)

// 5. 演示 B：按关系查原文（完整追溯链）
section('5. 演示 B · 按关系查原文')
const b = g.getOriginalByRelation('REL001')
ok('REL001 查询成功', b.ok === true)
ok('追溯链含关系主体/客体/成立理由', b.chain.relation.subject === '绿茶' && b.chain.relation.object === '杀青' && !!b.chain.relation.reason)
const badRel2 = g.data.relations.find((r) => r.knowledge_id === 'K012')
const bBad = g.getOriginalByRelation(badRel2.id)
ok('关联退回词条的关系 available=false', bBad.available === false && ['关联词条不可引用', '依据不完整'].includes(bBad.reason), bBad.reason)
const b404 = g.getOriginalByRelation('REL999')
ok('不存在的关系返回 ok=false', b404.ok === false)

// 6. 同义词合并 / 别名解析
section('6. 同义词合并')
const r1 = g.resolveEntity('乌龙茶')
ok('乌龙茶 → 青茶', r1.ok === true && r1.canonical === '青茶', JSON.stringify(r1))
const r2 = g.resolveEntity('吃撑了')
ok('吃撑了 → 胃胀', r2.ok === true && r2.canonical === '胃胀', JSON.stringify(r2))
const r3 = g.resolveEntity('不存在实体')
ok('未知实体返回 ok=false', r3.ok === false)
const re = g.getRelationsByEntity('乌龙茶')
ok('按别名查关系走同义合并', re.ok === true && re.canonical === '青茶')

// 7. 验收计数（在暂停前统计，暂停属于演示操作会改变可引用数）
section('7. 验收计数')
const c = g.acceptanceCount()
ok('已审核词条 ≥ 30', c.knowledge.pass === true, c.knowledge.count)
ok('去重实体 ≥ 50', c.entities.pass === true, c.entities.count)
ok('缺依据关系被排除', c.relations.excluded > 0, '排除 ' + c.relations.excluded + ' 条')
ok('计数口径：缺依据不计入', c.relations.count === c.relations.target - c.relations.excluded, c.relations.count)

// 8. 检索
section('8. 检索')
const s = g.search('茶')
ok('检索命中', s.ok === true && (s.knowledge.length + s.entities.length + s.relations.length) > 0)
ok('检索结果不含 pending 词条', s.knowledge.every((k) => g.isReferencable(k.id)))

// 9. 级联失效：暂停词条后检索与引用均不可用
section('9. 级联失效')
const before = g.search('绿茶').knowledge.some((k) => k.id === 'K002')
ok('暂停前 K002 出现在检索中', before === true)
const sus = g.suspendKnowledge('K002')
ok('暂停 K002 成功', sus.ok === true)
ok('级联影响关系数 > 0', sus.affected_relations.length > 0, sus.affected_relations.length)
ok('级联后无关系仍可引用', sus.cascade_ok === true, JSON.stringify(sus.still_referencable))
const after = g.search('绿茶').knowledge.some((k) => k.id === 'K002')
ok('暂停后 K002 从检索中消失', after === false)
ok('暂停后 K002 不可引用', g.isReferencable('K002') === false)

// 10. 第1天：盘点三主题
section('10. 第1天 · 三主题盘点')
const inv = g.inventoryByTheme()
ok('三个主题都有词条（BUG 回归）', inv.all_threes_have_items === true,
   inv.themes.map((t) => t.theme + ':' + t.count).join(' '))
ok('配料比较主题非空', inv.themes.find((t) => t.theme === '配料比较').count > 0)
ok('主题盘点覆盖全部词条', inv.themes.reduce((s, t) => s + t.count, 0) + inv.other_count === g.data.knowledge.length)

// 11. 第1天：盘点来源
section('11. 第1天 · 来源盘点')
const src = g.inventoryBySource()
ok('来源盘点有结果', src.ok === true && src.total_sources > 0, src.total_sources)
ok('来源引用计数正确', src.sources.every((s) => s.count === s.knowledge_ids.length))
ok('S05 被高频引用', (g.data.knowledge.filter((k) => String(k.source_ids).indexOf('S05') >= 0).length) === (src.sources.find((s) => s.source_id === 'S05') || {count:0}).count)

// 12. 第1天：登记旧版选茶缺口 + 接手项
section('12. 第1天：缺口登记与接手项')
const badGap = g.registerLegacyGap({})
ok('空标题缺口被拒绝', badGap.ok === false)
const rg = g.registerLegacyGap({ title: '旧版选茶缺少四维筛选', owner: '于江楠', note: '第5周登记' })
ok('登记旧版选茶缺口成功', rg.ok === true && rg.registered.gap_id === 'LG001', JSON.stringify(rg))
const h = g.handoverItems()
ok('接手项含内置 3 项', h.ok === true && h.items.length >= 3, h.total)
ok('已登记缺口进入接手项', h.items.some((i) => i.title === '旧版选茶缺口' || i.title.indexOf('选茶') >= 0))

// 13. D5 来源失效反例：检索排除 / 引用拦截 / 关联关系停用
section('13. D5 失效反例 · 级联拦截')
ok('K032 suspended 不可引用', g.isReferencable('K032') === false)
const suspRel = g.data.relations.find((r) => r.knowledge_id === 'K032')
ok('反例关联关系存在且状态 suspended', !!suspRel && suspRel.status === 'suspended')
const suspByK = g.getRelationsByKnowledge('K032')
ok('按词条查关系：失效词条返回空、不可引用', suspByK.referencable === false && suspByK.relations.length === 0)
const suspSearch = g.search('失眠')
ok('检索结果不含失效反例 K032', !suspSearch.knowledge.some((k) => k.id === 'K032'))
const suspOrig = g.getOriginalByRelation(suspRel.id)
ok('按关系查原文：失效关系不可用、不给摘录', suspOrig.available === false && suspOrig.chain.excerpt === '')
ok('正常词条 K022 未被误伤', g.isReferencable('K022') === true)

console.log('\n================ 汇总 ================')
console.log('PASS ' + pass + ' / FAIL ' + fail + ' / 总计 ' + (pass + fail))
process.exit(fail > 0 ? 1 : 0)
