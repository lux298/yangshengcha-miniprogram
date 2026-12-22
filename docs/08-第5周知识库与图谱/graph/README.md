# 第 5 周 · 知识图谱原型功能模块

## 当前引用规则

仅已发布、标记 verified、来源编号和定位齐全且未暂停的词条可以引用。当前快照有 30 条已发布词条、15 条可引用词条、197 个实体、237 条关系，其中 117 条可引用，120 条待核。

- 使用 `week6CitableList().citable` 获取问答清单。待核条目仅供复核。
- 使用 `getRelationsByKnowledge('K001')` 和 `getOriginalByRelation('REL001')` 查看正例。K002 待核，REL021 的追溯结果为 `available: false`、`chain: null`。
- `acceptanceCount()` 分别返回已发布词条数、可引用词条数和可引用去重关系数。验收目标仍为 30、50、100。
- 原始数据、盘点接口和 includeUnavailable 仅供内部审核。暂停状态在当前进程内生效。

## 模块文件

graph.js 提供查询和验收接口，data.json 保存图谱快照，test.js 覆盖引用限制、暂停、去重和数量不足。
知识库的来源标记由审核流程维护。模块检查标记和字段完整性，不会自行验证外部文献内容。

## 历史说明（旧接口、旧统计及旧版验证记录）


这是把《查询示例.md》《目录与命名约定.md》里设计的功能真正落地的代码。纯 JS、零依赖、不依赖小程序运行环境——单独跑就能验证功能逻辑。

## 运行

```bash
cd graph
node test.js
```

输出每个功能点的 PASS / FAIL 与汇总。当前结果：**49 项全通过**（含 D5 失效反例级联拦截 6 项）。

> Windows 上若 `node -e` 报 `NODE_OPTIONS` 相关错误，去掉 `env` 直接 `node test.js`；个别 Node 22.x 版本在此环境会崩溃，实测 22.22.2 与 24.x 正常。

## 文件

| 文件 | 作用 |
|---|---|
| `graph.js` | 核心功能模块，导出全部功能函数 |
| `data.json` | 数据（32 词条 / 56 实体 / 71 关系，其中 60 条 published 且三要素齐全；1 条 suspended 失效反例），由 `_graph_build.py` 从 `review/` 审核记录构建 |
| `test.js` | 功能测试，49 项断言 |
| `_graph_build.py` | 实体/关系/词条构建脚本：同义合并、依据链挂载、状态级联；数据变更后重跑 |
| `_sync_graph_xlsx.py` | 把 data.json 同步进交付包 xlsx 的「实体表」「关系表」 |

## 功能清单（对应截图任务）

| 截图要求 | 实现函数 | 测试覆盖 |
|---|---|---|
| 按词条查关系（第 4 天演示） | `getRelationsByKnowledge(id)` | 命中、可引用过滤、不存在处理 |
| 按关系查原文（第 4 天演示） | `getOriginalByRelation(id)` | 完整追溯链、依据不完整拦截 |
| 合并同义名称 | `resolveEntity(name)` / `getRelationsByEntity(name)` | 乌龙茶→青茶、吃撑了→胃胀 |
| 每条关系记录依据 + 成立理由 | `checkEvidence(r)` / `reason` 字段 | 三要素缺一即无效；关系记录「为什么成立」 |
| 待审/退回/暂停分开保存 | `isReferencable()` 状态过滤 | published 可引用、pending/returned 不可引用 |
| 暂停来源失效词条，检索及引用均不可用 | `suspendKnowledge(id)` 级联失效 | 暂停后检索消失、关系停用 |
| 缺依据不计入验收 | `acceptanceCount()` | 26 词条 / 56 实体 / 60 有效关系计数口径 |
| 第1天：盘点词条/来源、选三主题 | `inventoryByTheme()` / `inventoryBySource()` | 三主题都有词条、来源引用计数 |
| 第1天：登记旧版选茶缺口 | `registerLegacyGap()` | 空标题拒绝、成功登记 |
| 第1天：明确第七周接手项 | `handoverItems()` | 内置项 + 已登记缺口 |

## 关键设计说明

1. **依据三要素**：来源编号 + 出处定位 + 原文摘录，缺一即 `valid: false`。关系的依据直接挂载到对应已审核词条的 `review/` 记录；B 级纸质来源仍标「章节/页码待补」，编号错配、C 级无出处的词条已置为 returned/pending，其关联关系一并不可引用。追溯链：结论 → 词条(K) → 关系(REL) → 原始资料(来源编号+定位+摘录)。
2. **暂停是内存操作**：`suspendKnowledge` 只改内存中的 `suspended` 集合，不写回 data.json。适合演示，不污染数据。
3. **级联失效已验证**：暂停 K002 后，它的关系全部不可引用、检索不再返回它——对应截图第 5 天「确认检索及引用均不可用」。
4. **验收计数的时点**：计数在暂停操作之前统计（暂停属于 D5 演示，会改变可引用词条数，不应算作验收失败）。

## 已修复的问题

- `isReferencable()` 曾用状态字符串查暂停集合（集合存的是词条 ID），导致暂停对状态判断失效——已修复为同时支持状态串和词条 ID 入参。
- 主题分类原把药食同源、配方原料类归到「其他」，导致「配料比较」主题为 0 条——已修复 `_generate.py` 的 `theme_of()`，三主题现有词条：茶底辨识 3 / 冲泡方法 3 / 配料比较 9。这是截图第 1 天「选定三个主题」的真实 bug，已加回归测试锁定。

## 2026-12-21 整改后的模块约定

| 项 | 约定 |
|---|---|
| 数据规模 | 词条 36（真源 35 + 反例 1）、实体 197、关系 237 |
| 关系证据 | 每条关系带 `evidence`：`paragraph`（段落号）/ `excerpt`（该段原文）/ `locator`（K00X 正文第 N 段 + 来源）/ `source_ids` |
| 依据等级 | `support` = direct / card / derived；**只有 direct、card 计入有效关系** |
| 关系可用性 | `relAvailable(r)`：随**所属词条的实时状态**判定，不再看关系自身的 status 字符串 |
| 验收口径 | `acceptanceCount()`：目标取 `meta.targets`（30/50/100），通过条件 `count >= target`，未达标输出 `deficit` 与 `excluded_reasons` |
| 构建链 | `node _dump_knowledge.js _knowledge_dump.json` → `py -3.14 _graph_build.py`（读 `_relations.py` + `review/**/*.json`）→ `py -3.14 _sync_delivery_xlsx.py` |
| 回归 | `node test.js`，77 条断言，含暂停级联、证据错配、阈值不可下调 |
