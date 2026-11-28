/**
 * 配方演示数据
 * 字段严格对齐《7.3 recipe》：
 *   recipe_id / name / ingredients[{name, amount}] / servings / water_ml /
 *   water_temp_c / brew_minutes / taste / scene / tips / source /
 *   review_status / linked_product_ids
 *
 * tips 里写的是"使用提示/禁忌"，属于必要安全提示，不构成诊断或建议用药。
 */

const RECIPES = [
  {
    recipe_id: 'R001',
    name: '百合茯苓茶',
    ingredients: [
      { name: '干百合', amount: '5g' },
      { name: '茯苓片', amount: '5g' },
      { name: '红枣片', amount: '2 片' }
    ],
    servings: 1,
    water_ml: 350,
    water_temp_c: 95,
    brew_minutes: 8,
    taste: '甘甜',
    scene: '睡前',
    tips: '不含茶叶，晚间也可饮用。孕期、哺乳期或正在服药者，饮用前请先咨询医生。',
    source: '团队配方整理（经内容审核）',
    review_status: 'published',
    linked_product_ids: ['P001']
  },
  {
    recipe_id: 'R002',
    name: '陈皮普洱',
    ingredients: [
      { name: '熟普洱', amount: '5g' },
      { name: '陈皮', amount: '1.5g' }
    ],
    servings: 1,
    water_ml: 300,
    water_temp_c: 100,
    brew_minutes: 1,
    taste: '醇厚',
    scene: '饭后',
    tips: '含咖啡因，睡前 4 小时不建议饮用。胃部敏感者请勿空腹饮用。',
    source: '团队配方整理（经内容审核）',
    review_status: 'published',
    linked_product_ids: ['P002']
  },
  {
    recipe_id: 'R003',
    name: '桂花乌龙',
    ingredients: [
      { name: '乌龙茶', amount: '5g' },
      { name: '干桂花', amount: '0.5g' }
    ],
    servings: 1,
    water_ml: 300,
    water_temp_c: 95,
    brew_minutes: 2,
    taste: '清香',
    scene: '办公室',
    tips: '含咖啡因，下午晚些时候饮用可能影响入睡。',
    source: '团队配方整理（经内容审核）',
    review_status: 'published',
    linked_product_ids: ['P003']
  },
  {
    recipe_id: 'R004',
    name: '玫瑰红枣茶',
    ingredients: [
      { name: '干玫瑰花', amount: '3 朵' },
      { name: '红枣片', amount: '3 片' },
      { name: '枸杞', amount: '5g' }
    ],
    servings: 1,
    water_ml: 350,
    water_temp_c: 90,
    brew_minutes: 5,
    taste: '甘甜',
    scene: '下午茶',
    tips: '不含茶叶。孕期请先咨询医生后再决定是否饮用。',
    source: '团队配方整理（经内容审核）',
    review_status: 'published',
    linked_product_ids: ['P004']
  },
  {
    recipe_id: 'R005',
    name: '桂花酸梅汤',
    ingredients: [
      { name: '乌梅', amount: '10g' },
      { name: '山楂片', amount: '5g' },
      { name: '干桂花', amount: '0.5g' },
      { name: '冰糖', amount: '10g' }
    ],
    servings: 2,
    water_ml: 800,
    water_temp_c: 100,
    brew_minutes: 20,
    taste: '酸甜',
    scene: '夏日',
    tips: '含糖，控糖人群请减量或不加冰糖。胃酸过多者建议稀释后饮用。',
    source: '团队配方整理（经内容审核）',
    review_status: 'published',
    linked_product_ids: ['P005']
  },
  {
    recipe_id: 'R006',
    name: '姜枣暖饮',
    ingredients: [
      { name: '生姜片', amount: '3 片' },
      { name: '红枣片', amount: '3 片' },
      { name: '红糖', amount: '8g' }
    ],
    servings: 1,
    water_ml: 400,
    water_temp_c: 100,
    brew_minutes: 10,
    taste: '辛甜',
    scene: '换季',
    tips: '含糖；辛辣刺激，胃部不适或口腔溃疡期间不建议饮用。',
    source: '团队配方整理（经内容审核）',
    review_status: 'published',
    linked_product_ids: ['P006']
  }
]

module.exports = { RECIPES }
