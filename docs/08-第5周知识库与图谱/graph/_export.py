# -*- coding: utf-8 -*-
"""从交付包 Excel 导出功能模块所需 JSON 数据。"""
import json, os
from openpyxl import load_workbook

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
wb = load_workbook(os.path.join(BASE, "第5周交付包.xlsx"), data_only=True)


def rows(name):
    ws = wb[name]
    hdr = [c.value for c in ws[1]]
    return [dict(zip(hdr, r)) for r in ws.iter_rows(min_row=2, values_only=True)]


def norm(v):
    return "" if v is None else v


MAP = {
    "词条ID": "id", "盘点主题": "theme", "分类": "category", "结论标题": "title",
    "适用范围": "scope", "来源": "source", "来源编号": "source_ids", "出处定位": "locator",
    "版本": "version", "审核状态": "status", "审核人": "reviewer", "审核日期": "review_date",
    "状态原因": "status_reason", "关联配方": "related_recipe_ids",
    "实体ID": "id", "规范名": "name", "同义名/别名": "aliases", "类型": "type",
    "关系ID": "id", "主体": "subject", "关系类型": "predicate", "客体": "object",
    "依据来源编号": "source_ids", "原文摘录": "excerpt", "关联词条": "knowledge_id",
    "备注": "note",
}


def convert(rows_list):
    return [{MAP.get(k, k): norm(v) for k, v in r.items()} for r in rows_list]


out = {
    "knowledge": convert(rows("词条审核清单")),
    "entities": convert(rows("实体表")),
    "relations": convert(rows("关系表")),
}
with open(os.path.join(os.path.dirname(__file__), "data.json"), "w", encoding="utf-8") as f:
    json.dump(out, f, ensure_ascii=False, indent=1)

print("knowledge", len(out["knowledge"]), "entities", len(out["entities"]), "relations", len(out["relations"]))
print("sample relation keys:", list(out["relations"][0].keys()))
print("sample relation:", out["relations"][0])
