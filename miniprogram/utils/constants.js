/**
 * 全局枚举与文案映射
 * 与《7.1 命名与类型约定》对齐：枚举值用英文小写常量，中文只做展示映射。
 */

// 审核状态（知识 / 配方共用）
const REVIEW_STATUS = {
  DRAFT: 'draft',
  PENDING: 'pending',
  RETURNED: 'returned',
  PUBLISHED: 'published',
  WITHDRAWN: 'withdrawn'
}

const REVIEW_STATUS_TEXT = {
  draft: '草稿',
  pending: '待审核',
  returned: '已退回',
  published: '已发布',
  withdrawn: '已撤回'
}

// 知识分类
const KNOWLEDGE_CATEGORY_TEXT = {
  tea: '茶类',
  recipe: '配方',
  scene: '场景',
  myth: '误区',
  symptom: '症状词'
}

// 配方口味枚举（第 4 周筛选用）：枚举值英文小写，中文只做展示映射
// 与 mock/recipes.js 现有 taste 文案的对应关系：
//   辛甜 -> spicy_sweet，甜 -> sweet，清香微苦 -> fresh（弱化"微苦"，筛选按主调）
//   醇厚 -> mellow，微酸 -> sour，软糯 -> mild
const TASTE_TAG = {
  SWEET: 'sweet',
  SPICY_SWEET: 'spicy_sweet',
  FRESH: 'fresh',
  MELLOW: 'mellow',
  SOUR: 'sour',
  MILD: 'mild'
}

const TASTE_TAG_TEXT = {
  sweet: '甘甜',
  spicy_sweet: '辛甜',
  fresh: '清香',
  mellow: '醇厚',
  sour: '酸甜',
  mild: '清淡'
}

// 商品 / SKU 上下架状态
const PRODUCT_STATUS = {
  ON_SALE: 'on_sale',
  OFF_SHELF: 'off_shelf'
}

const PRODUCT_STATUS_TEXT = {
  on_sale: '在售',
  off_shelf: '已下架'
}

// 真实商品资料核验状态（与商品上下架状态分开，不能用 on_sale 代替）
const PRODUCT_VERIFICATION_STATUS = {
  PENDING: 'pending',
  VERIFIED: 'verified'
}

const PRODUCT_VERIFICATION_STATUS_TEXT = {
  pending: '待核实',
  verified: '已核实'
}

// 模拟样例在商品卡片、关联商品和详情页中的统一标识
const MOCK_PRODUCT_LABEL = '模拟商品'

// 订单状态（下单、支付、订单查询共用；中文只做展示映射）
const ORDER_STATUS = {
  CREATED: 'created',
  PAID: 'paid',
  SHIPPED: 'shipped',
  COMPLETED: 'completed',
  CLOSED: 'closed',
  REFUNDING: 'refunding',
  REFUNDED: 'refunded'
}

const ORDER_STATUS_TEXT = {
  created: '待支付',
  paid: '待发货',
  shipped: '已发货',
  completed: '已完成',
  closed: '已关闭',
  refunding: '售后中',
  refunded: '已退款'
}

// 免责声明：全站唯一出处，任何页面引用这一份，避免各页面文案不一致
const DISCLAIMER = '本小程序提供养生茶知识与选茶参考，不提供疾病诊断与处方，不替代医生诊疗。身体不适请及时就医。'

// 交易类文案统一加"模拟"前缀（验收第 10 条）
const MOCK_TRADE_PREFIX = '模拟'

module.exports = {
  REVIEW_STATUS,
  REVIEW_STATUS_TEXT,
  KNOWLEDGE_CATEGORY_TEXT,
  TASTE_TAG,
  TASTE_TAG_TEXT,
  PRODUCT_STATUS,
  PRODUCT_STATUS_TEXT,
  PRODUCT_VERIFICATION_STATUS,
  PRODUCT_VERIFICATION_STATUS_TEXT,
  MOCK_PRODUCT_LABEL,
  ORDER_STATUS,
  ORDER_STATUS_TEXT,
  DISCLAIMER,
  MOCK_TRADE_PREFIX
}
