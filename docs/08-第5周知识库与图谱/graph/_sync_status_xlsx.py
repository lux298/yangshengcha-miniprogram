# -*- coding: utf-8 -*-
"""D4 进度回填：更新说明与验收、缺口清单中与重建后现状不符的条目。仅改文字状态。"""
import os, openpyxl
BASE = os.path.dirname(os.path.abspath(__file__))
XLSX = os.path.join(os.path.dirname(BASE), '第5周交付包.xlsx')
wb = openpyxl.load_workbook(XLSX)

ws = wb['说明与验收']
# 行号按表头顺序：2 交付包定位 / 3 核心目标 / 4 验收目标 / 5 数据来源 / 10 出处定位现状
ws.cell(row=5, column=2, value='词条种子来自 miniprogram/mock/knowledge.js（31 条；审核后 26 published / 4 returned / 1 pending），配方来自 recipes.js，症状词来自 symptoms.js。当前图谱：56 个去重实体、70 条关系（60 条 published 且三要素齐全）。')
ws.cell(row=10, column=2, value='A 级标准/目录（S01/S04/S06）已附在线核验链接；B 级纸质来源（S02/S03/S05/S07/S09）章节/页码待补；C 级 V12/V13/V14 无权威出处，对应词条已置 returned/pending，关联关系不可引用。')

wg = wb['缺口清单']
# 找 G07、G08 行更新状态/备注
for row in wg.iter_rows(min_row=2):
    gid = row[0].value
    if gid == 'G07':
        row[6].value = '待复查'
        row[3].value = '已建 alias：乌龙茶→青茶、吃撑了→胃胀、全发酵茶→红茶、咖啡碱→咖啡因、桂圆肉→桂圆、枸杞子→枸杞、杭白菊→菊花、炒决明子→决明子、干山楂→山楂、干荷叶→荷叶、熟普洱→普洱；仍需复查全量无遗漏'
    elif gid == 'G08':
        row[6].value = '已补'
        row[3].value = '31 条词条的适用范围（适用对象/条件/排除项）已在 review/ 记录 scope 字段补齐'
        row[7].value = 'scope 已随词条记录归档'

wb.save(XLSX)
print('status rows updated')
