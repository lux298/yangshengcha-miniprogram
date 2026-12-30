/**
 * 可溯源问答的规则路由（只描述“问什么对应哪个已审核词条”，不复制知识内容）。
 *
 * 证据正文、结论、定位与摘录始终来自 qa-graph.js 生成的图谱数据；
 * 词条状态、暂停与关系可用性由 services/qa-evidence.js 实时判定。
 *
 * 新增主题时：
 *   1) 先在第五周图谱中完成审核并重新生成 qa-graph.js；
 *   2) 再为本文件补充意图路由与 follow_up_terms。
 */

const SYMPTOM_KNOWLEDGE = {
  失眠: {
    knowledge_id: 'K022',
    relation_ids: ['REL162', 'REL165', 'REL166', 'REL167'],
    suggestions: ['那推荐一款呢？']
  },
  心慌心悸: {
    knowledge_id: 'K031',
    relation_ids: ['REL205', 'REL209', 'REL210', 'REL211'],
    suggestions: []
  },
  气血不足: {
    knowledge_id: 'K027',
    relation_ids: ['REL182', 'REL184', 'REL186'],
    suggestions: []
  },
  胃胀: {
    knowledge_id: 'K024',
    relation_ids: ['REL174', 'REL180', 'REL181'],
    suggestions: []
  },
  眼睛干涩: {
    knowledge_id: 'K028',
    relation_ids: ['REL188', 'REL191', 'REL192'],
    suggestions: []
  },
  消化不良: {
    knowledge_id: 'K029',
    relation_ids: ['REL193', 'REL198', 'REL199'],
    suggestions: []
  },
  上火: {
    knowledge_id: 'K023',
    relation_ids: [],
    suggestions: []
  }
}

/**
 * 症状词表中“解腻”是餐后体感，不按疾病症状分流；
 * 它仍作为普通词条路由到 K030，并因出处待核显示依据不足。
 */
const NON_SYMPTOM_ROUTED_KEYWORDS = ['解腻']

/** 体质类问法不进行体质辨识；没有已审核对应词条时直接显示依据不足。 */
const CONSTITUTION_TERMS = [
  '体质',
  '阳虚',
  '阴虚',
  '湿热',
  '痰湿',
  '体寒',
  '体虚',
  '寒湿',
  '上热下寒',
  '血瘀'
]

/**
 * 普通茶饮问答路由。
 * priority 仅用于极少数重叠问法的先后（例如“饭后喝茶能解腻吗”优先 K030）。
 * follow_up_terms 只在上一轮话题已确定、本轮为指代/省略型追问时使用。
 */
const NORMAL_ROUTES = [
  {
    id: 'tea-categories',
    knowledge_id: 'K001',
    priority: 70,
    patterns: [
      '六大茶类',
      '六大基础茶类',
      '茶叶.*(分类|怎么分|按什么分|分为|分几类|几类)',
      '茶类.*(分类|怎么分|按什么分|分几类|依据)',
      '按.*(加工工艺|发酵程度).*分.*茶',
      '茶叶.*按什么分'
    ],
    follow_up_terms: ['六大茶类', '绿茶', '红茶', '白茶', '黄茶', '青茶', '乌龙', '黑茶', '发酵', '工艺', '分类'],
    relation_ids: ['REL001', 'REL007', 'REL011'],
    suggestions: ['那红茶和绿茶主要差在哪？']
  },
  {
    id: 'red-green-tea',
    knowledge_id: 'K003',
    priority: 85,
    patterns: [
      '红茶.*绿茶',
      '绿茶.*红茶',
      '红绿茶'
    ],
    follow_up_terms: ['工艺', '茶树', '咖啡因', '咖啡碱', '汤色', '涩味', '杀青', '发酵'],
    relation_ids: ['REL023', 'REL025', 'REL031'],
    suggestions: []
  },
  {
    id: 'caffeine',
    knowledge_id: 'K004',
    priority: 70,
    patterns: [
      '咖啡因',
      '咖啡碱',
      '咖啡.*(限量|上限|多少|mg|毫克)',
      '茶.*咖啡.*(多少|mg|毫克)'
    ],
    follow_up_terms: ['孕妇', '孕期', '孕哺', '哺乳', '儿童', '青少年', '敏感', '咖啡', '红茶', '绿茶', '一天', '单次', '上限', '限量'],
    relation_ids: ['REL037', 'REL038', 'REL042', 'REL043'],
    suggestions: ['那孕妇呢？']
  },
  {
    id: 'medicine-food-list',
    knowledge_id: 'K006',
    priority: 70,
    patterns: [
      '药食同源',
      '药食两用',
      '既是食品又是中药材',
      '106\\s*种',
      '目录.*多少.*种'
    ],
    follow_up_terms: ['功效', '四批', '当归', '姜黄', '玫瑰花', '桂花', '目录', '106', '三十年', '能吃'],
    relation_ids: ['REL059', 'REL065'],
    suggestions: []
  },
  {
    id: 'after-staying-up',
    knowledge_id: 'K014',
    priority: 75,
    patterns: [
      '熬夜',
      '通宵',
      '晚睡.*(喝|茶|提神)',
      '加班.*(茶|提神)',
      '浓茶.*提神',
      '靠.*茶.*提神'
    ],
    follow_up_terms: ['浓茶', '淡茶', '温水', '白水', '咖啡因', '提神', '第二天', '次日', '补觉', '补水分', '心慌', '空腹'],
    relation_ids: ['REL119', 'REL120', 'REL126'],
    suggestions: ['那能靠浓茶提神吗？']
  },
  {
    id: 'tea-after-meals',
    knowledge_id: 'K015',
    priority: 70,
    patterns: [
      '饭后.*茶',
      '餐后.*茶',
      '饭后喝茶',
      '喝茶.*铁',
      '茶.*铁吸收',
      '铁.*茶',
      '贫血.*茶',
      '茶.*贫血',
      '饭后.*铁'
    ],
    follow_up_terms: ['贫血', '缺铁', '孕妇', '素食', '餐后', '饭后', '一小时', '铁剂', '铁'],
    relation_ids: ['REL127', 'REL129', 'REL130'],
    suggestions: ['那缺铁性贫血的人呢？']
  },
  {
    id: 'before-bed',
    knowledge_id: 'K016',
    priority: 70,
    patterns: [
      '睡前三小时',
      '睡前.*(喝茶|饮茶|喝.*茶|咖啡因|喝咖啡)',
      '睡前.*可以.*茶',
      '睡前.*能.*茶',
      '茶.*影响.*睡眠',
      '喝茶.*睡眠',
      '咖啡因.*睡眠'
    ],
    follow_up_terms: ['花草茶', '大麦茶', '玫瑰花', '半衰期', '咖啡因', '睡前', '晚上', '失眠', '深睡眠', '咖啡'],
    relation_ids: ['REL134', 'REL135', 'REL136', 'REL138'],
    suggestions: []
  },
  {
    id: 'office-sedentary',
    knowledge_id: 'K017',
    priority: 70,
    patterns: [
      '办公室久坐',
      '久坐.*(茶|喝水|饮水)',
      '办公室.*(喝茶|喝水|饮水)',
      '每天.*(喝水|饮水).*多少',
      '喝水.*多少',
      '饮水量'
    ],
    follow_up_terms: ['喝水', '饮水', '白水', '久坐', '活动', '利尿', '尿液', '茶水', '男性', '女性'],
    relation_ids: ['REL139', 'REL140', 'REL141', 'REL145'],
    suggestions: []
  },
  {
    id: 'strong-tea-sobering',
    knowledge_id: 'K019',
    priority: 75,
    patterns: [
      '浓茶.*解酒',
      '解酒',
      '醒酒',
      '茶.*酒精',
      '喝酒.*茶',
      '醉酒.*茶'
    ],
    follow_up_terms: ['咖啡因', '酒精', '胃', '醉酒', '醒酒', '解酒', '心率', '侧卧'],
    relation_ids: ['REL151', 'REL152', 'REL155'],
    suggestions: []
  },
  {
    id: 'green-tea-brewing',
    knowledge_id: 'K002',
    priority: 70,
    patterns: [
      '绿茶.*(水温|多少度|温度|几分钟|多久|出汤|泡多久|冲泡|浸泡)',
      '泡绿茶',
      '冲泡绿茶',
      '绿茶.*(八十|80).*度',
      '绿茶.*(泡|冲).*分钟'
    ],
    follow_up_terms: ['水温', '温度', '几分钟', '多久', '出汤', '浸泡', '时长', '八十', '80', '75', '85', '龙井', '碧螺春'],
    relation_ids: ['REL021'],
    suggestions: []
  },
  {
    id: 'overnight-tea',
    knowledge_id: 'K005',
    priority: 90,
    patterns: [
      '隔夜茶',
      '过夜茶',
      '隔夜.*茶',
      '茶水.*(放|留).*(一夜|隔夜)',
      '茶水隔夜'
    ],
    follow_up_terms: ['冰箱', '冷藏', '致癌', '亚硝酸盐', '两小时', '2小时', '冷泡'],
    relation_ids: [],
    suggestions: []
  },
  {
    id: 'ginger-date-tea',
    knowledge_id: 'K007',
    priority: 55,
    patterns: ['生姜红枣茶', '生姜.*红枣.*茶'],
    follow_up_terms: ['做法', '配方', '原料', '禁忌', '功效', '怎么泡', '配料', '用量', '适合'],
    relation_ids: [],
    suggestions: []
  },
  {
    id: 'longan-goji-tea',
    knowledge_id: 'K008',
    priority: 55,
    patterns: ['桂圆枸杞茶', '桂圆.*枸杞.*茶'],
    follow_up_terms: ['做法', '配方', '原料', '禁忌', '功效', '怎么泡', '配料', '用量', '糖分', '适合'],
    relation_ids: [],
    suggestions: []
  },
  {
    id: 'chrysanthemum-cassia-tea',
    knowledge_id: 'K009',
    priority: 55,
    patterns: ['菊花决明子茶', '菊花.*决明子.*茶'],
    follow_up_terms: ['做法', '配方', '原料', '禁忌', '功效', '怎么泡', '配料', '用量', '孕妇', '腹泻'],
    relation_ids: [],
    suggestions: []
  },
  {
    id: 'chenpi-puer-tea',
    knowledge_id: 'K010',
    priority: 55,
    patterns: ['陈皮普洱茶', '陈皮.*普洱.*茶'],
    follow_up_terms: ['做法', '配方', '原料', '禁忌', '功效', '怎么泡', '配料', '用量', '饭后', '胃'],
    relation_ids: [],
    suggestions: []
  },
  {
    id: 'hawthorn-lotus-tea',
    knowledge_id: 'K011',
    priority: 55,
    patterns: ['山楂荷叶茶', '山楂.*荷叶.*茶'],
    follow_up_terms: ['做法', '配方', '原料', '禁忌', '功效', '怎么泡', '配料', '用量', '减脂', '胃'],
    relation_ids: [],
    suggestions: []
  },
  {
    id: 'tea-weight-loss',
    knowledge_id: 'K018',
    priority: 92,
    patterns: [
      '喝茶.*减肥',
      '茶.*减肥',
      '减肥茶',
      '茶.*减脂',
      '茶.*减重',
      '喝茶.*瘦',
      '茶叶.*减肥',
      '体重.*茶'
    ],
    follow_up_terms: ['能量', '泻药', '番泻叶', '反弹', '减水分', '运动', '少吃', '饮食'],
    relation_ids: [],
    suggestions: []
  },
  {
    id: 'stronger-tea-healthier',
    knowledge_id: 'K020',
    priority: 85,
    patterns: [
      '茶越浓越养生',
      '茶.*越浓.*养生',
      '浓茶.*养生',
      '越浓.*养生',
      '茶.*越浓.*好',
      '浓茶.*好不好',
      '浓茶.*没事'
    ],
    follow_up_terms: ['投茶量', '比例', '茶醉', '心悸', '手抖', '胃灼热', '头晕', '失眠', '淡茶'],
    relation_ids: [],
    suggestions: []
  },
  {
    id: 'greasy-feeling',
    knowledge_id: 'K030',
    priority: 95,
    patterns: [
      '解腻',
      '刮油',
      '饭后.*油腻',
      '吃.*油腻.*茶',
      '油腻.*喝茶',
      '脂肪.*茶'
    ],
    follow_up_terms: ['脂肪', '胃排空', '饭后', '油腻', '消化', '冲掉'],
    relation_ids: [],
    suggestions: []
  },
  {
    id: 'dahongpao-tieguanyin',
    knowledge_id: 'K033',
    priority: 80,
    patterns: [
      '大红袍',
      '铁观音',
      '岩茶.*红茶',
      '乌龙.*红茶',
      '青茶.*红茶'
    ],
    follow_up_terms: ['青茶', '乌龙', '半发酵', '工艺', '名字', '红茶'],
    relation_ids: [],
    suggestions: []
  },
  {
    id: 'raw-ripe-puer',
    knowledge_id: 'K034',
    priority: 80,
    patterns: [
      '生普洱',
      '熟普洱',
      '生普',
      '熟普',
      '普洱.*(生|熟|区别|差)',
      '生茶.*熟茶',
      '熟茶.*生茶'
    ],
    follow_up_terms: ['渥堆', '后发酵', '微生物', '黑茶', '刺激', '陈化', '涩味'],
    relation_ids: [],
    suggestions: []
  },
  {
    id: 'rinsing-tea',
    knowledge_id: 'K035',
    priority: 80,
    patterns: [
      '洗茶',
      '润茶',
      '醒茶',
      '洗.*茶.*(农残|咖啡因|浮尘)'
    ],
    follow_up_terms: ['农残', '浮尘', '咖啡因', '茶多酚', '嫩芽', '绿茶', '紧压'],
    relation_ids: [],
    suggestions: []
  },
  {
    id: 'cups-per-day',
    knowledge_id: 'K036',
    priority: 80,
    patterns: [
      '一天.*(喝|饮).*几杯.*茶',
      '每天.*几杯.*茶',
      '喝几杯茶',
      '一天喝多少茶',
      '每天喝多少茶',
      '茶.*一天.*(几杯|多少)',
      '每日.*茶.*量'
    ],
    follow_up_terms: ['咖啡因', '上限', '400mg', '200mg', '杯数', '浓茶', '白水', '孕妇'],
    relation_ids: [],
    suggestions: []
  }
]

module.exports = {
  SYMPTOM_KNOWLEDGE,
  NON_SYMPTOM_ROUTED_KEYWORDS,
  CONSTITUTION_TERMS,
  NORMAL_ROUTES
}
