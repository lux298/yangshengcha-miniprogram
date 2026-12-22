# -*- coding: utf-8 -*-
"""生成第 6 周交接说明（交蔡美锦）：可引用条目清单 + 查询示例 + 不可引用反例清单。"""
import json, os, glob

BASE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(BASE)
DATA = os.path.join(BASE, 'data.json')
REVIEW = os.path.join(ROOT, 'review')
OUT = os.path.join(ROOT, 'D1-盘点与交接', '05-第六周交接说明.md')

d = json.load(open(DATA, encoding='utf-8'))
reviews = {}
for f in glob.glob(os.path.join(REVIEW, '**', '*.json'), recursive=True):
    r = json.load(open(f, encoding='utf-8'))
    reviews[r['id']] = r

pub = [k for k in d['knowledge'] if k['status'] == 'published']
eligible = [k for k in pub if k.get('locator_status') == 'verified' and k.get('source_ids') and (k.get('locator') or '').strip()]
waiting = [k['id'] for k in pub if k not in eligible]
non = [k for k in d['knowledge'] if k['status'] != 'published']

def src(k):
    return ','.join(k['source_ids'])

lines = []
A = lines.append
A('# 第六周交接说明（可引用条目 · 查询示例 · 待审反例）')
A('')
A('> 交接日期：2026-12-18　交出方：于江楠（第 5 周 · 知识库与图谱原型）　接收方：蔡美锦（第 6 周 · 智能问答与答案溯源）')
A('> 用途：本说明是书面交接依据，接手人可按本文独立开工；口头沟通不替代本文。')
A('> 合规基线：不诊断、不处方、不宣称疗效；症状只做科普，交易环节标注「模拟」。')
A('')
A('## 一、交接清单总览')
A('')
A('| 交付物 | 位置 / 形式 | 说明 |')
A('|---|---|---|')
A('| 可引用条目清单 | 本文第二节 | 只引用已发布、来源核实且未暂停的词条 |')
A('| 图谱查询示例 | `docs/08-第5周知识库与图谱/查询示例.md`；原型模块 `graph/` | 演示 A 按词条查关系；演示 B 按关系查原文 |')
A('| 待审 / 退回 / 暂停反例 | 本文第四节（6 条） | 不可引用、不进检索与推荐，仅作反向校验样本 |')
A('')
A('## 二、可引用条目清单（%d 条，verified）' % len(eligible))
A('')
A('| 词条ID | 主题 | 标题 | 来源编号 | 版本 |')
A('|---|---|---|---|---|')
for k in eligible:
    A('| %s | %s | %s | %s | %s |' % (k['id'], k['theme'], k['title'], src(k), k['version']))
A('')
A('> 以上条目结论、适用范围（适用对象 / 条件 / 排除项）、出处定位与摘录见 `review/published/` 对应 JSON；问答引用时不得超出该词条 scope。')
A('')
A('## 三、图谱查询示例（两条演示链路）')
A('')
A('原型模块 `graph/graph.js` 纯 JS 无依赖，`node test.js` 可回归。')
A('')
A('- **演示 A · 按词条查关系**：`getRelationsByKnowledge(id)` —— 点开一条词条，返回它连到的实体与关系；不可引用词条返回空。')
A('- **演示 B · 按关系查原文**：`getOriginalByRelation(relId)` —— 沿 关系 → 词条 → 来源编号 → 出处定位 → 原文摘录 反向追溯；依据不全或词条失效时不给摘录。')
A('- 追溯链：**结论 → 词条(K) → 关系(REL) → 原始资料（来源编号 + 定位 + 摘录）**。')
A('- 别名合并：乌龙茶→青茶、吃撑了→胃胀、全发酵茶→红茶、咖啡碱→咖啡因等，查询时按规范名归并（`resolveEntity`）。')
A('')
A('## 四、不可引用反例清单（%d 条，禁止进入问答 / 检索 / 推荐）' % len(non))
A('')
A('| 词条ID | 状态 | 标题 | 不可引用原因 |')
A('|---|---|---|---|')
for k in non:
    rv = reviews.get(k['id'], {})
    reason = rv.get('review', {}).get('return_reason', '').split('；')[0] or k.get('status_reason', '')
    A('| %s | %s | %s | %s |' % (k['id'], k['status'], k['title'], reason))
A('')
A('规则：pending（待复核）、returned（退回）、suspended（暂停使用）一律不可引用；指向它们的关系不计入有效关系数。复核通过、补齐来源后才能重进可引用清单。')
A('')
A('## 五、使用规则与边界')
A('')
A('1. **只引核实内容**：问答答案与溯源只能挂第二节清单内的词条；引用时带出词条 ID、结论与出处，不转述成功效承诺。')
A('2. **不超范围**：按词条 scope 适用；发酵度百分比不写死数字；咖啡因限量只认 EFSA 口径（成人单次 ≤200mg、全天 ≤400mg，孕哺 ≤200mg，全部来源总量）。')
A('3. **症状页不挂商品**：失眠、上火、胃胀等只做科普，不接推荐与下单。')
A('4. **失效即拦截**：来源失效/编号错配/无权威出处的内容，检索、引用、关系、追溯四个环节同步停用；新结论不能挂到不可引用词条。')
A('5. **缺依据不计入**：来源编号 + 出处定位 + 摘录三要素缺一，不计入有效条目/关系，缺口见交付包《缺口清单》。')
A('')
A('## 六、当前达标情况与遗留缺口')
A('')
A('- 验收基线：30 条已审核词条 / 50 个去重实体 / 100 条去重关系。')
A(f'- 已发布 {len(pub)} 条，可引用 {len(eligible)} 条。运行时以 week6CitableList().citable 为准。')
A('- 待核实，暂不引用：' + '、'.join(waiting))
A('- 遗留：B 级纸质来源 S02/S03/S05/S07/S09 章节页码待补（G01）；K021 待复核、K012/K013/K025/K026 待补可靠来源后重审（G02 等）；症状词与词条关联仍有未覆盖项（G04）。')
A('')

open(OUT, 'w', encoding='utf-8').write('\n'.join(lines))
print('handover written:', OUT, 'published =', len(pub), 'anti =', len(non))
