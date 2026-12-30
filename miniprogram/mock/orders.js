/**
 * 订单样例（第 1 周字段约定，供后续订单模块直接复用）
 *
 * 体验版只准备演示样例，不接真实支付、物流和用户地址。
 * 订单必须保存商品快照和地址快照：商品后续改价、换规格，或地址被修改，
 * 都不能改变已经生成的历史订单。
 *
 * 字段约定：
 *   order_id / user_id / status / is_simulated
 *   items[]：product_id / sku_id / recipe_id / recipe_name / name / specs /
 *            price_cents / quantity / subtotal_cents
 *   goods_amount_cents / shipping_fee_cents / payable_amount_cents
 *   address_snapshot：name / phone / province / city / district / detail
 *   created_at / paid_at / shipped_at / completed_at / closed_at / tracking_no
 *
 * 所有金额均为整数分；时间均为 ISO 8601；status 使用 utils/constants.js 的枚举。
 * 三条样例覆盖待支付、待发货、已发货三个状态。订单页面、支付和后台履约仍留待后续周次。
 */

const ADDRESS_A = {
  name: '演示用户甲',
  phone: '138****0001',
  province: '演示省',
  city: '演示市',
  district: '演示区',
  detail: '养生路 1 号（演示地址）'
}

const ADDRESS_B = {
  name: '演示用户乙',
  phone: '139****0002',
  province: '演示省',
  city: '演示市',
  district: '茶香区',
  detail: '清茶街 2 号（演示地址）'
}

const ORDERS = [
  {
    order_id: 'O001',
    user_id: 'U_DEMO_001',
    status: 'created',
    is_simulated: true,
    items: [
      {
        product_id: 'P001',
        sku_id: 'S001',
        recipe_id: 'R001',
        recipe_name: '生姜红枣茶',
        name: '生姜红枣茶包',
        specs: '10 包/盒',
        price_cents: 2990,
        quantity: 1,
        subtotal_cents: 2990
      }
    ],
    goods_amount_cents: 2990,
    shipping_fee_cents: 800,
    payable_amount_cents: 3790,
    address_snapshot: ADDRESS_A,
    created_at: '2026-12-10T09:00:00+08:00',
    paid_at: null,
    shipped_at: null,
    completed_at: null,
    closed_at: null,
    tracking_no: ''
  },
  {
    order_id: 'O002',
    user_id: 'U_DEMO_001',
    status: 'paid',
    is_simulated: true,
    items: [
      {
        product_id: 'P003',
        sku_id: 'S003',
        recipe_id: 'R003',
        recipe_name: '菊花决明子茶',
        name: '菊花决明子茶包',
        specs: '10 包/盒',
        price_cents: 2690,
        quantity: 2,
        subtotal_cents: 5380
      },
      {
        product_id: 'P005',
        sku_id: 'S006',
        recipe_id: 'R005',
        recipe_name: '山楂荷叶茶',
        name: '山楂荷叶茶包',
        specs: '10 包/盒',
        price_cents: 2490,
        quantity: 1,
        subtotal_cents: 2490
      }
    ],
    goods_amount_cents: 7870,
    shipping_fee_cents: 0,
    payable_amount_cents: 7870,
    address_snapshot: ADDRESS_A,
    created_at: '2026-12-11T10:30:00+08:00',
    paid_at: '2026-12-11T10:32:00+08:00',
    shipped_at: null,
    completed_at: null,
    closed_at: null,
    tracking_no: ''
  },
  {
    order_id: 'O003',
    user_id: 'U_DEMO_002',
    status: 'shipped',
    is_simulated: true,
    items: [
      {
        product_id: 'P004',
        sku_id: 'S004',
        recipe_id: 'R004',
        recipe_name: '陈皮普洱',
        name: '陈皮普洱茶包',
        specs: '12 包/盒',
        price_cents: 3590,
        quantity: 1,
        subtotal_cents: 3590
      }
    ],
    goods_amount_cents: 3590,
    shipping_fee_cents: 800,
    payable_amount_cents: 4390,
    address_snapshot: ADDRESS_B,
    created_at: '2026-12-12T14:00:00+08:00',
    paid_at: '2026-12-12T14:02:00+08:00',
    shipped_at: '2026-12-13T09:00:00+08:00',
    completed_at: null,
    closed_at: null,
    tracking_no: 'DEMO-SF-0003'
  }
]

module.exports = { ORDERS }
