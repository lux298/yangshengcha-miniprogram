/**
 * 知识库演示数据
 * 字段严格对齐《7.2 knowledge》：
 *   id / category / title / summary / content / source / reviewer /
 *   review_status / published_at / tags / related_recipe_ids / related_product_ids
 *
 * 内容口径（对齐 2.3 产品原则）：
 *   - 只讲常识与冲泡方法，不做体质判断、不给处方
 *   - 不出现"治疗/根治/降三高/减肥"等表述
 *   - 每条都有可核验来源与审核人，未审核（pending）不进入首页
 */

const KNOWLEDGE = [
  {
    id: 'K001',
    category: 'tea',
    title: '六大茶类怎么分？记颜色就够了',
    summary: '按加工方式与发酵程度分成绿、白、黄、青、红、黑六类。',
    content:
      '六大茶类的划分依据是加工工艺，尤其是发酵（氧化）程度，而不是茶树品种。\n\n' +
      '绿茶不发酵，杀青后保留较多鲜爽感；白茶轻微发酵，工艺最简单；黄茶多一道闷黄；' +
      '青茶（乌龙）做青半发酵，香气层次最多；红茶全发酵，口感醇和；黑茶后发酵，常压制成砖或饼。\n\n' +
      '对刚开始喝茶的人来说，先按"想喝清爽的还是醇厚的"来选，比记六大类名字更实用。',
    source: '公开课《茶文化与茶健康》课程整理',
    reviewer: '团队内容审核 · 林',
    review_status: 'published',
    published_at: '2026-11-20T10:00:00+08:00',
    tags: ['茶类', '入门'],
    related_recipe_ids: [],
    related_product_ids: []
  },
  {
    id: 'K002',
    category: 'tea',
    title: '绿茶为什么常用 80℃ 的水？',
    summary: '水温过高会把鲜爽感泡成闷苦味，不是"越烫越出味"。',
    content:
      '绿茶经过杀青，保留了大量氨基酸与儿茶素。沸水冲下去，儿茶素溶出过快，苦味会盖住鲜甜，' +
      '叶片也容易闷熟发黄。\n\n' +
      '常见做法是 80℃ 左右、冲泡 1—2 分钟。没有温控壶时，把水烧开静置 3—5 分钟，' +
      '大约就是这个区间。乌龙、黑茶、普洱则相反，需要接近沸水才好出香。',
    source: '《中国茶经》相关章节整理',
    reviewer: '团队内容审核 · 林',
    review_status: 'published',
    published_at: '2026-11-19T09:30:00+08:00',
    tags: ['茶类', '冲泡'],
    related_recipe_ids: ['R003'],
    related_product_ids: ['P003']
  },
  {
    id: 'K003',
    category: 'recipe',
    title: '办公室续杯：陈皮普洱怎么配',
    summary: '一小瓣陈皮配 5g 熟普，保温杯也能稳定出味。',
    content:
      '陈皮负责香气，熟普负责厚度。比例上，5g 熟普配 1—2g 陈皮比较稳，' +
      '陈皮放多了会发苦、盖住茶味。\n\n' +
      '办公室场景推荐用 300ml 左右的杯子，水温 95℃ 以上，第一泡 30 秒出汤，' +
      '之后每泡递增 10 秒，通常可以续 4—5 泡。陈皮选三年以上的，香气更沉。',
    source: '团队配方整理（经内容审核）',
    reviewer: '团队内容审核 · 周',
    review_status: 'published',
    published_at: '2026-11-18T15:00:00+08:00',
    tags: ['配方', '办公室'],
    related_recipe_ids: ['R002'],
    related_product_ids: ['P002']
  },
  {
    id: 'K004',
    category: 'scene',
    title: '熬夜之后，喝什么比较合适',
    summary: '优先补水与温和的口感，不建议靠浓茶硬撑。',
    content:
      '熬夜后身体最需要的是水和休息。这时候喝浓茶、浓咖啡，只是把困意往后推，' +
      '容易带来心慌、夜里更难入睡。\n\n' +
      '如果只是想喝点有味道的，选低咖啡因、口感温和的：菊花、枸杞、焙火轻的乌龙，' +
      '或者不含茶叶的花草拼配。别空腹喝，也别用茶代替睡眠。',
    source: '团队整理（参考公开营养科普资料）',
    reviewer: '团队内容审核 · 周',
    review_status: 'published',
    published_at: '2026-11-17T20:10:00+08:00',
    tags: ['场景', '熬夜'],
    related_recipe_ids: ['R001', 'R004'],
    related_product_ids: ['P001', 'P004']
  },
  {
    id: 'K005',
    category: 'myth',
    title: '"喝茶刮油减肥"是真的吗',
    summary: '茶不是减脂手段，它替代含糖饮料才有意义。',
    content:
      '经常听到"饭后一杯茶刮油"。从成分上看，茶多酚、咖啡因对代谢有一些影响，' +
      '但幅度很小，远达不到"喝了就瘦"的程度。\n\n' +
      '真正有用的部分是：把奶茶、可乐换成无糖茶，一天下来少摄入的糖和热量很可观。' +
      '所以它更接近"更好的替代选择"，而不是"减肥产品"。',
    source: '团队整理（参考公开营养学科普）',
    reviewer: '团队内容审核 · 林',
    review_status: 'published',
    published_at: '2026-11-16T11:20:00+08:00',
    tags: ['误区', '减脂'],
    related_recipe_ids: [],
    related_product_ids: []
  },
  {
    id: 'K006',
    category: 'myth',
    title: '空腹能不能喝茶',
    summary: '胃比较敏感的人，空腹喝浓茶容易不舒服。',
    content:
      '空腹时胃里没有食物缓冲，浓茶里的茶多酚和咖啡因刺激更明显，' +
      '部分人会心慌、手抖、胃部不适。\n\n' +
      '如果本身胃容易反酸，建议吃点东西再喝，或者把茶泡淡一些。' +
      '出现持续不适请就医，不要自行判断。',
    source: '团队整理（参考公开消化科科普）',
    reviewer: '团队内容审核 · 周',
    review_status: 'published',
    published_at: '2026-11-15T09:00:00+08:00',
    tags: ['误区', '饮用习惯'],
    related_recipe_ids: [],
    related_product_ids: []
  },
  {
    id: 'K007',
    category: 'recipe',
    title: '桂花乌龙的三种拼配比例（待审核样例）',
    summary: '这条故意保留为待审核状态，用于演示"未审核不展示"。',
    content: '草稿内容：待补充来源与审核意见后发布。',
    source: '团队草稿',
    reviewer: '',
    review_status: 'pending',
    published_at: '',
    tags: ['配方', '待审核'],
    related_recipe_ids: ['R003'],
    related_product_ids: []
  }
]

module.exports = { KNOWLEDGE }
