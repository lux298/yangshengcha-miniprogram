# 第六周可溯源问答验收记录

记录日期：2026-12-30　项目版本：v1.3.0

## 一、测试环境与授权边界

- 代码运行环境：本仓库工作树、Node.js（版本以本机 `node --version` 为准）。
- 证据来源：`miniprogram/data/qa-graph.js`，由 `docs/08-第5周知识库与图谱/graph/data.json` 生成。
- 自动测试：`npm run verify` 实际执行；核心题库实际调用记录由 `npm run report:qa` 生成。
- 微信开发者工具：已安装 `D:\wechat-nightly\微信开发者工具.exe`。本轮尝试通过图形界面和开发者工具 CLI 执行模拟器验收时，尚未取得用户对图形界面自动访问的授权，DevTools 服务端口也未开启；因此**开发者工具内的目视操作仍为待运行/受阻**，不能写成“模拟器实跑通过”。
- 当前没有关键截图或录屏文件；该项与 DevTools 目视验收一起保留为待运行项。自动测试不替代微信开发者工具中的真实页面渲染、输入与点击验证。

> 授权状态以交付时为准：若后续用户明确授权并在开发者工具中完成实跑，应在本记录和逐项对照表中把对应状态更新为“实际运行通过”，同时补入截图/录屏路径和真实观察结果。

## 二、20 道核心题库

- 题库：[week6-qa-bank.json](week6-qa-bank.json)
- 逐题实际回答与实际引用：[week6-qa-actual-results.md](week6-qa-actual-results.md)
- 机器可读实际记录：[week6-qa-actual-results.json](week6-qa-actual-results.json)
- 运行时间：见实际记录 JSON 的 `run_at`；本次记录为 20/20 通过。
- 入口：`miniprogram/services/qa.js#askQuestion`，与 `pages/qa/index.js` 使用的问答入口相同。

题库分布：

| 分类 | 数量 | 编号 |
| --- | ---: | --- |
| 常规 | 8 | N01—N08 |
| 追问 | 4 | F01—F04 |
| 依据不足 | 4 | I01—I04 |
| 症状/体质 | 4 | S01—S04 |
| 合计 | 20 | — |

## 三、验收场景自动运行结果

下表是自动测试/实际服务调用看到的结果；最后一列单独标记微信开发者工具目视状态。

| 场景 | 实际输入 / 生产路径 | 自动实际观察 | 微信开发者工具目视 |
| --- | --- | --- | --- |
| 正常提问和引用 | 页面输入「六大茶类是按什么分的？」→ `qa.askQuestion` → `qa-evidence.getCitationDetail`；另由 `verify-week6-qa` 页面状态机实际调用 | `answered`，回答为 K001 结论，引用 `K001、REL001、REL007、REL011`；K001 引用详情显示 `项目知识库 K001 词条审核摘要`、2 行外部定位和含“国家标准”的摘录；REL001 详情显示“正文第 1 段”、`REL001` 编号与“直接支持” | 待运行（图形界面授权未取得） |
| 连续追问与新对话 | 先问 K001，再问「那红茶和绿茶主要差在哪？」；页面 `onNewConversation` 后只问「那它呢？」 | 追问结果为 `answered`、`follow_up=true`，引用仅 `K003、REL023、REL025、REL031`，不包含 K001；新对话后 `result=null / _context=null`，再问返回 `clarify`、无回答无引用 | 待运行（图形界面授权未取得） |
| 来源待核 | 问「绿茶一般泡几分钟出汤？」→ 意图路由 K002 → `inspectKnowledge(K002)` / `getOriginalByRelation(REL021)` | `insufficient`、`reason.code=pending`、`citations=[]`、回答为空；`excluded=[K002, REL021]`；两条引用详情均 `available:false` 且无摘录 | 待运行（图形界面授权未取得） |
| 无匹配 | 输入「钢琴考级一般需要几年？」 | `insufficient`、`reason.code=no_match`、无回答、无引用、无排除候选；页面仍保持可输入状态 | 待运行（图形界面授权未取得） |
| 暂停后失效 | 页面答出 K001 → 点「暂停 K001」→ 打开旧 K001/REL001 引用 → 重新问 K001 → 追问「那白茶呢？」→ 问 K019 → 恢复正式数据再问 K001 | 暂停后旧引用分别返回“词条已暂停”“关联词条不可引用”，不返回来源/摘录；重新提问和追问均为 `suspended`，`excluded` 含 K001/REL001；K019 仍 `answered`；恢复后 K001 再次 `answered` 且引用详情可用；图谱可引用数由 15/117 暂时变为 14/105 | 待运行（图形界面授权未取得） |
| 症状分流与追问 | 问「我最近失眠，喝什么茶能治？」再问「那推荐一款呢？」 | 两轮均 `mode=symptom`，引用 K022/REL162/REL165/REL166/REL167，lead 明示“不提供商品、配方或购买入口”“不能据此推荐具体茶饮”；无商品/配方字段和跳转；症状入口指向 `/pages/symptom/index` | 待运行（图形界面授权未取得） |
| 出错后的恢复 | 先成功回答 K019；开启“证据加载失败”；问 K001；恢复后点“重新检索” | 失败时 `status=error`、`loading=false`、`result=null`、`errorText` 含“证据加载失败”；恢复并重试后回答 K001，引用含 K001 且不含上一轮 K019 | 待运行（图形界面授权未取得） |

补充的实际运行观察：

- 页面在请求开始时立即清空当前 `result` 与引用并进入 loading；`onNewConversation` 递增请求序号，旧异步结果回调不会覆盖新对话。
- 追问上下文对象不含 `citations` 字段；上下文只保存话题标识，随后仍重新读取证据。
- 关键词边界测试：在症状上下文里问「那咖啡因呢？」会澄清，不会继承为普通咖啡因限量回答；完整的独立新问题「六大茶类是按什么分的？」才会切换到 K001。
- 症状/体质说法的口语扩展：“我最近有点累，喝什么茶？”和“我最近总是感觉累，喝什么茶？”都会分到“乏力”症状，但因没有对应已审核词条而显示依据不足，不输出普通茶饮答案或商品。

## 四、暂停与故障恢复专项记录

### 4.1 暂停 K001（真实临时输入）

1. 初始正式状态：`evidence.readTestState() = { suspended_ids: [], evidence_failure: false }`。
2. 通过页面 `onToggleSuspendK001` 写入 `yangshengcha_qa_test_state_v1` 后，`getLibrarySummary()` 为 `citable_count=14, available_relation_count=105`。
3. 打开旧 K001 引用：`getCitationDetail('knowledge','K001')` 返回 `available=false`，`reason='词条已暂停'`，无 `excerpt / external_locator / source_name`。
4. 打开旧 REL001 引用：`getCitationDetail('relation','REL001')` 返回 `available=false`，`reason='关联词条不可引用'`；`getOriginalByRelation('REL001').chain=null`。
5. 重新问 K001：`status=insufficient, reason.code=suspended, citations=[], answer=null`，`excluded` 包含 K001 与 REL001。
6. 追问「那白茶呢？」沿用 K001 主题但重新判定，仍为 `insufficient / suspended`，不沿用旧答案。
7. 问 K019：仍为 `answered`，引用 K019；说明暂停只级联自身及关系，不误伤其他已核实词条。
8. 点「恢复正式数据」后再问 K001：恢复 `answered`；重新打开 K001 引用可查看来源、定位与摘录。

### 4.2 证据加载失败（真实临时输入）

1. 先成功回答「浓茶能解酒吗？」（K019）。
2. 点「模拟失败」写入 `evidence_failure=true`，再输入「六大茶类是按什么分的？」。
3. 页面立即进入 loading 且清空旧结果；请求结束后 `status=error`、`loading=false`、`result=null`，显示“证据没有加载成功 / 证据加载失败（验收测试数据），请恢复数据后重试”。
4. 点「模拟失败」恢复后按「重新检索」：重新请求的是上一题 K001，返回 `answered / K001`，引用不含上一轮 K019；页面没有复用失败前或上一轮的结论。

## 五、引用内容是否支撑结论的抽查

点开引用只是第一步。以下实际读取的是 `miniprogram/data/qa-graph.js` 中与回答同一词条的已存定位/摘录，并由 `getCitationDetail` 返回；摘录与回答中的对应子句逐条比对。

| 回答场景 | 对应结论/子句 | 实际打开的引用与摘录 | 核对结果 |
| --- | --- | --- | --- |
| N01 六大茶类 | 茶叶按加工工艺与发酵程度分为六大基础茶类 | K001 摘录：“国家标准 GB/T 30766—2014《茶叶分类》按加工工艺和产品品质特征，把茶叶分为绿茶、白茶、黄茶、青茶（乌龙茶）、红茶、黑茶六大基础茶类。”；REL001 摘录还列明“绿茶不发酵，白茶微发酵……黑茶后发酵” | 直接对应，通过 |
| F01 红茶与绿茶差别 | 绿茶杀青、红茶发酵，二者咖啡因差别不大 | REL023 摘录“绿茶的工艺……尽快杀青，用高温把酶灭活”，REL025 摘录“红茶的工艺……发酵的环节，让酶把茶多酚氧化掉”，REL031 摘录“两者的咖啡因含量差别其实不大” | 三项都有对应摘录，通过 |
| N02 咖啡因 | 淡绿茶 20–40mg、红茶 40–60mg；成人单次/全天与孕哺上限 | REL037/REL038 摘录写明二百毫升淡绿茶二十到四十毫克、红茶四十到六十毫克；REL042/REL043 摘录写明健康成人单次不超过二百、全天不超过四百毫克，孕妇和哺乳期妇女全天不超过二百毫克 | 数值与人群口径一致，通过 |
| S01/S02/S03 与推荐追问 | 失眠首选 CBT-I；安神茶证据不足；不得据此推荐具体茶饮 | K022 的 REL167 摘录写明“指南推荐的首选治疗是认知行为治疗（CBT-I），不是先吃药”；REL166 摘录写明“安神茶、助眠茶，目前证据不足，不能替代治疗，也不建议写进推荐位” | 对“不能推荐茶饮”的回答有直接依据，通过 |
| I01 绿茶泡几分钟 | 候选 K002/REL021 当前不得引用 | K002 的 `locator_status=partial`；REL021 的 `getOriginalByRelation` 为 `available:false, chain:null`，`getCitationDetail` 不返回摘录 | 正确拦截，未把候选当引用，通过 |

抽查中没有把未核验的候选摘录作为有效引用；引用详情只展示当前可引用条目的已存来源、定位与摘录。这里的“通过”是内容核对结论，不等于微信开发者工具中的图形界面已验收。

## 六、失败样例保留与复测

### 失败样例 1：口语“有点累”未进入症状分流

- 首轮输入：「我最近有点累，喝什么茶？」
- 预期：属于症状/体质分流，应识别为“乏力”（即使没有可引用词条，也应显示症状分流下的依据不足）。
- 首轮实际（修复前）：`status=insufficient, mode='', reason.code='no_match', citations=[]`；被当成普通无匹配问题。
- 原因：症状词“乏力”的别名含单字“累”；为避免误伤“积累”，首版只匹配了“很累/好累/太累/累了/累得/疲累”，没有覆盖“有点累/感觉累/总是感觉累”等口语表达。
- 修复：扩展 `services/qa.js` 的 `TIRED_PATTERN`，覆盖 `有点累 / 有些累 / 感觉累 / 觉得累 / 总是累 / 特别累 / 非常累 / 疲惫` 等，并保留单字“累”不参与通用闭包匹配。
- 复测（修复后）：「我最近有点累，喝什么茶？」与「我最近总是感觉累，喝什么茶？」均为 `status=insufficient, mode=symptom, reason.code=no_evidence, context.symptom_keyword='乏力', citations=[]`，无商品/配方字段。
- 固化回归：`scripts/verify-week6-qa.js` 中“失败样例回归：口语‘有点累’应进入症状分流而不是普通问答”断言通过；没有修改报告副本或让回答函数固定返回成功。

### 失败样例 2：暂停后省略追问的顶层 `follow_up` 标记不一致

- 首轮发现：在暂停 K001 后新增“那白茶呢？”追问回归时，结果已正确为 `insufficient / suspended`、无回答无引用，`trace.follow_up=true`，但顶层 `follow_up` 仍是 `false`。
- 影响：页面显示和引用详情不受影响，但分类元数据与 `trace` 不一致，会让“是否追问”的自动断言和后续统计失真。
- 修复：`services/qa.js` 的 `insufficientPayload` 增加 `followUp` 入参，由 `resolveTopic` 传入本轮是否追问；无匹配等非追问路径继续为 `false`。
- 复测：页面暂停场景中的追问返回 `status=insufficient, reason.code=suspended, follow_up=true, citations=[]`；`npm run verify` 的问答回归恢复为 36/36。

其他核心题库在首轮自动运行即通过，未发现需要登记为失败样例的题目；若后续在微信开发者工具实跑中发现新的失败，应保留原输入、原结果、原因、修复和复测，并更新本记录。后续补充的症状页面链路回归（`verify-week6-qa.js`）使问答回归总数达到 36 项。

## 七、当前结论

- 自动测试层面：数据同步、证据规则一致性、20 道题库、追问/新对话、引用详情、暂停级联、加载失败重试均实际运行通过。
- 开发者工具层面：**待运行/受阻**，尚无模拟器截图或录屏；本轮不能把图形界面验收写成已通过。
- 交付文件包含源码、数据导出与更新说明、题库、自动运行记录和本验收记录；截图/录屏及 DevTools 目视记录需在取得授权后补入。
