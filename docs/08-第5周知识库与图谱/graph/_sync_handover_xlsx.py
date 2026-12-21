# -*- coding: utf-8 -*-
"""交接闭环：更新五天产出清单完成状态；G09/G10 交接缺口置位。"""
import os, openpyxl

BASE = os.path.dirname(os.path.abspath(__file__))
XLSX = os.path.join(os.path.dirname(BASE), '第5周交付包.xlsx')
wb = openpyxl.load_workbook(XLSX)

# 说明与验收：补「交付物」「协作与交接」两行（对齐交付验收表）
ws0 = wb['说明与验收']
existing = {r[0].value for r in ws0.iter_rows(min_row=2)}
if '交付物' not in existing:
    ws0.append(['交付物', '知识库清单（02-现有词条清单.md）、审核记录（review/审核记录.md + xlsx 审核记录）、实体与关系表（xlsx 实体表/关系表 + graph/data.json）、查询示例（查询示例.md）、筛选缺口清单（03-缺口登记表.md + xlsx 缺口清单）。'])
if '协作与交接' not in existing:
    ws0.append(['协作与交接', '交蔡美锦（第 6 周）：26 条可引用条目、图谱查询示例、待审/退回/暂停反例，见《05-第六周交接说明.md》；交唐福敏（第 7 周）：缺口清单与接手说明见《04-第七周接手说明.md》；样品包装与供应资料收集为第 7 周动作，待其 D1 启动核对。'])

ws = wb['五天产出清单']
# 列：时间 / 产出物 / 核对标准 / 责任人 / 完成状态（第5列）
for row in ws.iter_rows(min_row=2):
    if row[4].value is not None:
        row[4].value = '已完成'

wg = wb['缺口清单']
for row in wg.iter_rows(min_row=2):
    gid = row[0].value
    if gid == 'G09':
        row[6].value = '已交付'
        row[3].value = '可引用条目（26 条 published）、图谱查询示例、待审/退回/暂停反例已整理进《05-第六周交接说明.md》，交蔡美锦'
        row[7].value = '第 6 周交接闭环'
    elif gid == 'G10':
        row[6].value = '部分交付'
        row[3].value = '缺口清单已随《04-第七周接手说明.md》交唐福敏；样品包装与供应资料收集为第 7 周动作，待第 7 周 D1 启动核对'
        row[7].value = '第 7 周接手项，不阻断本周交付'

from openpyxl.styles import Alignment
for w in (ws0, ws, wg):
    for r in w.iter_rows(min_row=2):
        for c in r:
            c.alignment = Alignment(vertical='top', wrap_text=True)

wb.save(XLSX)
print('handover status synced')
