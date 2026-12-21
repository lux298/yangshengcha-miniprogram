# -*- coding: utf-8 -*-
"""
第 5 周 D2–D3：逐条审核记录生成脚本。
读取 knowledge_extract.json，按 AUDIT 中的审核判定，在 review/ 下物理分目录输出规范记录：
  review/published/  已通过
  review/pending/    待审核
  review/returned/   被退回（含退回原因）
  review/suspended/  暂停使用（来源失效；本周暂空，D5 构造样例 G03）
同时生成 review/审核记录.md 索引。
静态表优先，不修改 miniprogram/mock/ 运行时代码。
"""
import json, os, re, datetime

BASE = os.path.dirname(os.path.abspath(__file__))
REVIEW = os.path.join(BASE, "review")
with open(os.path.join(BASE, "knowledge_extract.json"), encoding="utf-8") as f:
    K = {x["id"]: x for x in json.load(f)}

# ---------- 来源定位库（分级与链接见《来源核验表.md》） ----------
SOURCE = {
    "S01": {"grade": "A", "locator": "GB/T 30766—2014《茶叶分类》六大茶类定义条款；在线核验：中国海关 https://chinacustoms.gmcmonline.com/202501/c/20657.shtml ；四川省市场监管局 https://scjgj.sc.gov.cn/scsjgj/c104538/2021/9/7/43fc0b2dbcb54f16a3056282e1abe5c7.shtml ；开封市质检中心 http://kfjczx.cn/sjlw/2024-04-16/630.html"},
    "S02": {"grade": "B", "locator": "陈宗懋主编《中国茶经》，章节 / 页码待补（纸质书，无权威在线全文）"},
    "S03": {"grade": "B", "locator": "《中华人民共和国药典》2020 年版，页码待补（纸质药典）"},
    "S04": {"grade": "A", "locator": "国家卫健委《按照传统既是食品又是中药材的物质目录》：2002 年 87 种 + 2019 第 8 号 6 种 + 2023 第 9 号 9 种 + 2024 第 4 号 4 种；2024 第 4 号公告 https://www.nhc.gov.cn/wjw/c100175/202408/15135932f4a34553b1bd88b203282ecb.shtml"},
    "S05": {"grade": "B", "locator": "《中国居民膳食指南（2022）》，人民卫生出版社，章节 / 页码待补"},
    "S06": {"grade": "A", "locator": "EFSA Scientific Opinion on the safety of caffeine (2015)：健康成人单次≤200mg、全天≤400mg，孕哺≤200mg；在线核验：科普中国 https://www.kepuchina.cn/article/articleinfo?ar_id=767104&business_type=100 ；上海市嘉定区食药检 http://jls.jiading.cn/syaq/content_951937"},
    "S07": {"grade": "B", "locator": "《中国成人失眠诊断与治疗指南（2017 版）》，中华神经科杂志 2018 年第 51 卷第 5 期，页码待补"},
    "S09": {"grade": "B", "locator": "《中国食物成分表》第 6 版，页码待补（纸质书）"},
    "V12": {"grade": "C", "locator": "二十四节气茶（茶学科普视频），未找到权威在线出处，待替换或降级"},
    "V13": {"grade": "C", "locator": "《药膳学》贵州中医药大学公开课，未找到权威在线出处，待替换或降级"},
    "V14": {"grade": "C", "locator": "编号待确认，未找到权威出处，待处置"},
}

# ---------- 逐条审核判定 ----------
# status: published / pending / returned / suspended
# 字段：conclusion 结论；scope(applies/conditions/excludes)；excerpt 原文摘录；
#       reason 退回原因；note 复核备注
AUDIT = {
    "K001": {
        "status": "published", "theme": "茶底辨识", "slug": "六大茶类分类依据",
        "conclusion": "按 GB/T 30766—2014，茶叶依加工工艺与发酵程度分为绿茶、白茶、黄茶、青茶（乌龙）、红茶、黑茶六大基础茶类；发酵指茶多酚酶促氧化，并非微生物发酵（仅黑茶后发酵有微生物参与）。",
        "scope": {"applies_to": "六大基础茶类的分类认知；选茶时判断茶底属性", "conditions": "分类依据为现行国标工艺 / 发酵程度；同一片鲜叶可用不同工艺做成不同茶", "excludes": "不适用于再加工茶（如花茶）的细分；不按茶树树种划分"},
        "excerpt": "国家标准 GB/T 30766—2014《茶叶分类》按加工工艺和产品品质特征，把茶叶分为绿茶、白茶、黄茶、青茶（乌龙茶）、红茶、黑茶六大基础茶类。",
        "note": "S01 在线可核；S02 页码待补。发酵度百分比不写死数字（见来源核验表口径分歧）。"
    },
    "K002": {
        "status": "published", "theme": "冲泡方法", "slug": "绿茶冲泡水温",
        "conclusion": "细嫩绿茶（龙井、碧螺春类）用 75–85℃，叶片较厚的 85–90℃；绿茶一般泡 2–3 分钟出汤。控水温主要为口感，不是营养必需。",
        "scope": {"applies_to": "不发酵的绿茶居家冲泡", "conditions": "水温越高茶多酚/咖啡因溶出越快、苦涩越重；无温度计时沸水开盖放 2–3 分钟约 80℃", "excludes": "不适用于乌龙、红茶、黑茶等发酵茶；不主张高温「泡出营养」"},
        "excerpt": "细嫩的绿茶（龙井、碧螺春这类）用七十五到八十五度比较合适；叶片较厚的可以到八十五到九十度。",
        "note": "S02、S09 均为纸质书，页码待补。"
    },
    "K003": {
        "status": "published", "theme": "茶底辨识", "slug": "红茶绿茶工艺差别",
        "conclusion": "红绿茶差别在工艺不在树种：绿茶杀青灭活酶、茶多酚原样保留；红茶萎凋揉捻后发酵，茶多酚氧化成茶黄素、茶红素，汤色转红、涩味下降。两者咖啡因差别不大。",
        "scope": {"applies_to": "对比绿茶与红茶的工艺、汤色与口感成因", "conditions": "胃敏感者觉得红茶舒服，是茶多酚减少而非咖啡因减少", "excludes": "不得写成「红茶不含咖啡因」；绿茶不耐存放、红茶黑茶相对稳定属存放差异"},
        "excerpt": "两者的咖啡因含量差别其实不大，红茶并不比绿茶“温和”多少。",
        "note": "S01 在线可核；S02 页码待补。"
    },
    "K004": {
        "status": "published", "theme": "冲泡方法", "slug": "茶咖啡因含量与限量",
        "conclusion": "200ml 淡绿茶约 20–40mg、红茶约 40–60mg；按 EFSA 2015 意见，健康成人单次≤200mg、全天≤400mg，孕哺≤200mg，限量为全部来源（咖啡/茶/可乐/巧克力）总量。",
        "scope": {"applies_to": "日常饮茶的咖啡因量级与安全限量参考", "conditions": "含量随茶类、投茶量、水温、浸泡时间变化，数字仅为量级参考", "excludes": "不适用于个体耐受差异判断；不构成医疗建议；敏感者下午 3 点后避免含咖啡因茶"},
        "excerpt": "健康成人单次摄入不超过二百毫克、全天不超过四百毫克，不引起安全担忧；孕妇和哺乳期妇女全天不超过二百毫克。",
        "note": "S06 EFSA 在线可核；S09 页码待补。咖啡因限量只认 EFSA 口径，不采健康问答站说法。"
    },
    "K005": {
        "status": "published", "theme": "茶底辨识", "slug": "隔夜茶存放",
        "conclusion": "泡好的茶建议 2 小时内喝完；室温久放细菌繁殖、茶汤氧化变浑；「隔夜茶致癌」无可靠证据。喝不完连叶冷藏，次日可喝但风味大损；冷泡冰箱≤24h。",
        "scope": {"applies_to": "茶汤存放与食品安全判断", "conditions": "室温放置越久菌落总数越高，夏季更明显；对嘴饮用会加速变质", "excludes": "不得宣传「隔夜茶致癌」；风味问题不等同安全问题"},
        "excerpt": "“隔夜茶致癌”，目前没有可靠证据支持。茶汤里的亚硝酸盐含量远低于饮用水和加工肉制品的限量。",
        "note": "仅挂 S02 纸质书，页码待补；辨识属性弱，偏存放安全，归类存疑已在三主题清单备注。"
    },
    "K006": {
        "status": "published", "theme": "配料比较", "slug": "药食同源目录数量",
        "conclusion": "「既是食品又是中药材」为法定目录，2002 年 87 种 + 2019 第 8 号 6 种 + 2023 第 9 号 9 种 + 2024 第 4 号 4 种，累计 106 种；目录只证明可食用，不证明功效。",
        "scope": {"applies_to": "判断配方原料能否用于养生茶包的合规边界", "conditions": "依据《食品安全法》第三十八条；2019 批 6 种仅限香辛料调味品，不能当代用茶主原料", "excludes": "目录内不等于有功效；玫瑰、桂花等属普通食品原料，不能称药食同源"},
        "excerpt": "四批相加，共 106 种。",
        "note": "S04 卫健委公告在线可核；S03 页码待补。"
    },
    "K007": {
        "status": "published", "theme": "配料比较", "slug": "生姜红枣茶配方",
        "conclusion": "生姜 3 片约 5g、红枣 3 颗去核、水 500ml 煮 10 分钟，可少量红糖调味；属饮食调理，不替代感冒药或就医。",
        "scope": {"applies_to": "受寒后暖身的日常配方参考", "conditions": "姜、枣均在 2002 首批药食同源目录内", "excludes": "口干、咽痛、口腔溃疡、便秘、易长痘者不宜；睡前不建议；糖尿病人不加红糖并计入碳水"},
        "excerpt": "生姜三片（约五克）、红枣三颗（去核）、水五百毫升。做法：冷水下锅，煮沸后转小火十分钟。",
        "note": "S03 页码待补；S04 在线可核。关联 R001 / P001。"
    },
    "K008": {
        "status": "published", "theme": "配料比较", "slug": "桂圆枸杞茶配方",
        "conclusion": "桂圆肉 5 颗、枸杞 10 粒、水 400ml 约 80℃ 焖 5 分钟；可作含糖饮料替代，但桂圆含糖 60%+，一杯约十几克糖，需计入当日碳水。",
        "scope": {"applies_to": "天然甜味饮品替代奶茶的配方参考", "conditions": "桂圆、枸杞均在首批目录内；「补气血」为中医语境，现代营养学无对应指标", "excludes": "不能宣称补血；感冒发热、咽痛、口腔溃疡期间及体质偏热者少喝；血糖偏高者计碳水"},
        "excerpt": "桂圆肉是干制品，含糖量在百分之六十以上，五颗大约八到十克糖；枸杞也含糖。",
        "note": "S09 页码待补；S04 在线可核。关联 R002 / P002（零库存演示）。"
    },
    "K009": {
        "status": "published", "theme": "配料比较", "slug": "菊花决明子茶配方",
        "conclusion": "杭白菊 5 朵、炒决明子 3g，沸水冲泡 5 分钟；决明子含蒽醌类，脾虚易腹泻者与孕妇不宜，不建议天天大量当水喝。",
        "scope": {"applies_to": "长时间看屏幕后的补水与舒缓配方参考", "conditions": "菊花、决明子在首批目录内；建议用炒制决明子以减肠胃刺激", "excludes": "不能宣称明目/护眼；眼干持续一周以上或伴视力下降、眼痛畏光应就医"},
        "excerpt": "决明子含蒽醌类成分，有通便作用。脾虚容易腹泻的人、孕妇不建议喝。",
        "note": "S03 页码待补；S04 在线可核。关联 R003 / P003。"
    },
    "K010": {
        "status": "published", "theme": "配料比较", "slug": "陈皮普洱茶配方",
        "conclusion": "陈皮 2g、熟普洱 5g，100℃ 冲泡，第一泡快速洗茶倒掉；饭后隔 30 分钟再喝，以免茶多酚影响非血红素铁吸收。",
        "scope": {"applies_to": "饭后解腻的含茶配方参考", "conditions": "橘皮在目录内；熟普为后发酵黑茶，涩味低、对胃刺激较小；不可用鲜橘皮代替陈皮", "excludes": "反流性食管炎、胃酸过多者少喝浓茶；失眠者睡前不喝；熟普仍含咖啡因"},
        "excerpt": "饭后立刻大量喝茶，茶多酚会和非血红素铁结合，影响铁吸收。建议饭后三十分钟再喝。",
        "note": "S01、S04 在线可核；S05 页码待补。关联 R004 / P004。"
    },
    "K011": {
        "status": "published", "theme": "配料比较", "slug": "山楂荷叶茶配方",
        "conclusion": "干山楂 3 片、干荷叶 2g、水 500ml 煮 8 分钟；不能刮油减脂，体重管理核心是能量平衡；孕妇不建议。",
        "scope": {"applies_to": "饭后助消化的体感配方参考", "conditions": "山楂、荷叶在首批目录内；山楂有机酸促进胃酸分泌", "excludes": "不得宣称减脂/刮油；空腹或胃酸多者易反酸；孕妇回避；不靠减肥茶替代饮食与运动控制"},
        "excerpt": "目前没有可靠证据表明喝山楂荷叶茶能减少体脂。",
        "note": "S05 页码待补；S04 在线可核。关联 R005 / P005。"
    },
    "K012": {
        "status": "returned", "theme": "配料比较", "slug": "山药莲子芡实粥配方",
        "conclusion": "粳米 50g、鲜山药 80g、莲子（去心）15g、芡实 15g、红枣 3 枚、生姜 2 片；粥升糖较快，血糖偏高者不宜天天当主食，不加糖。",
        "scope": {"applies_to": "温和主食类配方参考", "conditions": "山药、莲子、芡实、枣、姜在首批目录，粳米为普通粮食；芡实提前泡 2 小时、莲子去心", "excludes": "不能宣称调理脾胃；血糖偏高者控制煮烂程度与频次；不加冰糖"},
        "excerpt": "这六味的身份很干净：山药、莲子、芡实、枣、姜都在 2002 年那批 87 种里，粳米是普通粮食。",
        "reason": "挂 V13（《药膳学》贵州中医药大学公开课）为 C 级，未找到权威在线出处，依据不完整；需替换为 A/B 级来源，或把依赖 V13 的表述隔离后重新进 pending 复核。",
        "note": "S04、S05 部分可用；V13 相关表述暂不可引用。关联 R006 / P006。"
    },
    "K013": {
        "status": "returned", "theme": "配料比较", "slug": "节气茶搭配规律",
        "conclusion": "春分四款搭配结构为「果 + 花 + 茶底」：果调酸甜、花香给记忆点、茶底定浓淡；这是风味搭配逻辑，不是功效配伍。",
        "scope": {"applies_to": "养生茶风味组合的搭配思路参考", "conditions": "茶底选不同发酵度以区分口感；原料需区分药食同源与普通食品身份", "excludes": "「增强免疫、对抗炎症」等话术不可沿用；不得按功效配伍宣传；详情页给风味标签而非功效标签"},
        "excerpt": "共同点在于各司其职——果类提供酸甜，花类提供香气，茶底决定浓淡。",
        "reason": "挂 V12（二十四节气茶科普视频）为 C 级，未找到权威在线出处；需替换可靠来源或隔离 V12 相关表述后重进 pending。",
        "note": "S01、S04 部分可用；V12 相关表述暂不可引用。"
    },
    "K014": {
        "status": "published", "theme": "其他（场景）", "slug": "熬夜后饮用",
        "conclusion": "熬夜后应以温水、淡茶补水分，投茶量减半；不靠浓茶硬撑，咖啡因全天总量不超过 EFSA 限量。",
        "scope": {"applies_to": "熬夜次日的饮品选择", "conditions": "空腹不喝浓茶；咖啡因半衰期约 5 小时，晚间更难入睡", "excludes": "不出现「熬夜党必备」「护肝茶」等暗示；心悸、胸闷、持续头晕应就医"},
        "excerpt": "熬夜后用浓茶提神，本质是用咖啡因把疲劳信号盖住。",
        "note": "S06 在线可核；S05 页码待补。"
    },
    "K015": {
        "status": "published", "theme": "其他（场景）", "slug": "饭后饮茶与铁吸收",
        "conclusion": "饭后马上喝浓茶，多酚结合非血红素铁降低吸收率；健康人偶尔一次影响有限，贫血者、孕妇、素食者建议餐后 1 小时再喝且避免浓茶。",
        "scope": {"applies_to": "饭后饮茶时机与人群提示", "conditions": "对植物性食物非血红素铁影响更明显；服铁剂前后 1 小时不喝茶", "excludes": "不夸大对血红素铁的影响；不建议饭后大量饮茶稀释胃液"},
        "excerpt": "茶里的多酚类物质能与铁形成络合物，降低铁的吸收率。",
        "note": "S05、S09 页码待补。"
    },
    "K016": {
        "status": "published", "theme": "冲泡方法", "slug": "睡前咖啡因时点",
        "conclusion": "睡前 3 小时内不喝含咖啡因的茶；咖啡因半衰期约 5 小时，单次约 100mg 接近入睡可影响入睡与深睡眠；不含咖啡因的花草茶可替代但控制量。",
        "scope": {"applies_to": "睡前饮品选择与咖啡因时点判断", "conditions": "个体半衰期 3–7 小时不等；睡前 1 小时大量饮水会夜尿打断睡眠", "excludes": "慢性失眠（每周 3 次以上、持续 3 个月）应就诊睡眠门诊/神内，不靠安神茶"},
        "excerpt": "咖啡因的半衰期大约五小时，个体差异很大，从三小时到七小时都有。",
        "note": "S06 在线可核；S07 期刊页码待补。归冲泡主题（饮用时点）。"
    },
    "K017": {
        "status": "published", "theme": "其他（场景）", "slug": "办公室饮水",
        "conclusion": "成年男性每日饮水约 1700ml、女性约 1500ml；茶可占一部分但白水应过半，浓茶利尿反而增加水分流失；久坐关键是起身活动。",
        "scope": {"applies_to": "办公场景饮水量与淡茶建议", "conditions": "以尿液浅黄色判断补水是否充足；空腹大量浓茶易致胃部不适、心慌", "excludes": "不用茶完全替代白水；久坐问题不靠换茶解决"},
        "excerpt": "《中国居民膳食指南（2022）》建议，成年男性每日饮水一千七百毫升，女性一千五百毫升。",
        "note": "S06 在线可核；S05 页码待补。"
    },
    "K018": {
        "status": "published", "theme": "其他（辟谣）", "slug": "喝茶不能减肥",
        "conclusion": "茶对能量代谢影响很小，靠喝茶减重可忽略；减肥茶多靠番泻叶等刺激性泻药减水分，停用反弹；核心是能量平衡（少摄入 + 多活动）。",
        "scope": {"applies_to": "纠正「喝茶燃脂/减肥」认知", "conditions": "EGCG 人体试验结果不一致、效应量小，且多用高浓度提取物而非日常泡茶", "excludes": "茶的价值是替代含糖饮料；BMI≥24 或腰围超标应咨询营养科/内分泌科"},
        "excerpt": "体重管理的核心是能量平衡：每天摄入的能量小于消耗的能量。",
        "note": "S05、S09 页码待补。"
    },
    "K019": {
        "status": "published", "theme": "其他（辟谣）", "slug": "浓茶不解酒",
        "conclusion": "咖啡因不参与酒精代谢，不能加快酒精清除；浓茶叠加酒精刺激胃黏膜、加快心率，「清醒的醉酒」最危险。",
        "scope": {"applies_to": "酒后饮品选择与风险提示", "conditions": "酒精经乙醇脱氢酶/乙醛脱氢酶分解，咖啡因是中枢兴奋、酒精是抑制", "excludes": "醉酒后应补水休息、侧卧防误吸；意识不清、呕吐不止、呼吸缓慢须立即送医"},
        "excerpt": "咖啡因不参与这个过程的任何一步，不会加快酒精清除速度。",
        "note": "S06 在线可核；S05 页码待补。"
    },
    "K020": {
        "status": "published", "theme": "其他（辟谣）", "slug": "浓茶不更养生",
        "conclusion": "投茶量大、浸泡久使咖啡因与茶多酚倍增，易心悸、手抖、胃灼热、头晕、失眠（茶醉）；参考比例 1–1.5g/100ml，200ml 杯放 2–3g，泡 2–3 分钟出汤，绿茶再淡些。",
        "scope": {"applies_to": "日常饮茶浓度与投茶量参考", "conditions": "茶醉本质是咖啡因过量 + 血糖偏低；空腹更明显", "excludes": "养生不来自浓度；规律作息、均衡饮食、适量运动作用更大"},
        "excerpt": "每一百毫升水投茶一到一点五克，也就是二百毫升的杯子放两三克，大约一平茶匙。",
        "note": "S06 在线可核；S02、S05 页码待补。"
    },
    "K021": {
        "status": "pending", "theme": "配料比较", "slug": "中药奶茶是否养生",
        "conclusion": "加一味药材的奶茶本质仍是含糖饮料；目录只回答原料身份、不回答功效；全糖奶茶添加糖常超每日建议上限。",
        "scope": {"applies_to": "判断「中药奶茶」类产品的定位", "conditions": "药食同源在食品中用量受传统食用量限制，一杯仅几克，距有效剂量很远", "excludes": "不得把原料身份背书为功效；甜饮与无糖茶包应分开定位"},
        "excerpt": "“药食同源”回答的是原料身份，不是功效。",
        "reason": "状态 pending 待复核；另挂 V14（C 级，编号待确认、无权威出处），依据未闭合。作为「未审核不展示」演示反例，复核通过前不可对外引用。",
        "note": "本周保留为待审反例；V14 待处置（见缺口 G02、G10）。"
    },
    "K022": {
        "status": "published", "theme": "其他（症状科普）", "slug": "失眠界定",
        "conclusion": "失眠指有合适睡眠机会与环境仍对睡眠时长/质量不满足并影响日间功能；慢性失眠为每周≥3 次、持续≥3 个月；首选治疗为 CBT-I，不是先吃药。",
        "scope": {"applies_to": "失眠症状的科普界定与就医提示", "conditions": "入睡潜伏>30 分钟、夜醒≥2 次、早醒、总睡眠<6.5h 伴日间障碍", "excludes": "安神茶/助眠茶证据不足，不替代治疗；持续 1 个月影响功能、伴情绪低落或打鼾呼吸暂停应就诊"},
        "excerpt": "按《中国成人失眠诊断与治疗指南（2017 版）》的定义，失眠是指……一种主观体验。",
        "note": "S07 期刊页码待补。"
    },
    "K023": {
        "status": "published", "theme": "其他（症状科普）", "slug": "上火非诊断",
        "conclusion": "「上火」是中医/民间说法，对应口腔溃疡、咽痛、长痘、便秘等不同病因，现代医学无统一检验指标；降火茶不能通用。",
        "scope": {"applies_to": "拆解「上火」集合症状的成因与就医信号", "conditions": "各症状病因不同：创伤/压力/维缺乏、病毒感染、皮脂激素、膳食纤维饮水等", "excludes": "发热>38.5℃、溃疡两周不愈、咽痛伴吞咽/呼吸困难、牙龈出血不止、便血须就医；含糖凉茶反增糖摄入"},
        "excerpt": "“上火”是中医和民间的说法，描述的是一组症状的集合。",
        "note": "S03 页码待补；S05 页码待补。"
    },
    "K024": {
        "status": "published", "theme": "其他（症状科普）", "slug": "胃胀常见原因",
        "conclusion": "饭后胀、打嗝、上腹发紧多与进食过快、过饱、高脂饮食、产气食物或乳糖不耐受有关；可细嚼慢咽、少食多餐、饭后散步。",
        "scope": {"applies_to": "餐后腹胀的自我调整与就医信号", "conditions": "薄荷、陈皮缓解腹胀为传统用法，效果因人而异", "excludes": "体重下降、黑便呕血、持续上腹痛>2 周、吞咽困难伴贫血须查消化内科；浓茶反刺激胃酸"},
        "excerpt": "常见原因有几种：进食过快吞入空气；一次吃得太多，胃排空延迟。",
        "note": "S03、S05 页码待补。"
    },
    "K025": {
        "status": "returned", "theme": "其他（症状科普）", "slug": "手脚发凉",
        "conclusion": "手脚发凉多与环境温度、衣物、末梢循环、久坐或情绪紧张有关；一侧持续发凉伴麻木/颜色改变，需排查雷诺现象、贫血、甲减、外周动脉供血不足。",
        "scope": {"applies_to": "手脚发凉的诱因拆解与就医提示", "conditions": "日常可保暖、避免久坐、温水泡手泡脚 10–15 分钟、保证热量与蛋白质", "excludes": "不靠温补茶处理病因；女性经期/孕期激素变化属常见诱因"},
        "excerpt": "持续一侧手脚发凉、伴麻木、皮肤发白或发紫，要排查雷诺现象。",
        "reason": "来源编号错配：正文引《中国实用内科杂志》雷诺现象诊治共识，但 source_ids 仅挂 S05（膳食指南），找不到可核验出处；需补登记正确来源编号或修正引用后重进 pending。",
        "note": "见缺口 G09。修正前相关结论不得作为可核验引用。"
    },
    "K026": {
        "status": "returned", "theme": "其他（症状科普）", "slug": "咳嗽分类与就医",
        "conclusion": "咳嗽是呼吸道防御反射；<3 周急性、3–8 周亚急性、>8 周慢性；诱因含感冒恢复期、过敏/咳嗽变异性哮喘、鼻后滴漏、反流等。",
        "scope": {"applies_to": "咳嗽病程分类与日常护理、就医提示", "conditions": "多喝温水、室内湿度 50% 左右、睡前 2 小时不进食、戒烟避刺激", "excludes": "菊花/胖大海仅对轻度咽干短期舒缓，不治过敏/反流/哮喘；胸痛、呼吸困难、咯血、>3 周不缓解须呼吸科/耳鼻喉科就诊"},
        "excerpt": "按病程分：少于 3 周为急性咳嗽，3—8 周为亚急性，超过 8 周为慢性咳嗽。",
        "reason": "来源编号错配：正文引《咳嗽的诊断与治疗指南（2021）》，source_ids 却挂 S07（失眠指南）；需修正来源编号后重进 pending。",
        "note": "见缺口 G09。修正前相关结论不得作为可核验引用。"
    },
    "K027": {
        "status": "published", "theme": "其他（症状科普）", "slug": "气血不足对应问题",
        "conclusion": "「气血不足」为中医表述，现代医学常对应缺铁性贫血、甲减、慢性疲劳、睡眠不足或情绪低落；先查客观指标再谈调理。",
        "scope": {"applies_to": "拆解「气血虚」脸色差/乏力/头晕的可能病因", "conditions": "日常保证铁与蛋白质摄入、充足睡眠、规律作息；可在医生指导下补铁/复合维生素", "excludes": "不靠补血茶处理病因；脸色苍白、活动后心慌气短、不明原因体重变化、经期异常须内科查血常规/铁代谢/甲功"},
        "excerpt": "在现代医学里，这些症状常常对应几种情况：缺铁性贫血……甲状腺功能减退……长期睡眠不足或慢性疲劳。",
        "note": "S03、S05 页码待补。"
    },
    "K028": {
        "status": "published", "theme": "其他（症状科普）", "slug": "眼睛干涩",
        "conclusion": "眼干多由近距离用眼、眨眼减少、环境干燥、隐形眼镜或过敏引起；每用眼 40 分钟远眺 5 分钟、有意识多眨眼、湿度 40–60%。",
        "scope": {"applies_to": "屏幕族眼干的自我护理与就医信号", "conditions": "持续眼干畏光视力下降需排查干眼症、睑板腺功能障碍、干燥综合征", "excludes": "菊花茶/决明子茶无直接治疗作用，不靠喝茶明目；眼干>1 周不缓解或伴视力下降/眼痛畏光/眼红须眼科就诊"},
        "excerpt": "菊花茶、决明子茶对眼睛没有直接治疗作用，靠喝茶“明目”不靠谱。",
        "note": "S03、S05 页码待补。"
    },
    "K029": {
        "status": "published", "theme": "其他（症状科普）", "slug": "消化不良",
        "conclusion": "餐后上腹饱胀、嗳气、早饱多与进食过快、过油、过饱或压力有关；排除诱因后反复出现需排查幽门螺杆菌、慢性胃炎、反流、胆囊疾病。",
        "scope": {"applies_to": "消化不良的诱因拆解与自我调整", "conditions": "细嚼慢咽每餐 20 分钟以上、少食多餐、饭后散步 10–15 分钟、减少油腻辛辣产气食物", "excludes": "浓茶/咖啡刺激胃酸，饭后 1 小时内不喝；症状>2 周、体重下降、黑便呕血、吞咽困难须消化内科查胃镜/幽门螺杆菌"},
        "excerpt": "如果上述诱因排除后仍反复出现，医学上称为“功能性消化不良”。",
        "note": "S03、S05 页码待补。"
    },
    "K030": {
        "status": "published", "theme": "其他（症状科普）", "slug": "解腻非症状",
        "conclusion": "「解腻」是餐后体感，本质为脂肪摄入过多、胃排空变慢；刮油茶不能把脂肪冲掉，脂肪进肚后即被消化吸收。",
        "scope": {"applies_to": "餐后油腻感的成因与处理", "conditions": "饭后散步 10–15 分钟、喝温水或淡茶、下一顿清淡、避免冰饮压油腻", "excludes": "反复上腹饱胀疼痛恶心、右上腹痛放射后背、体重下降须排查胆囊；不靠刮油/减肥茶"},
        "excerpt": "脂肪一旦吃进肚子里，是被消化吸收的，不会被茶“冲掉”。",
        "note": "S03、S05 页码待补。"
    },
    "K031": {
        "status": "published", "theme": "其他（症状科普）", "slug": "心慌心悸",
        "conclusion": "心跳快/重/节律乱多与咖啡因、熬夜、紧张、剧烈运动、低血糖或饮酒有关；排除诱因后反复发作需排查早搏、房颤、室上速及甲亢、贫血、电解质紊乱。",
        "scope": {"applies_to": "心悸诱因拆解与就医提示", "conditions": "减少浓茶/咖啡/能量饮料尤其下午后；规律睡眠；发作时坐下深呼吸并记录时间、时长、诱因", "excludes": "不靠安神/养心茶硬扛；伴胸痛、呼吸困难、头晕黑朦晕厥、持续>10 分钟、脉搏明显不齐须心内科查 24h 动态心电图"},
        "excerpt": "如果上述诱因排除后仍反复发作，医学上要排查早搏、房颤、室上速等心律失常。",
        "note": "S03、S05 页码待补。"
    },
}

STATUS_DIR = {"published": "published", "pending": "pending", "returned": "returned", "suspended": "suspended"}
EDITOR = "于江楠"
VERIFIER = "复核人B"
EDIT_AT = "2026-12-18"
VERIFY_AT = "2026-12-19"

def locator_for(source_ids):
    parts, grades = [], []
    for sid in source_ids:
        s = SOURCE.get(sid)
        if s:
            parts.append(f"[{sid}] {s['locator']}")
            grades.append(s["grade"])
    locator = "；\n".join(parts)
    if "C" in grades:
        lstatus = "missing"
    elif "B" in grades:
        lstatus = "partial"
    else:
        lstatus = "complete"
    return locator, lstatus

def build_record(kid):
    k = K[kid]
    a = AUDIT[kid]
    locator, lstatus = locator_for(k.get("source_ids") or [])
    if a["status"] == "published":
        version, verifier_at, v_action = "v1.0", VERIFY_AT, "复核通过"
        log = [
            {"at": EDIT_AT, "by": EDITOR, "action": "初筛整理", "note": "按规范字段整理结论、适用范围、出处定位与摘录"},
            {"at": verifier_at, "by": VERIFIER, "action": v_action, "note": a.get("note", "")},
        ]
        return_reason = ""
    elif a["status"] == "returned":
        version, verifier_at, v_action = "v0.1", VERIFY_AT, "复核退回"
        log = [
            {"at": EDIT_AT, "by": EDITOR, "action": "初筛整理", "note": "待独立复核"},
            {"at": verifier_at, "by": VERIFIER, "action": v_action, "note": a["reason"]},
        ]
        return_reason = a["reason"]
    else:  # pending
        version, verifier_at, v_action = "v0.1", "", "待独立复核"
        log = [
            {"at": EDIT_AT, "by": EDITOR, "action": "初筛整理", "note": "等待复核人B 独立复核"},
        ]
        return_reason = a.get("reason", "")
    return {
        "id": kid,
        "title": k["title"],
        "category": k["category"],
        "theme": a["theme"],
        "conclusion": a["conclusion"],
        "scope": a["scope"],
        "evidence": {
            "source_ids": k.get("source_ids") or [],
            "source_locator": locator,
            "locator_status": lstatus,
            "excerpt": a["excerpt"],
        },
        "review": {
            "editor": EDITOR,
            "editor_role": "整理初筛",
            "editor_at": EDIT_AT,
            "verifier": VERIFIER,
            "verifier_role": "独立复核",
            "verifier_at": verifier_at,
            "version": version,
            "status": a["status"],
            "return_reason": return_reason,
            "review_log": log,
        },
    }

def main():
    for d in STATUS_DIR.values():
        os.makedirs(os.path.join(REVIEW, d), exist_ok=True)
    counts = {"published": 0, "pending": 0, "returned": 0, "suspended": 0}
    index_rows = []
    for kid in sorted(K):
        rec = build_record(kid)
        st = rec["review"]["status"]
        counts[st] += 1
        folder = STATUS_DIR[st]
        fname = f"{kid}-{AUDIT[kid]['slug']}.json"
        with open(os.path.join(REVIEW, folder, fname), "w", encoding="utf-8") as f:
            json.dump(rec, f, ensure_ascii=False, indent=2)
        index_rows.append(rec)

    # suspended 目录说明（本周无来源失效词条，D5 构造 G03 样例）
    with open(os.path.join(REVIEW, "suspended", "README.md"), "w", encoding="utf-8") as f:
        f.write("# 暂停使用（suspended）\n\n")
        f.write("来源失效 / 存疑词条物理隔离目录。本周暂空：按 D5 计划构造 1 条来源失效样例（缺口 G03），\n")
        f.write("暂停后须级联停用其关系、引用与检索（见《目录与命名约定.md》第 5 节），验证记录写入审核记录 RV-EX3。\n")

    # 审核记录索引 Markdown
    lines = ["# 第 5 周 D2–D3 · 审核记录索引\n",
             f"> 整理初筛：{EDITOR}　独立复核：{VERIFIER}　初筛日期：{EDIT_AT}　复核日期：{VERIFY_AT}",
             "> 物理隔离：同一词条任一时刻只在一个状态目录；状态变更 = 移动文件 + 本表留痕。\n",
             "## 状态统计\n",
             f"- 已通过 published：{counts['published']}",
             f"- 待审核 pending：{counts['pending']}",
             f"- 被退回 returned：{counts['returned']}",
             f"- 暂停使用 suspended：{counts['suspended']}（D5 构造样例）\n",
             "## 逐条记录\n",
             "| ID | 标题 | 主题 | 状态 | 版本 | 复核人 | 复核日期 | 退回原因 / 备注 |",
             "|---|---|---|---|---|---|---|---|"]
    for r in index_rows:
        rv = r["review"]
        note = rv["return_reason"] or AUDIT[r["id"]].get("note", "")
        note = note.replace("|", "/").replace("\n", " ")
        lines.append(f"| {r['id']} | {r['title']} | {r['theme']} | {rv['status']} | {rv['version']} | {rv['verifier']} | {rv['verifier_at'] or '待复核'} | {note} |")
    lines.append("\n## 流程说明\n")
    lines.append("1. 于江楠逐条整理初筛（结论 / 适用范围 / 出处定位 / 摘录 / 版本）。")
    lines.append("2. 复核人B 独立复核：通过 → published(v1.0)；依据不足或编号错配 → returned(v0.1) 并写明退回原因；来源失效 → suspended。")
    lines.append("3. 只有 published 可进入第 6 周可引用条目清单；pending/returned/suspended 不参与检索与推荐。")
    lines.append("4. B 级来源页码待补、C 级来源待替换，详见《03-缺口登记表.md》G01、G09、G10。")
    with open(os.path.join(REVIEW, "审核记录.md"), "w", encoding="utf-8") as f:
        f.write("\n".join(lines))

    print("状态统计：", counts)
    print("记录目录：", REVIEW)

if __name__ == "__main__":
    main()
