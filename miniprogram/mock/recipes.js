/**
 * 配方卡数据（正式录入版 v2）
 *
 * 来源：docs/06-知识条目录入文档.docx 的 R001—R006
 * 文档里的配方是"讲清楚这个配方"的科普文章，代码里这张表是"能下单的配方卡"，
 * 两者一一对应：knowledge.js 的 K007—K012 通过 related_recipe_ids 指向这里的 R001—R006。
 *
 * 字段严格对齐《7.3 recipe》：
 *   recipe_id / name / ingredients[{name, amount}] / servings / water_ml /
 *   water_temp_c / brew_minutes / taste / scene / tips / source /
 *   review_status / linked_product_ids
 *
 * scene 只取四个值：换季 / 办公室 / 饭后 / 睡前。
 * 选茶页的四个快捷筛选就按这四个词匹配，写别的词筛不出来。
 *
 * tips 写的是安全提示与禁忌，属于必要风险告知，不构成诊断或用药建议。
 * 第 4 周四维筛选字段已补齐：taste_tags（口味枚举，见 utils/constants.js）/
 * material_tags（原料标签，由 ingredients 归一化，去"干/鲜/炒"等前缀）/ has_tea（是否含茶叶）。
 * 已有字段保持不变，scene 仍只取四个值：换季 / 办公室 / 饭后 / 睡前。
 */

const RECIPES = [
  {
    recipe_id: 'R001',
    name: '生姜红枣茶',
    ingredients: [
      { name: '生姜', amount: '3 片（约 5g）' },
      { name: '红枣', amount: '3 颗（去核）' }
    ],
    servings: 1,
    water_ml: 500,
    water_temp_c: 100,
    brew_minutes: 10,
    taste: '辛甜',
    scene: '换季',
    tips:
      '受寒后暖身用，属于饮食调理，不能替代感冒药或就医。口干、咽痛、口腔溃疡、便秘或容易长痘时不宜。' +
      '睡前不建议。糖尿病人群不加红糖，红枣本身每杯约含 5—8 克糖，需计入当天碳水。',
    source: '《中华人民共和国药典》2020 年版；《按照传统既是食品又是中药材的物质目录》',
    review_status: 'published',
    linked_product_ids: ['P001'],
    taste_tags: ['spicy_sweet'],
    material_tags: ['生姜', '红枣'],
    has_tea: false
  },
  {
    recipe_id: 'R002',
    name: '桂圆枸杞茶',
    ingredients: [
      { name: '桂圆肉', amount: '5 颗' },
      { name: '枸杞子', amount: '10 粒' }
    ],
    servings: 1,
    water_ml: 400,
    water_temp_c: 80,
    brew_minutes: 5,
    taste: '甜',
    scene: '办公室',
    tips:
      '不含添加糖，可作为奶茶、含糖饮料的替代。但桂圆肉含糖 60% 以上，一杯约十克糖起步，血糖偏高者需计入当日碳水。' +
      '感冒发热、咽痛、口腔溃疡期间不建议；体质偏热、易上火者少喝。',
    source: '《按照传统既是食品又是中药材的物质目录》；《中国食物成分表》第 6 版',
    review_status: 'published',
    linked_product_ids: ['P002'],
    taste_tags: ['sweet'],
    material_tags: ['桂圆', '枸杞'],
    has_tea: false
  },
  {
    recipe_id: 'R003',
    name: '菊花决明子茶',
    ingredients: [
      { name: '杭白菊', amount: '5 朵' },
      { name: '炒决明子', amount: '3g' }
    ],
    servings: 1,
    water_ml: 300,
    water_temp_c: 100,
    brew_minutes: 5,
    taste: '清香微苦',
    scene: '办公室',
    tips:
      '决明子有通便作用，脾虚易腹泻者、孕妇不建议。含蒽醌类成分，不建议天天大量当水喝。' +
      '眼干持续一周以上、伴视力下降、眼痛畏光或单眼发红，请到眼科检查，不要靠茶饮拖延。',
    source: '《中华人民共和国药典》2020 年版；《按照传统既是食品又是中药材的物质目录》',
    review_status: 'published',
    linked_product_ids: ['P003'],
    taste_tags: ['fresh'],
    material_tags: ['菊花', '决明子'],
    has_tea: false
  },
  {
    recipe_id: 'R004',
    name: '陈皮普洱',
    ingredients: [
      { name: '陈皮', amount: '2g' },
      { name: '熟普洱', amount: '5g' }
    ],
    servings: 1,
    water_ml: 300,
    water_temp_c: 100,
    brew_minutes: 1,
    taste: '醇厚',
    scene: '饭后',
    tips:
      '第一泡快速洗茶后倒掉，第二泡开始喝。反流性食管炎、胃酸过多者少喝浓的；熟普含咖啡因，睡前 4 小时不建议。' +
      '饭后建议隔 30 分钟再喝，以免茶多酚影响铁吸收。不要用吃剩的新鲜橘皮代替陈皮。',
    source: '《茶叶分类》GB/T 30766—2014；《按照传统既是食品又是中药材的物质目录》；《中国居民膳食指南（2022）》',
    review_status: 'published',
    linked_product_ids: ['P004'],
    taste_tags: ['mellow'],
    material_tags: ['陈皮', '普洱'],
    has_tea: true
  },
  {
    recipe_id: 'R005',
    name: '山楂荷叶茶',
    ingredients: [
      { name: '干山楂', amount: '3 片' },
      { name: '干荷叶', amount: '2g' }
    ],
    servings: 1,
    water_ml: 500,
    water_temp_c: 100,
    brew_minutes: 8,
    taste: '微酸',
    scene: '饭后',
    tips:
      '空腹或胃酸多的人容易反酸，不建议空腹饮用。孕妇不建议。' +
      '没有可靠证据表明它能减少体脂，不能当减肥茶长期大量喝；体重管理靠的是总摄入与总消耗的差。',
    source: '《按照传统既是食品又是中药材的物质目录》；《中国居民膳食指南（2022）》',
    review_status: 'published',
    linked_product_ids: ['P005'],
    taste_tags: ['sour'],
    material_tags: ['山楂', '荷叶'],
    has_tea: false
  },
  {
    recipe_id: 'R006',
    name: '山药莲子芡实粥',
    ingredients: [
      { name: '粳米', amount: '50g' },
      { name: '鲜山药', amount: '80g' },
      { name: '莲子（去心）', amount: '15g' },
      { name: '芡实', amount: '15g' },
      { name: '红枣', amount: '3 枚' },
      { name: '生姜', amount: '2 片' }
    ],
    servings: 1,
    water_ml: 800,
    water_temp_c: 100,
    brew_minutes: 40,
    taste: '软糯',
    scene: '睡前',
    tips:
      '可作早餐或夜宵主食。粥的升糖速度比同重量米饭快，血糖偏高者不宜天天当主食，也不宜煮得过烂。' +
      '不加糖。芡实需提前泡两小时，莲子去心以免发涩。',
    source: '《按照传统既是食品又是中药材的物质目录》；《中国居民膳食指南（2022）》；《药膳学》贵州中医药大学公开课',
    review_status: 'published',
    linked_product_ids: ['P006'],
    taste_tags: ['mild'],
    material_tags: ['粳米', '山药', '莲子', '芡实', '红枣', '生姜'],
    has_tea: false
  }
]

module.exports = { RECIPES }
