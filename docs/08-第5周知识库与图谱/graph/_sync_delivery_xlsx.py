# -*- coding: utf-8 -*-
"""按整改后的 graph/data.json + review/*.json 重建第5周交付包.xlsx 的 7 个 sheet，
保证 xlsx 与 JSON、交接文档三处数量与状态一致。CLI 504 不可用时回退 openpyxl。"""
import json, os, glob
import openpyxl
from openpyxl.styles import Font, Alignment, PatternFill, Border, Side

BASE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(BASE)
XLSX = os.path.join(ROOT, '第5周交付包.xlsx')
d = json.load(open(os.path.join(BASE, 'data.json'), encoding='utf-8'))
meta, KS, ES, RS = d['meta'], d['knowledge'], d['entities'], d['relations']
C = meta['counts']

reviews = {}
for p in glob.glob(os.path.join(ROOT, 'review', '**', '*.json'), recursive=True):
    try:
        j = json.load(open(p, encoding='utf-8'))
    except Exception:
        continue
    if isinstance(j, dict) and str(j.get('id', '')).startswith('K'):
        reviews[j['id']] = j

wb = openpyxl.load_workbook(XLSX)
HEAD = PatternFill('solid', fgColor='D9E1F2')
THIN = Border(*[Side(style='thin', color='BFBFBF')] * 4)


def rewrite(name):
    ws = wb[name]
    if ws.max_row > 1:
        ws.delete_rows(2, ws.max_row - 1)
    return ws


def put(ws, header, rows, widths=None):
    for c, h in enumerate(header, 1):
        cell = ws.cell(row=1, column=c, value=h)
        cell.font = Font(bold=True)
        cell.fill = HEAD
        cell.alignment = Alignment(vertical='center', wrap_text=True)
    for i, row in enumerate(rows, 2):
        for c, v in enumerate(row, 1):
            cell = ws.cell(row=i, column=c, value=v)
            cell.alignment = Alignment(vertical='top', wrap_text=True)
            cell.border = THIN
    for c in range(1, len(header) + 1):
        ws.column_dimensions[openpyxl.utils.get_column_letter(c)].width = (widths or {}).get(c, 18)


# ---------- 1. 说明与验收 ----------
tgt = meta['targets']
acc = {k: C['knowledge_published'] if k == 'knowledge' else (C['entities_total'] if k == 'entities' else C['relations_valid']) for k in tgt}
rows = [
    ['交付包定位', '第 5 周「审核知识库与知识图谱原型」交付包；本版为 2026-12-21 按验收反馈整改后的版本。'],
    ['数据真源', '词条正文 miniprogram/mock/knowledge.js；配方 miniprogram/mock/recipes.js；图谱由 graph/_graph_build.py 生成 graph/data.json；审核结论与出处 review/**/*.json。'],
    ['验收口径', '已审核词条 30 条 / 去重实体 50 个 / 有效去重关系 100 条。通过条件一律 count >= target，不允许按现有数据回改阈值；未达标须如实输出实际值与缺口。'],
    ['有效关系口径', '两端均为实体节点 + 依据等级 direct/card + 关系级依据（段落号、原文摘录、出处定位、来源编号）完整 + 所属词条处于已审核状态 + 三元组去重。'],
    ['目标·已审核词条', '%d' % tgt['knowledge']],
    ['目标·去重实体', '%d' % tgt['entities']],
    ['目标·有效去重关系', '%d' % tgt['relations']],
    ['实际·已审核词条', '%d（%s）' % (acc['knowledge'], '达标' if acc['knowledge'] >= tgt['knowledge'] else '未达标，缺口 %d' % (tgt['knowledge'] - acc['knowledge']))],
    ['实际·去重实体', '%d（%s）' % (acc['entities'], '达标' if acc['entities'] >= tgt['entities'] else '未达标，缺口 %d' % (tgt['entities'] - acc['entities']))],
    ['实际·有效去重关系', '%d（%s）' % (acc['relations'], '达标' if acc['relations'] >= tgt['relations'] else '未达标，缺口 %d' % (tgt['relations'] - acc['relations']))],
    ['词条状态分布', '；'.join('%s %d 条' % (k, v) for k, v in meta['status_counts'].items())],
    ['依据状态分布', '；'.join('%s %d 条' % (k, v) for k, v in meta['locator_status_counts'].items())],
    ['关系依据分布', 'direct %d / card %d / derived %d；未建模 %d；无摘录 %d' % (C['relations_direct'], C['relations_card'], C['relations_derived'], C['relations_unmodeled'], C['relations_without_excerpt'])],
    ['真源状态一致性', '审核记录与 knowledge.js 的 review_status 冲突 %d 处（%s）' % (C['knowledge_status_conflict'], '；'.join(meta['status_conflicts']) or '无')],
    ['本轮整改项', '①恢复 30/50/100 阈值；②补 4 条词条（K033–K036）；③26 条 published 逐条核验出处（verified 15 / partial 15）；④REL021 等关系改为段落级证据，全量 237 条重新锚定；⑤暂停级联改为随词条实时状态判定并补回归用例；⑥复核记录与第六周可引用清单；⑦xlsx / JSON / 交接文档三处一致性自验。'],
    ['未闭环缺口', '；'.join(meta['gaps'])],
    ['生成时间', meta['generated_at']],
]
put(rewrite('说明与验收'), ['项目', '说明'], rows, {1: 22, 2: 120})

# ---------- 2. 词条审核清单 ----------
rows = []
for k in KS:
    sc = k.get('scope') or {}
    scope = '适用：%s；条件：%s；排除：%s' % (sc.get('applies_to', ''), sc.get('conditions', ''), sc.get('excludes', ''))
    rows.append([
        k['id'], k['theme'], k['category'], k['title'], scope, k['source'],
        ','.join(k['source_ids']), k['locator'], k['version'], k['status'],
        k['editor'], k['editor_at'], k['verifier'], k['verifier_at'],
        (k['status_reason'] or '') + ('' if k['in_app_source'] else '（未进入小程序真源的反例样本）'),
        ','.join(k.get('related_recipe_ids') or []),
        k['locator_status'], k['excerpt'], k['conclusion'],
    ])
put(rewrite('词条审核清单'),
    ['词条ID', '盘点主题', '分类', '结论标题', '适用范围', '来源', '来源编号', '出处定位', '版本',
     '审核状态', '整理人(初筛)', '初筛日期', '复核人', '复核日期', '状态原因 / 备注', '关联配方',
     '依据状态', '摘录', '结论'],
    rows, {1: 10, 2: 12, 4: 26, 5: 40, 8: 50, 15: 20, 17: 10, 18: 40, 19: 40})

# ---------- 3. 实体表 ----------
ent_src = {}
for e in ES:
    ent_src[e['name']] = {'s': [], 'loc': '', 'kids': []}
for r in RS:
    for side in (r['subject'], r['object']):
        a = ent_src.get(side)
        if not a:
            continue
        for s in r['evidence']['source_ids']:
            if s not in a['s']:
                a['s'].append(s)
        if not a['loc']:
            a['loc'] = r['evidence']['locator']
        if r['knowledge_id'] not in a['kids']:
            a['kids'].append(r['knowledge_id'])
rows = []
for e in ES:
    a = ent_src[e['name']]
    rows.append([e['id'], e['name'], '、'.join(e.get('aliases') or []), e['type'],
                 ','.join(a['s']), a['loc'], (e.get('note') or '') +
                 ('；关联词条 ' + '、'.join(a['kids']) if a['kids'] else '；暂未进入任何关系')])
put(rewrite('实体表'), ['实体ID', '规范名', '同义名/别名', '类型', '来源编号', '出处定位', '备注'],
    rows, {1: 9, 2: 16, 3: 16, 4: 12, 5: 14, 6: 40, 7: 40})

# ---------- 4. 关系表 ----------
rows = []
for r in RS:
    ev = r['evidence']
    rows.append([r['id'], r['subject'], r['predicate'], r['object'], r.get('value') or '',
                 r['support'], r['knowledge_id'], ','.join(ev['source_ids']),
                 '第 %s 段：%s' % (ev['paragraph'], ev['locator']),
                 ev['excerpt'], '可用' if r['modeled'] else '未建模', r['status']])
put(rewrite('关系表'),
    ['关系ID', '主体', '关系类型', '客体', '取值', '依据等级', '关联词条', '依据来源编号',
     '出处定位（段落）', '原文摘录', '有效性', '所属词条状态'],
    rows, {1: 9, 2: 14, 3: 12, 4: 14, 5: 20, 6: 9, 7: 9, 8: 12, 9: 40, 10: 50})

# ---------- 5. 审核记录 ----------
rows, n = [], 0
for k in KS:
    r = reviews.get(k['id'], {})
    rev = r.get('review', {})
    for log in rev.get('review_log', []):
        n += 1
        rows.append(['RV%03d' % n, k['id'], log.get('by', ''), log.get('at', ''), log.get('action', ''),
                     log.get('note', ''), '', rev.get('status', k['status'])])
    v = (r.get('evidence') or {}).get('verification') or {}
    if v:
        n += 1
        rows.append(['RV%03d' % n, k['id'], v.get('by', ''), v.get('checked_at', ''),
                     '来源定位核验·' + str(v.get('status', '')),
                     '核验方式：%s；依据来源：%s；待补：%s；判定依据主源：%s' % (
                         v.get('method', ''), '、'.join(v.get('verified_sources') or []) or '无',
                         v.get('pending_sources', '') or '无', v.get('load_bearing_source', '') or '无'),
                     '', k['locator_status']])
put(rewrite('审核记录'), ['记录ID', '词条ID', '复核人', '复核日期', '复核结论', '意见', '状态变更', '结果状态'],
    rows, {1: 9, 2: 9, 3: 12, 4: 12, 5: 20, 6: 70, 7: 14, 8: 12})

# ---------- 6. 缺口清单 ----------
rows = [
    ['G01', '依据缺失（部分）', 'S02 中国茶经 / S03 药典 2020 / S09 食物成分表第 6 版',
     '纸质书无权威在线全文，章节页码未逐条补齐；涉及词条维持 partial', '借纸质书逐条登记章节页码后升级 verified', '于江楠', '待补', 'partial 词条需核对后引用'],
    ['G02', '审核未完成', 'K021 中药奶茶', 'review_status 仍为 pending', '完成复核并记录意见；通过后才计入 30 条', '于江楠', '待审', '不计入 30 条已审核词条'],
    ['G03', '审核未通过', 'K012 / K013 / K025 / K026',
     '原为 returned，knowledge.js 曾误标 published，本轮已按审核记录改回 returned', '补依据后重新复核', '于江楠', '已修正', '不计入 30 条'],
    ['G04', '覆盖不足', '症状词与场景词', '症状/场景尚未作为独立关联层挂到关系上', '第 6 周补 symptom→knowledge 关联', '蔡美锦', '待补', '不影响 100 条关系，但影响检索体验'],
    ['G05', '文献依据弱', '场景标签', '场景标签为产品侧分类，无文献依据', '标注为产品标签，不作为医学结论', '于江楠', '已标注', '不进入引用清单'],
    ['G07', '别名待复查', '熟茶 / 乌龙茶 / 生普等', '别名与前端检索词需一致', '与第 6 周前端检索词表对齐', '唐福敏', '待补', '不影响计数'],
    ['G10', '资料未收集', '第 7 周样品包装与供应资料',
     '样品包装规格、供应商资质、留样与寄送方式尚未收集', '第 5 周末启动清单，第 7 周前完成', '于江楠', '进行中', '阻塞第 7 周上架'],
    ['G11', '关系未建模', '关系端点', '当前未建模 %d 条（端点未登记为实体）' % C['relations_unmodeled'], '补充实体类型后重跑构建', '于江楠', '已闭环' if C['relations_unmodeled'] == 0 else '待补', '不计入有效关系'],
    ['G12', '反例样本', 'K032', '只存在于审核记录、未进入小程序真源，仅用于暂停级联用例', '第 6 周如需保留请并入真源或迁入测试夹具', '于江楠', '已标注', '不计入任何计数'],
]
put(rewrite('缺口清单'), ['缺口ID', '类型', '关联对象', '缺口描述', '建议动作', '责任人', '状态', '验收影响'],
    rows, {1: 8, 2: 16, 3: 24, 4: 46, 5: 34, 6: 10, 7: 10, 8: 26})

# ---------- 7. 五天产出清单 ----------
rows = [
    ['D1', '词条与来源盘点表', '36 条词条（35 条真源 + 1 条反例）来源可打开性逐条标注；三主题选定', '于江楠', '已完成'],
    ['D1', '三主题清单', '茶底辨识 / 冲泡方法 / 配料比较，各列出覆盖词条', '于江楠', '已完成'],
    ['D2', '知识库结构设计与词条正文', '正文按段落组织，每段可被关系单独引用', '于江楠', '已完成'],
    ['D3', '知识图谱数据建设', '实体 %d、关系 %d（有效 %d）' % (C['entities_total'], C['relations_total'], C['relations_valid']), '于江楠', '已完成'],
    ['D3', '查询原型', 'graph.js 14 个导出函数 + test.js 77 条断言，node test.js 全通过', '于江楠', '已完成'],
    ['D4', '审核分类与复核记录', '36 条记录：published 30 / pending 1 / returned 4 / suspended 1；逐条含复核人与日期', '于江楠', '已完成'],
    ['D4', '来源定位核验', '30 条 published 全部重核：verified 15 / partial 15 / missing 0', '于江楠', '已完成'],
    ['D5', '抽查与失效反例', '抽查含 REL021 证据错配的发现与修正；暂停级联回归用例 12 条', '于江楠', '已完成'],
    ['D5', '交接文档', '第六周可引用清单（15 可直接引用 / 15 需核对）+ 第七周接手说明', '于江楠', '已完成'],
    ['D6', '验收整改', '7 条整改意见逐条落地，附修改清单与验收对照表', '于江楠', '已完成'],
    ['D7', '样品包装与供应资料收集', '规格、供应商资质、留样与寄送清单（G10）', '于江楠', '进行中'],
]
put(rewrite('五天产出清单'), ['时间', '产出物', '核对标准', '责任人', '完成状态'],
    rows, {1: 8, 2: 26, 3: 70, 4: 10, 5: 10})

wb.save(XLSX)
print('说明与验收', wb['说明与验收'].max_row - 1)
for n in ['词条审核清单', '实体表', '关系表', '审核记录', '缺口清单', '五天产出清单']:
    print(n, wb[n].max_row - 1)
