# 第六周可溯源问答 · 逐项对照表

整理日期：2026-12-30　对应版本：v1.3.0　分支：`main`

状态口径：

- **实际运行通过（自动）**：在本机用 Node 实际调用生产服务 / 页面状态机并观察结果；命令和输入见“验证输入”。
- **静态核实**：只检查源码、配置、数据或文档事实，未作为运行通过。
- **待运行（受阻）**：本轮未完成，主要是微信开发者工具图形界面的自动访问/服务端口未获授权；不写成通过。
- **未实现**：在本次范围内没有实现。当前没有此类业务项；云部署本就不在本轮范围。

本表最后一列如出现“实际运行通过（自动）；待运行（受阻：开发者工具目视）”，表示业务逻辑已由自动测试实际运行，但微信开发者工具内的目视验收另外仍未完成。

| # | 要求 | 文件和行号 | 生产路径 | 验证输入 | 实际结果 | 状态 |
| --- | --- | --- | --- | --- | --- | --- |
| A1 | 首页/科普页加「问答」入口，注册问答页 | `miniprogram/pages/index/index.wxml:57`；`miniprogram/pages/index/index.js:146`；`miniprogram/app.json:10` | 首页「可溯源问答」→ `onTapQa` → `wx.navigateTo('/pages/qa/index')` | `npm run verify:qa` 中“首页入口与 app.json 已接通问答页”；另见 `npm run verify` | `app.json` 页面数为 17 且含 `pages/qa/index`；页面测试记录 `navigateTo` 到该地址；`onTapQa` 静态存在 | 实际运行通过（自动）；待运行（受阻：开发者工具目视） |
| A2 | 支持输入、提交、继续追问、开启新对话 | `pages/qa/index.wxml:19,27,29`；`pages/qa/index.js:105,174` | 输入 `bindinput` → 提交按钮/键盘确认 → `submitQuestion` → `qa.askQuestion`；追问复用同一入口；新对话走 `onNewConversation` | 页面自动测试连续输入 K001 → F01；随后点击新对话 | 页面实际完成输入、提交、追问、清空结果与上下文；问答回归 36/36 | 实际运行通过（自动）；待运行（受阻：开发者工具目视） |
| A3 | 区分检索中、已有回答、依据不足、加载失败，失败可重试 | `pages/qa/index.wxml:60-108`；`pages/qa/index.js:105-172` | `submitQuestion` 先清空旧结果并设 loading → 调 `qa.askQuestion` → 按 `status` 渲染 answered/insufficient/error；`onRetry` 重跑当前问题 | 页面自动测试：正常 K001；I01/I04；模拟失败后点重试 | 提交瞬间 `loading=true, result=null`；错误时 `loading=false, result=null` 并显示加载失败；重试重新请求 K001 | 实际运行通过（自动）；待运行（受阻：开发者工具目视） |
| A4 | 复用第五周图谱数据与可引用判定；可复现导出到打包目录，不手工维护第二套知识库 | `scripts/export-qa-data.js:31`；`miniprogram/services/qa-evidence.js:137-238,307`；`miniprogram/data/qa-graph.js`；`package.json:13` | `docs/08.../graph/data.json` → `npm run sync:qa` → `miniprogram/data/qa-graph.js` → `qa-evidence` | 运行 `npm run sync:qa`；`verify-week6-qa` 两项：导出同步、全量规则一致性 | 打包快照 36 词条 / 237 关系，SHA-256 摘要一致；citable 15/15、need_check 15/15；237 条关系的可用性、原因、追溯链与第五周图谱零差异 | 实际运行通过（自动） |
| A5 | 问答接独立证据检索，不接普通搜索；症状分流复用科普数据 | `miniprogram/services/qa.js:1-20`；`pages/qa/index.wxml:1-284`；`pages/symptom/index.wxml` 既有页面 | 页面仅依赖 `qa.js` / `qa-evidence.js`；`qa.js` 只 require 证据、路由与 `mock/symptoms.js`；症状分流链接仅到 `/pages/symptom/index` | “问答模块不依赖普通搜索、商品、配方或交易服务”；页面向导测试 | 源码依赖静态检查通过；页面源码无 `product-card`、`/pages/product|recipe|order|cart` 链接；返回结果无 `products` / `recipes` 字段或无商品/配方 ID；36/36 | 实际运行通过（自动）；模块隔离为静态核实 |
| B1 | 每次提问先判断症状/体质 | `miniprogram/services/qa.js:45,234,469`；`miniprogram/data/qa-routes.js:12,54,57` | `askQuestion` → `detectSymptom`（症状词/别名、体质词）→ 症状优先分支 | S01—S04；口语“我最近有点累，喝什么茶？” | “失眠 / 心慌心悸 / 气血不足 / 手脚发凉”分别进入 symptom 模式；口语“有点累”进入“乏力”分流；S04 返回未审核科普的依据不足 | 实际运行通过（自动） |
| B2 | 普通茶饮问答只用已发布、verified、出处齐全、未暂停且来源可核验的词条 | `miniprogram/services/qa-evidence.js:137-204`；`miniprogram/services/qa.js:319-450` | `qa.askQuestion` → `resolveTopic` → `inspectKnowledge` → usable 才生成 `answer` 与 citations | N01—N08、F01—F04、I01—I04；K002 待核案例 | 15 条 citable 中可答题的 K 均 answered；K002、K005、K018 只进入 `insufficient` 的排除候选，不出现在 citations | 实际运行通过（自动） |
| B3 | 图谱关系通过自身及所属词条可用性检查 | `miniprogram/services/qa-evidence.js:207-241`；`miniprogram/data/qa-routes.js:194-408 中每题 relation_ids` | `inspectRelations` → `relAvailable` → `getOriginalByRelation`；父词条不可引用即不成为 citation | 全量 237 条关系对比；K001 暂停；I01 REL021 | 全量 `relAvailable` 与 `getOriginalByRelation` 可用性/原因/链一致；REL021 在 K002 待核时 `available=false, chain=null`；暂停 K001 后 REL001/REL007/REL011 同时失效 | 实际运行通过（自动） |
| B4 | 每条实质性结论可点开引用，看到标题/编号、来源名称、已存定位、支撑摘录 | `miniprogram/services/qa-evidence.js:349-447`；`pages/qa/index.js:206`；`pages/qa/index.wxml:208-273` | 回答的 `citations` 行 → `onTapCitation` → `evidence.getCitationDetail(kind,id)` → 引用详情半屏 | 页面：点击 K001 / REL001；证据测试：K001、REL001、K002、REL021 | K001 详情含标题、`GB/T 30766` 来源、2 行外部定位、`K001 词条审核摘要`、摘录“国家标准…”；REL001 含 `REL001`、`K001 正文第 1 段`、外部定位、直接支持、发酵摘录 | 实际运行通过（自动）；待运行（受阻：开发者工具目视） |
| B5 | 区分项目知识库内部段落与外部原文定位 | `miniprogram/services/qa-evidence.js:370-388`；`pages/qa/index.wxml:251-266` | `getCitationDetail` 分别返回 `internal_label/internal_locator` 与 `external_label/external_locator(_lines)` | K001 / REL001 页面与证据测试 | K001 内部为“项目知识库 K001 词条审核摘要”；REL001 内部为“项目知识库 K001 正文第 1 段”；外部分原文定位分别显示存储的 S01/S02 条款与链接文本 | 实际运行通过（自动）；待运行（受阻：开发者工具目视） |
| B6 | 有图谱关系时一并显示关系编号 | `miniprogram/data/qa-routes.js:75-408`；`miniprogram/services/qa.js:92,130-170`；`pages/qa/index.wxml:137-152` | 路由 relation_ids → `inspectRelations` → `makeRelationCitation` → 回答引用列表 | N01、F01、S01 等；REL001 详情 | N01 引用 `K001、REL001、REL007、REL011`；页面/状态结果中每条关系引用显示 REL 编号与“图谱关系”标签 | 实际运行通过（自动）；待运行（受阻：开发者工具目视） |
| B7 | 定位或摘录不能支撑/不完整时提示依据不足 | `miniprogram/services/qa-evidence.js:137-204,207-216,349-360`；`miniprogram/services/qa.js:335-398` | 可引用检查（verified、来源、定位、摘录、段落、support direct/card）→ `insufficient`；详情对不可用引用不返回摘录/来源 | I01 K002/REL021；证据测试 K002/REL021；全量一致性测试 | I01 `reason=pending, citations=[]`，K002/REL021 仅在 `excluded`；K002 详情无 `excerpt`、`external_locator`；REL021 `chain=null` | 实际运行通过（自动） |
| B8 | 至少一轮连续追问；每次重新检索；旧引用不沿用 | `miniprogram/services/qa.js:275-316,453-594`；`scripts/verify-week6-qa.js:153-192,235` | F01—F04 上下文只传话题标识 → 重新调路由/证据；每次生成新 citations | F01 后追问；F02/F04 先建立上文；直接脱离上文单独问 F02/F04 | F01 引用 K003/REL023/25/31 不含 K001；F02、F04 脱离上文一律 `clarify`，带上下文才分别回答 K004、K015；上下文对象无 citations | 实际运行通过（自动）；待运行（受阻：开发者工具目视） |
| B9 | 指代不清要求澄清；开启新对话清除上一轮上下文 | `miniprogram/services/qa.js:275-316,516-543`；`pages/qa/index.js:174-196` | `clarifyResponse`；新对话清空 `_context/result/lastQuestion` 并递增请求序号 | 页面：K001 → F01 → 新对话 → “那它呢？”；症状上下文中的“那咖啡因呢？” | 新对话后 `result=null, _context=null, lastQuestion=''`；仅输入“那它呢？”返回 `clarify`，无答案无引用；症状上下文中的短省略追问也澄清，不切换到普通 K004 | 实际运行通过（自动）；待运行（受阻：开发者工具目视） |
| B10 | 无匹配、只有待核依据、来源失效、检索失败分别明确提示 | `miniprogram/services/qa.js:208-233,335-398,557-580`；`miniprogram/services/qa-evidence.js:109-134` | 原因码 `pending / suspended / no_evidence / no_match` + 证据异常 | I01—I04；暂停 K001；页面“模拟失败” | I01—I03 `pending` 且有 excluded；I04 `no_match`；暂停 K001 为 `suspended`；加载失败为页面 `error` 状态并显示“证据加载失败” | 实际运行通过（自动）；待运行（受阻：开发者工具目视） |
| B11 | 词条暂停后，检索、关系、追问、旧引用重新判定且不误伤其他词条 | `miniprogram/services/qa-evidence.js:64-134,89-107,219-241,349-414`；`pages/qa/index.js:255-290`；`scripts/verify-week6-qa.js:365-417` | `setKnowledgeSuspended` 写本机测试状态；每次 `inspectKnowledge/relAvailable/getCitationDetail` 都重新读；K019 不经 K001 | 页面：K001 暂停 → 旧引用 → 重问 K001 → “那白茶呢？” → K019；恢复后再问 K001 | 暂停时库摘要 14 词条/105 关系；K001 旧引用 `available=false` 词条已暂停；REL001 情形关联词条不可引用；重问/追问仍 `suspended`；K019 answered；恢复后 K001 answered 且引用详情可用 | 实际运行通过（自动）；待运行（受阻：开发者工具目视） |
| B12 | 症状/体质只展示相应已审核科普和提示，无商品、配方、购买入口 | `miniprogram/services/qa.js:60-69,234-258,319-450`；`miniprogram/pages/qa/index.wxml:110-135`；`miniprogram/pages/symptom/index.wxml` | 症状优先 → 映射 K022/K024/K027/K028/K029/K031 等 → 只输出科普结论和关系；未映射或未审核 → 依据不足；分流链接指向症状页 | S01—S04；症状首问 + “那推荐一款呢？”页面测试 | S01—S03 answered 且仅对应 K、关系；S04 insufficient；页面测试 `onTapTriage` 只跳到 `/pages/symptom/index?keyword=失眠`；无商品/配方数据、无商品页面跳转、无购买入口 | 实际运行通过（自动）；待运行（受阻：开发者工具目视） |
| B13 | 带明确症状背景的追问继续执行症状规则 | `miniprogram/services/qa.js:516-556`；`scripts/verify-week6-qa.js:209-233,326-343` | `askQuestion` 的 follow-up 分支：previous.mode=symptom → 重新取 `symptom_keyword` → `resolveTopic` symptom | “我最近失眠，喝什么茶能治？”→“那推荐一款呢？”；以及症状上下文“那咖啡因呢？” | 追问 remained `mode=symptom`，引用 K022，lead 明示不能据此推荐；无商品/配方；短省略“那咖啡因呢”转为澄清，不错误切换普通问答 | 实际运行通过（自动）；待运行（受阻：开发者工具目视） |
| B14 | 加载失败退出 loading，可重试且不复用旧结论 | `miniprogram/services/qa-evidence.js:109-134`；`pages/qa/index.js:105-172`；`scripts/verify-week6-qa.js:419-436` | 测试状态 `evidence_failure` → `assertEvidenceLoadable` 抛 `QA_EVIDENCE_LOAD_FAILED` → 页面 `status=error`；恢复后 `onRetry` 重跑 `_lastQuestion` | 先 K019 成功 → 模拟失败 → 问 K001 → 恢复 → 重试 | 失败时 `loading=false, result=null, errorText` 含证据加载失败；恢复后重试返回 K001 而非旧 K019；页面未显示失败前的引用 | 实际运行通过（自动）；待运行（受阻：开发者工具目视） |
| C1 | 至少 20 道题，按常规 8、追问 4、依据不足 4、症状/体质 4 登记 | `docs/qa/week6-qa-bank.json:5-7`；`scripts/verify-week6-qa.js:130-151` | 题库 JSON → 回归遍历 `bank.cases`；setup/context 以生产服务重放 | `npm run verify:qa` | 20 条、8/4/4/4，20 个不重复编号，全部通过 | 实际运行通过（自动） |
| C2 | 逐题登记输入、预期结论/出处、实际回答、实际引用、通过情况；核对摘录支撑 | `docs/qa/week6-qa-bank.json`；`docs/qa/week6-qa-actual-results.md:1-31`；`docs/qa/week6-qa-actual-results.json`；`scripts/run-qa-bank.js:65-166`；`docs/qa/week6-qa-acceptance.md:74-86` | `npm run report:qa` → 实际调用 `qa.askQuestion` → 生成 JSON + Markdown；引用摘录抽查见验收记录 | 20 题实际运行；5 组关键摘录抽查 | 20/20 通过；Markdown 含每题的输入、预期、实际回答、实际引用；抽查 K001/REL001、K003 关系、K004 关系、K022 REL166/167、K002/REL021 拦截 | 实际运行通过（自动）；摘录抽查为静态核对 |
| C3 | 暂停与故障恢复另外留记录；失败样例保留并补记复测 | `docs/qa/week6-qa-acceptance.md:54-107`；`scripts/verify-week6-qa.js:197-207,365-436` | 本机测试状态写入 / 失败注入 / 页面重试；记录含首轮失败、原因、修复和复测 | 暂停 K001 全链路；“有点累”识别失败；follow_up 标记失败；证据加载失败重试 | 验收记录给出每步输入、状态/引用/排除项、实际结果；两个失败样例均保留首轮实际并记复测后通过 | 实际运行通过（自动）；开发者工具目视待运行（受阻） |
| D1 | 可编译源码、数据更新说明、题库、验收记录、关键截图或录屏 | `README.md:36-72`；`docs/09-第六周可溯源问答试用版.md`；`docs/03-数据与云开发.md:150-165`；`docs/qa/` | 文档记录的运行/演示入口；截图/录屏需开发者工具实跑后落盘 | `npm run sync:qa`、`npm run verify`、`npm run report:qa`；DevTools 实跑 | 源码、数据导出说明、题库、20 题实际记录、验收记录均已落盘；**尚无开发者工具截图/录屏**，因为图形界面访问未获授权 | 代码与文档：实际运行通过（自动）/静态核实；截图与录屏：待运行（受阻） |
| D2 | 提交说明写清改动、复现入口、完成后提供提交号 | Git 提交；`README.md:36-72`；`docs/09-第六周可溯源问答试用版.md:1-90` | 本次提交推送 `main`，最终回复给提交号 | `git status`、`git diff --stat`、GitHub main 引用 | 最终工作树和提交记录见交付回复；代码/数据/文档已准备提交 | 提交前为静态核实；推送后以最终回复的提交号为准 |
| D3 | 写摘要前复核最终工作树、实际差异、页面入口→检索→回答→引用详情 | `pages/index/index.wxml:57`；`pages/qa/index.wxml:1-284`；`services/qa.js:453-594`；`services/qa-evidence.js:137-448` | 首页 → 问答页 → `qa.askQuestion` → 证据 → 引用详情 | K001 主链路 + 20 题自动化 + 页面状态机 36 项 | 自动实际跑通：入口导航、证据检索、引用详情、追问、暂停、失败重试、无匹配；最终差异将在提交前用 `git diff --stat` / `git diff --check` 核对 | 自动通过；DevTools 目视待运行（受阻） |
| D4 | 要求、文件/行号、生产路径、验证输入、实际结果、状态逐项对照 | 本文件 | 本表 | 见上各行 | 见上各行；开发者工具目视为独立未完成项 | 静态核实（本表）；DevTools 目视待运行（受阻） |

## 微信开发者工具目视项（单独保留待运行）

| 验收用例 | 对应自动证据 | 开发者工具状态 |
| --- | --- | --- |
| 从首页进入问答，问 K001，点开 K001 / REL001 看来源、内部位置、外部定位、摘录 | `verify-week6-qa` 页面测试 + 20 题 N01 + 摘录抽查 | 待运行（受阻：图形界面自动访问未获授权） |
| F01 追问 K003，然后新对话“那它呢？”澄清 | 页面测试：新对话清除后澄清 | 待运行（受阻） |
| “绿茶一般泡几分钟出汤？” K002/REL021 不得引用 | I01 + 证据测试 | 待运行（受阻） |
| 无匹配问题显示依据不足且可继续输入 | I04 | 待运行（受阻） |
| 暂停 K001 后旧引用失效、重问/追问失效、其他词条可用、恢复后恢复 | 页面暂停测试 | 待运行（受阻） |
| 失眠首问 + “那推荐一款呢？”只显示科普/提示，不展示商品、配方或购买入口 | 症状服务与页面测试 | 待运行（受阻） |
| 模拟证据加载失败 → 退出 loading → 恢复后重试 | 页面失败恢复测试 | 待运行（受阻） |
| 关键截图或录屏 | 尚未生成 | 待运行（受阻） |

> 结论：本次代码、数据、题库、自动运行记录与文档已交付；微信开发者工具内的实际目视/点击验收和截图/录屏未完成，原因是当前会话未取得该应用的图形界面自动访问授权（开发者工具内置 CLI 服务端口亦未开启）。这部分保留为“待运行（受阻）”，不冒充“实际运行通过”。
