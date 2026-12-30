/**
 * 本文件由 scripts/export-qa-data.js 自动生成，请勿手改。
 * 真源：docs/08-第5周知识库与图谱/graph/data.json
 * 更新方式：npm run sync:qa
 */
module.exports = {
  "meta": {
    "schema_version": "qa-graph-v1",
    "generated_by": "scripts/export-qa-data.js",
    "source_path": "docs/08-第5周知识库与图谱/graph/data.json",
    "graph_generated_at": "2026-12-21",
    "source_of_truth": "miniprogram/mock/knowledge.js + miniprogram/mock/recipes.js",
    "source_digest": "511a4cbb94f7d85d20025a4e256e28093c82d3e8eb9e075ce15316e4651e84c7",
    "exported_at": null,
    "citable_ids_at_export": [
      "K001",
      "K003",
      "K004",
      "K006",
      "K014",
      "K015",
      "K016",
      "K017",
      "K019",
      "K022",
      "K024",
      "K027",
      "K028",
      "K029",
      "K031"
    ],
    "citable_summary_at_export": {
      "citable": 15,
      "need_check": 15,
      "not_citable": 0
    },
    "counts": {
      "knowledge": 36,
      "relations": 237
    },
    "note": "本文件由脚本生成，请勿手改；更新图谱数据后运行 npm run sync:qa。"
  },
  "knowledge": [
    {
      "id": "K001",
      "title": "六大茶类是按什么分的",
      "category": "tea",
      "theme": "茶底辨识",
      "status": "published",
      "conclusion": "按 GB/T 30766—2014，茶叶依加工工艺与发酵程度分为绿茶、白茶、黄茶、青茶（乌龙）、红茶、黑茶六大基础茶类；发酵指茶多酚酶促氧化，并非微生物发酵（仅黑茶后发酵有微生物参与）。",
      "scope": {
        "applies_to": "六大基础茶类的分类认知；选茶时判断茶底属性",
        "conditions": "分类依据为现行国标工艺 / 发酵程度；同一片鲜叶可用不同工艺做成不同茶",
        "excludes": "不适用于再加工茶（如花茶）的细分；不按茶树树种划分"
      },
      "source": "《茶叶分类》GB/T 30766—2014；陈宗懋主编《中国茶经》",
      "source_ids": [
        "S01",
        "S02"
      ],
      "locator": "[S01] GB/T 30766—2014《茶叶分类》六大茶类定义条款；在线核验：中国海关 https://chinacustoms.gmcmonline.com/202501/c/20657.shtml ；四川省市场监管局 https://scjgj.sc.gov.cn/scsjgj/c104538/2021/9/7/43fc0b2dbcb54f16a3056282e1abe5c7.shtml ；开封市质检中心 http://kfjczx.cn/sjlw/2024-04-16/630.html；\n[S02] 陈宗懋主编《中国茶经》，章节 / 页码待补（纸质书，无权威在线全文）",
      "locator_status": "verified",
      "excerpt": "国家标准 GB/T 30766—2014《茶叶分类》按加工工艺和产品品质特征，把茶叶分为绿茶、白茶、黄茶、青茶（乌龙茶）、红茶、黑茶六大基础茶类。",
      "related_recipe_ids": [],
      "version": "v1.0",
      "status_reason": ""
    },
    {
      "id": "K002",
      "title": "绿茶为什么常用八十度左右的水",
      "category": "tea",
      "theme": "冲泡方法",
      "status": "published",
      "conclusion": "细嫩绿茶（龙井、碧螺春类）用 75–85℃，叶片较厚的 85–90℃；绿茶一般泡 2–3 分钟出汤。控水温主要为口感，不是营养必需。",
      "scope": {
        "applies_to": "不发酵的绿茶居家冲泡",
        "conditions": "水温越高茶多酚/咖啡因溶出越快、苦涩越重；无温度计时沸水开盖放 2–3 分钟约 80℃",
        "excludes": "不适用于乌龙、红茶、黑茶等发酵茶；不主张高温「泡出营养」"
      },
      "source": "陈宗懋主编《中国茶经》；《中国食物成分表》第 6 版",
      "source_ids": [
        "S02",
        "S09"
      ],
      "locator": "[S02] 陈宗懋主编《中国茶经》，章节 / 页码待补（纸质书，无权威在线全文）；\n[S09] 《中国食物成分表》第 6 版，页码待补（纸质书）",
      "locator_status": "partial",
      "excerpt": "细嫩的绿茶（龙井、碧螺春这类）用七十五到八十五度比较合适；叶片较厚的可以到八十五到九十度。",
      "related_recipe_ids": [],
      "version": "v1.0",
      "status_reason": ""
    },
    {
      "id": "K003",
      "title": "红茶和绿茶到底差在哪",
      "category": "tea",
      "theme": "茶底辨识",
      "status": "published",
      "conclusion": "红绿茶差别在工艺不在树种：绿茶杀青灭活酶、茶多酚原样保留；红茶萎凋揉捻后发酵，茶多酚氧化成茶黄素、茶红素，汤色转红、涩味下降。两者咖啡因差别不大。",
      "scope": {
        "applies_to": "对比绿茶与红茶的工艺、汤色与口感成因",
        "conditions": "胃敏感者觉得红茶舒服，是茶多酚减少而非咖啡因减少",
        "excludes": "不得写成「红茶不含咖啡因」；绿茶不耐存放、红茶黑茶相对稳定属存放差异"
      },
      "source": "《茶叶分类》GB/T 30766—2014；陈宗懋主编《中国茶经》",
      "source_ids": [
        "S01",
        "S02"
      ],
      "locator": "[S01] GB/T 30766—2014《茶叶分类》六大茶类定义条款；在线核验：中国海关 https://chinacustoms.gmcmonline.com/202501/c/20657.shtml ；四川省市场监管局 https://scjgj.sc.gov.cn/scsjgj/c104538/2021/9/7/43fc0b2dbcb54f16a3056282e1abe5c7.shtml ；开封市质检中心 http://kfjczx.cn/sjlw/2024-04-16/630.html；\n[S02] 陈宗懋主编《中国茶经》，章节 / 页码待补（纸质书，无权威在线全文）",
      "locator_status": "verified",
      "excerpt": "两者的咖啡因含量差别其实不大，红茶并不比绿茶“温和”多少。",
      "related_recipe_ids": [],
      "version": "v1.0",
      "status_reason": ""
    },
    {
      "id": "K004",
      "title": "一杯茶里到底有多少咖啡因",
      "category": "tea",
      "theme": "冲泡方法",
      "status": "published",
      "conclusion": "200ml 淡绿茶约 20–40mg、红茶约 40–60mg；按 EFSA 2015 意见，健康成人单次≤200mg、全天≤400mg，孕哺≤200mg，限量为全部来源（咖啡/茶/可乐/巧克力）总量。",
      "scope": {
        "applies_to": "日常饮茶的咖啡因量级与安全限量参考",
        "conditions": "含量随茶类、投茶量、水温、浸泡时间变化，数字仅为量级参考",
        "excludes": "不适用于个体耐受差异判断；不构成医疗建议；敏感者下午 3 点后避免含咖啡因茶"
      },
      "source": "EFSA《咖啡因安全性科学意见》（2015）；《中国食物成分表》第 6 版",
      "source_ids": [
        "S06",
        "S09"
      ],
      "locator": "[S06] EFSA Scientific Opinion on the safety of caffeine (2015)：健康成人单次≤200mg、全天≤400mg，孕哺≤200mg；在线核验：科普中国 https://www.kepuchina.cn/article/articleinfo?ar_id=767104&business_type=100 ；上海市嘉定区食药检 http://jls.jiading.cn/syaq/content_951937；\n[S09] 《中国食物成分表》第 6 版，页码待补（纸质书）\n[S06·在线核验] 原文可查（EFSA 官方通俗版）：https://www.efsa.europa.eu/sites/default/files/corporate_publications/files/efsaexplainscaffeine150527.pdf ；科学意见全文：https://www.efsa.europa.eu/sites/default/files/consultation/150115.pdf",
      "locator_status": "verified",
      "excerpt": "健康成人单次摄入不超过二百毫克、全天不超过四百毫克，不引起安全担忧；孕妇和哺乳期妇女全天不超过二百毫克。",
      "related_recipe_ids": [],
      "version": "v1.0",
      "status_reason": ""
    },
    {
      "id": "K005",
      "title": "隔夜茶到底能不能喝",
      "category": "tea",
      "theme": "茶底辨识",
      "status": "published",
      "conclusion": "泡好的茶建议 2 小时内喝完；室温久放细菌繁殖、茶汤氧化变浑；「隔夜茶致癌」无可靠证据。喝不完连叶冷藏，次日可喝但风味大损；冷泡冰箱≤24h。",
      "scope": {
        "applies_to": "茶汤存放与食品安全判断",
        "conditions": "室温放置越久菌落总数越高，夏季更明显；对嘴饮用会加速变质",
        "excludes": "不得宣传「隔夜茶致癌」；风味问题不等同安全问题"
      },
      "source": "陈宗懋主编《中国茶经》",
      "source_ids": [
        "S02"
      ],
      "locator": "[S02] 陈宗懋主编《中国茶经》，章节 / 页码待补（纸质书，无权威在线全文）",
      "locator_status": "partial",
      "excerpt": "“隔夜茶致癌”，目前没有可靠证据支持。茶汤里的亚硝酸盐含量远低于饮用水和加工肉制品的限量。",
      "related_recipe_ids": [],
      "version": "v1.0",
      "status_reason": ""
    },
    {
      "id": "K006",
      "title": "药食同源名单里到底有多少种",
      "category": "tea",
      "theme": "配料比较",
      "status": "published",
      "conclusion": "「既是食品又是中药材」为法定目录，2002 年 87 种 + 2019 第 8 号 6 种 + 2023 第 9 号 9 种 + 2024 第 4 号 4 种，累计 106 种；目录只证明可食用，不证明功效。",
      "scope": {
        "applies_to": "判断配方原料能否用于养生茶包的合规边界",
        "conditions": "依据《食品安全法》第三十八条；2019 批 6 种仅限香辛料调味品，不能当代用茶主原料",
        "excludes": "目录内不等于有功效；玫瑰、桂花等属普通食品原料，不能称药食同源"
      },
      "source": "《按照传统既是食品又是中药材的物质目录》（2002 年 87 种；2019 年第 8 号公告 6 种；2023 年第 9 号公告 9 种；2024 年第 4 号公告 4 种，累计 106 种）；《中华人民共和国食品安全法》第三十八条",
      "source_ids": [
        "S04",
        "S03"
      ],
      "locator": "[S04] 国家卫健委《按照传统既是食品又是中药材的物质目录》：2002 年 87 种 + 2019 第 8 号 6 种 + 2023 第 9 号 9 种 + 2024 第 4 号 4 种；2024 第 4 号公告 https://www.nhc.gov.cn/wjw/c100175/202408/15135932f4a34553b1bd88b203282ecb.shtml；\n[S03] 《中华人民共和国药典》2020 年版，页码待补（纸质药典）",
      "locator_status": "verified",
      "excerpt": "四批相加，共 106 种。",
      "related_recipe_ids": [],
      "version": "v1.0",
      "status_reason": ""
    },
    {
      "id": "K007",
      "title": "生姜红枣茶",
      "category": "recipe",
      "theme": "配料比较",
      "status": "published",
      "conclusion": "生姜 3 片约 5g、红枣 3 颗去核、水 500ml 煮 10 分钟，可少量红糖调味；属饮食调理，不替代感冒药或就医。",
      "scope": {
        "applies_to": "受寒后暖身的日常配方参考",
        "conditions": "姜、枣均在 2002 首批药食同源目录内",
        "excludes": "口干、咽痛、口腔溃疡、便秘、易长痘者不宜；睡前不建议；糖尿病人不加红糖并计入碳水"
      },
      "source": "国家卫健委《既是食品又是中药材的物质目录》；《中华人民共和国药典》2020 年版",
      "source_ids": [
        "S03",
        "S04"
      ],
      "locator": "[S03] 《中华人民共和国药典》2020 年版，页码待补（纸质药典）；\n[S04] 国家卫健委《按照传统既是食品又是中药材的物质目录》：2002 年 87 种 + 2019 第 8 号 6 种 + 2023 第 9 号 9 种 + 2024 第 4 号 4 种；2024 第 4 号公告 https://www.nhc.gov.cn/wjw/c100175/202408/15135932f4a34553b1bd88b203282ecb.shtml",
      "locator_status": "partial",
      "excerpt": "生姜三片（约五克）、红枣三颗（去核）、水五百毫升。做法：冷水下锅，煮沸后转小火十分钟。",
      "related_recipe_ids": [],
      "version": "v1.0",
      "status_reason": ""
    },
    {
      "id": "K008",
      "title": "桂圆枸杞茶",
      "category": "recipe",
      "theme": "配料比较",
      "status": "published",
      "conclusion": "桂圆肉 5 颗、枸杞 10 粒、水 400ml 约 80℃ 焖 5 分钟；可作含糖饮料替代，但桂圆含糖 60%+，一杯约十几克糖，需计入当日碳水。",
      "scope": {
        "applies_to": "天然甜味饮品替代奶茶的配方参考",
        "conditions": "桂圆、枸杞均在首批目录内；「补气血」为中医语境，现代营养学无对应指标",
        "excludes": "不能宣称补血；感冒发热、咽痛、口腔溃疡期间及体质偏热者少喝；血糖偏高者计碳水"
      },
      "source": "国家卫健委《既是食品又是中药材的物质目录》；《中国食物成分表》第 6 版",
      "source_ids": [
        "S04",
        "S09"
      ],
      "locator": "[S04] 国家卫健委《按照传统既是食品又是中药材的物质目录》：2002 年 87 种 + 2019 第 8 号 6 种 + 2023 第 9 号 9 种 + 2024 第 4 号 4 种；2024 第 4 号公告 https://www.nhc.gov.cn/wjw/c100175/202408/15135932f4a34553b1bd88b203282ecb.shtml；\n[S09] 《中国食物成分表》第 6 版，页码待补（纸质书）",
      "locator_status": "partial",
      "excerpt": "桂圆肉是干制品，含糖量在百分之六十以上，五颗大约八到十克糖；枸杞也含糖。",
      "related_recipe_ids": [],
      "version": "v1.0",
      "status_reason": ""
    },
    {
      "id": "K009",
      "title": "菊花决明子茶",
      "category": "recipe",
      "theme": "配料比较",
      "status": "published",
      "conclusion": "杭白菊 5 朵、炒决明子 3g，沸水冲泡 5 分钟；决明子含蒽醌类，脾虚易腹泻者与孕妇不宜，不建议天天大量当水喝。",
      "scope": {
        "applies_to": "长时间看屏幕后的补水与舒缓配方参考",
        "conditions": "菊花、决明子在首批目录内；建议用炒制决明子以减肠胃刺激",
        "excludes": "不能宣称明目/护眼；眼干持续一周以上或伴视力下降、眼痛畏光应就医"
      },
      "source": "《中华人民共和国药典》2020 年版；国家卫健委《既是食品又是中药材的物质目录》",
      "source_ids": [
        "S03",
        "S04"
      ],
      "locator": "[S03] 《中华人民共和国药典》2020 年版，页码待补（纸质药典）；\n[S04] 国家卫健委《按照传统既是食品又是中药材的物质目录》：2002 年 87 种 + 2019 第 8 号 6 种 + 2023 第 9 号 9 种 + 2024 第 4 号 4 种；2024 第 4 号公告 https://www.nhc.gov.cn/wjw/c100175/202408/15135932f4a34553b1bd88b203282ecb.shtml",
      "locator_status": "partial",
      "excerpt": "决明子含蒽醌类成分，有通便作用。脾虚容易腹泻的人、孕妇不建议喝。",
      "related_recipe_ids": [],
      "version": "v1.0",
      "status_reason": ""
    },
    {
      "id": "K010",
      "title": "陈皮普洱茶",
      "category": "recipe",
      "theme": "配料比较",
      "status": "published",
      "conclusion": "陈皮 2g、熟普洱 5g，100℃ 冲泡，第一泡快速洗茶倒掉；饭后隔 30 分钟再喝，以免茶多酚影响非血红素铁吸收。",
      "scope": {
        "applies_to": "饭后解腻的含茶配方参考",
        "conditions": "橘皮在目录内；熟普为后发酵黑茶，涩味低、对胃刺激较小；不可用鲜橘皮代替陈皮",
        "excludes": "反流性食管炎、胃酸过多者少喝浓茶；失眠者睡前不喝；熟普仍含咖啡因"
      },
      "source": "《茶叶分类》GB/T 30766—2014；国家卫健委《既是食品又是中药材的物质目录》；《中国居民膳食指南（2022）》",
      "source_ids": [
        "S01",
        "S04",
        "S05"
      ],
      "locator": "[S01] GB/T 30766—2014《茶叶分类》六大茶类定义条款；在线核验：中国海关 https://chinacustoms.gmcmonline.com/202501/c/20657.shtml ；四川省市场监管局 https://scjgj.sc.gov.cn/scsjgj/c104538/2021/9/7/43fc0b2dbcb54f16a3056282e1abe5c7.shtml ；开封市质检中心 http://kfjczx.cn/sjlw/2024-04-16/630.html；\n[S04] 国家卫健委《按照传统既是食品又是中药材的物质目录》：2002 年 87 种 + 2019 第 8 号 6 种 + 2023 第 9 号 9 种 + 2024 第 4 号 4 种；2024 第 4 号公告 https://www.nhc.gov.cn/wjw/c100175/202408/15135932f4a34553b1bd88b203282ecb.shtml；\n[S05] 《中国居民膳食指南（2022）》，人民卫生出版社，章节 / 页码待补\n[S05·在线核验] 原文可查（中国营养学会·中国居民膳食指南官网，准则五/六）：http://dg.cnsoc.org/article/04/J4-AsD_DR3OLQMnHG0-jZA.html",
      "locator_status": "partial",
      "excerpt": "饭后立刻大量喝茶，茶多酚会和非血红素铁结合，影响铁吸收。建议饭后三十分钟再喝。",
      "related_recipe_ids": [],
      "version": "v1.0",
      "status_reason": ""
    },
    {
      "id": "K011",
      "title": "山楂荷叶茶",
      "category": "recipe",
      "theme": "配料比较",
      "status": "published",
      "conclusion": "干山楂 3 片、干荷叶 2g、水 500ml 煮 8 分钟；不能刮油减脂，体重管理核心是能量平衡；孕妇不建议。",
      "scope": {
        "applies_to": "饭后助消化的体感配方参考",
        "conditions": "山楂、荷叶在首批目录内；山楂有机酸促进胃酸分泌",
        "excludes": "不得宣称减脂/刮油；空腹或胃酸多者易反酸；孕妇回避；不靠减肥茶替代饮食与运动控制"
      },
      "source": "国家卫健委《既是食品又是中药材的物质目录》；《中国居民膳食指南（2022）》",
      "source_ids": [
        "S04",
        "S05"
      ],
      "locator": "[S04] 国家卫健委《按照传统既是食品又是中药材的物质目录》：2002 年 87 种 + 2019 第 8 号 6 种 + 2023 第 9 号 9 种 + 2024 第 4 号 4 种；2024 第 4 号公告 https://www.nhc.gov.cn/wjw/c100175/202408/15135932f4a34553b1bd88b203282ecb.shtml；\n[S05] 《中国居民膳食指南（2022）》，人民卫生出版社，章节 / 页码待补\n[S05·在线核验] 原文可查（中国营养学会·中国居民膳食指南官网，准则五/六）：http://dg.cnsoc.org/article/04/J4-AsD_DR3OLQMnHG0-jZA.html",
      "locator_status": "partial",
      "excerpt": "目前没有可靠证据表明喝山楂荷叶茶能减少体脂。",
      "related_recipe_ids": [],
      "version": "v1.0",
      "status_reason": ""
    },
    {
      "id": "K012",
      "title": "山药莲子芡实粥",
      "category": "recipe",
      "theme": "配料比较",
      "status": "returned",
      "conclusion": "粳米 50g、鲜山药 80g、莲子（去心）15g、芡实 15g、红枣 3 枚、生姜 2 片；粥升糖较快，血糖偏高者不宜天天当主食，不加糖。",
      "scope": {
        "applies_to": "温和主食类配方参考",
        "conditions": "山药、莲子、芡实、枣、姜在首批目录，粳米为普通粮食；芡实提前泡 2 小时、莲子去心",
        "excludes": "不能宣称调理脾胃；血糖偏高者控制煮烂程度与频次；不加冰糖"
      },
      "source": "《按照传统既是食品又是中药材的物质目录》；《中国居民膳食指南（2022）》；《药膳学》贵州中医药大学公开课",
      "source_ids": [
        "S04",
        "S05",
        "V13"
      ],
      "locator": "[S04] 国家卫健委《按照传统既是食品又是中药材的物质目录》：2002 年 87 种 + 2019 第 8 号 6 种 + 2023 第 9 号 9 种 + 2024 第 4 号 4 种；2024 第 4 号公告 https://www.nhc.gov.cn/wjw/c100175/202408/15135932f4a34553b1bd88b203282ecb.shtml；\n[S05] 《中国居民膳食指南（2022）》，人民卫生出版社，章节 / 页码待补；\n[V13] 《药膳学》贵州中医药大学公开课，未找到权威在线出处，待替换或降级",
      "locator_status": "missing",
      "excerpt": "这六味的身份很干净：山药、莲子、芡实、枣、姜都在 2002 年那批 87 种里，粳米是普通粮食。",
      "related_recipe_ids": [],
      "version": "v0.1",
      "status_reason": "挂 V13（《药膳学》贵州中医药大学公开课）为 C 级，未找到权威在线出处，依据不完整；需替换为 A/B 级来源，或把依赖 V13 的表述隔离后重新进 pending 复核。"
    },
    {
      "id": "K013",
      "title": "节气茶怎么搭（以春分为例）",
      "category": "recipe",
      "theme": "配料比较",
      "status": "returned",
      "conclusion": "春分四款搭配结构为「果 + 花 + 茶底」：果调酸甜、花香给记忆点、茶底定浓淡；这是风味搭配逻辑，不是功效配伍。",
      "scope": {
        "applies_to": "养生茶风味组合的搭配思路参考",
        "conditions": "茶底选不同发酵度以区分口感；原料需区分药食同源与普通食品身份",
        "excludes": "「增强免疫、对抗炎症」等话术不可沿用；不得按功效配伍宣传；详情页给风味标签而非功效标签"
      },
      "source": "《茶叶分类》GB/T 30766—2014；《按照传统既是食品又是中药材的物质目录》；二十四节气茶（茶学科普）",
      "source_ids": [
        "S01",
        "S04",
        "V12"
      ],
      "locator": "[S01] GB/T 30766—2014《茶叶分类》六大茶类定义条款；在线核验：中国海关 https://chinacustoms.gmcmonline.com/202501/c/20657.shtml ；四川省市场监管局 https://scjgj.sc.gov.cn/scsjgj/c104538/2021/9/7/43fc0b2dbcb54f16a3056282e1abe5c7.shtml ；开封市质检中心 http://kfjczx.cn/sjlw/2024-04-16/630.html；\n[S04] 国家卫健委《按照传统既是食品又是中药材的物质目录》：2002 年 87 种 + 2019 第 8 号 6 种 + 2023 第 9 号 9 种 + 2024 第 4 号 4 种；2024 第 4 号公告 https://www.nhc.gov.cn/wjw/c100175/202408/15135932f4a34553b1bd88b203282ecb.shtml；\n[V12] 二十四节气茶（茶学科普视频），未找到权威在线出处，待替换或降级",
      "locator_status": "missing",
      "excerpt": "共同点在于各司其职——果类提供酸甜，花类提供香气，茶底决定浓淡。",
      "related_recipe_ids": [],
      "version": "v0.1",
      "status_reason": "挂 V12（二十四节气茶科普视频）为 C 级，未找到权威在线出处；需替换可靠来源或隔离 V12 相关表述后重进 pending。"
    },
    {
      "id": "K014",
      "title": "熬夜之后喝什么",
      "category": "scene",
      "theme": "其他（场景）",
      "status": "published",
      "conclusion": "熬夜后应以温水、淡茶补水分，投茶量减半；不靠浓茶硬撑，咖啡因全天总量不超过 EFSA 限量。",
      "scope": {
        "applies_to": "熬夜次日的饮品选择",
        "conditions": "空腹不喝浓茶；咖啡因半衰期约 5 小时，晚间更难入睡",
        "excludes": "不出现「熬夜党必备」「护肝茶」等暗示；心悸、胸闷、持续头晕应就医"
      },
      "source": "《中国居民膳食指南（2022）》；EFSA《咖啡因安全性科学意见》（2015）",
      "source_ids": [
        "S05",
        "S06"
      ],
      "locator": "[S05] 《中国居民膳食指南（2022）》，人民卫生出版社，章节 / 页码待补；\n[S06] EFSA Scientific Opinion on the safety of caffeine (2015)：健康成人单次≤200mg、全天≤400mg，孕哺≤200mg；在线核验：科普中国 https://www.kepuchina.cn/article/articleinfo?ar_id=767104&business_type=100 ；上海市嘉定区食药检 http://jls.jiading.cn/syaq/content_951937\n[S05·在线核验] 原文可查（中国营养学会·中国居民膳食指南官网，准则五/六）：http://dg.cnsoc.org/article/04/J4-AsD_DR3OLQMnHG0-jZA.html\n[S06·在线核验] 原文可查（EFSA 官方通俗版）：https://www.efsa.europa.eu/sites/default/files/corporate_publications/files/efsaexplainscaffeine150527.pdf ；科学意见全文：https://www.efsa.europa.eu/sites/default/files/consultation/150115.pdf",
      "locator_status": "verified",
      "excerpt": "熬夜后用浓茶提神，本质是用咖啡因把疲劳信号盖住。",
      "related_recipe_ids": [],
      "version": "v1.0",
      "status_reason": ""
    },
    {
      "id": "K015",
      "title": "饭后想喝茶",
      "category": "scene",
      "theme": "其他（场景）",
      "status": "published",
      "conclusion": "饭后马上喝浓茶，多酚结合非血红素铁降低吸收率；健康人偶尔一次影响有限，贫血者、孕妇、素食者建议餐后 1 小时再喝且避免浓茶。",
      "scope": {
        "applies_to": "饭后饮茶时机与人群提示",
        "conditions": "对植物性食物非血红素铁影响更明显；服铁剂前后 1 小时不喝茶",
        "excludes": "不夸大对血红素铁的影响；不建议饭后大量饮茶稀释胃液"
      },
      "source": "《中国居民膳食指南（2022）》；《中国食物成分表》第 6 版",
      "source_ids": [
        "S05",
        "S09"
      ],
      "locator": "[S05] 《中国居民膳食指南（2022）》，人民卫生出版社，章节 / 页码待补；\n[S09] 《中国食物成分表》第 6 版，页码待补（纸质书）\n[S05·在线核验] 原文可查（中国营养学会·中国居民膳食指南官网，准则五/六）：http://dg.cnsoc.org/article/04/J4-AsD_DR3OLQMnHG0-jZA.html",
      "locator_status": "verified",
      "excerpt": "茶里的多酚类物质能与铁形成络合物，降低铁的吸收率。",
      "related_recipe_ids": [],
      "version": "v1.0",
      "status_reason": ""
    },
    {
      "id": "K016",
      "title": "睡前三小时",
      "category": "scene",
      "theme": "冲泡方法",
      "status": "published",
      "conclusion": "睡前 3 小时内不喝含咖啡因的茶；咖啡因半衰期约 5 小时，单次约 100mg 接近入睡可影响入睡与深睡眠；不含咖啡因的花草茶可替代但控制量。",
      "scope": {
        "applies_to": "睡前饮品选择与咖啡因时点判断",
        "conditions": "个体半衰期 3–7 小时不等；睡前 1 小时大量饮水会夜尿打断睡眠",
        "excludes": "慢性失眠（每周 3 次以上、持续 3 个月）应就诊睡眠门诊/神内，不靠安神茶"
      },
      "source": "EFSA《咖啡因安全性科学意见》（2015）；《中国成人失眠诊断与治疗指南（2017 版）》",
      "source_ids": [
        "S06",
        "S07"
      ],
      "locator": "[S06] EFSA Scientific Opinion on the safety of caffeine (2015)：健康成人单次≤200mg、全天≤400mg，孕哺≤200mg；在线核验：科普中国 https://www.kepuchina.cn/article/articleinfo?ar_id=767104&business_type=100 ；上海市嘉定区食药检 http://jls.jiading.cn/syaq/content_951937；\n[S07] 《中国成人失眠诊断与治疗指南（2017 版）》，中华神经科杂志 2018 年第 51 卷第 5 期，页码待补\n[S06·在线核验] 原文可查（EFSA 官方通俗版）：https://www.efsa.europa.eu/sites/default/files/corporate_publications/files/efsaexplainscaffeine150527.pdf ；科学意见全文：https://www.efsa.europa.eu/sites/default/files/consultation/150115.pdf\n[S07·在线核验] 原文可查（指南 PDF）：http://medi-guide.meditool.cn/guidepdf/CFE79ADA-9BE3-5B44-0ED7-77608D9BD3EA.pdf ；中华神经科杂志 2018;51(5):324-335",
      "locator_status": "verified",
      "excerpt": "咖啡因的半衰期大约五小时，个体差异很大，从三小时到七小时都有。",
      "related_recipe_ids": [],
      "version": "v1.0",
      "status_reason": ""
    },
    {
      "id": "K017",
      "title": "办公室久坐",
      "category": "scene",
      "theme": "其他（场景）",
      "status": "published",
      "conclusion": "成年男性每日饮水约 1700ml、女性约 1500ml；茶可占一部分但白水应过半，浓茶利尿反而增加水分流失；久坐关键是起身活动。",
      "scope": {
        "applies_to": "办公场景饮水量与淡茶建议",
        "conditions": "以尿液浅黄色判断补水是否充足；空腹大量浓茶易致胃部不适、心慌",
        "excludes": "不用茶完全替代白水；久坐问题不靠换茶解决"
      },
      "source": "《中国居民膳食指南（2022）》；EFSA《咖啡因安全性科学意见》（2015）",
      "source_ids": [
        "S05",
        "S06"
      ],
      "locator": "[S05] 《中国居民膳食指南（2022）》，人民卫生出版社，章节 / 页码待补；\n[S06] EFSA Scientific Opinion on the safety of caffeine (2015)：健康成人单次≤200mg、全天≤400mg，孕哺≤200mg；在线核验：科普中国 https://www.kepuchina.cn/article/articleinfo?ar_id=767104&business_type=100 ；上海市嘉定区食药检 http://jls.jiading.cn/syaq/content_951937\n[S05·在线核验] 原文可查（中国营养学会·中国居民膳食指南官网，准则五/六）：http://dg.cnsoc.org/article/04/J4-AsD_DR3OLQMnHG0-jZA.html\n[S06·在线核验] 原文可查（EFSA 官方通俗版）：https://www.efsa.europa.eu/sites/default/files/corporate_publications/files/efsaexplainscaffeine150527.pdf ；科学意见全文：https://www.efsa.europa.eu/sites/default/files/consultation/150115.pdf",
      "locator_status": "verified",
      "excerpt": "《中国居民膳食指南（2022）》建议，成年男性每日饮水一千七百毫升，女性一千五百毫升。",
      "related_recipe_ids": [],
      "version": "v1.0",
      "status_reason": ""
    },
    {
      "id": "K018",
      "title": "喝茶能减肥",
      "category": "myth",
      "theme": "其他（辟谣）",
      "status": "published",
      "conclusion": "茶对能量代谢影响很小，靠喝茶减重可忽略；减肥茶多靠番泻叶等刺激性泻药减水分，停用反弹；核心是能量平衡（少摄入 + 多活动）。",
      "scope": {
        "applies_to": "纠正「喝茶燃脂/减肥」认知",
        "conditions": "EGCG 人体试验结果不一致、效应量小，且多用高浓度提取物而非日常泡茶",
        "excludes": "茶的价值是替代含糖饮料；BMI≥24 或腰围超标应咨询营养科/内分泌科"
      },
      "source": "《中国居民膳食指南（2022）》；《中国食物成分表》第 6 版",
      "source_ids": [
        "S05",
        "S09"
      ],
      "locator": "[S05] 《中国居民膳食指南（2022）》，人民卫生出版社，章节 / 页码待补；\n[S09] 《中国食物成分表》第 6 版，页码待补（纸质书）\n[S05·在线核验] 原文可查（中国营养学会·中国居民膳食指南官网，准则五/六）：http://dg.cnsoc.org/article/04/J4-AsD_DR3OLQMnHG0-jZA.html",
      "locator_status": "partial",
      "excerpt": "体重管理的核心是能量平衡：每天摄入的能量小于消耗的能量。",
      "related_recipe_ids": [],
      "version": "v1.0",
      "status_reason": ""
    },
    {
      "id": "K019",
      "title": "浓茶解酒",
      "category": "myth",
      "theme": "其他（辟谣）",
      "status": "published",
      "conclusion": "咖啡因不参与酒精代谢，不能加快酒精清除；浓茶叠加酒精刺激胃黏膜、加快心率，「清醒的醉酒」最危险。",
      "scope": {
        "applies_to": "酒后饮品选择与风险提示",
        "conditions": "酒精经乙醇脱氢酶/乙醛脱氢酶分解，咖啡因是中枢兴奋、酒精是抑制",
        "excludes": "醉酒后应补水休息、侧卧防误吸；意识不清、呕吐不止、呼吸缓慢须立即送医"
      },
      "source": "《中国居民膳食指南（2022）》；EFSA《咖啡因安全性科学意见》（2015）",
      "source_ids": [
        "S05",
        "S06"
      ],
      "locator": "[S05] 《中国居民膳食指南（2022）》，人民卫生出版社，章节 / 页码待补；\n[S06] EFSA Scientific Opinion on the safety of caffeine (2015)：健康成人单次≤200mg、全天≤400mg，孕哺≤200mg；在线核验：科普中国 https://www.kepuchina.cn/article/articleinfo?ar_id=767104&business_type=100 ；上海市嘉定区食药检 http://jls.jiading.cn/syaq/content_951937\n[S05·在线核验] 原文可查（中国营养学会·中国居民膳食指南官网，准则五/六）：http://dg.cnsoc.org/article/04/J4-AsD_DR3OLQMnHG0-jZA.html\n[S06·在线核验] 原文可查（EFSA 官方通俗版）：https://www.efsa.europa.eu/sites/default/files/corporate_publications/files/efsaexplainscaffeine150527.pdf ；科学意见全文：https://www.efsa.europa.eu/sites/default/files/consultation/150115.pdf",
      "locator_status": "verified",
      "excerpt": "咖啡因不参与这个过程的任何一步，不会加快酒精清除速度。",
      "related_recipe_ids": [],
      "version": "v1.0",
      "status_reason": ""
    },
    {
      "id": "K020",
      "title": "茶越浓越养生",
      "category": "myth",
      "theme": "其他（辟谣）",
      "status": "published",
      "conclusion": "投茶量大、浸泡久使咖啡因与茶多酚倍增，易心悸、手抖、胃灼热、头晕、失眠（茶醉）；参考比例 1–1.5g/100ml，200ml 杯放 2–3g，泡 2–3 分钟出汤，绿茶再淡些。",
      "scope": {
        "applies_to": "日常饮茶浓度与投茶量参考",
        "conditions": "茶醉本质是咖啡因过量 + 血糖偏低；空腹更明显",
        "excludes": "养生不来自浓度；规律作息、均衡饮食、适量运动作用更大"
      },
      "source": "陈宗懋主编《中国茶经》；《中国居民膳食指南（2022）》；EFSA《咖啡因安全性科学意见》（2015）",
      "source_ids": [
        "S02",
        "S05",
        "S06"
      ],
      "locator": "[S02] 陈宗懋主编《中国茶经》，章节 / 页码待补（纸质书，无权威在线全文）；\n[S05] 《中国居民膳食指南（2022）》，人民卫生出版社，章节 / 页码待补；\n[S06] EFSA Scientific Opinion on the safety of caffeine (2015)：健康成人单次≤200mg、全天≤400mg，孕哺≤200mg；在线核验：科普中国 https://www.kepuchina.cn/article/articleinfo?ar_id=767104&business_type=100 ；上海市嘉定区食药检 http://jls.jiading.cn/syaq/content_951937\n[S05·在线核验] 原文可查（中国营养学会·中国居民膳食指南官网，准则五/六）：http://dg.cnsoc.org/article/04/J4-AsD_DR3OLQMnHG0-jZA.html\n[S06·在线核验] 原文可查（EFSA 官方通俗版）：https://www.efsa.europa.eu/sites/default/files/corporate_publications/files/efsaexplainscaffeine150527.pdf ；科学意见全文：https://www.efsa.europa.eu/sites/default/files/consultation/150115.pdf",
      "locator_status": "partial",
      "excerpt": "每一百毫升水投茶一到一点五克，也就是二百毫升的杯子放两三克，大约一平茶匙。",
      "related_recipe_ids": [],
      "version": "v1.0",
      "status_reason": ""
    },
    {
      "id": "K021",
      "title": "中药奶茶算不算养生",
      "category": "myth",
      "theme": "配料比较",
      "status": "pending",
      "conclusion": "加一味药材的奶茶本质仍是含糖饮料；目录只回答原料身份、不回答功效；全糖奶茶添加糖常超每日建议上限。",
      "scope": {
        "applies_to": "判断「中药奶茶」类产品的定位",
        "conditions": "药食同源在食品中用量受传统食用量限制，一杯仅几克，距有效剂量很远",
        "excludes": "不得把原料身份背书为功效；甜饮与无糖茶包应分开定位"
      },
      "source": "《中国居民膳食指南（2022）》；《按照传统既是食品又是中药材的物质目录》",
      "source_ids": [
        "S05",
        "S04",
        "V14"
      ],
      "locator": "[S05] 《中国居民膳食指南（2022）》，人民卫生出版社，章节 / 页码待补；\n[S04] 国家卫健委《按照传统既是食品又是中药材的物质目录》：2002 年 87 种 + 2019 第 8 号 6 种 + 2023 第 9 号 9 种 + 2024 第 4 号 4 种；2024 第 4 号公告 https://www.nhc.gov.cn/wjw/c100175/202408/15135932f4a34553b1bd88b203282ecb.shtml；\n[V14] 编号待确认，未找到权威出处，待处置",
      "locator_status": "missing",
      "excerpt": "“药食同源”回答的是原料身份，不是功效。",
      "related_recipe_ids": [],
      "version": "v0.1",
      "status_reason": "状态 pending 待复核；另挂 V14（C 级，编号待确认、无权威出处），依据未闭合。作为「未审核不展示」演示反例，复核通过前不可对外引用。"
    },
    {
      "id": "K022",
      "title": "失眠",
      "category": "symptom",
      "theme": "其他（症状科普）",
      "status": "published",
      "conclusion": "失眠指有合适睡眠机会与环境仍对睡眠时长/质量不满足并影响日间功能；慢性失眠为每周≥3 次、持续≥3 个月；首选治疗为 CBT-I，不是先吃药。",
      "scope": {
        "applies_to": "失眠症状的科普界定与就医提示",
        "conditions": "入睡潜伏>30 分钟、夜醒≥2 次、早醒、总睡眠<6.5h 伴日间障碍",
        "excludes": "安神茶/助眠茶证据不足，不替代治疗；持续 1 个月影响功能、伴情绪低落或打鼾呼吸暂停应就诊"
      },
      "source": "《中国成人失眠诊断与治疗指南（2017 版）》，中华神经科杂志 2018 年第 51 卷第 5 期",
      "source_ids": [
        "S07"
      ],
      "locator": "[S07] 《中国成人失眠诊断与治疗指南（2017 版）》，中华神经科杂志 2018 年第 51 卷第 5 期，页码待补\n[S07·在线核验] 原文可查（指南 PDF）：http://medi-guide.meditool.cn/guidepdf/CFE79ADA-9BE3-5B44-0ED7-77608D9BD3EA.pdf ；中华神经科杂志 2018;51(5):324-335",
      "locator_status": "verified",
      "excerpt": "按《中国成人失眠诊断与治疗指南（2017 版）》的定义，失眠是指……一种主观体验。",
      "related_recipe_ids": [],
      "version": "v1.0",
      "status_reason": ""
    },
    {
      "id": "K023",
      "title": "上火",
      "category": "symptom",
      "theme": "其他（症状科普）",
      "status": "published",
      "conclusion": "「上火」是中医/民间说法，对应口腔溃疡、咽痛、长痘、便秘等不同病因，现代医学无统一检验指标；降火茶不能通用。",
      "scope": {
        "applies_to": "拆解「上火」集合症状的成因与就医信号",
        "conditions": "各症状病因不同：创伤/压力/维缺乏、病毒感染、皮脂激素、膳食纤维饮水等",
        "excludes": "发热>38.5℃、溃疡两周不愈、咽痛伴吞咽/呼吸困难、牙龈出血不止、便血须就医；含糖凉茶反增糖摄入"
      },
      "source": "《中华人民共和国药典》2020 年版；《中国居民膳食指南（2022）》",
      "source_ids": [
        "S03",
        "S05"
      ],
      "locator": "[S03] 《中华人民共和国药典》2020 年版，页码待补（纸质药典）；\n[S05] 《中国居民膳食指南（2022）》，人民卫生出版社，章节 / 页码待补\n[S05·在线核验] 原文可查（中国营养学会·中国居民膳食指南官网，准则五/六）：http://dg.cnsoc.org/article/04/J4-AsD_DR3OLQMnHG0-jZA.html",
      "locator_status": "partial",
      "excerpt": "“上火”是中医和民间的说法，描述的是一组症状的集合。",
      "related_recipe_ids": [],
      "version": "v1.0",
      "status_reason": ""
    },
    {
      "id": "K024",
      "title": "胃胀",
      "category": "symptom",
      "theme": "其他（症状科普）",
      "status": "published",
      "conclusion": "饭后胀、打嗝、上腹发紧多与进食过快、过饱、高脂饮食、产气食物或乳糖不耐受有关；可细嚼慢咽、少食多餐、饭后散步。",
      "scope": {
        "applies_to": "餐后腹胀的自我调整与就医信号",
        "conditions": "薄荷、陈皮缓解腹胀为传统用法，效果因人而异",
        "excludes": "体重下降、黑便呕血、持续上腹痛>2 周、吞咽困难伴贫血须查消化内科；浓茶反刺激胃酸"
      },
      "source": "《中华人民共和国药典》2020 年版；《中国居民膳食指南（2022）》",
      "source_ids": [
        "S03",
        "S05"
      ],
      "locator": "[S03] 《中华人民共和国药典》2020 年版，页码待补（纸质药典）；\n[S05] 《中国居民膳食指南（2022）》，人民卫生出版社，章节 / 页码待补\n[S05·在线核验] 原文可查（中国营养学会·中国居民膳食指南官网，准则五/六）：http://dg.cnsoc.org/article/04/J4-AsD_DR3OLQMnHG0-jZA.html",
      "locator_status": "verified",
      "excerpt": "常见原因有几种：进食过快吞入空气；一次吃得太多，胃排空延迟。",
      "related_recipe_ids": [],
      "version": "v1.0",
      "status_reason": ""
    },
    {
      "id": "K025",
      "title": "手脚发凉",
      "category": "symptom",
      "theme": "其他（症状科普）",
      "status": "returned",
      "conclusion": "手脚发凉多与环境温度、衣物、末梢循环、久坐或情绪紧张有关；一侧持续发凉伴麻木/颜色改变，需排查雷诺现象、贫血、甲减、外周动脉供血不足。",
      "scope": {
        "applies_to": "手脚发凉的诱因拆解与就医提示",
        "conditions": "日常可保暖、避免久坐、温水泡手泡脚 10–15 分钟、保证热量与蛋白质",
        "excludes": "不靠温补茶处理病因；女性经期/孕期激素变化属常见诱因"
      },
      "source": "《中国实用内科杂志》雷诺现象诊治相关共识；《中国居民膳食指南（2022）》",
      "source_ids": [
        "S05"
      ],
      "locator": "[S05] 《中国居民膳食指南（2022）》，人民卫生出版社，章节 / 页码待补",
      "locator_status": "partial",
      "excerpt": "持续一侧手脚发凉、伴麻木、皮肤发白或发紫，要排查雷诺现象。",
      "related_recipe_ids": [],
      "version": "v0.1",
      "status_reason": "来源编号错配：正文引《中国实用内科杂志》雷诺现象诊治共识，但 source_ids 仅挂 S05（膳食指南），找不到可核验出处；需补登记正确来源编号或修正引用后重进 pending。"
    },
    {
      "id": "K026",
      "title": "咳嗽",
      "category": "symptom",
      "theme": "其他（症状科普）",
      "status": "returned",
      "conclusion": "咳嗽是呼吸道防御反射；<3 周急性、3–8 周亚急性、>8 周慢性；诱因含感冒恢复期、过敏/咳嗽变异性哮喘、鼻后滴漏、反流等。",
      "scope": {
        "applies_to": "咳嗽病程分类与日常护理、就医提示",
        "conditions": "多喝温水、室内湿度 50% 左右、睡前 2 小时不进食、戒烟避刺激",
        "excludes": "菊花/胖大海仅对轻度咽干短期舒缓，不治过敏/反流/哮喘；胸痛、呼吸困难、咯血、>3 周不缓解须呼吸科/耳鼻喉科就诊"
      },
      "source": "《咳嗽的诊断与治疗指南（2021）》，中华结核和呼吸杂志；《中国居民膳食指南（2022）》",
      "source_ids": [
        "S05",
        "S07"
      ],
      "locator": "[S05] 《中国居民膳食指南（2022）》，人民卫生出版社，章节 / 页码待补；\n[S07] 《中国成人失眠诊断与治疗指南（2017 版）》，中华神经科杂志 2018 年第 51 卷第 5 期，页码待补",
      "locator_status": "partial",
      "excerpt": "按病程分：少于 3 周为急性咳嗽，3—8 周为亚急性，超过 8 周为慢性咳嗽。",
      "related_recipe_ids": [],
      "version": "v0.1",
      "status_reason": "来源编号错配：正文引《咳嗽的诊断与治疗指南（2021）》，source_ids 却挂 S07（失眠指南）；需修正来源编号后重进 pending。"
    },
    {
      "id": "K027",
      "title": "气血不足",
      "category": "symptom",
      "theme": "其他（症状科普）",
      "status": "published",
      "conclusion": "「气血不足」为中医表述，现代医学常对应缺铁性贫血、甲减、慢性疲劳、睡眠不足或情绪低落；先查客观指标再谈调理。",
      "scope": {
        "applies_to": "拆解「气血虚」脸色差/乏力/头晕的可能病因",
        "conditions": "日常保证铁与蛋白质摄入、充足睡眠、规律作息；可在医生指导下补铁/复合维生素",
        "excludes": "不靠补血茶处理病因；脸色苍白、活动后心慌气短、不明原因体重变化、经期异常须内科查血常规/铁代谢/甲功"
      },
      "source": "《中华人民共和国药典》2020 年版；《中国居民膳食指南（2022）》",
      "source_ids": [
        "S03",
        "S05"
      ],
      "locator": "[S03] 《中华人民共和国药典》2020 年版，页码待补（纸质药典）；\n[S05] 《中国居民膳食指南（2022）》，人民卫生出版社，章节 / 页码待补\n[S05·在线核验] 原文可查（中国营养学会·中国居民膳食指南官网，准则五/六）：http://dg.cnsoc.org/article/04/J4-AsD_DR3OLQMnHG0-jZA.html",
      "locator_status": "verified",
      "excerpt": "在现代医学里，这些症状常常对应几种情况：缺铁性贫血……甲状腺功能减退……长期睡眠不足或慢性疲劳。",
      "related_recipe_ids": [],
      "version": "v1.0",
      "status_reason": ""
    },
    {
      "id": "K028",
      "title": "眼睛干涩",
      "category": "symptom",
      "theme": "其他（症状科普）",
      "status": "published",
      "conclusion": "眼干多由近距离用眼、眨眼减少、环境干燥、隐形眼镜或过敏引起；每用眼 40 分钟远眺 5 分钟、有意识多眨眼、湿度 40–60%。",
      "scope": {
        "applies_to": "屏幕族眼干的自我护理与就医信号",
        "conditions": "持续眼干畏光视力下降需排查干眼症、睑板腺功能障碍、干燥综合征",
        "excludes": "菊花茶/决明子茶无直接治疗作用，不靠喝茶明目；眼干>1 周不缓解或伴视力下降/眼痛畏光/眼红须眼科就诊"
      },
      "source": "《中华人民共和国药典》2020 年版；《中国居民膳食指南（2022）》",
      "source_ids": [
        "S03",
        "S05"
      ],
      "locator": "[S03] 《中华人民共和国药典》2020 年版，页码待补（纸质药典）；\n[S05] 《中国居民膳食指南（2022）》，人民卫生出版社，章节 / 页码待补\n[S05·在线核验] 原文可查（中国营养学会·中国居民膳食指南官网，准则五/六）：http://dg.cnsoc.org/article/04/J4-AsD_DR3OLQMnHG0-jZA.html",
      "locator_status": "verified",
      "excerpt": "菊花茶、决明子茶对眼睛没有直接治疗作用，靠喝茶“明目”不靠谱。",
      "related_recipe_ids": [],
      "version": "v1.0",
      "status_reason": ""
    },
    {
      "id": "K029",
      "title": "消化不良",
      "category": "symptom",
      "theme": "其他（症状科普）",
      "status": "published",
      "conclusion": "餐后上腹饱胀、嗳气、早饱多与进食过快、过油、过饱或压力有关；排除诱因后反复出现需排查幽门螺杆菌、慢性胃炎、反流、胆囊疾病。",
      "scope": {
        "applies_to": "消化不良的诱因拆解与自我调整",
        "conditions": "细嚼慢咽每餐 20 分钟以上、少食多餐、饭后散步 10–15 分钟、减少油腻辛辣产气食物",
        "excludes": "浓茶/咖啡刺激胃酸，饭后 1 小时内不喝；症状>2 周、体重下降、黑便呕血、吞咽困难须消化内科查胃镜/幽门螺杆菌"
      },
      "source": "《中华人民共和国药典》2020 年版；《中国居民膳食指南（2022）》",
      "source_ids": [
        "S03",
        "S05"
      ],
      "locator": "[S03] 《中华人民共和国药典》2020 年版，页码待补（纸质药典）；\n[S05] 《中国居民膳食指南（2022）》，人民卫生出版社，章节 / 页码待补\n[S05·在线核验] 原文可查（中国营养学会·中国居民膳食指南官网，准则五/六）：http://dg.cnsoc.org/article/04/J4-AsD_DR3OLQMnHG0-jZA.html",
      "locator_status": "verified",
      "excerpt": "如果上述诱因排除后仍反复出现，医学上称为“功能性消化不良”。",
      "related_recipe_ids": [],
      "version": "v1.0",
      "status_reason": ""
    },
    {
      "id": "K030",
      "title": "解腻",
      "category": "symptom",
      "theme": "其他（症状科普）",
      "status": "published",
      "conclusion": "「解腻」是餐后体感，本质为脂肪摄入过多、胃排空变慢；刮油茶不能把脂肪冲掉，脂肪进肚后即被消化吸收。",
      "scope": {
        "applies_to": "餐后油腻感的成因与处理",
        "conditions": "饭后散步 10–15 分钟、喝温水或淡茶、下一顿清淡、避免冰饮压油腻",
        "excludes": "反复上腹饱胀疼痛恶心、右上腹痛放射后背、体重下降须排查胆囊；不靠刮油/减肥茶"
      },
      "source": "《中国居民膳食指南（2022）》；《中华人民共和国药典》2020 年版",
      "source_ids": [
        "S05",
        "S03"
      ],
      "locator": "[S05] 《中国居民膳食指南（2022）》，人民卫生出版社，章节 / 页码待补；\n[S03] 《中华人民共和国药典》2020 年版，页码待补（纸质药典）\n[S05·在线核验] 原文可查（中国营养学会·中国居民膳食指南官网，准则五/六）：http://dg.cnsoc.org/article/04/J4-AsD_DR3OLQMnHG0-jZA.html",
      "locator_status": "partial",
      "excerpt": "脂肪一旦吃进肚子里，是被消化吸收的，不会被茶“冲掉”。",
      "related_recipe_ids": [],
      "version": "v1.0",
      "status_reason": ""
    },
    {
      "id": "K031",
      "title": "心慌心悸",
      "category": "symptom",
      "theme": "其他（症状科普）",
      "status": "published",
      "conclusion": "心跳快/重/节律乱多与咖啡因、熬夜、紧张、剧烈运动、低血糖或饮酒有关；排除诱因后反复发作需排查早搏、房颤、室上速及甲亢、贫血、电解质紊乱。",
      "scope": {
        "applies_to": "心悸诱因拆解与就医提示",
        "conditions": "减少浓茶/咖啡/能量饮料尤其下午后；规律睡眠；发作时坐下深呼吸并记录时间、时长、诱因",
        "excludes": "不靠安神/养心茶硬扛；伴胸痛、呼吸困难、头晕黑朦晕厥、持续>10 分钟、脉搏明显不齐须心内科查 24h 动态心电图"
      },
      "source": "《中华人民共和国药典》2020 年版；《中国居民膳食指南（2022）》",
      "source_ids": [
        "S03",
        "S05"
      ],
      "locator": "[S03] 《中华人民共和国药典》2020 年版，页码待补（纸质药典）；\n[S05] 《中国居民膳食指南（2022）》，人民卫生出版社，章节 / 页码待补\n[S05·在线核验] 原文可查（中国营养学会·中国居民膳食指南官网，准则五/六）：http://dg.cnsoc.org/article/04/J4-AsD_DR3OLQMnHG0-jZA.html",
      "locator_status": "verified",
      "excerpt": "如果上述诱因排除后仍反复发作，医学上要排查早搏、房颤、室上速等心律失常。",
      "related_recipe_ids": [],
      "version": "v1.0",
      "status_reason": ""
    },
    {
      "id": "K033",
      "title": "大红袍和铁观音是红茶吗",
      "category": "tea",
      "theme": "茶底辨识",
      "status": "published",
      "conclusion": "大红袍、铁观音都属于青茶（乌龙茶），半发酵，不是红茶也不是绿茶；分类只看加工工艺与发酵程度，不看名字里的颜色字。",
      "scope": {
        "applies_to": "常见名茶的类别判断（大红袍、铁观音、冻顶乌龙等青茶）",
        "conditions": "按 GB/T 30766—2014 以工艺与发酵程度分类：青茶为半发酵，核心工序含萎凋、做青、杀青、揉捻、干燥",
        "excludes": "不用于判断具体商品的真伪与等级；不适用于再加工茶（如花茶）"
      },
      "source": "《茶叶分类》GB/T 30766—2014；陈宗懋主编《中国茶经》",
      "source_ids": [
        "S01",
        "S02"
      ],
      "locator": "[S01] GB/T 30766—2014《茶叶分类》六大茶类定义条款（青茶＝半发酵）；在线核验：中国海关 https://chinacustoms.gmcmonline.com/202501/c/20657.shtml ；四川省市场监管局 https://scjgj.sc.gov.cn/scsjgj/c104538/2021/9/7/43fc0b2dbcb54f16a3056282e1abe5c7.shtml ；\n[S02] 陈宗懋主编《中国茶经》，乌龙茶加工工序章节 / 页码待补（纸质书，无权威在线全文）",
      "locator_status": "partial",
      "excerpt": "国家标准 GB/T 30766—2014《茶叶分类》按加工工艺和产品品质特征，把茶叶分为绿茶、白茶、黄茶、青茶（乌龙茶）、红茶、黑茶六大基础茶类；青茶为半发酵茶。",
      "related_recipe_ids": [],
      "version": "v1.0",
      "status_reason": ""
    },
    {
      "id": "K034",
      "title": "生普洱和熟普洱差在哪",
      "category": "tea",
      "theme": "茶底辨识",
      "status": "published",
      "conclusion": "熟普在晒青毛茶基础上加水渥堆、经微生物参与完成后发酵，归入黑茶，涩味低、对胃刺激小；生普没有渥堆，茶多酚保留多、刺激性强。生普陈化不等于熟普。",
      "scope": {
        "applies_to": "生普 / 熟普的工艺差别与口感、刺激性差异；陈皮普洱等用熟普的配方说明",
        "conditions": "以是否经过人工渥堆后发酵区分；熟普仍含咖啡因，睡前 4 小时不建议",
        "excludes": "不评价具体年份、仓储与收藏价值；不主张茶有调理或治疗作用"
      },
      "source": "《茶叶分类》GB/T 30766—2014；GB/T 22111—2008《地理标志产品 普洱茶》；陈宗懋主编《中国茶经》",
      "source_ids": [
        "S01",
        "S08",
        "S02"
      ],
      "locator": "[S01] GB/T 30766—2014《茶叶分类》黑茶（后发酵）定义条款；在线核验：中国海关 https://chinacustoms.gmcmonline.com/202501/c/20657.shtml ；\n[S08] GB/T 22111—2008《地理标志产品 普洱茶》，生茶 / 熟茶工艺条款（标准文本条款号待补）；\n[S02] 陈宗懋主编《中国茶经》，普洱茶渥堆与陈化章节 / 页码待补（纸质书）\n[S08·在线核验] 标准号可查（GB/T 22111—2008《地理标志产品 普洱茶》），条款号待补，无权威在线全文",
      "locator_status": "partial",
      "excerpt": "熟普属于后发酵的黑茶，茶多酚经过微生物发酵转化，涩味低，对胃的刺激比绿茶、生普小。",
      "related_recipe_ids": [],
      "version": "v1.0",
      "status_reason": ""
    },
    {
      "id": "K035",
      "title": "洗茶到底洗掉了什么",
      "category": "tea",
      "theme": "冲泡方法",
      "status": "published",
      "conclusion": "洗茶（润茶）用热水快速冲一遍后倒掉，作用是把紧压或存放较久的茶润开、带走表面浮尘；已进入叶片内部的成分（茶多酚、咖啡因）洗不掉，所以“洗茶去农残 / 去咖啡因”不成立。嫩芽绿茶不必洗。",
      "scope": {
        "applies_to": "冲泡前是否洗茶、怎么洗；紧压普洱、黑茶、陈年乌龙的润茶动作",
        "conditions": "水温接近冲泡水温，时间几秒到十来秒，倒掉第一泡即可",
        "excludes": "不主张洗茶能去除农残、重金属或降低咖啡因；不适用于以鲜香为卖点的嫩芽绿茶"
      },
      "source": "陈宗懋主编《中国茶经》；《茶叶分类》GB/T 30766—2014",
      "source_ids": [
        "S02",
        "S01"
      ],
      "locator": "[S02] 陈宗懋主编《中国茶经》，冲泡与润茶章节 / 页码待补（纸质书，无权威在线全文）；\n[S01] GB/T 30766—2014《茶叶分类》紧压茶与再加工茶相关条款；在线核验：中国海关 https://chinacustoms.gmcmonline.com/202501/c/20657.shtml",
      "locator_status": "partial",
      "excerpt": "洗茶（也叫润茶、醒茶）是冲泡前用热水快速冲一遍再把水倒掉，主要作用是把紧压或存放较久的茶润开、带走表面浮尘，让下一泡出味更均匀。",
      "related_recipe_ids": [],
      "version": "v1.0",
      "status_reason": ""
    },
    {
      "id": "K036",
      "title": "一天喝几杯茶合适",
      "category": "tea",
      "theme": "冲泡方法",
      "status": "published",
      "conclusion": "没有统一杯数标准，能对上的是咖啡因上限：健康成人全天≤400mg、单次≤200mg、孕哺≤200mg（全部来源总量）。按 200ml 淡茶 20–60mg 折算，约 4–6 杯淡茶为上限参考，浓茶大杯相应减少；茶不能替代白水。",
      "scope": {
        "applies_to": "日常饮茶的量级参考；办公室 / 熬夜 / 饭后等场景的总量控制",
        "conditions": "以 EFSA 2015 咖啡因限量为准，且把咖啡、可乐、巧克力计入总量；饮水量按膳食指南 1700ml / 1500ml",
        "excludes": "不等于推荐量；不适用于儿童青少年（证据不足）；不适用于需限液量的疾病人群"
      },
      "source": "EFSA《咖啡因安全性科学意见》（2015）；《中国居民膳食指南（2022）》；《中国食物成分表》第 6 版",
      "source_ids": [
        "S06",
        "S05",
        "S09"
      ],
      "locator": "[S06] EFSA《Scientific Opinion on the safety of caffeine》(2015)，健康成人单次≤200mg、全天≤400mg，孕哺≤200mg；原文可查：https://www.efsa.europa.eu/sites/default/files/corporate_publications/files/efsaexplainscaffeine150527.pdf ；\n[S05] 《中国居民膳食指南（2022）》准则六 规律进餐、足量饮水（男 1700ml / 女 1500ml）；原文可查：http://dg.cnsoc.org/article/04/J4-AsD_DR3OLQMnHG0-jZA.html ；\n[S09] 《中国食物成分表》第 6 版，茶类咖啡因含量页码待补（纸质书）",
      "locator_status": "partial",
      "excerpt": "健康成人单次摄入不超过二百毫克、全天不超过四百毫克，不引起安全担忧；孕妇和哺乳期妇女全天不超过二百毫克。",
      "related_recipe_ids": [],
      "version": "v1.0",
      "status_reason": ""
    },
    {
      "id": "K032",
      "title": "【反例】某养生茶宣称治失眠（来源链接已失效）",
      "category": "myth",
      "theme": "其他（症状科普）",
      "status": "suspended",
      "conclusion": "原型反例：原始出处链接已 404 失效，编号与定位均无法回到原文，「喝此茶可治失眠」的结论不予采信、暂停使用。本条目仅用于演示来源失效后的级联拦截，不是真实在售或可引用内容。",
      "scope": {
        "applies_to": "仅作 D5 级联失效演示样本，不面向任何用户展示",
        "conditions": "来源链接失效后无法复核原文，依据三要素缺失，按状态机置 suspended",
        "excludes": "不构成任何诊疗建议；不得被新结论引用；不得出现在检索与推荐结果中"
      },
      "source": "",
      "source_ids": [],
      "locator": "原网页链接 404 失效；无可用页码/章节定位；摘录无法回到原文",
      "locator_status": "missing",
      "excerpt": "",
      "related_recipe_ids": [],
      "version": "v0.1",
      "status_reason": "G03 来源失效反例：原始资料链接失效、依据无法闭合；标记 suspended，验证检索排除、引用拦截、关联关系停用。复核通过前不可对外引用。"
    }
  ],
  "relations": [
    {
      "id": "REL001",
      "subject": "绿茶",
      "predicate": "工艺特点",
      "object": "发酵",
      "value": "不发酵",
      "knowledge_id": "K001",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "国家标准 GB/T 30766—2014《茶叶分类》按加工工艺和产品品质特征，把茶叶分为绿茶、白茶、黄茶、青茶（乌龙茶）、红茶、黑茶六大基础茶类，此外还有再加工茶类（如花茶）。发酵程度从轻到重依次是：绿茶不发酵，白茶微发酵，黄茶轻发酵，青茶半发酵，红茶全发酵，黑茶后发酵。",
        "locator": "K001《六大茶类是按什么分的》正文第 1 段（来源 《茶叶分类》GB/T 30766—2014；陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S01",
          "S02"
        ]
      }
    },
    {
      "id": "REL002",
      "subject": "白茶",
      "predicate": "工艺特点",
      "object": "发酵",
      "value": "微发酵",
      "knowledge_id": "K001",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "国家标准 GB/T 30766—2014《茶叶分类》按加工工艺和产品品质特征，把茶叶分为绿茶、白茶、黄茶、青茶（乌龙茶）、红茶、黑茶六大基础茶类，此外还有再加工茶类（如花茶）。发酵程度从轻到重依次是：绿茶不发酵，白茶微发酵，黄茶轻发酵，青茶半发酵，红茶全发酵，黑茶后发酵。",
        "locator": "K001《六大茶类是按什么分的》正文第 1 段（来源 《茶叶分类》GB/T 30766—2014；陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S01",
          "S02"
        ]
      }
    },
    {
      "id": "REL003",
      "subject": "黄茶",
      "predicate": "工艺特点",
      "object": "发酵",
      "value": "轻发酵",
      "knowledge_id": "K001",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "国家标准 GB/T 30766—2014《茶叶分类》按加工工艺和产品品质特征，把茶叶分为绿茶、白茶、黄茶、青茶（乌龙茶）、红茶、黑茶六大基础茶类，此外还有再加工茶类（如花茶）。发酵程度从轻到重依次是：绿茶不发酵，白茶微发酵，黄茶轻发酵，青茶半发酵，红茶全发酵，黑茶后发酵。",
        "locator": "K001《六大茶类是按什么分的》正文第 1 段（来源 《茶叶分类》GB/T 30766—2014；陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S01",
          "S02"
        ]
      }
    },
    {
      "id": "REL004",
      "subject": "青茶",
      "predicate": "工艺特点",
      "object": "发酵",
      "value": "半发酵",
      "knowledge_id": "K001",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "国家标准 GB/T 30766—2014《茶叶分类》按加工工艺和产品品质特征，把茶叶分为绿茶、白茶、黄茶、青茶（乌龙茶）、红茶、黑茶六大基础茶类，此外还有再加工茶类（如花茶）。发酵程度从轻到重依次是：绿茶不发酵，白茶微发酵，黄茶轻发酵，青茶半发酵，红茶全发酵，黑茶后发酵。",
        "locator": "K001《六大茶类是按什么分的》正文第 1 段（来源 《茶叶分类》GB/T 30766—2014；陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S01",
          "S02"
        ]
      }
    },
    {
      "id": "REL005",
      "subject": "红茶",
      "predicate": "工艺特点",
      "object": "发酵",
      "value": "全发酵",
      "knowledge_id": "K001",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "国家标准 GB/T 30766—2014《茶叶分类》按加工工艺和产品品质特征，把茶叶分为绿茶、白茶、黄茶、青茶（乌龙茶）、红茶、黑茶六大基础茶类，此外还有再加工茶类（如花茶）。发酵程度从轻到重依次是：绿茶不发酵，白茶微发酵，黄茶轻发酵，青茶半发酵，红茶全发酵，黑茶后发酵。",
        "locator": "K001《六大茶类是按什么分的》正文第 1 段（来源 《茶叶分类》GB/T 30766—2014；陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S01",
          "S02"
        ]
      }
    },
    {
      "id": "REL006",
      "subject": "黑茶",
      "predicate": "工艺特点",
      "object": "发酵",
      "value": "后发酵",
      "knowledge_id": "K001",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "国家标准 GB/T 30766—2014《茶叶分类》按加工工艺和产品品质特征，把茶叶分为绿茶、白茶、黄茶、青茶（乌龙茶）、红茶、黑茶六大基础茶类，此外还有再加工茶类（如花茶）。发酵程度从轻到重依次是：绿茶不发酵，白茶微发酵，黄茶轻发酵，青茶半发酵，红茶全发酵，黑茶后发酵。",
        "locator": "K001《六大茶类是按什么分的》正文第 1 段（来源 《茶叶分类》GB/T 30766—2014；陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S01",
          "S02"
        ]
      }
    },
    {
      "id": "REL007",
      "subject": "发酵",
      "predicate": "本质是",
      "object": "茶多酚",
      "value": "酶促氧化",
      "knowledge_id": "K001",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "这里说的“发酵”，指的是茶多酚在酶的作用下被氧化，和做馒头、酿酒那种微生物发酵不是一回事。六大茶类里只有黑茶的后发酵有微生物参与，其余几种都是茶叶自身的酶在起作用。",
        "locator": "K001《六大茶类是按什么分的》正文第 2 段（来源 《茶叶分类》GB/T 30766—2014；陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S01",
          "S02"
        ]
      }
    },
    {
      "id": "REL008",
      "subject": "黑茶",
      "predicate": "独有",
      "object": "微生物",
      "value": "后发酵阶段参与",
      "knowledge_id": "K001",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "这里说的“发酵”，指的是茶多酚在酶的作用下被氧化，和做馒头、酿酒那种微生物发酵不是一回事。六大茶类里只有黑茶的后发酵有微生物参与，其余几种都是茶叶自身的酶在起作用。",
        "locator": "K001《六大茶类是按什么分的》正文第 2 段（来源 《茶叶分类》GB/T 30766—2014；陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S01",
          "S02"
        ]
      }
    },
    {
      "id": "REL009",
      "subject": "发酵度",
      "predicate": "影响",
      "object": "涩味",
      "value": "发酵度越高涩味越低",
      "knowledge_id": "K001",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "对用户的实际意义在于：选茶时看发酵程度，比看名字靠谱。胃比较敏感的人，通常更适应发酵度高的茶，因为茶多酚被氧化后，涩味和对胃的刺激都会下降。",
        "locator": "K001《六大茶类是按什么分的》正文第 4 段（来源 《茶叶分类》GB/T 30766—2014；陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S01",
          "S02"
        ]
      }
    },
    {
      "id": "REL010",
      "subject": "胃敏感人群",
      "predicate": "更适合",
      "object": "红茶",
      "value": "相对绿茶",
      "knowledge_id": "K001",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "对用户的实际意义在于：选茶时看发酵程度，比看名字靠谱。胃比较敏感的人，通常更适应发酵度高的茶，因为茶多酚被氧化后，涩味和对胃的刺激都会下降。",
        "locator": "K001《六大茶类是按什么分的》正文第 4 段（来源 《茶叶分类》GB/T 30766—2014；陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S01",
          "S02"
        ]
      }
    },
    {
      "id": "REL011",
      "subject": "茶叶分类",
      "predicate": "依据",
      "object": "加工工艺",
      "value": "不看名字",
      "knowledge_id": "K001",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "国家标准 GB/T 30766—2014《茶叶分类》按加工工艺和产品品质特征，把茶叶分为绿茶、白茶、黄茶、青茶（乌龙茶）、红茶、黑茶六大基础茶类，此外还有再加工茶类（如花茶）。发酵程度从轻到重依次是：绿茶不发酵，白茶微发酵，黄茶轻发酵，青茶半发酵，红茶全发酵，黑茶后发酵。",
        "locator": "K001《六大茶类是按什么分的》正文第 1 段（来源 《茶叶分类》GB/T 30766—2014；陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S01",
          "S02"
        ]
      }
    },
    {
      "id": "REL012",
      "subject": "加工工艺",
      "predicate": "决定",
      "object": "茶类",
      "value": "同一片鲜叶可做不同茶",
      "knowledge_id": "K001",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 3,
        "excerpt": "所以同一片鲜叶，用不同的工艺就能做成不同的茶，不是树种不同决定的。这也是为什么“明前龙井”和“正山小种”可能是同一个茶树品种。",
        "locator": "K001《六大茶类是按什么分的》正文第 3 段（来源 《茶叶分类》GB/T 30766—2014；陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S01",
          "S02"
        ]
      }
    },
    {
      "id": "REL013",
      "subject": "绿茶",
      "predicate": "富含",
      "object": "氨基酸",
      "value": "",
      "knowledge_id": "K002",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "绿茶没有经过发酵，茶叶里保留的氨基酸比较多，这是鲜味的来源；茶多酚和咖啡因则是涩味和苦味的来源。这两类物质遇水都会溶出，但茶多酚和咖啡因对温度更敏感——水温越高，它们溶出得越快，比例也越高。",
        "locator": "K002《绿茶为什么常用八十度左右的水》正文第 1 段（来源 陈宗懋主编《中国茶经》；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S02",
          "S09"
        ]
      }
    },
    {
      "id": "REL014",
      "subject": "氨基酸",
      "predicate": "贡献",
      "object": "鲜味",
      "value": "",
      "knowledge_id": "K002",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "绿茶没有经过发酵，茶叶里保留的氨基酸比较多，这是鲜味的来源；茶多酚和咖啡因则是涩味和苦味的来源。这两类物质遇水都会溶出，但茶多酚和咖啡因对温度更敏感——水温越高，它们溶出得越快，比例也越高。",
        "locator": "K002《绿茶为什么常用八十度左右的水》正文第 1 段（来源 陈宗懋主编《中国茶经》；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S02",
          "S09"
        ]
      }
    },
    {
      "id": "REL015",
      "subject": "茶多酚",
      "predicate": "贡献",
      "object": "涩味",
      "value": "",
      "knowledge_id": "K002",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "绿茶没有经过发酵，茶叶里保留的氨基酸比较多，这是鲜味的来源；茶多酚和咖啡因则是涩味和苦味的来源。这两类物质遇水都会溶出，但茶多酚和咖啡因对温度更敏感——水温越高，它们溶出得越快，比例也越高。",
        "locator": "K002《绿茶为什么常用八十度左右的水》正文第 1 段（来源 陈宗懋主编《中国茶经》；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S02",
          "S09"
        ]
      }
    },
    {
      "id": "REL016",
      "subject": "咖啡因",
      "predicate": "贡献",
      "object": "苦味",
      "value": "",
      "knowledge_id": "K002",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "绿茶没有经过发酵，茶叶里保留的氨基酸比较多，这是鲜味的来源；茶多酚和咖啡因则是涩味和苦味的来源。这两类物质遇水都会溶出，但茶多酚和咖啡因对温度更敏感——水温越高，它们溶出得越快，比例也越高。",
        "locator": "K002《绿茶为什么常用八十度左右的水》正文第 1 段（来源 陈宗懋主编《中国茶经》；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S02",
          "S09"
        ]
      }
    },
    {
      "id": "REL017",
      "subject": "水温",
      "predicate": "影响",
      "object": "茶多酚",
      "value": "水温越高溶出越快",
      "knowledge_id": "K002",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "绿茶没有经过发酵，茶叶里保留的氨基酸比较多，这是鲜味的来源；茶多酚和咖啡因则是涩味和苦味的来源。这两类物质遇水都会溶出，但茶多酚和咖啡因对温度更敏感——水温越高，它们溶出得越快，比例也越高。",
        "locator": "K002《绿茶为什么常用八十度左右的水》正文第 1 段（来源 陈宗懋主编《中国茶经》；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S02",
          "S09"
        ]
      }
    },
    {
      "id": "REL018",
      "subject": "水温",
      "predicate": "影响",
      "object": "咖啡因",
      "value": "水温越高溶出越快",
      "knowledge_id": "K002",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "绿茶没有经过发酵，茶叶里保留的氨基酸比较多，这是鲜味的来源；茶多酚和咖啡因则是涩味和苦味的来源。这两类物质遇水都会溶出，但茶多酚和咖啡因对温度更敏感——水温越高，它们溶出得越快，比例也越高。",
        "locator": "K002《绿茶为什么常用八十度左右的水》正文第 1 段（来源 陈宗懋主编《中国茶经》；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S02",
          "S09"
        ]
      }
    },
    {
      "id": "REL019",
      "subject": "绿茶",
      "predicate": "适宜水温",
      "object": "水温",
      "value": "75~85℃",
      "knowledge_id": "K002",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "实际操作上，细嫩的绿茶（龙井、碧螺春这类）用七十五到八十五度比较合适；叶片较厚的可以到八十五到九十度。没有温度计时，水烧开之后开盖放两三分钟，大约就降到了八十度上下。",
        "locator": "K002《绿茶为什么常用八十度左右的水》正文第 2 段（来源 陈宗懋主编《中国茶经》；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S02",
          "S09"
        ]
      }
    },
    {
      "id": "REL020",
      "subject": "浸泡时间",
      "predicate": "影响",
      "object": "涩味",
      "value": "久泡越来越苦",
      "knowledge_id": "K002",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "另外，久泡也会让茶变苦。绿茶一般泡两到三分钟就该出汤，一直泡着不喝，味道只会越来越重。",
        "locator": "K002《绿茶为什么常用八十度左右的水》正文第 4 段（来源 陈宗懋主编《中国茶经》；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S02",
          "S09"
        ]
      }
    },
    {
      "id": "REL021",
      "subject": "绿茶",
      "predicate": "适宜",
      "object": "浸泡时间",
      "value": "2~3 分钟出汤",
      "knowledge_id": "K002",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "另外，久泡也会让茶变苦。绿茶一般泡两到三分钟就该出汤，一直泡着不喝，味道只会越来越重。",
        "locator": "K002《绿茶为什么常用八十度左右的水》正文第 4 段（来源 陈宗懋主编《中国茶经》；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S02",
          "S09"
        ]
      }
    },
    {
      "id": "REL022",
      "subject": "高温冲泡",
      "predicate": "不破坏",
      "object": "茶多酚",
      "value": "沸水里照样溶出",
      "knowledge_id": "K002",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 3,
        "excerpt": "需要说明的是，高温并不会让茶“没有营养”。维生素确实会损失一部分，但茶的主要成分茶多酚、咖啡因在沸水里照样溶出。控制水温主要是为了口感，不是营养学上的必需。",
        "locator": "K002《绿茶为什么常用八十度左右的水》正文第 3 段（来源 陈宗懋主编《中国茶经》；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S02",
          "S09"
        ]
      }
    },
    {
      "id": "REL023",
      "subject": "绿茶",
      "predicate": "关键工序",
      "object": "杀青",
      "value": "",
      "knowledge_id": "K003",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "绿茶的工艺是：鲜叶采摘后尽快杀青，用高温把酶灭活，然后揉捻、干燥。酶被杀死，茶多酚基本原样保留，所以汤色是绿的，味道鲜爽带一点涩。",
        "locator": "K003《红茶和绿茶到底差在哪》正文第 1 段（来源 《茶叶分类》GB/T 30766—2014；陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S01",
          "S02"
        ]
      }
    },
    {
      "id": "REL024",
      "subject": "杀青",
      "predicate": "作用",
      "object": "酶",
      "value": "灭活",
      "knowledge_id": "K003",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "绿茶的工艺是：鲜叶采摘后尽快杀青，用高温把酶灭活，然后揉捻、干燥。酶被杀死，茶多酚基本原样保留，所以汤色是绿的，味道鲜爽带一点涩。",
        "locator": "K003《红茶和绿茶到底差在哪》正文第 1 段（来源 《茶叶分类》GB/T 30766—2014；陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S01",
          "S02"
        ]
      }
    },
    {
      "id": "REL025",
      "subject": "红茶",
      "predicate": "关键工序",
      "object": "发酵",
      "value": "",
      "knowledge_id": "K003",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "红茶的工艺是：萎凋、揉捻，然后专门给一个发酵的环节，让酶把茶多酚氧化掉，最后干燥。茶多酚氧化聚合，生成茶黄素、茶红素、茶褐素，汤色由绿转红，涩味明显下降，甜醇感上升。",
        "locator": "K003《红茶和绿茶到底差在哪》正文第 2 段（来源 《茶叶分类》GB/T 30766—2014；陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S01",
          "S02"
        ]
      }
    },
    {
      "id": "REL026",
      "subject": "发酵",
      "predicate": "生成",
      "object": "茶黄素",
      "value": "",
      "knowledge_id": "K003",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "红茶的工艺是：萎凋、揉捻，然后专门给一个发酵的环节，让酶把茶多酚氧化掉，最后干燥。茶多酚氧化聚合，生成茶黄素、茶红素、茶褐素，汤色由绿转红，涩味明显下降，甜醇感上升。",
        "locator": "K003《红茶和绿茶到底差在哪》正文第 2 段（来源 《茶叶分类》GB/T 30766—2014；陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S01",
          "S02"
        ]
      }
    },
    {
      "id": "REL027",
      "subject": "发酵",
      "predicate": "生成",
      "object": "茶红素",
      "value": "",
      "knowledge_id": "K003",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "红茶的工艺是：萎凋、揉捻，然后专门给一个发酵的环节，让酶把茶多酚氧化掉，最后干燥。茶多酚氧化聚合，生成茶黄素、茶红素、茶褐素，汤色由绿转红，涩味明显下降，甜醇感上升。",
        "locator": "K003《红茶和绿茶到底差在哪》正文第 2 段（来源 《茶叶分类》GB/T 30766—2014；陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S01",
          "S02"
        ]
      }
    },
    {
      "id": "REL028",
      "subject": "发酵",
      "predicate": "生成",
      "object": "茶褐素",
      "value": "",
      "knowledge_id": "K003",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "红茶的工艺是：萎凋、揉捻，然后专门给一个发酵的环节，让酶把茶多酚氧化掉，最后干燥。茶多酚氧化聚合，生成茶黄素、茶红素、茶褐素，汤色由绿转红，涩味明显下降，甜醇感上升。",
        "locator": "K003《红茶和绿茶到底差在哪》正文第 2 段（来源 《茶叶分类》GB/T 30766—2014；陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S01",
          "S02"
        ]
      }
    },
    {
      "id": "REL029",
      "subject": "红茶",
      "predicate": "汤色",
      "object": "汤色",
      "value": "红",
      "knowledge_id": "K003",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "红茶的工艺是：萎凋、揉捻，然后专门给一个发酵的环节，让酶把茶多酚氧化掉，最后干燥。茶多酚氧化聚合，生成茶黄素、茶红素、茶褐素，汤色由绿转红，涩味明显下降，甜醇感上升。",
        "locator": "K003《红茶和绿茶到底差在哪》正文第 2 段（来源 《茶叶分类》GB/T 30766—2014；陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S01",
          "S02"
        ]
      }
    },
    {
      "id": "REL030",
      "subject": "绿茶",
      "predicate": "汤色",
      "object": "汤色",
      "value": "绿",
      "knowledge_id": "K003",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "绿茶的工艺是：鲜叶采摘后尽快杀青，用高温把酶灭活，然后揉捻、干燥。酶被杀死，茶多酚基本原样保留，所以汤色是绿的，味道鲜爽带一点涩。",
        "locator": "K003《红茶和绿茶到底差在哪》正文第 1 段（来源 《茶叶分类》GB/T 30766—2014；陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S01",
          "S02"
        ]
      }
    },
    {
      "id": "REL031",
      "subject": "红茶",
      "predicate": "咖啡因含量与",
      "object": "绿茶",
      "value": "相近",
      "knowledge_id": "K003",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 3,
        "excerpt": "两者的咖啡因含量差别其实不大，红茶并不比绿茶“温和”多少。胃敏感的人觉得红茶舒服，主要是因为刺激胃的茶多酚少了，而不是咖啡因少了。这一点常被误解，录入时不要写成“红茶不含咖啡因”。",
        "locator": "K003《红茶和绿茶到底差在哪》正文第 3 段（来源 《茶叶分类》GB/T 30766—2014；陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S01",
          "S02"
        ]
      }
    },
    {
      "id": "REL032",
      "subject": "绿茶",
      "predicate": "储存方式",
      "object": "冷藏",
      "value": "开封后三个月内喝完",
      "knowledge_id": "K003",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "口感偏好之外，还有一个实用差别：绿茶不耐存放，开封后容易氧化变味，建议三个月内喝完并冷藏；红茶、黑茶相对稳定，存放要求低一些。",
        "locator": "K003《红茶和绿茶到底差在哪》正文第 4 段（来源 《茶叶分类》GB/T 30766—2014；陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S01",
          "S02"
        ]
      }
    },
    {
      "id": "REL033",
      "subject": "红茶",
      "predicate": "存放要求",
      "object": "红茶",
      "value": "低于绿茶",
      "knowledge_id": "K003",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "口感偏好之外，还有一个实用差别：绿茶不耐存放，开封后容易氧化变味，建议三个月内喝完并冷藏；红茶、黑茶相对稳定，存放要求低一些。",
        "locator": "K003《红茶和绿茶到底差在哪》正文第 4 段（来源 《茶叶分类》GB/T 30766—2014；陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S01",
          "S02"
        ]
      }
    },
    {
      "id": "REL034",
      "subject": "咖啡因",
      "predicate": "受",
      "object": "投茶量",
      "value": "影响含量",
      "knowledge_id": "K004",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "咖啡因含量受很多因素影响：茶叶种类、投茶量、水温、浸泡时间。同一款茶，多放一克茶叶、多泡两分钟，含量可能翻倍。所以下面这些数字只能当量级参考，不是精确值。",
        "locator": "K004《一杯茶里到底有多少咖啡因》正文第 1 段（来源 EFSA《咖啡因安全性科学意见》（2015）；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S06",
          "S09"
        ]
      }
    },
    {
      "id": "REL035",
      "subject": "咖啡因",
      "predicate": "受",
      "object": "水温",
      "value": "影响含量",
      "knowledge_id": "K004",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "咖啡因含量受很多因素影响：茶叶种类、投茶量、水温、浸泡时间。同一款茶，多放一克茶叶、多泡两分钟，含量可能翻倍。所以下面这些数字只能当量级参考，不是精确值。",
        "locator": "K004《一杯茶里到底有多少咖啡因》正文第 1 段（来源 EFSA《咖啡因安全性科学意见》（2015）；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S06",
          "S09"
        ]
      }
    },
    {
      "id": "REL036",
      "subject": "咖啡因",
      "predicate": "受",
      "object": "浸泡时间",
      "value": "影响含量",
      "knowledge_id": "K004",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "咖啡因含量受很多因素影响：茶叶种类、投茶量、水温、浸泡时间。同一款茶，多放一克茶叶、多泡两分钟，含量可能翻倍。所以下面这些数字只能当量级参考，不是精确值。",
        "locator": "K004《一杯茶里到底有多少咖啡因》正文第 1 段（来源 EFSA《咖啡因安全性科学意见》（2015）；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S06",
          "S09"
        ]
      }
    },
    {
      "id": "REL037",
      "subject": "淡茶",
      "predicate": "含",
      "object": "咖啡因",
      "value": "20~40mg/200ml",
      "knowledge_id": "K004",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "大致范围：一杯二百毫升的淡绿茶约二十到四十毫克，红茶约四十到六十毫克，袋泡茶久泡可能超过八十毫克。作为对照，一杯美式咖啡大约八十到一百毫克。",
        "locator": "K004《一杯茶里到底有多少咖啡因》正文第 2 段（来源 EFSA《咖啡因安全性科学意见》（2015）；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S06",
          "S09"
        ]
      }
    },
    {
      "id": "REL038",
      "subject": "红茶",
      "predicate": "含",
      "object": "咖啡因",
      "value": "40~60mg/200ml",
      "knowledge_id": "K004",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "大致范围：一杯二百毫升的淡绿茶约二十到四十毫克，红茶约四十到六十毫克，袋泡茶久泡可能超过八十毫克。作为对照，一杯美式咖啡大约八十到一百毫克。",
        "locator": "K004《一杯茶里到底有多少咖啡因》正文第 2 段（来源 EFSA《咖啡因安全性科学意见》（2015）；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S06",
          "S09"
        ]
      }
    },
    {
      "id": "REL039",
      "subject": "袋泡茶",
      "predicate": "含",
      "object": "咖啡因",
      "value": "久泡可超 80mg",
      "knowledge_id": "K004",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "大致范围：一杯二百毫升的淡绿茶约二十到四十毫克，红茶约四十到六十毫克，袋泡茶久泡可能超过八十毫克。作为对照，一杯美式咖啡大约八十到一百毫克。",
        "locator": "K004《一杯茶里到底有多少咖啡因》正文第 2 段（来源 EFSA《咖啡因安全性科学意见》（2015）；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S06",
          "S09"
        ]
      }
    },
    {
      "id": "REL040",
      "subject": "咖啡",
      "predicate": "含",
      "object": "咖啡因",
      "value": "80~100mg/杯",
      "knowledge_id": "K004",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "大致范围：一杯二百毫升的淡绿茶约二十到四十毫克，红茶约四十到六十毫克，袋泡茶久泡可能超过八十毫克。作为对照，一杯美式咖啡大约八十到一百毫克。",
        "locator": "K004《一杯茶里到底有多少咖啡因》正文第 2 段（来源 EFSA《咖啡因安全性科学意见》（2015）；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S06",
          "S09"
        ]
      }
    },
    {
      "id": "REL041",
      "subject": "健康成人",
      "predicate": "单次上限",
      "object": "咖啡因",
      "value": "200mg",
      "knowledge_id": "K004",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 3,
        "excerpt": "欧洲食品安全局（EFSA）在 2015 年的评估中给出的结论是：健康成人单次摄入不超过二百毫克、全天不超过四百毫克，不引起安全担忧；孕妇和哺乳期妇女全天不超过二百毫克。这个限量是“从所有来源摄入的总量”，包括咖啡、茶、可乐、巧克力。",
        "locator": "K004《一杯茶里到底有多少咖啡因》正文第 3 段（来源 EFSA《咖啡因安全性科学意见》（2015）；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S06",
          "S09"
        ]
      }
    },
    {
      "id": "REL042",
      "subject": "健康成人",
      "predicate": "每日上限",
      "object": "咖啡因",
      "value": "400mg",
      "knowledge_id": "K004",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 3,
        "excerpt": "欧洲食品安全局（EFSA）在 2015 年的评估中给出的结论是：健康成人单次摄入不超过二百毫克、全天不超过四百毫克，不引起安全担忧；孕妇和哺乳期妇女全天不超过二百毫克。这个限量是“从所有来源摄入的总量”，包括咖啡、茶、可乐、巧克力。",
        "locator": "K004《一杯茶里到底有多少咖啡因》正文第 3 段（来源 EFSA《咖啡因安全性科学意见》（2015）；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S06",
          "S09"
        ]
      }
    },
    {
      "id": "REL043",
      "subject": "孕妇",
      "predicate": "每日上限",
      "object": "咖啡因",
      "value": "200mg",
      "knowledge_id": "K004",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 3,
        "excerpt": "欧洲食品安全局（EFSA）在 2015 年的评估中给出的结论是：健康成人单次摄入不超过二百毫克、全天不超过四百毫克，不引起安全担忧；孕妇和哺乳期妇女全天不超过二百毫克。这个限量是“从所有来源摄入的总量”，包括咖啡、茶、可乐、巧克力。",
        "locator": "K004《一杯茶里到底有多少咖啡因》正文第 3 段（来源 EFSA《咖啡因安全性科学意见》（2015）；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S06",
          "S09"
        ]
      }
    },
    {
      "id": "REL044",
      "subject": "咖啡因",
      "predicate": "计算口径",
      "object": "所有来源",
      "value": "含咖啡茶可乐巧克力",
      "knowledge_id": "K004",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 3,
        "excerpt": "欧洲食品安全局（EFSA）在 2015 年的评估中给出的结论是：健康成人单次摄入不超过二百毫克、全天不超过四百毫克，不引起安全担忧；孕妇和哺乳期妇女全天不超过二百毫克。这个限量是“从所有来源摄入的总量”，包括咖啡、茶、可乐、巧克力。",
        "locator": "K004《一杯茶里到底有多少咖啡因》正文第 3 段（来源 EFSA《咖啡因安全性科学意见》（2015）；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S06",
          "S09"
        ]
      }
    },
    {
      "id": "REL045",
      "subject": "咖啡因",
      "predicate": "影响",
      "object": "失眠",
      "value": "推迟入睡、降低睡眠质量",
      "knowledge_id": "K004",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "关于睡眠：评估还指出，单次一百毫克左右的咖啡因（大约两杯淡茶），特别是在接近睡觉时间摄入，可能影响部分人的入睡时间和睡眠质量。对咖啡因敏感的人，下午三点以后就不建议再喝含咖啡因的茶。",
        "locator": "K004《一杯茶里到底有多少咖啡因》正文第 4 段（来源 EFSA《咖啡因安全性科学意见》（2015）；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S06",
          "S09"
        ]
      }
    },
    {
      "id": "REL046",
      "subject": "咖啡因敏感人群",
      "predicate": "建议",
      "object": "淡茶",
      "value": "下午三点后不再喝",
      "knowledge_id": "K004",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "关于睡眠：评估还指出，单次一百毫克左右的咖啡因（大约两杯淡茶），特别是在接近睡觉时间摄入，可能影响部分人的入睡时间和睡眠质量。对咖啡因敏感的人，下午三点以后就不建议再喝含咖啡因的茶。",
        "locator": "K004《一杯茶里到底有多少咖啡因》正文第 4 段（来源 EFSA《咖啡因安全性科学意见》（2015）；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S06",
          "S09"
        ]
      }
    },
    {
      "id": "REL047",
      "subject": "茶氨酸",
      "predicate": "作用",
      "object": "咖啡因",
      "value": "起效更平缓",
      "knowledge_id": "K004",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 5,
        "excerpt": "茶和咖啡的一个区别是，茶里同时含有茶氨酸，起效比咖啡平缓，不容易出现“一下子很兴奋、过后突然垮掉”的感觉。但这不代表可以无限量喝。",
        "locator": "K004《一杯茶里到底有多少咖啡因》正文第 5 段（来源 EFSA《咖啡因安全性科学意见》（2015）；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S06",
          "S09"
        ]
      }
    },
    {
      "id": "REL048",
      "subject": "茶",
      "predicate": "提供",
      "object": "氨基酸",
      "value": "微生物生长养分",
      "knowledge_id": "K005",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "茶汤里有糖类、氨基酸、少量蛋白质，这些也是微生物生长需要的养分。室温下放置时间越长，菌落总数越高，夏天尤其明显。所以“隔夜茶不卫生”这个说法，从食品安全角度是成立的。",
        "locator": "K005《隔夜茶到底能不能喝》正文第 1 段（来源 陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S02"
        ]
      }
    },
    {
      "id": "REL049",
      "subject": "室温放置",
      "predicate": "增加",
      "object": "菌落总数",
      "value": "放置越久越高",
      "knowledge_id": "K005",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "茶汤里有糖类、氨基酸、少量蛋白质，这些也是微生物生长需要的养分。室温下放置时间越长，菌落总数越高，夏天尤其明显。所以“隔夜茶不卫生”这个说法，从食品安全角度是成立的。",
        "locator": "K005《隔夜茶到底能不能喝》正文第 1 段（来源 陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S02"
        ]
      }
    },
    {
      "id": "REL050",
      "subject": "隔夜茶",
      "predicate": "影响",
      "object": "香气",
      "value": "风味明显下降",
      "knowledge_id": "K005",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "另一方面，茶多酚会继续氧化，汤色变深、变浑，香气散掉，口感明显下降。这是风味问题，不是安全问题。",
        "locator": "K005《隔夜茶到底能不能喝》正文第 2 段（来源 陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S02"
        ]
      }
    },
    {
      "id": "REL051",
      "subject": "隔夜茶",
      "predicate": "证据不足",
      "object": "亚硝酸盐",
      "value": "致癌说法无可靠证据",
      "knowledge_id": "K005",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 3,
        "excerpt": "至于“隔夜茶致癌”，目前没有可靠证据支持。茶汤里的亚硝酸盐含量远低于饮用水和加工肉制品的限量，正常饮用不至于构成风险。把这条写成“致癌”会误导用户，属于夸大。",
        "locator": "K005《隔夜茶到底能不能喝》正文第 3 段（来源 陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S02"
        ]
      }
    },
    {
      "id": "REL052",
      "subject": "隔夜茶",
      "predicate": "几乎不含",
      "object": "亚硝酸盐",
      "value": "远低于饮用水限量",
      "knowledge_id": "K005",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 3,
        "excerpt": "至于“隔夜茶致癌”，目前没有可靠证据支持。茶汤里的亚硝酸盐含量远低于饮用水和加工肉制品的限量，正常饮用不至于构成风险。把这条写成“致癌”会误导用户，属于夸大。",
        "locator": "K005《隔夜茶到底能不能喝》正文第 3 段（来源 陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S02"
        ]
      }
    },
    {
      "id": "REL053",
      "subject": "茶",
      "predicate": "保存时限",
      "object": "茶",
      "value": "泡好两小时内喝完",
      "knowledge_id": "K005",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "比较稳妥的做法是：泡好两小时内喝完；喝不完的连茶叶一起放冰箱冷藏，第二天可以喝，但风味已经损失了大半；冷泡茶在冰箱里放不超过二十四小时。",
        "locator": "K005《隔夜茶到底能不能喝》正文第 4 段（来源 陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S02"
        ]
      }
    },
    {
      "id": "REL054",
      "subject": "隔夜茶",
      "predicate": "保存方式",
      "object": "冷藏",
      "value": "连茶叶一起",
      "knowledge_id": "K005",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "比较稳妥的做法是：泡好两小时内喝完；喝不完的连茶叶一起放冰箱冷藏，第二天可以喝，但风味已经损失了大半；冷泡茶在冰箱里放不超过二十四小时。",
        "locator": "K005《隔夜茶到底能不能喝》正文第 4 段（来源 陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S02"
        ]
      }
    },
    {
      "id": "REL055",
      "subject": "冷泡茶",
      "predicate": "保存时限",
      "object": "冷藏",
      "value": "不超过 24 小时",
      "knowledge_id": "K005",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "比较稳妥的做法是：泡好两小时内喝完；喝不完的连茶叶一起放冰箱冷藏，第二天可以喝，但风味已经损失了大半；冷泡茶在冰箱里放不超过二十四小时。",
        "locator": "K005《隔夜茶到底能不能喝》正文第 4 段（来源 陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S02"
        ]
      }
    },
    {
      "id": "REL056",
      "subject": "对嘴饮用",
      "predicate": "加速",
      "object": "菌落总数",
      "value": "增长",
      "knowledge_id": "K005",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 5,
        "excerpt": "还要注意一种情况：如果是直接用嘴对着杯子喝，唾液里的细菌会加速变质，这种茶即使只放了几个小时也不建议再喝。",
        "locator": "K005《隔夜茶到底能不能喝》正文第 5 段（来源 陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S02"
        ]
      }
    },
    {
      "id": "REL057",
      "subject": "药食同源目录",
      "predicate": "法律依据",
      "object": "食品安全法",
      "value": "第三十八条",
      "knowledge_id": "K006",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "这件事的法律依据是《食品安全法》第三十八条：生产经营的食品中不得添加药品，但是可以添加按照传统既是食品又是中药材的物质。这句话把“能不能加”的尺子定死了——看目录，不看经验，也不看《本草纲目》里写过什么。",
        "locator": "K006《药食同源名单里到底有多少种》正文第 1 段（来源 《按照传统既是食品又是中药材的物质目录》（2002 年 87 种；2019 年第 8 号公告 6 种；2023 年第 9 号公告 9 种；2024 年第 4 号公告 4 种，累计 106 种）；《中华人民共和国食品安全法》第三十八条）",
        "source_ids": [
          "S04",
          "S03"
        ]
      }
    },
    {
      "id": "REL058",
      "subject": "药食同源目录",
      "predicate": "发布批次",
      "object": "批次",
      "value": "四批（2002/2019/2023/2024）",
      "knowledge_id": "K006",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "目录分四批发布：2002 年 3 月原卫生部《关于进一步规范保健食品原料管理的通知》（卫法监发〔2002〕51 号）列入 87 种；2019 年第 8 号公告新增 6 种，是当归、山柰、西红花、草果、姜黄、荜茇；2023 年第 9 号公告新增 9 种，是党参、肉苁蓉、铁皮石斛、西洋参、黄芪、灵芝、山茱萸、天麻、杜仲叶；2024 年第 4 号公告新增 4 种，是地黄、麦冬、天冬、化橘红。四批相加，共 106 种。",
        "locator": "K006《药食同源名单里到底有多少种》正文第 2 段（来源 《按照传统既是食品又是中药材的物质目录》（2002 年 87 种；2019 年第 8 号公告 6 种；2023 年第 9 号公告 9 种；2024 年第 4 号公告 4 种，累计 106 种）；《中华人民共和国食品安全法》第三十八条）",
        "source_ids": [
          "S04",
          "S03"
        ]
      }
    },
    {
      "id": "REL059",
      "subject": "药食同源目录",
      "predicate": "收录",
      "object": "药食同源品种",
      "value": "106 种",
      "knowledge_id": "K006",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "目录分四批发布：2002 年 3 月原卫生部《关于进一步规范保健食品原料管理的通知》（卫法监发〔2002〕51 号）列入 87 种；2019 年第 8 号公告新增 6 种，是当归、山柰、西红花、草果、姜黄、荜茇；2023 年第 9 号公告新增 9 种，是党参、肉苁蓉、铁皮石斛、西洋参、黄芪、灵芝、山茱萸、天麻、杜仲叶；2024 年第 4 号公告新增 4 种，是地黄、麦冬、天冬、化橘红。四批相加，共 106 种。",
        "locator": "K006《药食同源名单里到底有多少种》正文第 2 段（来源 《按照传统既是食品又是中药材的物质目录》（2002 年 87 种；2019 年第 8 号公告 6 种；2023 年第 9 号公告 9 种；2024 年第 4 号公告 4 种，累计 106 种）；《中华人民共和国食品安全法》第三十八条）",
        "source_ids": [
          "S04",
          "S03"
        ]
      }
    },
    {
      "id": "REL060",
      "subject": "当归",
      "predicate": "限用",
      "object": "香辛料调味",
      "value": "仅作香辛料和调味品",
      "knowledge_id": "K006",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 3,
        "excerpt": "对选茶最有用的一个细节藏在 2019 年那批里：这 6 种物质限“仅作为香辛料和调味品使用”，不能当作代用茶、养生茶的主要原料。所以市面上常见的“当归玫瑰茶”“姜黄柠檬茶”，在配方合规上是有问题的——当归、姜黄可以出现在卤味和调味料里，不适合当一杯茶的主角。",
        "locator": "K006《药食同源名单里到底有多少种》正文第 3 段（来源 《按照传统既是食品又是中药材的物质目录》（2002 年 87 种；2019 年第 8 号公告 6 种；2023 年第 9 号公告 9 种；2024 年第 4 号公告 4 种，累计 106 种）；《中华人民共和国食品安全法》第三十八条）",
        "source_ids": [
          "S04",
          "S03"
        ]
      }
    },
    {
      "id": "REL061",
      "subject": "姜黄",
      "predicate": "限用",
      "object": "香辛料调味",
      "value": "仅作香辛料和调味品",
      "knowledge_id": "K006",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 3,
        "excerpt": "对选茶最有用的一个细节藏在 2019 年那批里：这 6 种物质限“仅作为香辛料和调味品使用”，不能当作代用茶、养生茶的主要原料。所以市面上常见的“当归玫瑰茶”“姜黄柠檬茶”，在配方合规上是有问题的——当归、姜黄可以出现在卤味和调味料里，不适合当一杯茶的主角。",
        "locator": "K006《药食同源名单里到底有多少种》正文第 3 段（来源 《按照传统既是食品又是中药材的物质目录》（2002 年 87 种；2019 年第 8 号公告 6 种；2023 年第 9 号公告 9 种；2024 年第 4 号公告 4 种，累计 106 种）；《中华人民共和国食品安全法》第三十八条）",
        "source_ids": [
          "S04",
          "S03"
        ]
      }
    },
    {
      "id": "REL062",
      "subject": "玫瑰花",
      "predicate": "身份",
      "object": "普通食品",
      "value": "非药食同源",
      "knowledge_id": "K006",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "反过来，目录之外的原料也不是都不能用。玫瑰花（重瓣红玫瑰）2010 年经原卫生部批准按普通食品原料管理，桂花按传统食用花卉管理，都可以泡，但它们的身份是“普通食品”，不能对外叫“药食同源”，也不能拿目录当卖点宣传。这个区别在广告法上是两回事。",
        "locator": "K006《药食同源名单里到底有多少种》正文第 4 段（来源 《按照传统既是食品又是中药材的物质目录》（2002 年 87 种；2019 年第 8 号公告 6 种；2023 年第 9 号公告 9 种；2024 年第 4 号公告 4 种，累计 106 种）；《中华人民共和国食品安全法》第三十八条）",
        "source_ids": [
          "S04",
          "S03"
        ]
      }
    },
    {
      "id": "REL063",
      "subject": "桂花",
      "predicate": "身份",
      "object": "食用花卉",
      "value": "传统食用花卉",
      "knowledge_id": "K006",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "反过来，目录之外的原料也不是都不能用。玫瑰花（重瓣红玫瑰）2010 年经原卫生部批准按普通食品原料管理，桂花按传统食用花卉管理，都可以泡，但它们的身份是“普通食品”，不能对外叫“药食同源”，也不能拿目录当卖点宣传。这个区别在广告法上是两回事。",
        "locator": "K006《药食同源名单里到底有多少种》正文第 4 段（来源 《按照传统既是食品又是中药材的物质目录》（2002 年 87 种；2019 年第 8 号公告 6 种；2023 年第 9 号公告 9 种；2024 年第 4 号公告 4 种，累计 106 种）；《中华人民共和国食品安全法》第三十八条）",
        "source_ids": [
          "S04",
          "S03"
        ]
      }
    },
    {
      "id": "REL064",
      "subject": "药食同源目录",
      "predicate": "考察",
      "object": "安全性",
      "value": "三十年食用习惯与药典收录",
      "knowledge_id": "K006",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 5,
        "excerpt": "还有一点值得说清楚：进目录的门槛是“有三十年以上的传统食用习惯、已列入《中国药典》、安全性评估未发现问题”，考察的是吃过多久、有没有标准、安不安全。它从来没有考察过“有没有用”。所以目录能证明一味原料可以吃，证明不了一杯茶能治什么。",
        "locator": "K006《药食同源名单里到底有多少种》正文第 5 段（来源 《按照传统既是食品又是中药材的物质目录》（2002 年 87 种；2019 年第 8 号公告 6 种；2023 年第 9 号公告 9 种；2024 年第 4 号公告 4 种，累计 106 种）；《中华人民共和国食品安全法》第三十八条）",
        "source_ids": [
          "S04",
          "S03"
        ]
      }
    },
    {
      "id": "REL065",
      "subject": "药食同源目录",
      "predicate": "不能证明",
      "object": "功效",
      "value": "只证明能不能吃",
      "knowledge_id": "K006",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 5,
        "excerpt": "还有一点值得说清楚：进目录的门槛是“有三十年以上的传统食用习惯、已列入《中国药典》、安全性评估未发现问题”，考察的是吃过多久、有没有标准、安不安全。它从来没有考察过“有没有用”。所以目录能证明一味原料可以吃，证明不了一杯茶能治什么。",
        "locator": "K006《药食同源名单里到底有多少种》正文第 5 段（来源 《按照传统既是食品又是中药材的物质目录》（2002 年 87 种；2019 年第 8 号公告 6 种；2023 年第 9 号公告 9 种；2024 年第 4 号公告 4 种，累计 106 种）；《中华人民共和国食品安全法》第三十八条）",
        "source_ids": [
          "S04",
          "S03"
        ]
      }
    },
    {
      "id": "REL066",
      "subject": "生姜红枣茶",
      "predicate": "配料",
      "object": "生姜",
      "value": "3 片约 5g",
      "knowledge_id": "K007",
      "support": "card",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "配料：生姜三片（约五克）、红枣三颗（去核）、水五百毫升。做法：冷水下锅，煮沸后转小火十分钟，可加少量红糖调味。",
        "locator": "K007《生姜红枣茶》正文第 1 段（来源 国家卫健委《既是食品又是中药材的物质目录》；《中华人民共和国药典》2020 年版）",
        "source_ids": [
          "S03",
          "S04"
        ]
      }
    },
    {
      "id": "REL067",
      "subject": "生姜红枣茶",
      "predicate": "配料",
      "object": "红枣",
      "value": "3 颗去核",
      "knowledge_id": "K007",
      "support": "card",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "配料：生姜三片（约五克）、红枣三颗（去核）、水五百毫升。做法：冷水下锅，煮沸后转小火十分钟，可加少量红糖调味。",
        "locator": "K007《生姜红枣茶》正文第 1 段（来源 国家卫健委《既是食品又是中药材的物质目录》；《中华人民共和国药典》2020 年版）",
        "source_ids": [
          "S03",
          "S04"
        ]
      }
    },
    {
      "id": "REL068",
      "subject": "生姜红枣茶",
      "predicate": "配料",
      "object": "红糖",
      "value": "少量",
      "knowledge_id": "K007",
      "support": "card",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "配料：生姜三片（约五克）、红枣三颗（去核）、水五百毫升。做法：冷水下锅，煮沸后转小火十分钟，可加少量红糖调味。",
        "locator": "K007《生姜红枣茶》正文第 1 段（来源 国家卫健委《既是食品又是中药材的物质目录》；《中华人民共和国药典》2020 年版）",
        "source_ids": [
          "S03",
          "S04"
        ]
      }
    },
    {
      "id": "REL069",
      "subject": "生姜红枣茶",
      "predicate": "加水量",
      "object": "白水",
      "value": "500ml",
      "knowledge_id": "K007",
      "support": "card",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "配料：生姜三片（约五克）、红枣三颗（去核）、水五百毫升。做法：冷水下锅，煮沸后转小火十分钟，可加少量红糖调味。",
        "locator": "K007《生姜红枣茶》正文第 1 段（来源 国家卫健委《既是食品又是中药材的物质目录》；《中华人民共和国药典》2020 年版）",
        "source_ids": [
          "S03",
          "S04"
        ]
      }
    },
    {
      "id": "REL070",
      "subject": "生姜",
      "predicate": "身份",
      "object": "药食同源目录",
      "value": "2002 首批",
      "knowledge_id": "K007",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "生姜和枣都在药食同源目录里，属于二〇〇二年首批公布的品种，作为食品原料使用有明确依据。这解决的是“能不能吃”的问题，不等于“吃了有什么用”。",
        "locator": "K007《生姜红枣茶》正文第 2 段（来源 国家卫健委《既是食品又是中药材的物质目录》；《中华人民共和国药典》2020 年版）",
        "source_ids": [
          "S03",
          "S04"
        ]
      }
    },
    {
      "id": "REL071",
      "subject": "红枣",
      "predicate": "身份",
      "object": "药食同源目录",
      "value": "2002 首批",
      "knowledge_id": "K007",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "生姜和枣都在药食同源目录里，属于二〇〇二年首批公布的品种，作为食品原料使用有明确依据。这解决的是“能不能吃”的问题，不等于“吃了有什么用”。",
        "locator": "K007《生姜红枣茶》正文第 2 段（来源 国家卫健委《既是食品又是中药材的物质目录》；《中华人民共和国药典》2020 年版）",
        "source_ids": [
          "S03",
          "S04"
        ]
      }
    },
    {
      "id": "REL072",
      "subject": "生姜红枣茶",
      "predicate": "适用",
      "object": "受寒",
      "value": "暖身出汗体感",
      "knowledge_id": "K007",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 3,
        "excerpt": "传统上这个搭配用于受寒之后暖身，喝下去身体发热、出汗，体感是明显的。需要说清楚的是：这属于饮食调理范畴的体感经验，不是治疗手段，不能替代感冒药，更不能替代就医。如果已经发热、咽痛加重，该吃药吃药，该看医生看医生。",
        "locator": "K007《生姜红枣茶》正文第 3 段（来源 国家卫健委《既是食品又是中药材的物质目录》；《中华人民共和国药典》2020 年版）",
        "source_ids": [
          "S03",
          "S04"
        ]
      }
    },
    {
      "id": "REL073",
      "subject": "生姜红枣茶",
      "predicate": "性质",
      "object": "饮食调理",
      "value": "不能替代药物与就医",
      "knowledge_id": "K007",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 3,
        "excerpt": "传统上这个搭配用于受寒之后暖身，喝下去身体发热、出汗，体感是明显的。需要说清楚的是：这属于饮食调理范畴的体感经验，不是治疗手段，不能替代感冒药，更不能替代就医。如果已经发热、咽痛加重，该吃药吃药，该看医生看医生。",
        "locator": "K007《生姜红枣茶》正文第 3 段（来源 国家卫健委《既是食品又是中药材的物质目录》；《中华人民共和国药典》2020 年版）",
        "source_ids": [
          "S03",
          "S04"
        ]
      }
    },
    {
      "id": "REL074",
      "subject": "生姜红枣茶",
      "predicate": "不宜",
      "object": "口腔溃疡",
      "value": "口干咽痛者",
      "knowledge_id": "K007",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "不适合的人群：口干、咽痛、口腔溃疡、便秘、容易长痘的人，这类表现按传统说法属于“偏热”，再加生姜会更不舒服。睡前也不建议喝，部分人会觉得燥、影响入睡。",
        "locator": "K007《生姜红枣茶》正文第 4 段（来源 国家卫健委《既是食品又是中药材的物质目录》；《中华人民共和国药典》2020 年版）",
        "source_ids": [
          "S03",
          "S04"
        ]
      }
    },
    {
      "id": "REL075",
      "subject": "生姜红枣茶",
      "predicate": "不宜",
      "object": "睡前",
      "value": "部分人觉得燥",
      "knowledge_id": "K007",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "不适合的人群：口干、咽痛、口腔溃疡、便秘、容易长痘的人，这类表现按传统说法属于“偏热”，再加生姜会更不舒服。睡前也不建议喝，部分人会觉得燥、影响入睡。",
        "locator": "K007《生姜红枣茶》正文第 4 段（来源 国家卫健委《既是食品又是中药材的物质目录》；《中华人民共和国药典》2020 年版）",
        "source_ids": [
          "S03",
          "S04"
        ]
      }
    },
    {
      "id": "REL076",
      "subject": "生姜红枣茶",
      "predicate": "含糖量",
      "object": "糖",
      "value": "5~8g/杯",
      "knowledge_id": "K007",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 5,
        "excerpt": "糖尿病人群不要加红糖，红枣本身含糖也不低，一杯大约五到八克糖，要计入当天的碳水总量。",
        "locator": "K007《生姜红枣茶》正文第 5 段（来源 国家卫健委《既是食品又是中药材的物质目录》；《中华人民共和国药典》2020 年版）",
        "source_ids": [
          "S03",
          "S04"
        ]
      }
    },
    {
      "id": "REL077",
      "subject": "桂圆枸杞茶",
      "predicate": "配料",
      "object": "桂圆肉",
      "value": "5 颗",
      "knowledge_id": "K008",
      "support": "card",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "配料：桂圆肉（龙眼肉）五颗、枸杞子十粒、水四百毫升，八十度左右冲泡，焖五分钟。两者都在药食同源目录内，同属二〇〇二年首批品种。",
        "locator": "K008《桂圆枸杞茶》正文第 1 段（来源 国家卫健委《既是食品又是中药材的物质目录》；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S04",
          "S09"
        ]
      }
    },
    {
      "id": "REL078",
      "subject": "桂圆枸杞茶",
      "predicate": "配料",
      "object": "枸杞子",
      "value": "10 粒",
      "knowledge_id": "K008",
      "support": "card",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "配料：桂圆肉（龙眼肉）五颗、枸杞子十粒、水四百毫升，八十度左右冲泡，焖五分钟。两者都在药食同源目录内，同属二〇〇二年首批品种。",
        "locator": "K008《桂圆枸杞茶》正文第 1 段（来源 国家卫健委《既是食品又是中药材的物质目录》；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S04",
          "S09"
        ]
      }
    },
    {
      "id": "REL079",
      "subject": "桂圆枸杞茶",
      "predicate": "冲泡水温",
      "object": "水温",
      "value": "80℃左右",
      "knowledge_id": "K008",
      "support": "card",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "配料：桂圆肉（龙眼肉）五颗、枸杞子十粒、水四百毫升，八十度左右冲泡，焖五分钟。两者都在药食同源目录内，同属二〇〇二年首批品种。",
        "locator": "K008《桂圆枸杞茶》正文第 1 段（来源 国家卫健委《既是食品又是中药材的物质目录》；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S04",
          "S09"
        ]
      }
    },
    {
      "id": "REL080",
      "subject": "桂圆枸杞茶",
      "predicate": "浸泡时间",
      "object": "浸泡时间",
      "value": "焖 5 分钟",
      "knowledge_id": "K008",
      "support": "card",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "配料：桂圆肉（龙眼肉）五颗、枸杞子十粒、水四百毫升，八十度左右冲泡，焖五分钟。两者都在药食同源目录内，同属二〇〇二年首批品种。",
        "locator": "K008《桂圆枸杞茶》正文第 1 段（来源 国家卫健委《既是食品又是中药材的物质目录》；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S04",
          "S09"
        ]
      }
    },
    {
      "id": "REL081",
      "subject": "桂圆肉",
      "predicate": "身份",
      "object": "药食同源目录",
      "value": "2002 首批",
      "knowledge_id": "K008",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "配料：桂圆肉（龙眼肉）五颗、枸杞子十粒、水四百毫升，八十度左右冲泡，焖五分钟。两者都在药食同源目录内，同属二〇〇二年首批品种。",
        "locator": "K008《桂圆枸杞茶》正文第 1 段（来源 国家卫健委《既是食品又是中药材的物质目录》；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S04",
          "S09"
        ]
      }
    },
    {
      "id": "REL082",
      "subject": "枸杞子",
      "predicate": "身份",
      "object": "药食同源目录",
      "value": "2002 首批",
      "knowledge_id": "K008",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "配料：桂圆肉（龙眼肉）五颗、枸杞子十粒、水四百毫升，八十度左右冲泡，焖五分钟。两者都在药食同源目录内，同属二〇〇二年首批品种。",
        "locator": "K008《桂圆枸杞茶》正文第 1 段（来源 国家卫健委《既是食品又是中药材的物质目录》；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S04",
          "S09"
        ]
      }
    },
    {
      "id": "REL083",
      "subject": "补气血",
      "predicate": "缺乏",
      "object": "现代营养学",
      "value": "没有对应指标",
      "knowledge_id": "K008",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "“补气血”这个说法来自传统中医语境，现代营养学里没有对应的指标，也测不出来。把它写成功效，既不合规，也没法验证。这条知识真正的价值在于：它是一杯不含添加糖的天然甜味饮品，可以替代奶茶、含糖饮料——这个替换本身对健康是有意义的。",
        "locator": "K008《桂圆枸杞茶》正文第 2 段（来源 国家卫健委《既是食品又是中药材的物质目录》；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S04",
          "S09"
        ]
      }
    },
    {
      "id": "REL084",
      "subject": "桂圆枸杞茶",
      "predicate": "替代",
      "object": "奶茶",
      "value": "无添加糖的甜味饮品",
      "knowledge_id": "K008",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "“补气血”这个说法来自传统中医语境，现代营养学里没有对应的指标，也测不出来。把它写成功效，既不合规，也没法验证。这条知识真正的价值在于：它是一杯不含添加糖的天然甜味饮品，可以替代奶茶、含糖饮料——这个替换本身对健康是有意义的。",
        "locator": "K008《桂圆枸杞茶》正文第 2 段（来源 国家卫健委《既是食品又是中药材的物质目录》；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S04",
          "S09"
        ]
      }
    },
    {
      "id": "REL085",
      "subject": "桂圆枸杞茶",
      "predicate": "含糖量",
      "object": "糖",
      "value": "十几克/杯",
      "knowledge_id": "K008",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 3,
        "excerpt": "需要提醒的是糖分。桂圆肉是干制品，含糖量在百分之六十以上，五颗大约八到十克糖；枸杞也含糖。一杯下来十几克糖是有的，糖尿病人群要计入总碳水，不能当“无糖茶”喝。",
        "locator": "K008《桂圆枸杞茶》正文第 3 段（来源 国家卫健委《既是食品又是中药材的物质目录》；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S04",
          "S09"
        ]
      }
    },
    {
      "id": "REL086",
      "subject": "桂圆枸杞茶",
      "predicate": "不宜",
      "object": "咽痛",
      "value": "感冒发热期间",
      "knowledge_id": "K008",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "不适合的情况：感冒发热期间、咽痛、口腔溃疡时不建议，甜腻的东西容易加重不适。另外桂圆性温，体质偏热、容易上火的人少喝。",
        "locator": "K008《桂圆枸杞茶》正文第 4 段（来源 国家卫健委《既是食品又是中药材的物质目录》；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S04",
          "S09"
        ]
      }
    },
    {
      "id": "REL087",
      "subject": "桂圆枸杞茶",
      "predicate": "不宜",
      "object": "上火",
      "value": "体质偏热者",
      "knowledge_id": "K008",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "不适合的情况：感冒发热期间、咽痛、口腔溃疡时不建议，甜腻的东西容易加重不适。另外桂圆性温，体质偏热、容易上火的人少喝。",
        "locator": "K008《桂圆枸杞茶》正文第 4 段（来源 国家卫健委《既是食品又是中药材的物质目录》；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S04",
          "S09"
        ]
      }
    },
    {
      "id": "REL088",
      "subject": "菊花决明子茶",
      "predicate": "配料",
      "object": "菊花",
      "value": "5 朵杭白菊",
      "knowledge_id": "K009",
      "support": "card",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "配料：杭白菊五朵、炒决明子三克，沸水冲泡五分钟。菊花和决明子都在药食同源目录内，属二〇〇二年首批品种。决明子建议买炒制过的，生决明子对肠胃刺激更大。",
        "locator": "K009《菊花决明子茶》正文第 1 段（来源 《中华人民共和国药典》2020 年版；国家卫健委《既是食品又是中药材的物质目录》）",
        "source_ids": [
          "S03",
          "S04"
        ]
      }
    },
    {
      "id": "REL089",
      "subject": "菊花决明子茶",
      "predicate": "配料",
      "object": "决明子",
      "value": "3g 炒制",
      "knowledge_id": "K009",
      "support": "card",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "配料：杭白菊五朵、炒决明子三克，沸水冲泡五分钟。菊花和决明子都在药食同源目录内，属二〇〇二年首批品种。决明子建议买炒制过的，生决明子对肠胃刺激更大。",
        "locator": "K009《菊花决明子茶》正文第 1 段（来源 《中华人民共和国药典》2020 年版；国家卫健委《既是食品又是中药材的物质目录》）",
        "source_ids": [
          "S03",
          "S04"
        ]
      }
    },
    {
      "id": "REL090",
      "subject": "菊花决明子茶",
      "predicate": "浸泡时间",
      "object": "浸泡时间",
      "value": "5 分钟",
      "knowledge_id": "K009",
      "support": "card",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "配料：杭白菊五朵、炒决明子三克，沸水冲泡五分钟。菊花和决明子都在药食同源目录内，属二〇〇二年首批品种。决明子建议买炒制过的，生决明子对肠胃刺激更大。",
        "locator": "K009《菊花决明子茶》正文第 1 段（来源 《中华人民共和国药典》2020 年版；国家卫健委《既是食品又是中药材的物质目录》）",
        "source_ids": [
          "S03",
          "S04"
        ]
      }
    },
    {
      "id": "REL091",
      "subject": "菊花",
      "predicate": "含",
      "object": "叶黄素",
      "value": "",
      "knowledge_id": "K009",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "传统上这个搭配用于“清肝明目”。现代研究确实关注过菊花中的叶黄素、玉米黄质等成分，但通过泡茶摄入的量很低，而且这些成分是否真能到达视网膜、起多大作用，证据并不充分。所以不能写成“喝了能护眼”。",
        "locator": "K009《菊花决明子茶》正文第 2 段（来源 《中华人民共和国药典》2020 年版；国家卫健委《既是食品又是中药材的物质目录》）",
        "source_ids": [
          "S03",
          "S04"
        ]
      }
    },
    {
      "id": "REL092",
      "subject": "菊花茶",
      "predicate": "不能",
      "object": "眼干",
      "value": "护眼证据不充分",
      "knowledge_id": "K009",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "传统上这个搭配用于“清肝明目”。现代研究确实关注过菊花中的叶黄素、玉米黄质等成分，但通过泡茶摄入的量很低，而且这些成分是否真能到达视网膜、起多大作用，证据并不充分。所以不能写成“喝了能护眼”。",
        "locator": "K009《菊花决明子茶》正文第 2 段（来源 《中华人民共和国药典》2020 年版；国家卫健委《既是食品又是中药材的物质目录》）",
        "source_ids": [
          "S03",
          "S04"
        ]
      }
    },
    {
      "id": "REL093",
      "subject": "眼干",
      "predicate": "原因",
      "object": "近距离用眼",
      "value": "眨眼次数减少",
      "knowledge_id": "K009",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 3,
        "excerpt": "眼睛干涩更常见的原因是长时间近距离用眼、眨眼次数减少、环境干燥。有效的做法是每用眼四十分钟远眺五分钟、有意识地多眨眼、必要时用人工泪液。",
        "locator": "K009《菊花决明子茶》正文第 3 段（来源 《中华人民共和国药典》2020 年版；国家卫健委《既是食品又是中药材的物质目录》）",
        "source_ids": [
          "S03",
          "S04"
        ]
      }
    },
    {
      "id": "REL094",
      "subject": "决明子",
      "predicate": "含",
      "object": "蒽醌类",
      "value": "",
      "knowledge_id": "K009",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "决明子含蒽醌类成分，有通便作用。脾虚容易腹泻的人、孕妇不建议喝。长期大量饮用含蒽醌的饮品，可能引起肠道依赖，不建议天天当水喝。",
        "locator": "K009《菊花决明子茶》正文第 4 段（来源 《中华人民共和国药典》2020 年版；国家卫健委《既是食品又是中药材的物质目录》）",
        "source_ids": [
          "S03",
          "S04"
        ]
      }
    },
    {
      "id": "REL095",
      "subject": "蒽醌类",
      "predicate": "作用",
      "object": "通便",
      "value": "",
      "knowledge_id": "K009",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "决明子含蒽醌类成分，有通便作用。脾虚容易腹泻的人、孕妇不建议喝。长期大量饮用含蒽醌的饮品，可能引起肠道依赖，不建议天天当水喝。",
        "locator": "K009《菊花决明子茶》正文第 4 段（来源 《中华人民共和国药典》2020 年版；国家卫健委《既是食品又是中药材的物质目录》）",
        "source_ids": [
          "S03",
          "S04"
        ]
      }
    },
    {
      "id": "REL096",
      "subject": "菊花决明子茶",
      "predicate": "不宜",
      "object": "脾虚腹泻人群",
      "value": "",
      "knowledge_id": "K009",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "决明子含蒽醌类成分，有通便作用。脾虚容易腹泻的人、孕妇不建议喝。长期大量饮用含蒽醌的饮品，可能引起肠道依赖，不建议天天当水喝。",
        "locator": "K009《菊花决明子茶》正文第 4 段（来源 《中华人民共和国药典》2020 年版；国家卫健委《既是食品又是中药材的物质目录》）",
        "source_ids": [
          "S03",
          "S04"
        ]
      }
    },
    {
      "id": "REL097",
      "subject": "菊花决明子茶",
      "predicate": "不宜",
      "object": "孕妇",
      "value": "",
      "knowledge_id": "K009",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "决明子含蒽醌类成分，有通便作用。脾虚容易腹泻的人、孕妇不建议喝。长期大量饮用含蒽醌的饮品，可能引起肠道依赖，不建议天天当水喝。",
        "locator": "K009《菊花决明子茶》正文第 4 段（来源 《中华人民共和国药典》2020 年版；国家卫健委《既是食品又是中药材的物质目录》）",
        "source_ids": [
          "S03",
          "S04"
        ]
      }
    },
    {
      "id": "REL098",
      "subject": "眼干",
      "predicate": "就医",
      "object": "眼科",
      "value": "持续一周以上",
      "knowledge_id": "K009",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 5,
        "excerpt": "什么情况该就医：眼睛干涩持续超过一周、伴视力下降、眼痛、畏光，或者单眼发红，应去眼科检查，不要靠茶饮拖延。",
        "locator": "K009《菊花决明子茶》正文第 5 段（来源 《中华人民共和国药典》2020 年版；国家卫健委《既是食品又是中药材的物质目录》）",
        "source_ids": [
          "S03",
          "S04"
        ]
      }
    },
    {
      "id": "REL099",
      "subject": "陈皮普洱茶",
      "predicate": "配料",
      "object": "陈皮",
      "value": "2g",
      "knowledge_id": "K010",
      "support": "card",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "配料：陈皮两克、熟普洱五克，一百度水冲泡，第一泡快速洗茶后倒掉，第二泡开始喝。橘皮在药食同源目录内，属二〇〇二年首批品种，目录里写的是“橘皮”。",
        "locator": "K010《陈皮普洱茶》正文第 1 段（来源 《茶叶分类》GB/T 30766—2014；国家卫健委《既是食品又是中药材的物质目录》；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S01",
          "S04",
          "S05"
        ]
      }
    },
    {
      "id": "REL100",
      "subject": "陈皮普洱茶",
      "predicate": "配料",
      "object": "普洱",
      "value": "5g 熟普",
      "knowledge_id": "K010",
      "support": "card",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "配料：陈皮两克、熟普洱五克，一百度水冲泡，第一泡快速洗茶后倒掉，第二泡开始喝。橘皮在药食同源目录内，属二〇〇二年首批品种，目录里写的是“橘皮”。",
        "locator": "K010《陈皮普洱茶》正文第 1 段（来源 《茶叶分类》GB/T 30766—2014；国家卫健委《既是食品又是中药材的物质目录》；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S01",
          "S04",
          "S05"
        ]
      }
    },
    {
      "id": "REL101",
      "subject": "陈皮普洱茶",
      "predicate": "冲泡水温",
      "object": "水温",
      "value": "100℃",
      "knowledge_id": "K010",
      "support": "card",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "配料：陈皮两克、熟普洱五克，一百度水冲泡，第一泡快速洗茶后倒掉，第二泡开始喝。橘皮在药食同源目录内，属二〇〇二年首批品种，目录里写的是“橘皮”。",
        "locator": "K010《陈皮普洱茶》正文第 1 段（来源 《茶叶分类》GB/T 30766—2014；国家卫健委《既是食品又是中药材的物质目录》；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S01",
          "S04",
          "S05"
        ]
      }
    },
    {
      "id": "REL102",
      "subject": "橘皮",
      "predicate": "身份",
      "object": "药食同源目录",
      "value": "2002 首批",
      "knowledge_id": "K010",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "配料：陈皮两克、熟普洱五克，一百度水冲泡，第一泡快速洗茶后倒掉，第二泡开始喝。橘皮在药食同源目录内，属二〇〇二年首批品种，目录里写的是“橘皮”。",
        "locator": "K010《陈皮普洱茶》正文第 1 段（来源 《茶叶分类》GB/T 30766—2014；国家卫健委《既是食品又是中药材的物质目录》；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S01",
          "S04",
          "S05"
        ]
      }
    },
    {
      "id": "REL103",
      "subject": "鲜橘皮",
      "predicate": "风险",
      "object": "农药残留",
      "value": "另含保鲜蜡、挥发油刺激强",
      "knowledge_id": "K010",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "不建议用家里吃剩的新鲜橘皮直接泡水。鲜橘皮表面可能有农药残留和保鲜蜡，而且挥发油含量高，刺激性强。正规渠道的陈皮经过晾晒陈化，性质和风味都不一样。",
        "locator": "K010《陈皮普洱茶》正文第 2 段（来源 《茶叶分类》GB/T 30766—2014；国家卫健委《既是食品又是中药材的物质目录》；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S01",
          "S04",
          "S05"
        ]
      }
    },
    {
      "id": "REL104",
      "subject": "普洱",
      "predicate": "归属",
      "object": "黑茶",
      "value": "后发酵",
      "knowledge_id": "K010",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 3,
        "excerpt": "熟普属于后发酵的黑茶，茶多酚经过微生物发酵转化，涩味低，对胃的刺激比绿茶、生普小。加上陈皮中的挥发油，饭后喝确实有解腻的体感。",
        "locator": "K010《陈皮普洱茶》正文第 3 段（来源 《茶叶分类》GB/T 30766—2014；国家卫健委《既是食品又是中药材的物质目录》；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S01",
          "S04",
          "S05"
        ]
      }
    },
    {
      "id": "REL105",
      "subject": "普洱",
      "predicate": "刺激",
      "object": "胃黏膜",
      "value": "弱于绿茶与生普",
      "knowledge_id": "K010",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 3,
        "excerpt": "熟普属于后发酵的黑茶，茶多酚经过微生物发酵转化，涩味低，对胃的刺激比绿茶、生普小。加上陈皮中的挥发油，饭后喝确实有解腻的体感。",
        "locator": "K010《陈皮普洱茶》正文第 3 段（来源 《茶叶分类》GB/T 30766—2014；国家卫健委《既是食品又是中药材的物质目录》；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S01",
          "S04",
          "S05"
        ]
      }
    },
    {
      "id": "REL106",
      "subject": "陈皮普洱茶",
      "predicate": "适用",
      "object": "解腻",
      "value": "饭后",
      "knowledge_id": "K010",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 3,
        "excerpt": "熟普属于后发酵的黑茶，茶多酚经过微生物发酵转化，涩味低，对胃的刺激比绿茶、生普小。加上陈皮中的挥发油，饭后喝确实有解腻的体感。",
        "locator": "K010《陈皮普洱茶》正文第 3 段（来源 《茶叶分类》GB/T 30766—2014；国家卫健委《既是食品又是中药材的物质目录》；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S01",
          "S04",
          "S05"
        ]
      }
    },
    {
      "id": "REL107",
      "subject": "茶",
      "predicate": "影响",
      "object": "铁吸收率",
      "value": "饭后立即大量喝",
      "knowledge_id": "K010",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "一个容易被忽略的点：饭后立刻大量喝茶，茶多酚会和非血红素铁结合，影响铁吸收。建议饭后三十分钟再喝，缺铁性贫血的人群更要注意。",
        "locator": "K010《陈皮普洱茶》正文第 4 段（来源 《茶叶分类》GB/T 30766—2014；国家卫健委《既是食品又是中药材的物质目录》；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S01",
          "S04",
          "S05"
        ]
      }
    },
    {
      "id": "REL108",
      "subject": "缺铁人群",
      "predicate": "建议",
      "object": "淡茶",
      "value": "饭后 30 分钟再喝",
      "knowledge_id": "K010",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "一个容易被忽略的点：饭后立刻大量喝茶，茶多酚会和非血红素铁结合，影响铁吸收。建议饭后三十分钟再喝，缺铁性贫血的人群更要注意。",
        "locator": "K010《陈皮普洱茶》正文第 4 段（来源 《茶叶分类》GB/T 30766—2014；国家卫健委《既是食品又是中药材的物质目录》；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S01",
          "S04",
          "S05"
        ]
      }
    },
    {
      "id": "REL109",
      "subject": "陈皮普洱茶",
      "predicate": "不宜",
      "object": "胃食管反流",
      "value": "浓茶加重烧心",
      "knowledge_id": "K010",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 5,
        "excerpt": "不适合：反流性食管炎、胃酸分泌过多的人，浓茶会加重烧心感；失眠人群晚上不要喝，熟普同样含咖啡因。",
        "locator": "K010《陈皮普洱茶》正文第 5 段（来源 《茶叶分类》GB/T 30766—2014；国家卫健委《既是食品又是中药材的物质目录》；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S01",
          "S04",
          "S05"
        ]
      }
    },
    {
      "id": "REL110",
      "subject": "普洱",
      "predicate": "含",
      "object": "咖啡因",
      "value": "",
      "knowledge_id": "K010",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 5,
        "excerpt": "不适合：反流性食管炎、胃酸分泌过多的人，浓茶会加重烧心感；失眠人群晚上不要喝，熟普同样含咖啡因。",
        "locator": "K010《陈皮普洱茶》正文第 5 段（来源 《茶叶分类》GB/T 30766—2014；国家卫健委《既是食品又是中药材的物质目录》；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S01",
          "S04",
          "S05"
        ]
      }
    },
    {
      "id": "REL111",
      "subject": "山楂荷叶茶",
      "predicate": "配料",
      "object": "山楂",
      "value": "3 片干山楂",
      "knowledge_id": "K011",
      "support": "card",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "配料：干山楂三片、干荷叶两克，水五百毫升煮八分钟。山楂、荷叶都在药食同源目录内，属二〇〇二年首批品种。",
        "locator": "K011《山楂荷叶茶》正文第 1 段（来源 国家卫健委《既是食品又是中药材的物质目录》；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S04",
          "S05"
        ]
      }
    },
    {
      "id": "REL112",
      "subject": "山楂荷叶茶",
      "predicate": "配料",
      "object": "荷叶",
      "value": "2g 干荷叶",
      "knowledge_id": "K011",
      "support": "card",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "配料：干山楂三片、干荷叶两克，水五百毫升煮八分钟。山楂、荷叶都在药食同源目录内，属二〇〇二年首批品种。",
        "locator": "K011《山楂荷叶茶》正文第 1 段（来源 国家卫健委《既是食品又是中药材的物质目录》；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S04",
          "S05"
        ]
      }
    },
    {
      "id": "REL113",
      "subject": "山楂",
      "predicate": "含",
      "object": "有机酸",
      "value": "",
      "knowledge_id": "K011",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "山楂含有机酸，能促进胃酸分泌，饭后少量饮用对消化有一定帮助，这是它被广泛使用的原因。但空腹喝、或者本身胃酸多的人喝了，容易反酸、胃部不适。",
        "locator": "K011《山楂荷叶茶》正文第 2 段（来源 国家卫健委《既是食品又是中药材的物质目录》；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S04",
          "S05"
        ]
      }
    },
    {
      "id": "REL114",
      "subject": "有机酸",
      "predicate": "促进",
      "object": "胃酸",
      "value": "分泌",
      "knowledge_id": "K011",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "山楂含有机酸，能促进胃酸分泌，饭后少量饮用对消化有一定帮助，这是它被广泛使用的原因。但空腹喝、或者本身胃酸多的人喝了，容易反酸、胃部不适。",
        "locator": "K011《山楂荷叶茶》正文第 2 段（来源 国家卫健委《既是食品又是中药材的物质目录》；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S04",
          "S05"
        ]
      }
    },
    {
      "id": "REL115",
      "subject": "山楂荷叶茶",
      "predicate": "证据不足",
      "object": "体脂",
      "value": "无可靠减脂证据",
      "knowledge_id": "K011",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 3,
        "excerpt": "关于“减脂”：目前没有可靠证据表明喝山楂荷叶茶能减少体脂。市面上不少“减肥茶”实际靠番泻叶等刺激性泻药起效，减掉的是水分和肠道内容物，停用就反弹，长期使用还可能损伤肠道功能。这条一定要写清楚，不能让用户误以为喝了就能瘦。",
        "locator": "K011《山楂荷叶茶》正文第 3 段（来源 国家卫健委《既是食品又是中药材的物质目录》；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S04",
          "S05"
        ]
      }
    },
    {
      "id": "REL116",
      "subject": "减肥茶",
      "predicate": "起效原理",
      "object": "番泻叶",
      "value": "刺激性泻药致腹泻",
      "knowledge_id": "K011",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 3,
        "excerpt": "关于“减脂”：目前没有可靠证据表明喝山楂荷叶茶能减少体脂。市面上不少“减肥茶”实际靠番泻叶等刺激性泻药起效，减掉的是水分和肠道内容物，停用就反弹，长期使用还可能损伤肠道功能。这条一定要写清楚，不能让用户误以为喝了就能瘦。",
        "locator": "K011《山楂荷叶茶》正文第 3 段（来源 国家卫健委《既是食品又是中药材的物质目录》；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S04",
          "S05"
        ]
      }
    },
    {
      "id": "REL117",
      "subject": "体重",
      "predicate": "取决",
      "object": "能量平衡",
      "value": "总摄入与总消耗之差",
      "knowledge_id": "K011",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "体重管理的核心是能量平衡，靠的是总摄入和总消耗的差，任何茶饮都只是配角。真正有效的做法是减少含糖饮料、增加日常活动量。",
        "locator": "K011《山楂荷叶茶》正文第 4 段（来源 国家卫健委《既是食品又是中药材的物质目录》；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S04",
          "S05"
        ]
      }
    },
    {
      "id": "REL118",
      "subject": "山楂荷叶茶",
      "predicate": "不宜",
      "object": "孕妇",
      "value": "",
      "knowledge_id": "K011",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 5,
        "excerpt": "孕妇不建议饮用。山楂在传统上被认为可能刺激子宫收缩，虽然现代证据有限，但属于常规回避项，没有必要冒这个风险。",
        "locator": "K011《山楂荷叶茶》正文第 5 段（来源 国家卫健委《既是食品又是中药材的物质目录》；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S04",
          "S05"
        ]
      }
    },
    {
      "id": "REL119",
      "subject": "浓茶",
      "predicate": "掩盖",
      "object": "疲劳信号",
      "value": "用咖啡因压住",
      "knowledge_id": "K014",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "熬夜后用浓茶提神，本质是用咖啡因把疲劳信号盖住。代价是心率加快、胃部不适，而且咖啡因的半衰期有五小时左右，晚上更难入睡，第二天更累，容易形成循环。",
        "locator": "K014《熬夜之后喝什么》正文第 1 段（来源 《中国居民膳食指南（2022）》；EFSA《咖啡因安全性科学意见》（2015））",
        "source_ids": [
          "S05",
          "S06"
        ]
      }
    },
    {
      "id": "REL120",
      "subject": "咖啡因",
      "predicate": "半衰期",
      "object": "半衰期",
      "value": "约 5 小时",
      "knowledge_id": "K014",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "熬夜后用浓茶提神，本质是用咖啡因把疲劳信号盖住。代价是心率加快、胃部不适，而且咖啡因的半衰期有五小时左右，晚上更难入睡，第二天更累，容易形成循环。",
        "locator": "K014《熬夜之后喝什么》正文第 1 段（来源 《中国居民膳食指南（2022）》；EFSA《咖啡因安全性科学意见》（2015））",
        "source_ids": [
          "S05",
          "S06"
        ]
      }
    },
    {
      "id": "REL121",
      "subject": "熬夜",
      "predicate": "建议",
      "object": "白水",
      "value": "当晚与次日以温水为主",
      "knowledge_id": "K014",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "比较合理的做法：熬夜当晚和第二天以温水为主，想喝点什么就泡淡茶，投茶量减半。避免空腹喝浓茶，空腹时咖啡因吸收快，容易出现心慌、手抖。",
        "locator": "K014《熬夜之后喝什么》正文第 2 段（来源 《中国居民膳食指南（2022）》；EFSA《咖啡因安全性科学意见》（2015））",
        "source_ids": [
          "S05",
          "S06"
        ]
      }
    },
    {
      "id": "REL122",
      "subject": "熬夜",
      "predicate": "建议",
      "object": "淡茶",
      "value": "投茶量减半",
      "knowledge_id": "K014",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "比较合理的做法：熬夜当晚和第二天以温水为主，想喝点什么就泡淡茶，投茶量减半。避免空腹喝浓茶，空腹时咖啡因吸收快，容易出现心慌、手抖。",
        "locator": "K014《熬夜之后喝什么》正文第 2 段（来源 《中国居民膳食指南（2022）》；EFSA《咖啡因安全性科学意见》（2015））",
        "source_ids": [
          "S05",
          "S06"
        ]
      }
    },
    {
      "id": "REL123",
      "subject": "空腹",
      "predicate": "加重",
      "object": "心慌心悸",
      "value": "咖啡因吸收快",
      "knowledge_id": "K014",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "比较合理的做法：熬夜当晚和第二天以温水为主，想喝点什么就泡淡茶，投茶量减半。避免空腹喝浓茶，空腹时咖啡因吸收快，容易出现心慌、手抖。",
        "locator": "K014《熬夜之后喝什么》正文第 2 段（来源 《中国居民膳食指南（2022）》；EFSA《咖啡因安全性科学意见》（2015））",
        "source_ids": [
          "S05",
          "S06"
        ]
      }
    },
    {
      "id": "REL124",
      "subject": "咖啡因",
      "predicate": "折算",
      "object": "淡茶",
      "value": "400mg 约等于 4 杯",
      "knowledge_id": "K014",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 3,
        "excerpt": "如果确实需要保持清醒（比如要开车），咖啡因可以短时起效，但要控制总量。按 EFSA 的评估，健康成人全天不超过四百毫克，大致相当于四杯淡茶或两杯咖啡。超过这个量，收益不会再增加，副作用倒是会叠加。",
        "locator": "K014《熬夜之后喝什么》正文第 3 段（来源 《中国居民膳食指南（2022）》；EFSA《咖啡因安全性科学意见》（2015））",
        "source_ids": [
          "S05",
          "S06"
        ]
      }
    },
    {
      "id": "REL125",
      "subject": "咖啡因",
      "predicate": "增加",
      "object": "心率",
      "value": "长期大量摄入",
      "knowledge_id": "K014",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "需要提醒的是长期影响。反复熬夜加大量咖啡因，对心血管是持续负担。如果熬夜后出现心悸、胸闷、持续头晕，不要硬扛，及时就医。",
        "locator": "K014《熬夜之后喝什么》正文第 4 段（来源 《中国居民膳食指南（2022）》；EFSA《咖啡因安全性科学意见》（2015））",
        "source_ids": [
          "S05",
          "S06"
        ]
      }
    },
    {
      "id": "REL126",
      "subject": "茶",
      "predicate": "不能替代",
      "object": "睡眠",
      "value": "",
      "knowledge_id": "K014",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 5,
        "excerpt": "最后一句实话：任何茶都替代不了睡眠。这条内容里不要出现“熬夜党必备”“护肝茶”这类暗示性表述。",
        "locator": "K014《熬夜之后喝什么》正文第 5 段（来源 《中国居民膳食指南（2022）》；EFSA《咖啡因安全性科学意见》（2015））",
        "source_ids": [
          "S05",
          "S06"
        ]
      }
    },
    {
      "id": "REL127",
      "subject": "茶多酚",
      "predicate": "降低",
      "object": "铁吸收率",
      "value": "",
      "knowledge_id": "K015",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "茶里的多酚类物质能与铁形成络合物，降低铁的吸收率。这种影响对植物性食物中的非血红素铁更明显，对肉类中的血红素铁影响较小。",
        "locator": "K015《饭后想喝茶》正文第 1 段（来源 《中国居民膳食指南（2022）》；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S05",
          "S09"
        ]
      }
    },
    {
      "id": "REL128",
      "subject": "茶多酚",
      "predicate": "影响更明显",
      "object": "非血红素铁",
      "value": "",
      "knowledge_id": "K015",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "茶里的多酚类物质能与铁形成络合物，降低铁的吸收率。这种影响对植物性食物中的非血红素铁更明显，对肉类中的血红素铁影响较小。",
        "locator": "K015《饭后想喝茶》正文第 1 段（来源 《中国居民膳食指南（2022）》；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S05",
          "S09"
        ]
      }
    },
    {
      "id": "REL129",
      "subject": "缺铁性贫血",
      "predicate": "建议",
      "object": "淡茶",
      "value": "餐后一小时并避免浓茶",
      "knowledge_id": "K015",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "健康人偶尔饭后喝一杯，实际影响有限，不必紧张。但有几类人需要注意：缺铁性贫血患者、孕妇、素食者，建议餐后一小时再喝茶，并且避免浓茶。",
        "locator": "K015《饭后想喝茶》正文第 2 段（来源 《中国居民膳食指南（2022）》；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S05",
          "S09"
        ]
      }
    },
    {
      "id": "REL130",
      "subject": "孕妇",
      "predicate": "建议",
      "object": "淡茶",
      "value": "避免浓茶",
      "knowledge_id": "K015",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "健康人偶尔饭后喝一杯，实际影响有限，不必紧张。但有几类人需要注意：缺铁性贫血患者、孕妇、素食者，建议餐后一小时再喝茶，并且避免浓茶。",
        "locator": "K015《饭后想喝茶》正文第 2 段（来源 《中国居民膳食指南（2022）》；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S05",
          "S09"
        ]
      }
    },
    {
      "id": "REL131",
      "subject": "白水",
      "predicate": "影响",
      "object": "胃排空",
      "value": "饭后大量喝会稀释胃液",
      "knowledge_id": "K015",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 3,
        "excerpt": "另一个常被忽略的点是量和浓度。饭后立刻大量喝水或茶，会稀释胃液、加快胃排空，影响消化。想喝就少量、淡一点。",
        "locator": "K015《饭后想喝茶》正文第 3 段（来源 《中国居民膳食指南（2022）》；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S05",
          "S09"
        ]
      }
    },
    {
      "id": "REL132",
      "subject": "铁剂",
      "predicate": "服用方式",
      "object": "白水",
      "value": "送服",
      "knowledge_id": "K015",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "如果正在服用铁剂，用白水送服，服药前后一小时内不要喝茶，也不要用茶送药。",
        "locator": "K015《饭后想喝茶》正文第 4 段（来源 《中国居民膳食指南（2022）》；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S05",
          "S09"
        ]
      }
    },
    {
      "id": "REL133",
      "subject": "铁剂",
      "predicate": "禁忌",
      "object": "茶",
      "value": "服药前后一小时内",
      "knowledge_id": "K015",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "如果正在服用铁剂，用白水送服，服药前后一小时内不要喝茶，也不要用茶送药。",
        "locator": "K015《饭后想喝茶》正文第 4 段（来源 《中国居民膳食指南（2022）》；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S05",
          "S09"
        ]
      }
    },
    {
      "id": "REL134",
      "subject": "咖啡因",
      "predicate": "影响",
      "object": "睡眠",
      "value": "单次 100mg 降低深睡眠比例",
      "knowledge_id": "K016",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "EFSA 的评估指出，单次一百毫克咖啡因（约两杯淡茶）在接近睡眠时间摄入，可能影响部分人的入睡时间和睡眠结构，包括深睡眠比例下降。",
        "locator": "K016《睡前三小时》正文第 2 段（来源 EFSA《咖啡因安全性科学意见》（2015）；《中国成人失眠诊断与治疗指南（2017 版）》）",
        "source_ids": [
          "S06",
          "S07"
        ]
      }
    },
    {
      "id": "REL135",
      "subject": "睡前",
      "predicate": "建议",
      "object": "玫瑰花",
      "value": "不含咖啡因",
      "knowledge_id": "K016",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 3,
        "excerpt": "替代方案：玫瑰花、菊花、大麦茶、陈皮水这类不含咖啡因的饮品。但要注意，睡前一小时内大量饮水会导致夜尿，同样打断睡眠，所以量要控制在一小杯。",
        "locator": "K016《睡前三小时》正文第 3 段（来源 EFSA《咖啡因安全性科学意见》（2015）；《中国成人失眠诊断与治疗指南（2017 版）》）",
        "source_ids": [
          "S06",
          "S07"
        ]
      }
    },
    {
      "id": "REL136",
      "subject": "睡前",
      "predicate": "建议",
      "object": "大麦茶",
      "value": "不含咖啡因",
      "knowledge_id": "K016",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 3,
        "excerpt": "替代方案：玫瑰花、菊花、大麦茶、陈皮水这类不含咖啡因的饮品。但要注意，睡前一小时内大量饮水会导致夜尿，同样打断睡眠，所以量要控制在一小杯。",
        "locator": "K016《睡前三小时》正文第 3 段（来源 EFSA《咖啡因安全性科学意见》（2015）；《中国成人失眠诊断与治疗指南（2017 版）》）",
        "source_ids": [
          "S06",
          "S07"
        ]
      }
    },
    {
      "id": "REL137",
      "subject": "睡前",
      "predicate": "不宜",
      "object": "白水",
      "value": "大量饮水致夜尿",
      "knowledge_id": "K016",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 3,
        "excerpt": "替代方案：玫瑰花、菊花、大麦茶、陈皮水这类不含咖啡因的饮品。但要注意，睡前一小时内大量饮水会导致夜尿，同样打断睡眠，所以量要控制在一小杯。",
        "locator": "K016《睡前三小时》正文第 3 段（来源 EFSA《咖啡因安全性科学意见》（2015）；《中国成人失眠诊断与治疗指南（2017 版）》）",
        "source_ids": [
          "S06",
          "S07"
        ]
      }
    },
    {
      "id": "REL138",
      "subject": "慢性失眠",
      "predicate": "标准",
      "object": "失眠频次",
      "value": "每周 3 次持续 3 个月",
      "knowledge_id": "K016",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "还有一个判断标准值得写进内容：如果你需要靠喝茶才能撑到睡觉，或者躺下后超过三十分钟睡不着、每周出现三次以上、持续三个月，按《中国成人失眠诊断与治疗指南》已经属于慢性失眠，应该去睡眠门诊或神经内科，而不是自己找“安神茶”调理。",
        "locator": "K016《睡前三小时》正文第 4 段（来源 EFSA《咖啡因安全性科学意见》（2015）；《中国成人失眠诊断与治疗指南（2017 版）》）",
        "source_ids": [
          "S06",
          "S07"
        ]
      }
    },
    {
      "id": "REL139",
      "subject": "成年男性",
      "predicate": "每日饮水量",
      "object": "白水",
      "value": "1700ml",
      "knowledge_id": "K017",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "《中国居民膳食指南（2022）》建议，成年男性每日饮水一千七百毫升，女性一千五百毫升，这是指直接喝进去的水，不包括食物中的水分。",
        "locator": "K017《办公室久坐》正文第 1 段（来源 《中国居民膳食指南（2022）》；EFSA《咖啡因安全性科学意见》（2015））",
        "source_ids": [
          "S05",
          "S06"
        ]
      }
    },
    {
      "id": "REL140",
      "subject": "成年女性",
      "predicate": "每日饮水量",
      "object": "白水",
      "value": "1500ml",
      "knowledge_id": "K017",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "《中国居民膳食指南（2022）》建议，成年男性每日饮水一千七百毫升，女性一千五百毫升，这是指直接喝进去的水，不包括食物中的水分。",
        "locator": "K017《办公室久坐》正文第 1 段（来源 《中国居民膳食指南（2022）》；EFSA《咖啡因安全性科学意见》（2015））",
        "source_ids": [
          "S05",
          "S06"
        ]
      }
    },
    {
      "id": "REL141",
      "subject": "茶",
      "predicate": "可作为",
      "object": "白水",
      "value": "水分来源之一",
      "knowledge_id": "K017",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "茶可以作为水分来源之一，但浓茶有利尿作用，喝太多反而增加水分流失。建议以淡茶为主，白水占一半以上。判断喝够没喝够，看尿液颜色最直接：浅黄色说明够了，深黄说明该补水了。",
        "locator": "K017《办公室久坐》正文第 2 段（来源 《中国居民膳食指南（2022）》；EFSA《咖啡因安全性科学意见》（2015））",
        "source_ids": [
          "S05",
          "S06"
        ]
      }
    },
    {
      "id": "REL142",
      "subject": "浓茶",
      "predicate": "导致",
      "object": "白水",
      "value": "利尿增加水分流失",
      "knowledge_id": "K017",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "茶可以作为水分来源之一，但浓茶有利尿作用，喝太多反而增加水分流失。建议以淡茶为主，白水占一半以上。判断喝够没喝够，看尿液颜色最直接：浅黄色说明够了，深黄说明该补水了。",
        "locator": "K017《办公室久坐》正文第 2 段（来源 《中国居民膳食指南（2022）》；EFSA《咖啡因安全性科学意见》（2015））",
        "source_ids": [
          "S05",
          "S06"
        ]
      }
    },
    {
      "id": "REL143",
      "subject": "尿液颜色",
      "predicate": "判断",
      "object": "补水",
      "value": "浅黄为够深黄为缺",
      "knowledge_id": "K017",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "茶可以作为水分来源之一，但浓茶有利尿作用，喝太多反而增加水分流失。建议以淡茶为主，白水占一半以上。判断喝够没喝够，看尿液颜色最直接：浅黄色说明够了，深黄说明该补水了。",
        "locator": "K017《办公室久坐》正文第 2 段（来源 《中国居民膳食指南（2022）》；EFSA《咖啡因安全性科学意见》（2015））",
        "source_ids": [
          "S05",
          "S06"
        ]
      }
    },
    {
      "id": "REL144",
      "subject": "久坐",
      "predicate": "核心问题",
      "object": "活动量",
      "value": "不足",
      "knowledge_id": "K017",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "最后要把重点说清楚：久坐带来的问题主要是活动量不足，任何茶都替代不了起身走动。每坐一小时起来活动三到五分钟，比换什么茶都有效。",
        "locator": "K017《办公室久坐》正文第 4 段（来源 《中国居民膳食指南（2022）》；EFSA《咖啡因安全性科学意见》（2015））",
        "source_ids": [
          "S05",
          "S06"
        ]
      }
    },
    {
      "id": "REL145",
      "subject": "久坐",
      "predicate": "建议",
      "object": "活动量",
      "value": "每小时活动 3~5 分钟",
      "knowledge_id": "K017",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "最后要把重点说清楚：久坐带来的问题主要是活动量不足，任何茶都替代不了起身走动。每坐一小时起来活动三到五分钟，比换什么茶都有效。",
        "locator": "K017《办公室久坐》正文第 4 段（来源 《中国居民膳食指南（2022）》；EFSA《咖啡因安全性科学意见》（2015））",
        "source_ids": [
          "S05",
          "S06"
        ]
      }
    },
    {
      "id": "REL146",
      "subject": "EGCG",
      "predicate": "影响",
      "object": "体脂",
      "value": "人体证据不一致效应量小",
      "knowledge_id": "K018",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "体外实验和部分小样本研究显示，绿茶提取物中的 EGCG 可能轻微影响脂肪氧化。但人体试验结果并不一致，效应量很小，而且多数研究用的是高浓度提取物，不是日常泡的茶。",
        "locator": "K018《喝茶能减肥》正文第 1 段（来源 《中国居民膳食指南（2022）》；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S05",
          "S09"
        ]
      }
    },
    {
      "id": "REL147",
      "subject": "减肥茶",
      "predicate": "起效",
      "object": "腹泻",
      "value": "番泻叶等刺激性泻药",
      "knowledge_id": "K018",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "市面上不少“减肥茶”起效靠的是番泻叶这类刺激性泻药，原理是腹泻，减掉的是水分和肠道内容物。停用之后体重很快回来，长期使用还可能导致肠道功能紊乱和依赖。",
        "locator": "K018《喝茶能减肥》正文第 2 段（来源 《中国居民膳食指南（2022）》；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S05",
          "S09"
        ]
      }
    },
    {
      "id": "REL148",
      "subject": "减肥茶",
      "predicate": "导致",
      "object": "肠道功能紊乱",
      "value": "长期使用还会依赖",
      "knowledge_id": "K018",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "市面上不少“减肥茶”起效靠的是番泻叶这类刺激性泻药，原理是腹泻，减掉的是水分和肠道内容物。停用之后体重很快回来，长期使用还可能导致肠道功能紊乱和依赖。",
        "locator": "K018《喝茶能减肥》正文第 2 段（来源 《中国居民膳食指南（2022）》；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S05",
          "S09"
        ]
      }
    },
    {
      "id": "REL149",
      "subject": "淡茶",
      "predicate": "替代",
      "object": "奶茶",
      "value": "一天少摄入两三百千卡",
      "knowledge_id": "K018",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 3,
        "excerpt": "体重管理的核心是能量平衡：每天摄入的能量小于消耗的能量。茶能起到的作用，最多是替代含糖饮料——把奶茶换成淡茶，一天能少摄入两三百千卡，这个替换本身是有价值的，但它的作用来自“少喝了糖”，不是“茶能燃脂”。",
        "locator": "K018《喝茶能减肥》正文第 3 段（来源 《中国居民膳食指南（2022）》；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S05",
          "S09"
        ]
      }
    },
    {
      "id": "REL150",
      "subject": "BMI",
      "predicate": "建议",
      "object": "营养科",
      "value": "≥24 或腰围超标需就诊",
      "knowledge_id": "K018",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "需要减重的人群，判断标准是体质指数（BMI）达到二十四以上，或者男性腰围超过九十厘米、女性超过八十五厘米。这种情况建议咨询营养科或内分泌科，制定可执行的方案，而不是靠某种茶饮。",
        "locator": "K018《喝茶能减肥》正文第 4 段（来源 《中国居民膳食指南（2022）》；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S05",
          "S09"
        ]
      }
    },
    {
      "id": "REL151",
      "subject": "咖啡因",
      "predicate": "不参与",
      "object": "酒精",
      "value": "代谢",
      "knowledge_id": "K019",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "酒精主要靠肝脏代谢：乙醇脱氢酶把乙醇变成乙醛，乙醛脱氢酶再把乙醛变成乙酸，最后分解成水和二氧化碳。咖啡因不参与这个过程的任何一步，不会加快酒精清除速度。",
        "locator": "K019《浓茶解酒》正文第 1 段（来源 《中国居民膳食指南（2022）》；EFSA《咖啡因安全性科学意见》（2015））",
        "source_ids": [
          "S05",
          "S06"
        ]
      }
    },
    {
      "id": "REL152",
      "subject": "咖啡因",
      "predicate": "加重",
      "object": "醉酒",
      "value": "主观清醒但能力受损",
      "knowledge_id": "K019",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "咖啡因是中枢兴奋剂，酒精是抑制剂。两者叠加的效果是：主观上觉得清醒了，客观上反应速度、判断力、协调能力仍然处于受损状态。这种“清醒的醉酒”最危险，容易让人误判自己还能开车。",
        "locator": "K019《浓茶解酒》正文第 2 段（来源 《中国居民膳食指南（2022）》；EFSA《咖啡因安全性科学意见》（2015））",
        "source_ids": [
          "S05",
          "S06"
        ]
      }
    },
    {
      "id": "REL153",
      "subject": "浓茶",
      "predicate": "刺激",
      "object": "胃黏膜",
      "value": "与酒精双重负担",
      "knowledge_id": "K019",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 3,
        "excerpt": "浓茶加酒精还会刺激胃黏膜，加快心率，对心血管是双重负担。本身有心脏疾病、高血压的人，风险更高。",
        "locator": "K019《浓茶解酒》正文第 3 段（来源 《中国居民膳食指南（2022）》；EFSA《咖啡因安全性科学意见》（2015））",
        "source_ids": [
          "S05",
          "S06"
        ]
      }
    },
    {
      "id": "REL154",
      "subject": "醉酒",
      "predicate": "处理",
      "object": "侧卧位",
      "value": "补水休息防误吸",
      "knowledge_id": "K019",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "正确的处理方式：醉酒后补水、休息，采取侧卧位防止呕吐物误吸。如果出现意识不清、呕吐不止、呼吸缓慢、体温下降，属于急性酒精中毒的表现，必须立即送医，不能靠喝茶“醒酒”。",
        "locator": "K019《浓茶解酒》正文第 4 段（来源 《中国居民膳食指南（2022）》；EFSA《咖啡因安全性科学意见》（2015））",
        "source_ids": [
          "S05",
          "S06"
        ]
      }
    },
    {
      "id": "REL155",
      "subject": "急性酒精中毒",
      "predicate": "必须",
      "object": "就医",
      "value": "不能靠喝茶醒酒",
      "knowledge_id": "K019",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "正确的处理方式：醉酒后补水、休息，采取侧卧位防止呕吐物误吸。如果出现意识不清、呕吐不止、呼吸缓慢、体温下降，属于急性酒精中毒的表现，必须立即送医，不能靠喝茶“醒酒”。",
        "locator": "K019《浓茶解酒》正文第 4 段（来源 《中国居民膳食指南（2022）》；EFSA《咖啡因安全性科学意见》（2015））",
        "source_ids": [
          "S05",
          "S06"
        ]
      }
    },
    {
      "id": "REL156",
      "subject": "投茶量",
      "predicate": "影响",
      "object": "咖啡因",
      "value": "抓一大把会成倍增加",
      "knowledge_id": "K020",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "投茶量过大、浸泡时间过长，咖啡因和茶多酚的溶出量会成倍增加。同样一款茶，抓一大把泡十分钟，和放三克泡两分钟，喝下去的东西完全不是一个量级。",
        "locator": "K020《茶越浓越养生》正文第 1 段（来源 陈宗懋主编《中国茶经》；《中国居民膳食指南（2022）》；EFSA《咖啡因安全性科学意见》（2015））",
        "source_ids": [
          "S02",
          "S05",
          "S06"
        ]
      }
    },
    {
      "id": "REL157",
      "subject": "浸泡时间",
      "predicate": "影响",
      "object": "茶多酚",
      "value": "泡十分钟成倍增加",
      "knowledge_id": "K020",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "投茶量过大、浸泡时间过长，咖啡因和茶多酚的溶出量会成倍增加。同样一款茶，抓一大把泡十分钟，和放三克泡两分钟，喝下去的东西完全不是一个量级。",
        "locator": "K020《茶越浓越养生》正文第 1 段（来源 陈宗懋主编《中国茶经》；《中国居民膳食指南（2022）》；EFSA《咖啡因安全性科学意见》（2015））",
        "source_ids": [
          "S02",
          "S05",
          "S06"
        ]
      }
    },
    {
      "id": "REL158",
      "subject": "茶醉",
      "predicate": "表现",
      "object": "心慌心悸",
      "value": "心悸手抖胃部灼热",
      "knowledge_id": "K020",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "常见的不适包括心悸、手抖、胃部灼热、头晕、失眠，空腹时更明显。这一组表现常被叫做“茶醉”，本质是咖啡因摄入过量加上血糖偏低。",
        "locator": "K020《茶越浓越养生》正文第 2 段（来源 陈宗懋主编《中国茶经》；《中国居民膳食指南（2022）》；EFSA《咖啡因安全性科学意见》（2015））",
        "source_ids": [
          "S02",
          "S05",
          "S06"
        ]
      }
    },
    {
      "id": "REL159",
      "subject": "茶醉",
      "predicate": "本质",
      "object": "咖啡因",
      "value": "过量加血糖偏低",
      "knowledge_id": "K020",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "常见的不适包括心悸、手抖、胃部灼热、头晕、失眠，空腹时更明显。这一组表现常被叫做“茶醉”，本质是咖啡因摄入过量加上血糖偏低。",
        "locator": "K020《茶越浓越养生》正文第 2 段（来源 陈宗懋主编《中国茶经》；《中国居民膳食指南（2022）》；EFSA《咖啡因安全性科学意见》（2015））",
        "source_ids": [
          "S02",
          "S05",
          "S06"
        ]
      }
    },
    {
      "id": "REL160",
      "subject": "茶水比",
      "predicate": "建议",
      "object": "茶",
      "value": "每 100ml 水 1~1.5g",
      "knowledge_id": "K020",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 3,
        "excerpt": "比较合适的比例：每一百毫升水投茶一到一点五克，也就是二百毫升的杯子放两三克，大约一平茶匙。冲泡两到三分钟出汤，不要把茶叶一直泡在水里。绿茶可以再淡一些。",
        "locator": "K020《茶越浓越养生》正文第 3 段（来源 陈宗懋主编《中国茶经》；《中国居民膳食指南（2022）》；EFSA《咖啡因安全性科学意见》（2015））",
        "source_ids": [
          "S02",
          "S05",
          "S06"
        ]
      }
    },
    {
      "id": "REL161",
      "subject": "出汤时间",
      "predicate": "建议",
      "object": "茶",
      "value": "2~3 分钟",
      "knowledge_id": "K020",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 3,
        "excerpt": "比较合适的比例：每一百毫升水投茶一到一点五克，也就是二百毫升的杯子放两三克，大约一平茶匙。冲泡两到三分钟出汤，不要把茶叶一直泡在水里。绿茶可以再淡一些。",
        "locator": "K020《茶越浓越养生》正文第 3 段（来源 陈宗懋主编《中国茶经》；《中国居民膳食指南（2022）》；EFSA《咖啡因安全性科学意见》（2015））",
        "source_ids": [
          "S02",
          "S05",
          "S06"
        ]
      }
    },
    {
      "id": "REL162",
      "subject": "失眠",
      "predicate": "定义",
      "object": "中国成人失眠诊断与治疗指南",
      "value": "2017 版",
      "knowledge_id": "K022",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "按《中国成人失眠诊断与治疗指南（2017 版）》的定义，失眠是指“尽管有合适的睡眠机会和睡眠环境，依然对睡眠时间和（或）质量感到不满足，并且影响日间社会功能”的一种主观体验。",
        "locator": "K022《失眠》正文第 1 段（来源 《中国成人失眠诊断与治疗指南（2017 版）》，中华神经科杂志 2018 年第 51 卷第 5 期）",
        "source_ids": [
          "S07"
        ]
      }
    },
    {
      "id": "REL163",
      "subject": "失眠",
      "predicate": "表现",
      "object": "入睡潜伏期",
      "value": "超过 30 分钟",
      "knowledge_id": "K022",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "具体表现包括：入睡潜伏期超过三十分钟、整夜觉醒次数达到两次以上、比期望时间更早醒来、总睡眠时间通常少于六点五小时，同时伴有日间功能障碍，比如疲劳、注意力不集中、情绪烦躁、记忆力下降。",
        "locator": "K022《失眠》正文第 2 段（来源 《中国成人失眠诊断与治疗指南（2017 版）》，中华神经科杂志 2018 年第 51 卷第 5 期）",
        "source_ids": [
          "S07"
        ]
      }
    },
    {
      "id": "REL164",
      "subject": "失眠",
      "predicate": "表现",
      "object": "夜醒",
      "value": "整夜 2 次以上",
      "knowledge_id": "K022",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "具体表现包括：入睡潜伏期超过三十分钟、整夜觉醒次数达到两次以上、比期望时间更早醒来、总睡眠时间通常少于六点五小时，同时伴有日间功能障碍，比如疲劳、注意力不集中、情绪烦躁、记忆力下降。",
        "locator": "K022《失眠》正文第 2 段（来源 《中国成人失眠诊断与治疗指南（2017 版）》，中华神经科杂志 2018 年第 51 卷第 5 期）",
        "source_ids": [
          "S07"
        ]
      }
    },
    {
      "id": "REL165",
      "subject": "咖啡因",
      "predicate": "加重",
      "object": "失眠",
      "value": "睡前避免是明确证据",
      "knowledge_id": "K022",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "茶饮在这个问题上能做什么：睡前避免咖啡因，这是有明确证据的一条。至于“安神茶”“助眠茶”，目前证据不足，不能替代治疗，也不建议写进推荐位。",
        "locator": "K022《失眠》正文第 4 段（来源 《中国成人失眠诊断与治疗指南（2017 版）》，中华神经科杂志 2018 年第 51 卷第 5 期）",
        "source_ids": [
          "S07"
        ]
      }
    },
    {
      "id": "REL166",
      "subject": "安神茶",
      "predicate": "证据不足",
      "object": "失眠",
      "value": "不能替代治疗",
      "knowledge_id": "K022",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "茶饮在这个问题上能做什么：睡前避免咖啡因，这是有明确证据的一条。至于“安神茶”“助眠茶”，目前证据不足，不能替代治疗，也不建议写进推荐位。",
        "locator": "K022《失眠》正文第 4 段（来源 《中国成人失眠诊断与治疗指南（2017 版）》，中华神经科杂志 2018 年第 51 卷第 5 期）",
        "source_ids": [
          "S07"
        ]
      }
    },
    {
      "id": "REL167",
      "subject": "失眠",
      "predicate": "首选治疗",
      "object": "认知行为治疗",
      "value": "CBT-I",
      "knowledge_id": "K022",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 5,
        "excerpt": "什么时候该就医：症状持续一个月以上并影响工作学习；伴随明显的情绪低落、焦虑；睡觉打鼾严重并出现呼吸暂停；已经需要靠安眠药才能入睡。指南推荐的首选治疗是认知行为治疗（CBT-I），不是先吃药，这一点可以写在页面里，帮用户少走弯路。",
        "locator": "K022《失眠》正文第 5 段（来源 《中国成人失眠诊断与治疗指南（2017 版）》，中华神经科杂志 2018 年第 51 卷第 5 期）",
        "source_ids": [
          "S07"
        ]
      }
    },
    {
      "id": "REL168",
      "subject": "上火",
      "predicate": "本质是",
      "object": "症状",
      "value": "一组症状的集合",
      "knowledge_id": "K023",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "“上火”是中医和民间的说法，描述的是一组症状的集合：口腔溃疡、咽干咽痛、牙龈肿痛、长痘、便秘、眼睛发红等。这些症状在现代医学里对应的是不同的病因。",
        "locator": "K023《上火》正文第 1 段（来源 《中华人民共和国药典》2020 年版；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S03",
          "S05"
        ]
      }
    },
    {
      "id": "REL169",
      "subject": "口腔溃疡",
      "predicate": "原因",
      "object": "压力",
      "value": "局部创伤与睡眠不足",
      "knowledge_id": "K023",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "比如口腔溃疡，常见原因包括局部创伤、压力、睡眠不足、某些维生素或微量元素缺乏；咽痛多数是病毒感染；长痘和皮脂分泌、激素水平、毛囊角化有关；便秘主要和膳食纤维、饮水、活动量有关。病因不同，处理方式自然也不同。",
        "locator": "K023《上火》正文第 2 段（来源 《中华人民共和国药典》2020 年版；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S03",
          "S05"
        ]
      }
    },
    {
      "id": "REL170",
      "subject": "咽痛",
      "predicate": "原因",
      "object": "病毒感染",
      "value": "多数情况",
      "knowledge_id": "K023",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "比如口腔溃疡，常见原因包括局部创伤、压力、睡眠不足、某些维生素或微量元素缺乏；咽痛多数是病毒感染；长痘和皮脂分泌、激素水平、毛囊角化有关；便秘主要和膳食纤维、饮水、活动量有关。病因不同，处理方式自然也不同。",
        "locator": "K023《上火》正文第 2 段（来源 《中华人民共和国药典》2020 年版；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S03",
          "S05"
        ]
      }
    },
    {
      "id": "REL171",
      "subject": "便秘",
      "predicate": "相关因素",
      "object": "白水",
      "value": "膳食纤维与饮水量",
      "knowledge_id": "K023",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "比如口腔溃疡，常见原因包括局部创伤、压力、睡眠不足、某些维生素或微量元素缺乏；咽痛多数是病毒感染；长痘和皮脂分泌、激素水平、毛囊角化有关；便秘主要和膳食纤维、饮水、活动量有关。病因不同，处理方式自然也不同。",
        "locator": "K023《上火》正文第 2 段（来源 《中华人民共和国药典》2020 年版；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S03",
          "S05"
        ]
      }
    },
    {
      "id": "REL172",
      "subject": "降火茶",
      "predicate": "不能",
      "object": "上火",
      "value": "不可能对所有情况有效",
      "knowledge_id": "K023",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 3,
        "excerpt": "所以“降火茶”不可能对所有情况都有效。有的喝了觉得舒服，可能只是补充了水分；有的（比如含糖高的凉茶饮料）反而会增加糖摄入。",
        "locator": "K023《上火》正文第 3 段（来源 《中华人民共和国药典》2020 年版；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S03",
          "S05"
        ]
      }
    },
    {
      "id": "REL173",
      "subject": "上火",
      "predicate": "建议",
      "object": "白水",
      "value": "每天喝够水",
      "knowledge_id": "K023",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 5,
        "excerpt": "日常能做的其实很朴素：每天喝够水、保证蔬菜水果摄入、规律作息、减少辛辣和高糖食物。这几条的作用比任何一款凉茶都确切。",
        "locator": "K023《上火》正文第 5 段（来源 《中华人民共和国药典》2020 年版；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S03",
          "S05"
        ]
      }
    },
    {
      "id": "REL174",
      "subject": "胃胀",
      "predicate": "原因",
      "object": "进食过快",
      "value": "吞入空气",
      "knowledge_id": "K024",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "常见原因有几种：进食过快吞入空气；一次吃得太多，胃排空延迟；高脂饮食让胃排空变慢；豆类、洋葱、碳酸饮料等产气食物；乳糖不耐受的人喝了牛奶。",
        "locator": "K024《胃胀》正文第 1 段（来源 《中华人民共和国药典》2020 年版；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S03",
          "S05"
        ]
      }
    },
    {
      "id": "REL175",
      "subject": "胃胀",
      "predicate": "原因",
      "object": "高脂饮食",
      "value": "胃排空变慢",
      "knowledge_id": "K024",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "常见原因有几种：进食过快吞入空气；一次吃得太多，胃排空延迟；高脂饮食让胃排空变慢；豆类、洋葱、碳酸饮料等产气食物；乳糖不耐受的人喝了牛奶。",
        "locator": "K024《胃胀》正文第 1 段（来源 《中华人民共和国药典》2020 年版；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S03",
          "S05"
        ]
      }
    },
    {
      "id": "REL176",
      "subject": "胃胀",
      "predicate": "建议",
      "object": "细嚼慢咽",
      "value": "每餐 20 分钟以上",
      "knowledge_id": "K024",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "能自己调整的部分：细嚼慢咽，每餐吃二十分钟以上；少食多餐，避免一次吃撑；饭后散步十到十五分钟，帮助胃排空；减少碳酸饮料和口香糖（吞气会增加腹胀）。",
        "locator": "K024《胃胀》正文第 2 段（来源 《中华人民共和国药典》2020 年版；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S03",
          "S05"
        ]
      }
    },
    {
      "id": "REL177",
      "subject": "胃胀",
      "predicate": "建议",
      "object": "饭后散步",
      "value": "10~15 分钟",
      "knowledge_id": "K024",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "能自己调整的部分：细嚼慢咽，每餐吃二十分钟以上；少食多餐，避免一次吃撑；饭后散步十到十五分钟，帮助胃排空；减少碳酸饮料和口香糖（吞气会增加腹胀）。",
        "locator": "K024《胃胀》正文第 2 段（来源 《中华人民共和国药典》2020 年版；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S03",
          "S05"
        ]
      }
    },
    {
      "id": "REL178",
      "subject": "薄荷",
      "predicate": "缓解",
      "object": "胃胀",
      "value": "传统用法因人而异",
      "knowledge_id": "K024",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 3,
        "excerpt": "茶饮在这里的位置：薄荷、陈皮有缓解腹胀的传统用法，部分人喝了确实舒服，但效果因人而异，而且不能替代对病因的处理。浓茶反而可能刺激胃酸分泌，让不适加重。",
        "locator": "K024《胃胀》正文第 3 段（来源 《中华人民共和国药典》2020 年版；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S03",
          "S05"
        ]
      }
    },
    {
      "id": "REL179",
      "subject": "陈皮",
      "predicate": "缓解",
      "object": "胃胀",
      "value": "传统用法因人而异",
      "knowledge_id": "K024",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 3,
        "excerpt": "茶饮在这里的位置：薄荷、陈皮有缓解腹胀的传统用法，部分人喝了确实舒服，但效果因人而异，而且不能替代对病因的处理。浓茶反而可能刺激胃酸分泌，让不适加重。",
        "locator": "K024《胃胀》正文第 3 段（来源 《中华人民共和国药典》2020 年版；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S03",
          "S05"
        ]
      }
    },
    {
      "id": "REL180",
      "subject": "浓茶",
      "predicate": "加重",
      "object": "胃胀",
      "value": "刺激胃酸分泌",
      "knowledge_id": "K024",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 3,
        "excerpt": "茶饮在这里的位置：薄荷、陈皮有缓解腹胀的传统用法，部分人喝了确实舒服，但效果因人而异，而且不能替代对病因的处理。浓茶反而可能刺激胃酸分泌，让不适加重。",
        "locator": "K024《胃胀》正文第 3 段（来源 《中华人民共和国药典》2020 年版；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S03",
          "S05"
        ]
      }
    },
    {
      "id": "REL181",
      "subject": "胃胀",
      "predicate": "警示",
      "object": "体重",
      "value": "不明原因下降需就医",
      "knowledge_id": "K024",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "必须提醒的警示信号：不明原因的体重下降；黑便或呕血；持续上腹痛超过两周；吞咽困难；伴有贫血。这几项里出现任何一项，都提示可能存在溃疡、幽门螺杆菌感染或其他器质性问题，应尽快到消化内科检查，不要靠喝陈皮水拖着。",
        "locator": "K024《胃胀》正文第 4 段（来源 《中华人民共和国药典》2020 年版；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S03",
          "S05"
        ]
      }
    },
    {
      "id": "REL182",
      "subject": "气血不足",
      "predicate": "可能对应",
      "object": "缺铁性贫血",
      "value": "女性经量多者多见",
      "knowledge_id": "K027",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "“气血不足”是中医说法，常见描述是脸色差、嘴唇发白、容易累、头晕、心慌、手脚发凉。在现代医学里，这些症状常常对应几种情况：缺铁性贫血（女性经量多、饮食不均衡多见）；甲状腺功能减退（代谢变慢，伴怕冷、便秘、体重增加）；长期睡眠不足或慢性疲劳；情绪低落或焦虑。",
        "locator": "K027《气血不足》正文第 1 段（来源 《中华人民共和国药典》2020 年版；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S03",
          "S05"
        ]
      }
    },
    {
      "id": "REL183",
      "subject": "气血不足",
      "predicate": "可能对应",
      "object": "甲减",
      "value": "伴怕冷便秘体重增加",
      "knowledge_id": "K027",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "“气血不足”是中医说法，常见描述是脸色差、嘴唇发白、容易累、头晕、心慌、手脚发凉。在现代医学里，这些症状常常对应几种情况：缺铁性贫血（女性经量多、饮食不均衡多见）；甲状腺功能减退（代谢变慢，伴怕冷、便秘、体重增加）；长期睡眠不足或慢性疲劳；情绪低落或焦虑。",
        "locator": "K027《气血不足》正文第 1 段（来源 《中华人民共和国药典》2020 年版；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S03",
          "S05"
        ]
      }
    },
    {
      "id": "REL184",
      "subject": "气血不足",
      "predicate": "不是",
      "object": "诊断",
      "value": "需先排查客观指标",
      "knowledge_id": "K027",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "所以“气血不足”不是一个可以直接抓药的诊断。同样是脸色差、容易累，背后可能是贫血，也可能是甲减，也可能只是最近没睡好。处理方式完全不同，先排查客观指标再谈调理。",
        "locator": "K027《气血不足》正文第 2 段（来源 《中华人民共和国药典》2020 年版；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S03",
          "S05"
        ]
      }
    },
    {
      "id": "REL185",
      "subject": "缺铁性贫血",
      "predicate": "建议",
      "object": "铁",
      "value": "红肉动物肝脏蛋类",
      "knowledge_id": "K027",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 3,
        "excerpt": "日常能做的：保证铁和蛋白质的摄入（红肉、动物肝脏、蛋类、深色蔬菜）；保证充足睡眠和规律作息；适度运动，帮助血液循环；如果饮食不均衡，可在医生指导下补充铁剂或复合维生素。",
        "locator": "K027《气血不足》正文第 3 段（来源 《中华人民共和国药典》2020 年版；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S03",
          "S05"
        ]
      }
    },
    {
      "id": "REL186",
      "subject": "桂圆肉",
      "predicate": "不能证明",
      "object": "补气血",
      "value": "无营养学指标且糖分高",
      "knowledge_id": "K027",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "茶饮在这个问题上的位置：桂圆、红枣在传统用法里常被用来“补气血”，但现代营养学里没有对应的指标能证明茶能补血。这些食材的糖分不低，喝多了反而增加热量摄入。",
        "locator": "K027《气血不足》正文第 4 段（来源 《中华人民共和国药典》2020 年版；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S03",
          "S05"
        ]
      }
    },
    {
      "id": "REL187",
      "subject": "气血不足",
      "predicate": "检查",
      "object": "血常规",
      "value": "另查铁代谢与甲功",
      "knowledge_id": "K027",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 5,
        "excerpt": "什么时候该就医：明显脸色或指甲苍白、活动后心慌气短；伴不明原因体重下降或增加；女性经量明显增多或非经期出血；头晕反复发作；持续乏力超过一个月。任何一项都应到内科检查血常规、铁代谢、甲状腺功能，明确原因后再谈调理，不要自行长期喝“补血茶”。",
        "locator": "K027《气血不足》正文第 5 段（来源 《中华人民共和国药典》2020 年版；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S03",
          "S05"
        ]
      }
    },
    {
      "id": "REL188",
      "subject": "眼干",
      "predicate": "诱因",
      "object": "近距离用眼",
      "value": "眨眼次数减少",
      "knowledge_id": "K028",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "眼睛干涩本身不是一个独立诊断，是一种主观感受。常见诱因有几种：长时间近距离用眼、眨眼次数减少，泪膜蒸发加快；空调房或暖气房环境干燥；佩戴隐形眼镜；过敏性结膜炎的伴随表现；睡眠不足。",
        "locator": "K028《眼睛干涩》正文第 1 段（来源 《中华人民共和国药典》2020 年版；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S03",
          "S05"
        ]
      }
    },
    {
      "id": "REL189",
      "subject": "眼干",
      "predicate": "诱因",
      "object": "隐形眼镜",
      "value": "佩戴时长过长",
      "knowledge_id": "K028",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "眼睛干涩本身不是一个独立诊断，是一种主观感受。常见诱因有几种：长时间近距离用眼、眨眼次数减少，泪膜蒸发加快；空调房或暖气房环境干燥；佩戴隐形眼镜；过敏性结膜炎的伴随表现；睡眠不足。",
        "locator": "K028《眼睛干涩》正文第 1 段（来源 《中华人民共和国药典》2020 年版；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S03",
          "S05"
        ]
      }
    },
    {
      "id": "REL190",
      "subject": "眼干",
      "predicate": "诱因",
      "object": "熬夜",
      "value": "睡眠不足",
      "knowledge_id": "K028",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "眼睛干涩本身不是一个独立诊断，是一种主观感受。常见诱因有几种：长时间近距离用眼、眨眼次数减少，泪膜蒸发加快；空调房或暖气房环境干燥；佩戴隐形眼镜；过敏性结膜炎的伴随表现；睡眠不足。",
        "locator": "K028《眼睛干涩》正文第 1 段（来源 《中华人民共和国药典》2020 年版；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S03",
          "S05"
        ]
      }
    },
    {
      "id": "REL191",
      "subject": "眼干",
      "predicate": "需排查",
      "object": "干眼症",
      "value": "持续眼干畏光视力下降",
      "knowledge_id": "K028",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "少数情况下，持续眼干、畏光、视力下降，要排查干眼症、睑板腺功能障碍、干燥综合征等问题。",
        "locator": "K028《眼睛干涩》正文第 2 段（来源 《中华人民共和国药典》2020 年版；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S03",
          "S05"
        ]
      }
    },
    {
      "id": "REL192",
      "subject": "眼干",
      "predicate": "建议",
      "object": "人工泪液",
      "value": "必要时使用",
      "knowledge_id": "K028",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 3,
        "excerpt": "可以先做的：每用眼 40 分钟远眺 5 分钟；有意识地多眨眼；室内湿度维持 40%—60%；避免空调风口直吹面部；减少隐形眼镜佩戴时长；睡前用温毛巾敷眼 10 分钟。",
        "locator": "K028《眼睛干涩》正文第 3 段（来源 《中华人民共和国药典》2020 年版；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S03",
          "S05"
        ]
      }
    },
    {
      "id": "REL193",
      "subject": "消化不良",
      "predicate": "表现",
      "object": "胃胀",
      "value": "餐后上腹饱胀嗳气早饱",
      "knowledge_id": "K029",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "“消化不良”是一个很宽泛的主观描述，常见表现是饭后上腹饱胀、嗳气、早饱、隐隐作痛。常见诱因：进食过快、吞入空气；一次吃太多、太油；饭后立刻躺下；压力大、情绪紧张。",
        "locator": "K029《消化不良》正文第 1 段（来源 《中华人民共和国药典》2020 年版；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S03",
          "S05"
        ]
      }
    },
    {
      "id": "REL194",
      "subject": "消化不良",
      "predicate": "诱因",
      "object": "进食过快",
      "value": "吞入空气",
      "knowledge_id": "K029",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "“消化不良”是一个很宽泛的主观描述，常见表现是饭后上腹饱胀、嗳气、早饱、隐隐作痛。常见诱因：进食过快、吞入空气；一次吃太多、太油；饭后立刻躺下；压力大、情绪紧张。",
        "locator": "K029《消化不良》正文第 1 段（来源 《中华人民共和国药典》2020 年版；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S03",
          "S05"
        ]
      }
    },
    {
      "id": "REL195",
      "subject": "功能性消化不良",
      "predicate": "需排查",
      "object": "幽门螺杆菌",
      "value": "另查慢性胃炎与反流",
      "knowledge_id": "K029",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "如果上述诱因排除后仍反复出现，医学上称为“功能性消化不良”，需要排查幽门螺杆菌感染、慢性胃炎、胃食管反流、胆囊疾病等。",
        "locator": "K029《消化不良》正文第 2 段（来源 《中华人民共和国药典》2020 年版；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S03",
          "S05"
        ]
      }
    },
    {
      "id": "REL196",
      "subject": "消化不良",
      "predicate": "建议",
      "object": "少食多餐",
      "value": "避免一次吃撑",
      "knowledge_id": "K029",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 3,
        "excerpt": "可以先做的：细嚼慢咽，每餐 20 分钟以上；少食多餐，避免一次吃撑；饭后散步 10—15 分钟，不要立刻躺下；减少油腻、辛辣、产气食物；规律作息，减少熬夜和压力。",
        "locator": "K029《消化不良》正文第 3 段（来源 《中华人民共和国药典》2020 年版；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S03",
          "S05"
        ]
      }
    },
    {
      "id": "REL197",
      "subject": "浓茶",
      "predicate": "刺激",
      "object": "胃酸",
      "value": "分泌",
      "knowledge_id": "K029",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "茶饮在这个问题上的位置：浓茶和咖啡会刺激胃酸分泌，饭后 1 小时内不建议喝。",
        "locator": "K029《消化不良》正文第 4 段（来源 《中华人民共和国药典》2020 年版；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S03",
          "S05"
        ]
      }
    },
    {
      "id": "REL198",
      "subject": "消化不良",
      "predicate": "不宜",
      "object": "浓茶",
      "value": "饭后一小时内",
      "knowledge_id": "K029",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "茶饮在这个问题上的位置：浓茶和咖啡会刺激胃酸分泌，饭后 1 小时内不建议喝。",
        "locator": "K029《消化不良》正文第 4 段（来源 《中华人民共和国药典》2020 年版；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S03",
          "S05"
        ]
      }
    },
    {
      "id": "REL199",
      "subject": "消化不良",
      "predicate": "就医",
      "object": "消化内科",
      "value": "症状持续超过两周",
      "knowledge_id": "K029",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 5,
        "excerpt": "什么时候该就医：消化不良症状持续超过 2 周；伴体重不明原因下降、黑便、呕血；吞咽困难、持续上腹痛；夜间痛醒或伴发热。任何一项都应到消化内科检查，必要时做胃镜和幽门螺杆菌检测，不要靠“陈皮水”“山楂水”长期拖着。",
        "locator": "K029《消化不良》正文第 5 段（来源 《中华人民共和国药典》2020 年版；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S03",
          "S05"
        ]
      }
    },
    {
      "id": "REL200",
      "subject": "解腻",
      "predicate": "不是",
      "object": "症状",
      "value": "是餐后体感",
      "knowledge_id": "K030",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "“解腻”不是一个医学症状，是一种餐后体感——吃了太多油炸、肥肉、奶油、火锅之后，嘴里觉得黏腻、胃里觉得沉。本质是脂肪摄入过多，胃排空变慢。",
        "locator": "K030《解腻》正文第 1 段（来源 《中国居民膳食指南（2022）》；《中华人民共和国药典》2020 年版）",
        "source_ids": [
          "S05",
          "S03"
        ]
      }
    },
    {
      "id": "REL201",
      "subject": "刮油茶",
      "predicate": "证据不足",
      "object": "体脂",
      "value": "没有刮掉脂肪的证据",
      "knowledge_id": "K030",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "所谓“刮油茶”（山楂、荷叶、乌龙茶等）的实际作用是补充水分、酸味刺激食欲，并没有真正“刮掉脂肪”的证据。脂肪一旦吃进肚子里，是被消化吸收的，不会被茶“冲掉”。",
        "locator": "K030《解腻》正文第 2 段（来源 《中国居民膳食指南（2022）》；《中华人民共和国药典》2020 年版）",
        "source_ids": [
          "S05",
          "S03"
        ]
      }
    },
    {
      "id": "REL202",
      "subject": "饭后散步",
      "predicate": "促进",
      "object": "胃排空",
      "value": "10~15 分钟",
      "knowledge_id": "K030",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 3,
        "excerpt": "可以先做的：饭后散步 10—15 分钟，帮助胃排空；喝一杯温水或淡茶，补充水分；下一顿清淡一些，多吃蔬菜、粗粮；避免用冰饮“压”油腻，冷热刺激反而容易引起胃部不适。",
        "locator": "K030《解腻》正文第 3 段（来源 《中国居民膳食指南（2022）》；《中华人民共和国药典》2020 年版）",
        "source_ids": [
          "S05",
          "S03"
        ]
      }
    },
    {
      "id": "REL203",
      "subject": "淡茶",
      "predicate": "作用",
      "object": "白水",
      "value": "补充水分",
      "knowledge_id": "K030",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 3,
        "excerpt": "可以先做的：饭后散步 10—15 分钟，帮助胃排空；喝一杯温水或淡茶，补充水分；下一顿清淡一些，多吃蔬菜、粗粮；避免用冰饮“压”油腻，冷热刺激反而容易引起胃部不适。",
        "locator": "K030《解腻》正文第 3 段（来源 《中国居民膳食指南（2022）》；《中华人民共和国药典》2020 年版）",
        "source_ids": [
          "S05",
          "S03"
        ]
      }
    },
    {
      "id": "REL204",
      "subject": "减肥茶",
      "predicate": "不能",
      "object": "体脂",
      "value": "减掉的是水分",
      "knowledge_id": "K030",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "不要相信“刮油茶”“减肥茶”，多数靠刺激性泻药起效，减掉的是水分，不是脂肪。",
        "locator": "K030《解腻》正文第 4 段（来源 《中国居民膳食指南（2022）》；《中华人民共和国药典》2020 年版）",
        "source_ids": [
          "S05",
          "S03"
        ]
      }
    },
    {
      "id": "REL205",
      "subject": "心慌心悸",
      "predicate": "诱因",
      "object": "咖啡因",
      "value": "浓茶咖啡能量饮料",
      "knowledge_id": "K031",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "“心慌心悸”是一种主观感受，觉得心跳快、心跳重、节律不齐。常见诱因有几种：咖啡因摄入过多（浓茶、咖啡、能量饮料）；熬夜、疲劳；情绪紧张、焦虑发作；剧烈运动后；低血糖；饮酒。",
        "locator": "K031《心慌心悸》正文第 1 段（来源 《中华人民共和国药典》2020 年版；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S03",
          "S05"
        ]
      }
    },
    {
      "id": "REL206",
      "subject": "心慌心悸",
      "predicate": "诱因",
      "object": "熬夜",
      "value": "疲劳",
      "knowledge_id": "K031",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "“心慌心悸”是一种主观感受，觉得心跳快、心跳重、节律不齐。常见诱因有几种：咖啡因摄入过多（浓茶、咖啡、能量饮料）；熬夜、疲劳；情绪紧张、焦虑发作；剧烈运动后；低血糖；饮酒。",
        "locator": "K031《心慌心悸》正文第 1 段（来源 《中华人民共和国药典》2020 年版；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S03",
          "S05"
        ]
      }
    },
    {
      "id": "REL207",
      "subject": "心慌心悸",
      "predicate": "需排查",
      "object": "早搏",
      "value": "另查房颤室上速",
      "knowledge_id": "K031",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "如果上述诱因排除后仍反复发作，医学上要排查早搏、房颤、室上速等心律失常，以及甲状腺功能亢进、贫血、电解质紊乱等。",
        "locator": "K031《心慌心悸》正文第 2 段（来源 《中华人民共和国药典》2020 年版；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S03",
          "S05"
        ]
      }
    },
    {
      "id": "REL208",
      "subject": "心慌心悸",
      "predicate": "需排查",
      "object": "甲亢",
      "value": "伴手抖怕热体重下降",
      "knowledge_id": "K031",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "如果上述诱因排除后仍反复发作，医学上要排查早搏、房颤、室上速等心律失常，以及甲状腺功能亢进、贫血、电解质紊乱等。",
        "locator": "K031《心慌心悸》正文第 2 段（来源 《中华人民共和国药典》2020 年版；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S03",
          "S05"
        ]
      }
    },
    {
      "id": "REL209",
      "subject": "心慌心悸",
      "predicate": "建议",
      "object": "浓茶",
      "value": "减少摄入特别是下午",
      "knowledge_id": "K031",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 3,
        "excerpt": "可以先做的：减少浓茶、咖啡、能量饮料的摄入，特别是下午以后；保证规律睡眠，避免熬夜；发作时坐下或躺下，做几次深呼吸；记录发作时间、持续时长、诱因，方便医生判断。",
        "locator": "K031《心慌心悸》正文第 3 段（来源 《中华人民共和国药典》2020 年版；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S03",
          "S05"
        ]
      }
    },
    {
      "id": "REL210",
      "subject": "安神茶",
      "predicate": "不能替代",
      "object": "早搏",
      "value": "心律失常排查",
      "knowledge_id": "K031",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "不要靠“安神茶”“养心茶”硬扛，这类茶饮不能替代对心律失常的排查。",
        "locator": "K031《心慌心悸》正文第 4 段（来源 《中华人民共和国药典》2020 年版；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S03",
          "S05"
        ]
      }
    },
    {
      "id": "REL211",
      "subject": "心慌心悸",
      "predicate": "就医",
      "object": "心内科",
      "value": "持续超 10 分钟不缓解",
      "knowledge_id": "K031",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 5,
        "excerpt": "什么时候该就医：心慌发作伴胸痛、呼吸困难、头晕、眼前发黑或晕厥；持续超过 10 分钟不缓解；发作时自己摸脉搏发现明显不齐；伴不明原因体重下降、手抖、怕热（排查甲亢）。任何一项都应到心内科检查，必要时做 24 小时动态心电图，不要自行长期喝“稳心茶”。",
        "locator": "K031《心慌心悸》正文第 5 段（来源 《中华人民共和国药典》2020 年版；《中国居民膳食指南（2022）》）",
        "source_ids": [
          "S03",
          "S05"
        ]
      }
    },
    {
      "id": "REL212",
      "subject": "大红袍",
      "predicate": "归属",
      "object": "青茶",
      "value": "",
      "knowledge_id": "K033",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "大红袍、铁观音都属于青茶（乌龙茶），不是红茶，也不是绿茶。按 GB/T 30766—2014《茶叶分类》，分类看的是加工工艺和发酵程度：青茶是半发酵茶，工艺上先萎凋，再做青，然后杀青、揉捻、干燥。",
        "locator": "K033《大红袍和铁观音是红茶吗》正文第 1 段（来源 《茶叶分类》GB/T 30766—2014；陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S01",
          "S02"
        ]
      }
    },
    {
      "id": "REL213",
      "subject": "铁观音",
      "predicate": "归属",
      "object": "青茶",
      "value": "",
      "knowledge_id": "K033",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "大红袍、铁观音都属于青茶（乌龙茶），不是红茶，也不是绿茶。按 GB/T 30766—2014《茶叶分类》，分类看的是加工工艺和发酵程度：青茶是半发酵茶，工艺上先萎凋，再做青，然后杀青、揉捻、干燥。",
        "locator": "K033《大红袍和铁观音是红茶吗》正文第 1 段（来源 《茶叶分类》GB/T 30766—2014；陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S01",
          "S02"
        ]
      }
    },
    {
      "id": "REL214",
      "subject": "青茶",
      "predicate": "关键工序",
      "object": "做青",
      "value": "",
      "knowledge_id": "K033",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "大红袍、铁观音都属于青茶（乌龙茶），不是红茶，也不是绿茶。按 GB/T 30766—2014《茶叶分类》，分类看的是加工工艺和发酵程度：青茶是半发酵茶，工艺上先萎凋，再做青，然后杀青、揉捻、干燥。",
        "locator": "K033《大红袍和铁观音是红茶吗》正文第 1 段（来源 《茶叶分类》GB/T 30766—2014；陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S01",
          "S02"
        ]
      }
    },
    {
      "id": "REL215",
      "subject": "茶叶分类",
      "predicate": "不依据",
      "object": "名称",
      "value": "颜色字不是类别依据",
      "knowledge_id": "K033",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "名字最容易误导：大红袍的“红”来自茶汤颜色和传说，铁观音的“铁”说的是叶色和做法，都不能当成类别判断依据。判断茶类只看工艺，不看名字里有没有颜色字。",
        "locator": "K033《大红袍和铁观音是红茶吗》正文第 2 段（来源 《茶叶分类》GB/T 30766—2014；陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S01",
          "S02"
        ]
      }
    },
    {
      "id": "REL216",
      "subject": "青茶",
      "predicate": "涩味",
      "object": "涩味",
      "value": "低于绿茶高于红茶",
      "knowledge_id": "K033",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 3,
        "excerpt": "半发酵意味着茶多酚只被氧化一部分，所以青茶既有绿茶的清香，也带一点红茶的醇厚，涩味比绿茶低、比红茶高。香气物质主要在“做青”这一步形成，这也是乌龙茶香气突出的原因。",
        "locator": "K033《大红袍和铁观音是红茶吗》正文第 3 段（来源 《茶叶分类》GB/T 30766—2014；陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S01",
          "S02"
        ]
      }
    },
    {
      "id": "REL217",
      "subject": "青茶",
      "predicate": "香气",
      "object": "香气",
      "value": "主要在做青形成",
      "knowledge_id": "K033",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 3,
        "excerpt": "半发酵意味着茶多酚只被氧化一部分，所以青茶既有绿茶的清香，也带一点红茶的醇厚，涩味比绿茶低、比红茶高。香气物质主要在“做青”这一步形成，这也是乌龙茶香气突出的原因。",
        "locator": "K033《大红袍和铁观音是红茶吗》正文第 3 段（来源 《茶叶分类》GB/T 30766—2014；陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S01",
          "S02"
        ]
      }
    },
    {
      "id": "REL218",
      "subject": "青茶",
      "predicate": "适宜水温",
      "object": "水温",
      "value": "沸水或接近沸水",
      "knowledge_id": "K033",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "冲泡上，青茶一般用沸水或接近沸水，投茶量比绿茶大，可以多次冲泡；具体水温和次数要依品种、焙火程度定，不存在一条标准覆盖全部青茶。",
        "locator": "K033《大红袍和铁观音是红茶吗》正文第 4 段（来源 《茶叶分类》GB/T 30766—2014；陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S01",
          "S02"
        ]
      }
    },
    {
      "id": "REL219",
      "subject": "青茶",
      "predicate": "可多次",
      "object": "浸泡时间",
      "value": "可多次冲泡",
      "knowledge_id": "K033",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "冲泡上，青茶一般用沸水或接近沸水，投茶量比绿茶大，可以多次冲泡；具体水温和次数要依品种、焙火程度定，不存在一条标准覆盖全部青茶。",
        "locator": "K033《大红袍和铁观音是红茶吗》正文第 4 段（来源 《茶叶分类》GB/T 30766—2014；陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S01",
          "S02"
        ]
      }
    },
    {
      "id": "REL220",
      "subject": "普洱",
      "predicate": "关键工序",
      "object": "渥堆",
      "value": "",
      "knowledge_id": "K034",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "生普和熟普的差别在“渥堆”：熟普在晒青毛茶基础上加水渥堆，靠微生物参与完成后发酵，所以归入后发酵的黑茶；生普没有渥堆这一步，工艺更接近晒青绿茶，茶多酚保留得多。",
        "locator": "K034《生普洱和熟普洱差在哪》正文第 1 段（来源 《茶叶分类》GB/T 30766—2014；GB/T 22111—2008《地理标志产品 普洱茶》；陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S01",
          "S08",
          "S02"
        ]
      }
    },
    {
      "id": "REL221",
      "subject": "渥堆",
      "predicate": "依赖",
      "object": "微生物",
      "value": "参与后发酵",
      "knowledge_id": "K034",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "生普和熟普的差别在“渥堆”：熟普在晒青毛茶基础上加水渥堆，靠微生物参与完成后发酵，所以归入后发酵的黑茶；生普没有渥堆这一步，工艺更接近晒青绿茶，茶多酚保留得多。",
        "locator": "K034《生普洱和熟普洱差在哪》正文第 1 段（来源 《茶叶分类》GB/T 30766—2014；GB/T 22111—2008《地理标志产品 普洱茶》；陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S01",
          "S08",
          "S02"
        ]
      }
    },
    {
      "id": "REL222",
      "subject": "生普洱",
      "predicate": "茶多酚",
      "object": "茶多酚",
      "value": "保留较多",
      "knowledge_id": "K034",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "生普和熟普的差别在“渥堆”：熟普在晒青毛茶基础上加水渥堆，靠微生物参与完成后发酵，所以归入后发酵的黑茶；生普没有渥堆这一步，工艺更接近晒青绿茶，茶多酚保留得多。",
        "locator": "K034《生普洱和熟普洱差在哪》正文第 1 段（来源 《茶叶分类》GB/T 30766—2014；GB/T 22111—2008《地理标志产品 普洱茶》；陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S01",
          "S08",
          "S02"
        ]
      }
    },
    {
      "id": "REL223",
      "subject": "普洱",
      "predicate": "汤色",
      "object": "汤色",
      "value": "红浓",
      "knowledge_id": "K034",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "结果就是口感和刺激性不同：熟普汤色红浓、涩味低，对胃的刺激比绿茶和生普小；生普汤色黄绿、收敛性强，空腹喝更容易不舒服。项目里的陈皮普洱用熟普，依据就是这一点。",
        "locator": "K034《生普洱和熟普洱差在哪》正文第 2 段（来源 《茶叶分类》GB/T 30766—2014；GB/T 22111—2008《地理标志产品 普洱茶》；陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S01",
          "S08",
          "S02"
        ]
      }
    },
    {
      "id": "REL224",
      "subject": "生普洱",
      "predicate": "刺激",
      "object": "胃黏膜",
      "value": "强于熟普空腹更明显",
      "knowledge_id": "K034",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "结果就是口感和刺激性不同：熟普汤色红浓、涩味低，对胃的刺激比绿茶和生普小；生普汤色黄绿、收敛性强，空腹喝更容易不舒服。项目里的陈皮普洱用熟普，依据就是这一点。",
        "locator": "K034《生普洱和熟普洱差在哪》正文第 2 段（来源 《茶叶分类》GB/T 30766—2014；GB/T 22111—2008《地理标志产品 普洱茶》；陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S01",
          "S08",
          "S02"
        ]
      }
    },
    {
      "id": "REL225",
      "subject": "生普洱",
      "predicate": "区别于",
      "object": "普洱",
      "value": "自然陈化非人工渥堆",
      "knowledge_id": "K034",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 3,
        "excerpt": "存放会让生普缓慢变化，但这属于自然陈化，和熟普的人工渥堆后发酵不是一回事。把两者混着讲，很容易出现“生普放久了就是熟普”这种错误说法。",
        "locator": "K034《生普洱和熟普洱差在哪》正文第 3 段（来源 《茶叶分类》GB/T 30766—2014；GB/T 22111—2008《地理标志产品 普洱茶》；陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S01",
          "S08",
          "S02"
        ]
      }
    },
    {
      "id": "REL226",
      "subject": "普洱",
      "predicate": "建议",
      "object": "睡前",
      "value": "睡前 4 小时不喝",
      "knowledge_id": "K034",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "合规上要盯住两点：一是“生普陈化等于熟普”是错的，不能这么写；二是熟普同样含咖啡因，睡前 4 小时不建议喝，不能因为“温和”就当成不影响睡眠。",
        "locator": "K034《生普洱和熟普洱差在哪》正文第 4 段（来源 《茶叶分类》GB/T 30766—2014；GB/T 22111—2008《地理标志产品 普洱茶》；陈宗懋主编《中国茶经》）",
        "source_ids": [
          "S01",
          "S08",
          "S02"
        ]
      }
    },
    {
      "id": "REL227",
      "subject": "洗茶",
      "predicate": "作用",
      "object": "浮尘",
      "value": "润开茶叶带走表面浮尘",
      "knowledge_id": "K035",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "洗茶（也叫润茶、醒茶）是冲泡前用热水快速冲一遍再把水倒掉，主要作用是把紧压或存放较久的茶润开、带走表面浮尘，让下一泡出味更均匀。",
        "locator": "K035《洗茶到底洗掉了什么》正文第 1 段（来源 陈宗懋主编《中国茶经》；《茶叶分类》GB/T 30766—2014）",
        "source_ids": [
          "S02",
          "S01"
        ]
      }
    },
    {
      "id": "REL228",
      "subject": "洗茶",
      "predicate": "不能去除",
      "object": "农药残留",
      "value": "",
      "knowledge_id": "K035",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "它能做和不能做的事要分清：能冲掉的是茶叶表面的浮尘和碎末；已经进入叶片内部的成分（包括茶多酚、咖啡因）不会被“洗”掉，所以“洗茶能去掉农残”“洗茶能减少咖啡因”这类说法站不住。",
        "locator": "K035《洗茶到底洗掉了什么》正文第 2 段（来源 陈宗懋主编《中国茶经》；《茶叶分类》GB/T 30766—2014）",
        "source_ids": [
          "S02",
          "S01"
        ]
      }
    },
    {
      "id": "REL229",
      "subject": "洗茶",
      "predicate": "不能减少",
      "object": "咖啡因",
      "value": "",
      "knowledge_id": "K035",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "它能做和不能做的事要分清：能冲掉的是茶叶表面的浮尘和碎末；已经进入叶片内部的成分（包括茶多酚、咖啡因）不会被“洗”掉，所以“洗茶能去掉农残”“洗茶能减少咖啡因”这类说法站不住。",
        "locator": "K035《洗茶到底洗掉了什么》正文第 2 段（来源 陈宗懋主编《中国茶经》；《茶叶分类》GB/T 30766—2014）",
        "source_ids": [
          "S02",
          "S01"
        ]
      }
    },
    {
      "id": "REL230",
      "subject": "绿茶",
      "predicate": "不建议",
      "object": "洗茶",
      "value": "嫩芽绿茶洗了损失香气",
      "knowledge_id": "K035",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 3,
        "excerpt": "也不是所有茶都要洗：嫩芽绿茶、白毫银针这类以鲜香为卖点的茶，洗一遍反而损失香气和氨基酸；紧压的普洱、黑茶、陈年乌龙更常洗，且第一泡时间要短。",
        "locator": "K035《洗茶到底洗掉了什么》正文第 3 段（来源 陈宗懋主编《中国茶经》；《茶叶分类》GB/T 30766—2014）",
        "source_ids": [
          "S02",
          "S01"
        ]
      }
    },
    {
      "id": "REL231",
      "subject": "普洱",
      "predicate": "建议",
      "object": "洗茶",
      "value": "紧压茶第一泡时间要短",
      "knowledge_id": "K035",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 3,
        "excerpt": "也不是所有茶都要洗：嫩芽绿茶、白毫银针这类以鲜香为卖点的茶，洗一遍反而损失香气和氨基酸；紧压的普洱、黑茶、陈年乌龙更常洗，且第一泡时间要短。",
        "locator": "K035《洗茶到底洗掉了什么》正文第 3 段（来源 陈宗懋主编《中国茶经》；《茶叶分类》GB/T 30766—2014）",
        "source_ids": [
          "S02",
          "S01"
        ]
      }
    },
    {
      "id": "REL232",
      "subject": "洗茶",
      "predicate": "时长",
      "object": "洗茶",
      "value": "几秒到十几秒",
      "knowledge_id": "K035",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "要洗的话，水温接近冲泡水温即可，时间控制在几秒到十来秒，倒掉第一泡就行。反复长时间“洗”，只会把本来能喝的可溶成分白白倒掉。",
        "locator": "K035《洗茶到底洗掉了什么》正文第 4 段（来源 陈宗懋主编《中国茶经》；《茶叶分类》GB/T 30766—2014）",
        "source_ids": [
          "S02",
          "S01"
        ]
      }
    },
    {
      "id": "REL233",
      "subject": "咖啡因",
      "predicate": "上限口径",
      "object": "所有来源",
      "value": "总量",
      "knowledge_id": "K036",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 1,
        "excerpt": "这个问题没有统一的“杯数”标准，能对上的是咖啡因上限：EFSA 2015 年的评估认为，健康成人从所有来源摄入的咖啡因每天不超过 400mg、单次不超过 200mg 不引起安全担忧；孕妇和哺乳期妇女每天不超过 200mg。",
        "locator": "K036《一天喝几杯茶合适》正文第 1 段（来源 EFSA《咖啡因安全性科学意见》（2015）；《中国居民膳食指南（2022）》；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S06",
          "S05",
          "S09"
        ]
      }
    },
    {
      "id": "REL234",
      "subject": "淡茶",
      "predicate": "折算",
      "object": "咖啡因",
      "value": "400mg 约 4~6 杯",
      "knowledge_id": "K036",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 2,
        "excerpt": "换算成茶要看浓度：一杯 200ml 的淡绿茶约 20—40mg、红茶约 40—60mg，袋泡茶久泡可能超过 80mg。按 400mg 上限粗算，大约相当于 4—6 杯淡茶；喝浓茶、大杯闷泡的，杯数要相应减少。这是上限推算，不是推荐量。",
        "locator": "K036《一天喝几杯茶合适》正文第 2 段（来源 EFSA《咖啡因安全性科学意见》（2015）；《中国居民膳食指南（2022）》；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S06",
          "S05",
          "S09"
        ]
      }
    },
    {
      "id": "REL235",
      "subject": "茶",
      "predicate": "不能替代",
      "object": "白水",
      "value": "浓茶利尿",
      "knowledge_id": "K036",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 3,
        "excerpt": "还有两条边界：一是 400mg 指的是“全部来源的总量”，咖啡、可乐、巧克力都要算进来；二是茶不能替代白水，《中国居民膳食指南（2022）》建议低身体活动水平成年男性每天喝水 1700ml、女性 1500ml，浓茶利尿，喝多了反而增加水分流失。",
        "locator": "K036《一天喝几杯茶合适》正文第 3 段（来源 EFSA《咖啡因安全性科学意见》（2015）；《中国居民膳食指南（2022）》；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S06",
          "S05",
          "S09"
        ]
      }
    },
    {
      "id": "REL236",
      "subject": "孕妇",
      "predicate": "折算",
      "object": "咖啡因",
      "value": "按 200mg 折算",
      "knowledge_id": "K036",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "特殊人群要更保守：孕哺期按 200mg 折算；对咖啡因敏感、有心慌心悸、失眠、胃食管反流的人减量，或改喝不含咖啡因的花草茶；儿童青少年目前证据不足，不给“安全杯数”。",
        "locator": "K036《一天喝几杯茶合适》正文第 4 段（来源 EFSA《咖啡因安全性科学意见》（2015）；《中国居民膳食指南（2022）》；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S06",
          "S05",
          "S09"
        ]
      }
    },
    {
      "id": "REL237",
      "subject": "咖啡因敏感人群",
      "predicate": "建议",
      "object": "花草茶",
      "value": "减量或改不含咖啡因的",
      "knowledge_id": "K036",
      "support": "direct",
      "status": "published",
      "evidence": {
        "paragraph": 4,
        "excerpt": "特殊人群要更保守：孕哺期按 200mg 折算；对咖啡因敏感、有心慌心悸、失眠、胃食管反流的人减量，或改喝不含咖啡因的花草茶；儿童青少年目前证据不足，不给“安全杯数”。",
        "locator": "K036《一天喝几杯茶合适》正文第 4 段（来源 EFSA《咖啡因安全性科学意见》（2015）；《中国居民膳食指南（2022）》；《中国食物成分表》第 6 版）",
        "source_ids": [
          "S06",
          "S05",
          "S09"
        ]
      }
    }
  ]
}
