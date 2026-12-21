# -*- coding: utf-8 -*-
"""D5 落表：抽查记录写入审核记录；G03 失效反例缺口置已验证。仅改这两处。"""
import os, openpyxl
from openpyxl.styles import Alignment, Font

BASE = os.path.dirname(os.path.abspath(__file__))
XLSX = os.path.join(os.path.dirname(BASE), '第5周交付包.xlsx')
wb = openpyxl.load_workbook(XLSX)
ws = wb['审核记录']

# 1) 把占位 RV-EX3 替换为真实失效反例 K032
for row in ws.iter_rows(min_row=2):
    if row[0].value == 'RV-EX3':
        row[1].value = 'K032'
        row[2].value = '复核人B'
        row[3].value = '2026-12-18'
        row[4].value = '暂停使用'
        row[5].value = 'G03 反例：来源链接 404 失效、依据三要素缺失；检索排除、引用拦截、关联关系停用、追溯不给摘录，四项已实测通过'
        row[6].value = 'draft → suspended'
        row[7].value = 'suspended'

# 2) 追加 D5 抽查行
new_rows = [
    ['RV-D5-1', 'K001 / REL011', '于江楠', '2026-12-18', '抽查一致',
     '红茶—工艺→发酵；S01 在线可核、S02 页码待补；结论在分类认知范围内，无功效夸大',
     '—', 'published'],
    ['RV-D5-2', 'K002 / REL020', '于江楠', '2026-12-18', '抽查一致',
     '绿茶—适宜水温→75-85℃；已限定细嫩绿茶，未并入厚叶 85-90℃ 档，范围排除发酵茶',
     '—', 'published'],
    ['RV-D5-3', 'K010 / REL033', '于江楠', '2026-12-18', '抽查有问题（已修正）',
     '配料关系原错挂正文摘录；已改挂 recipes.js R004 配料表（陈皮 2g）。结论本身无误导，证据挂载错位已修正并回归',
     'evidence 挂载修正', 'published'],
]
start = ws.max_row + 1
for i, nr in enumerate(new_rows):
    for c, v in enumerate(nr, 1):
        cell = ws.cell(row=start + i, column=c, value=v)
        cell.alignment = Alignment(vertical='top', wrap_text=True)

# 3) G03 缺口置已验证
wg = wb['缺口清单']
for row in wg.iter_rows(min_row=2):
    if row[0].value == 'G03':
        row[6].value = '已验证'
        row[3].value = '已构造 K032 来源失效反例（suspended），检索排除 / 引用拦截 / 关系停用 / 追溯不给摘录均实测通过'
        row[7].value = 'D5 必测项，已闭环'

wb.save(XLSX)
print('audit rows =', ws.max_row - 1, 'G03 closed')
