# -*- coding: utf-8 -*-
"""
把 review/ 目录下的 D2–D3 审核记录同步进《第5周交付包.xlsx》：
  - 词条审核清单：适用范围 / 出处定位 / 版本 / 审核状态 / 整理人 / 初筛日期 / 复核人 / 复核日期 / 状态原因
  - 审核记录：按 review_log 逐条留痕
其余工作表（说明与验收 / 实体表 / 关系表 / 缺口清单 / 五天产出清单）保持不变。
运行：py -3.14 _sync_review_xlsx.py
"""
import json, os, glob
from openpyxl import load_workbook
from openpyxl.styles import Font, Alignment
from openpyxl.utils import get_column_letter

BASE = os.path.dirname(os.path.abspath(__file__))
XLSX = os.path.join(BASE, "第5周交付包.xlsx")
REVIEW = os.path.join(BASE, "review")

with open(os.path.join(BASE, "knowledge_extract.json"), encoding="utf-8") as f:
    EXTRACT = {x["id"]: x for x in json.load(f)}

RECORDS = {}
for fp in glob.glob(os.path.join(REVIEW, "**", "*.json"), recursive=True):
    with open(fp, encoding="utf-8") as f:
        r = json.load(f)
    RECORDS[r["id"]] = r

STATUS_CN = {"published": "已通过", "pending": "待审核", "returned": "被退回", "suspended": "暂停使用"}
ACTION_CN = {"初筛整理": "初筛", "复核通过": "通过", "复核退回": "退回", "待独立复核": "待复核"}


def scope_text(scope):
    return f"适用：{scope['applies_to']}；条件：{scope['conditions']}；排除：{scope['excludes']}"


def clean(s):
    t = str(s or "").replace("\n", "；").strip()
    while "；；" in t:
        t = t.replace("；；", "；")
    return t


def style_sheet(ws, headers, widths, rows):
    ws.append(headers)
    for c in ws[1]:
        c.font = Font(bold=True)
        c.alignment = Alignment(vertical="center")
    for i, w in enumerate(widths, 1):
        ws.column_dimensions[get_column_letter(i)].width = w
    for r in rows:
        ws.append(r)
    ws.freeze_panes = "A2"
    ws.auto_filter.ref = "A1:%s%d" % (get_column_letter(len(headers)), len(rows) + 1)


wb = load_workbook(XLSX)

# ---------- 1. 词条审核清单 ----------
ws = wb["词条审核清单"]
ws.delete_rows(1, ws.max_row)
headers = ["词条ID", "盘点主题", "分类", "结论标题", "适用范围", "来源", "来源编号",
           "出处定位", "版本", "审核状态", "整理人(初筛)", "初筛日期", "复核人", "复核日期",
           "状态原因 / 备注", "关联配方"]
widths = [10, 16, 10, 30, 46, 40, 14, 46, 8, 12, 14, 12, 12, 12, 40, 14]
rows = []
for kid in sorted(RECORDS):
    r = RECORDS[kid]
    ex = EXTRACT[kid]
    rv = r["review"]
    reason = rv["return_reason"] or ""
    note = reason
    rows.append([
        kid, r["theme"], r["category"], r["title"],
        scope_text(r["scope"]),
        ex["source"], ", ".join(ex.get("source_ids") or []),
        clean(r["evidence"]["source_locator"]),
        rv["version"], rv["status"],
        rv["editor"], rv["editor_at"], rv["verifier"], rv["verifier_at"] or "待复核",
        clean(note),
        ", ".join(ex.get("related_recipe_ids") or []),
    ])
style_sheet(ws, headers, widths, rows)

# ---------- 2. 审核记录 ----------
ws2 = wb["审核记录"]
ws2.delete_rows(1, ws2.max_row)
h2 = ["记录ID", "词条ID", "复核人", "复核日期", "复核结论", "意见", "状态变更", "结果状态"]
w2 = [12, 12, 14, 12, 12, 46, 22, 12]
rows2 = []
idx = 1
for kid in sorted(RECORDS):
    r = RECORDS[kid]
    rv = r["review"]
    for i, log in enumerate(rv["review_log"]):
        change = "draft → pending" if i == 0 else ("pending → published" if rv["status"] == "published" else "→ " + rv["status"])
        rows2.append([
            "RV%03d" % idx, kid, log["by"], log["at"],
            ACTION_CN.get(log["action"], log["action"]), clean(log["note"]),
            change, rv["status"],
        ])
        idx += 1
# 保留示例留痕（与原交付包一致）
rows2 += [
    ["RV-EX1", "K021", "复核人B", "待填", "退回", "依据不足，退回补充出处定位", "pending → returned", "returned"],
    ["RV-EX2", "K021", "复核人B", "待填", "通过", "依据补齐后复核通过", "returned → published", "published"],
    ["RV-EX3", "示例词条", "复核人B", "待填", "暂停使用", "来源失效，暂停并级联停用引用", "published → suspended", "suspended"],
]
style_sheet(ws2, h2, w2, rows2)

wb.save(XLSX)
print("已同步：", XLSX)
print("词条清单行数：", len(rows), "；审核记录行数：", len(rows2))
from collections import Counter
print("状态分布：", dict(Counter(r[9] for r in rows)))
