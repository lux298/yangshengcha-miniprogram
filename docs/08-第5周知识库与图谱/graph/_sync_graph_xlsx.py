# -*- coding: utf-8 -*-
"""把重建后的 graph/data.json 同步进第5周交付包.xlsx 的「实体表」「关系表」两个 sheet。
仅改这两张表；其余 sheet 保持原样。CLI 504 不可用时回退 openpyxl 本地落盘。"""
import json, os
import openpyxl
from openpyxl.styles import Font, Alignment, PatternFill

BASE = os.path.dirname(os.path.abspath(__file__))
XLSX = os.path.join(os.path.dirname(BASE), '第5周交付包.xlsx')
DATA = os.path.join(BASE, 'data.json')

d = json.load(open(DATA, encoding='utf-8'))
entities, relations = d['entities'], d['relations']

# 实体来源聚合：取与其相关关系的来源并集
ent_src = {e['name']: {'source_ids': [], 'locator': ''} for e in entities}
for r in relations:
    for side in (r['subject'], r['object']):
        if side in ent_src:
            for s in r['source_ids']:
                if s not in ent_src[side]['source_ids']:
                    ent_src[side]['source_ids'].append(s)
            if not ent_src[side]['locator'] and r['locator'].strip():
                ent_src[side]['locator'] = r['locator']

wb = openpyxl.load_workbook(XLSX)

# ---------- 实体表 ----------
ws = wb['实体表']
# 清空旧数据行（保留表头第1行）
if ws.max_row > 1:
    ws.delete_rows(2, ws.max_row - 1)
ent_header = ['实体ID', '规范名', '同义名/别名', '类型', '来源编号', '出处定位', '备注']
for c, h in enumerate(ent_header, 1):
    ws.cell(row=1, column=c, value=h)
row = 2
for e in entities:
    agg = ent_src[e['name']]
    ws.cell(row=row, column=1, value=e['id'])
    ws.cell(row=row, column=2, value=e['name'])
    ws.cell(row=row, column=3, value=e.get('aliases', ''))
    ws.cell(row=row, column=4, value=e['type'])
    ws.cell(row=row, column=5, value=','.join(agg['source_ids']))
    ws.cell(row=row, column=6, value=agg['locator'] or '待补页码/章节')
    note = e.get('note', '')
    if e.get('recipe_id'):
        note = '配方卡 %s；' % e['recipe_id'] + note
    ws.cell(row=row, column=7, value=note)
    row += 1

# ---------- 关系表 ----------
wr = wb['关系表']
if wr.max_row > 1:
    wr.delete_rows(2, wr.max_row - 1)
rel_header = ['关系ID', '主体', '关系类型', '客体', '关联词条', '依据来源编号', '出处定位', '原文摘录', '成立理由', '审核状态']
for c, h in enumerate(rel_header, 1):
    wr.cell(row=1, column=c, value=h)
row = 2
for r in relations:
    wr.cell(row=row, column=1, value=r['id'])
    wr.cell(row=row, column=2, value=r['subject'])
    wr.cell(row=row, column=3, value=r['predicate'])
    wr.cell(row=row, column=4, value=r['object'])
    wr.cell(row=row, column=5, value=r['knowledge_id'])
    wr.cell(row=row, column=6, value=','.join(r['source_ids']))
    wr.cell(row=row, column=7, value=r['locator'])
    wr.cell(row=row, column=8, value=r['excerpt'])
    wr.cell(row=row, column=9, value=r.get('reason', ''))
    wr.cell(row=row, column=10, value=r['status'])
    row += 1

# 表头样式（若原表已有则不破坏；仅补加粗与换行）
head_fill = PatternFill('solid', fgColor='D9E1F2')
for w in (ws, wr):
    for c in range(1, w.max_column + 1):
        cell = w.cell(row=1, column=c)
        cell.font = Font(bold=True)
        cell.fill = head_fill
        cell.alignment = Alignment(vertical='center', wrap_text=True)
    for r_ in range(2, w.max_row + 1):
        for c in range(1, w.max_column + 1):
            w.cell(row=r_, column=c).alignment = Alignment(vertical='top', wrap_text=True)

wb.save(XLSX)
print('实体表 rows =', ws.max_row - 1, '关系表 rows =', wr.max_row - 1)
