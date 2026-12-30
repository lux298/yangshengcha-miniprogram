# 第六周可溯源问答验收记录

记录日期：2026-12-30　项目版本：v1.3.0

## 一、测试环境与实际执行方式

- 代码运行环境：本仓库工作树、Node.js（版本以本机 `node --version` 为准）。
- 证据来源：`miniprogram/data/qa-graph.js`，由 `docs/08-第5周知识库与图谱/graph/data.json` 生成。
- 自动测试：`npm run verify` 实际执行；核心题库实际调用记录由 `npm run report:qa` 生成。
- 微信开发者工具：已安装 `D:\wechat-nightly\微信开发者工具.exe`；项目窗口「养生茶」已打开，安全设置中的服务端口已开启。通过工具内置 CLI 启动项目自动化端口（`127.0.0.1:9421`），再用官方 `miniprogram-automator 0.13.0` 连接，实际在模拟器中输入、点击、滚动、读取页面状态并调用 `mp.screenshot()` 保存截图。
- 截图均为模拟器原始 PNG（440×951），保存在 [screenshots](screenshots/)；测试结束后已点「恢复正式数据」，页面停在 K001 正常回答，临时测试开关均为关闭，库摘要恢复为 15 条词条 / 117 条可用关系。
- 本轮不部署微信云、不做预览/上传；模拟器验收在开发者工具本地完成。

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

## 三、验收场景实跑结果

下表“自动实际观察”来自 Node 自动测试与生产服务调用；“微信开发者工具实际观察”是本次在模拟器中从首页进入问答页后实际输入、点击、滚动和读到的结果。

| 场景 | 实际输入 / 生产路径 | 自动实际观察 | 微信开发者工具实际观察 |
| --- | --- | --- | --- |
| 正常提问和引用 | 首页点入口；页面输入「六大茶类是按什么分的？」→ `qa.askQuestion` → `qa-evidence.getCitationDetail` | `answered`，回答为 K001 结论，引用 `K001、REL001、REL007、REL011`；K001/REL001 详情字段完整 | 模拟器首页真实点击 `.qa-entry` 进入问答页，空闲页显示“当前可引用 15 条词条 · 117 条可用关系”。输入并点「提问」后得到 K001 回答与 4 条可点开依据。实际打开 K001：显示来源名称、来源编号 `S01、S02`、内部位置“项目知识库 K001 词条审核摘要”、2 行外部定位及“国家标准…”摘录；打开 REL001：显示关系编号、`REL001 · 绿茶 · 工艺特点 · 不发酵`、“项目知识库 K001 正文第 1 段”、外部定位、摘录与“直接支持”。截图 [01](screenshots/01-home-qa-entry.png)、[02](screenshots/02-qa-idle.png)、[03](screenshots/03-qa-k001-answer.png)、[04](screenshots/04-citation-k001.png)、[04b](screenshots/04b-citation-k001-excerpt.png)、[05](screenshots/05-citation-rel001.png)、[05b](screenshots/05b-citation-rel001-excerpt.png) |
| 连续追问与新对话 | 先问 K001，再问「那红茶和绿茶主要差在哪？」；页面开启新对话后只问「那它呢？」 | 追问为 `answered`、`follow_up=true`，引用仅 `K003、REL023、REL025、REL031`；新对话后 `result=null / _context=null`，再问返回 `clarify`、无回答无引用 | 追问后页面出现“已按新问题重新检索…未沿用上一轮引用”，依据卡为 K003/REL023/REL025/REL031，无 K001；点「开启新对话」后只问「那它呢？」显示“需要明确对象”，没有答案、引用或商品内容。截图 [06](screenshots/06-followup-k003.png)、[07](screenshots/07-new-conversation-clarify.png) |
| 来源待核 | 问「绿茶一般泡几分钟出汤？」→ 意图路由 K002 → `inspectKnowledge(K002)` / `getOriginalByRelation(REL021)` | `insufficient`、`reason.code=pending`、`citations=[]`、回答为空；`excluded=[K002, REL021]`；两条引用详情均 `available:false` 且无摘录 | 模拟器显示“依据不足 · 出处待核”，没有回答与可点开引用；“未纳入依据（候选，不可点击）”中列出 `K002 出处定位待核`、`REL021 关联词条不可引用`。截图 [08](screenshots/08-qa-pending-k002.png) |
| 无匹配 | 输入「钢琴考级一般需要几年？」 | `insufficient`、`reason.code=no_match`、无回答、无引用、无排除候选；页面仍保持可输入状态 | 模拟器显示“依据不足”及未检索到可复核已审核依据的提示，无答案、无引用，输入框与提问按钮仍可用。截图 [09](screenshots/09-qa-no-match.png) |
| 暂停后失效 | 页面答出 K001 → 点「暂停 K001」→ 打开旧 K001/REL001 引用 → 重新问 K001 → 追问「那白茶呢？」→ 问 K019 → 恢复正式数据再问 K001 | 暂停后旧引用分别返回“词条已暂停”“关联词条不可引用”，不返回来源/摘录；重新提问和追问均为 `suspended`，`excluded` 含 K001/REL001；K019 仍 `answered`；恢复后 K001 再次 `answered` 且引用详情可用；图谱可引用数由 15/117 变为 14/105 | 模拟器点「暂停 K001」后库摘要与提示条变为 14 条词条 / 105 条关系；旧答案仍在，但打开旧 K001 仅显示“该引用已失效 / K001 · 六大茶类是按什么分的 / 词条已暂停”，打开旧 REL001 显示“关联词条不可引用”，两处都不再展示来源和摘录。重新问 K001 与追问「那白茶呢？」均显示“依据不足 · 来源已暂停”，无有效引用，排除 K001/REL001/REL007/REL011；问 K019 仍正常回答；恢复后 K001 再次回答且引用可打开。截图 [14](screenshots/14-qa-suspended-old-citation.png)、[14b](screenshots/14b-qa-suspended-old-rel-citation.png)、[15](screenshots/15-qa-suspended-answer.png)、[15b](screenshots/15b-qa-suspended-followup.png)、[16](screenshots/16-qa-other-topic-after-suspend.png)、[17](screenshots/17-qa-restored-answer.png)、[17b](screenshots/17b-qa-restored-citation.png) |
| 症状分流与追问 | 问「我最近失眠，喝什么茶能治？」再问「那推荐一款呢？」 | 两轮均 `mode=symptom`，引用 K022/REL162/REL165/REL166/REL167，lead 明示“不提供商品、配方或购买入口”“不能据此推荐具体茶饮”；无商品/配方字段和跳转 | 模拟器两轮都显示“症状 / 体质分流”，回答引用 K022 等已审核科普并保留就医提示；页面只出现“查看完整症状科普”入口，没有商品卡、配方或购买按钮。截图 [10](screenshots/10-qa-symptom-answer.png)、[11](screenshots/11-qa-symptom-followup.png) |
| 出错后的恢复 | 先成功回答 K019；开启“证据加载失败”；问 K001；恢复后点“重新检索” | 失败时 `status=error`、`loading=false`、`result=null`、`errorText` 含“证据加载失败”；恢复并重试后回答 K001，引用含 K001 且不含上一轮 K019 | 模拟器打开“模拟失败”后提问 K001，页面退出加载、清空上一轮 K019 的回答与引用，只显示“证据没有加载成功 / 证据加载失败（验收测试数据），请恢复数据后重试”；点「恢复正式数据」再点「重新检索」，得到 K001 回答与引用，不包含 K019。截图 [12](screenshots/12-qa-load-failure.png)、[13](screenshots/13-qa-retry-answer.png) |

补充的实际运行观察：

- 页面在请求开始时立即清空当前 `result`、旧话题标签与引用并进入 loading；`onNewConversation` 递增请求序号，旧异步结果回调不会覆盖新对话。
- 追问上下文对象不含 `citations` 字段；上下文只保存话题标识，随后仍重新读取证据。
- 关键词边界测试：在症状上下文里问「那咖啡因呢？」会澄清，不会继承为普通咖啡因限量回答；完整的独立新问题「六大茶类是按什么分的？」才会切换到 K001。
- 症状/体质说法的口语扩展：“我最近有点累，喝什么茶？”和“我最近总是感觉累，喝什么茶？”都会分到“乏力”症状，但因没有对应已审核词条而显示依据不足，不输出普通茶饮答案或商品。
- 模拟器内页面无 WXML 编译错误或阻断渲染的错误；自动化实际读到的 `status / result / citationDetail / excluded / triage` 与页面文本一致。

### 3.1 关键截图索引

| 截图 | 场景 | 关键观察 |
| --- | --- | --- |
| [01](screenshots/01-home-qa-entry.png) | 首页入口 | 「可溯源问答」入口可见，真实点击进入问答页 |
| [02](screenshots/02-qa-idle.png) | 问答空闲页 | 显示“当前可引用 15 条词条 · 117 条可用关系” |
| [03](screenshots/03-qa-k001-answer.png) | K001 正常回答 | K001 结论与 4 条依据卡 |
| [04](screenshots/04-citation-k001.png)、[04b](screenshots/04b-citation-k001-excerpt.png) | K001 引用详情 | 来源、编号、内部位置、外部定位与摘录 |
| [05](screenshots/05-citation-rel001.png)、[05b](screenshots/05b-citation-rel001-excerpt.png) | REL001 引用详情 | 关系编号、所属词条、内部段落、外部定位、摘录与支持等级 |
| [06](screenshots/06-followup-k003.png) | 连续追问 | 切换到 K003/REL023/REL025/REL031，未沿用 K001 |
| [07](screenshots/07-new-conversation-clarify.png) | 新对话与澄清 | 新对话后问「那它呢？」仅要求明确对象 |
| [08](screenshots/08-qa-pending-k002.png) | 待核候选 | 显示 pending 依据不足；K002/REL021 只列为不可点击候选 |
| [09](screenshots/09-qa-no-match.png) | 无匹配 | 显示依据不足，无答案与引用 |
| [10](screenshots/10-qa-symptom-answer.png)、[11](screenshots/11-qa-symptom-followup.png) | 失眠科普与推荐追问 | 均为症状分流；无商品、配方或购买入口 |
| [12](screenshots/12-qa-load-failure.png) | 证据加载失败 | 退出 loading，无旧回答、无引用、无旧话题标签，提供重新检索 |
| [13](screenshots/13-qa-retry-answer.png) | 恢复后重试 | 只回答当前 K001，引用不含上一轮 K019 |
| [14](screenshots/14-qa-suspended-old-citation.png)、[14b](screenshots/14b-qa-suspended-old-rel-citation.png) | 暂停后的旧引用 | K001 与 REL001 均显示“当前不可用”，不展示旧来源与摘录 |
| [15](screenshots/15-qa-suspended-answer.png)、[15b](screenshots/15b-qa-suspended-followup.png) | 暂停后的重问与追问 | 均为“来源已暂停”，无有效引用，排除 K001/REL001/REL007/REL011 |
| [16](screenshots/16-qa-other-topic-after-suspend.png) | 暂停期间其他主题 | K019 仍正常回答，未误伤 |
| [17](screenshots/17-qa-restored-answer.png)、[17b](screenshots/17b-qa-restored-citation.png) | 恢复正式数据 | 库摘要回到 15/117；K001 再次回答，引用详情恢复可用 |

## 四、暂停与故障恢复专项记录（模拟器实跑）

### 4.1 暂停 K001

1. 初始正式状态：库摘要 15 条词条 / 117 条可用关系；`evidence.readTestState() = { suspended_ids: [], evidence_failure: false }`。
2. 页面实际回答 K001 后，滚动到验收工具点「暂停 K001」；模拟器库摘要立即变为“当前可引用 14 条词条 · 105 条可用关系”，并出现“K001 已暂停，测试结束请恢复正式数据”的提示条。
3. 旧答案仍保留在页面上；实际点击旧 K001 依据卡，引用详情返回 `available=false`，显示“该引用已失效 / K001 · 六大茶类是按什么分的 / 词条已暂停”，不展示来源、内部定位、外部定位或摘录，页面上也没有旧摘录文字。
4. 关闭半屏后点击旧 REL001 依据卡，显示 `REL001 · 六大茶类是按什么分的 / 关联词条不可引用`，同样不展示来源与摘录；`getOriginalByRelation('REL001').chain=null`。
5. 重新输入 K001 并提问：显示“依据不足 · 来源已暂停”，回答为空、有效引用为空；“未纳入依据（候选，不可点击）”列出 K001（词条已暂停）与 REL001/REL007/REL011（关联词条不可引用）。
6. 接着追问「那白茶呢？」：仍为 `insufficient / suspended`，`follow_up=true`，无回答无引用，仍排除 K001 及关联关系。
7. 暂停期间问 K019「浓茶能解酒吗？」：仍为 `answered`，引用 `K019、REL151、REL152、REL155`；说明暂停只级联自身及关联关系，不误伤其他已核实词条。
8. 点「恢复正式数据」后库摘要回到 15/117；再次问 K001 恢复 `answered`，实际打开 K001 引用可见来源、内部位置、外部定位与“国家标准…”摘录。

对应截图：[14](screenshots/14-qa-suspended-old-citation.png)、[14b](screenshots/14b-qa-suspended-old-rel-citation.png)、[15](screenshots/15-qa-suspended-answer.png)、[15b](screenshots/15b-qa-suspended-followup.png)、[16](screenshots/16-qa-other-topic-after-suspend.png)、[17](screenshots/17-qa-restored-answer.png)、[17b](screenshots/17b-qa-restored-citation.png)。

### 4.2 证据加载失败

1. 先成功回答「浓茶能解酒吗？」（K019，引用 `K019、REL151、REL152、REL155`）。
2. 滚动到验收工具点「模拟失败」，页面出现“当前启用了本机临时测试数据：证据加载被模拟为失败”的提示；再输入「六大茶类是按什么分的？」并提交。
3. 页面立即进入 loading 并清空当前答案、引用与旧话题标签；请求结束后实际观察到 `status=error`、`loading=false`、`result=null`、`contextLabel=''`，显示“证据没有加载成功 / 证据加载失败（验收测试数据），请恢复数据后重试”，没有上一轮 K019 的回答、引用或“当前话题 K019”。
4. 点「恢复正式数据」后按「重新检索」：页面重新请求的是当前问题 K001，返回 `answered / K001`，引用 `K001、REL001、REL007、REL011`，不包含 K019；话题标签更新为“K001 · 六大茶类是按什么分的”。页面没有复用失败前或上一轮的结论。

对应截图：[12](screenshots/12-qa-load-failure.png)、[13](screenshots/13-qa-retry-answer.png)。

> 首次在模拟器实跑到第 3 步时，曾观察到失败状态仍显示上一轮“当前话题：K019 · 浓茶解酒”，与实际提问 K001 不一致；该问题已按第六节失败样例 3 修复并在模拟器中重跑，以上为修复后的实际结果。

## 五、引用内容是否支撑结论的抽查

点开引用只是第一步。以下读取的是 `miniprogram/data/qa-graph.js` 中与回答同一词条的已存定位/摘录，并由 `getCitationDetail` 返回；摘录与回答中的对应子句逐条比对。K001/REL001、K003 相关关系与 K022 关系同时已在模拟器引用详情中实际查看。

| 回答场景 | 对应结论/子句 | 实际打开的引用与摘录 | 核对结果 |
| --- | --- | --- | --- |
| N01 六大茶类 | 茶叶按加工工艺与发酵程度分为六大基础茶类 | K001 摘录：“国家标准 GB/T 30766—2014《茶叶分类》按加工工艺和产品品质特征，把茶叶分为绿茶、白茶、黄茶、青茶（乌龙茶）、红茶、黑茶六大基础茶类。”；REL001 摘录还列明“绿茶不发酵，白茶微发酵……黑茶后发酵” | 直接对应，通过 |
| F01 红茶与绿茶差别 | 绿茶杀青、红茶发酵，二者咖啡因差别不大 | REL023 摘录“绿茶的工艺……尽快杀青，用高温把酶灭活”，REL025 摘录“红茶的工艺……发酵的环节，让酶把茶多酚氧化掉”，REL031 摘录“两者的咖啡因含量差别其实不大” | 三项都有对应摘录，通过 |
| N02 咖啡因 | 淡绿茶 20–40mg、红茶 40–60mg；成人单次/全天与孕哺上限 | REL037/REL038 摘录写明二百毫升淡绿茶二十到四十毫克、红茶四十到六十毫克；REL042/REL043 摘录写明健康成人单次不超过二百、全天不超过四百毫克，孕妇和哺乳期妇女全天不超过二百毫克 | 数值与人群口径一致，通过 |
| S01/S02/S03 与推荐追问 | 失眠首选 CBT-I；安神茶证据不足；不得据此推荐具体茶饮 | K022 的 REL167 摘录写明“指南推荐的首选治疗是认知行为治疗（CBT-I），不是先吃药”；REL166 摘录写明“安神茶、助眠茶，目前证据不足，不能替代治疗，也不建议写进推荐位” | 对“不能推荐茶饮”的回答有直接依据，通过 |
| I01 绿茶泡几分钟 | 候选 K002/REL021 当前不得引用 | K002 的 `locator_status=partial`；REL021 的 `getOriginalByRelation` 为 `available:false, chain:null`，`getCitationDetail` 不返回摘录 | 正确拦截，未把候选当引用，通过 |

抽查中没有把未核验的候选摘录作为有效引用；引用详情只展示当前可引用条目的已存来源、定位与摘录。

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

### 失败样例 3：证据加载失败时残留上一轮话题标签

- 首轮发现（微信开发者工具模拟器，22:24）：先问 K019 得 `answered`，再打开“模拟失败”后问 K001；页面已正确进入 `error`、清空答案和引用，但顶部仍显示“当前话题：K019 · 浓茶解酒”，与“你问：六大茶类是按什么分的？”矛盾。原截图已由修复后的 [12](screenshots/12-qa-load-failure.png) 替换。
- 影响：不泄露答案或引用，但会让用户误以为本轮仍在 K019 话题下检索，属于失败态的上下文展示错误。
- 原因：`pages/qa/index.js#submitQuestion` 在请求开始时没有清理上一轮 `contextLabel`，标签只在成功拿到结果后更新，失败分支因此保留旧值。
- 修复：请求开始进入 loading 时同时 `setData({ contextLabel: '' })`；内部 `_context` 保留用于合法追问，成功后再按本轮结果设置新标签；开启新对话仍会清空 `_context`。
- 固化回归：`scripts/verify-week6-qa.js` 的“页面：证据加载失败…”用例新增断言，要求新问题失败时 `contextLabel===''`；未新增测试条目，回归总数仍为 36。
- 复测：`npm run verify:qa` 为 36/36；随后在模拟器重新跑完“K019 成功 → 模拟失败 → K001 失败 → 恢复 → 重新检索”，实际读到失败态 `contextLabel=''`，恢复后为“K001 · 六大茶类是按什么分的”，重试引用不含 K019；[12](screenshots/12-qa-load-failure.png)、[13](screenshots/13-qa-retry-answer.png) 已替换为修复后的截图。

其他核心题库在首轮自动运行即通过；上述 3 个失败样例均保留首轮实际、原因、修复与复测，没有改写失败记录或绕过断言。

## 七、当前结论

- 自动测试层面：数据同步、证据规则一致性、20 道题库、追问/新对话、引用详情、暂停级联、加载失败重试均实际运行通过。
- 开发者工具层面：已在微信开发者工具模拟器中完成首页进入、输入提交、引用详情、连续追问、新对话澄清、待核、无匹配、症状分流、暂停与恢复、失败与重试的实跑；实际结果与本记录一致，关键截图已落盘。
- 交付文件包含源码、数据导出与更新说明、20 题题库、实际回答记录、本验收记录、逐项对照表和 [screenshots](screenshots/) 中的关键截图。本轮未部署微信云。
