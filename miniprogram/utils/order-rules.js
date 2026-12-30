/** 模拟交易规则：金额全部使用整数分 */
const FREE_SHIPPING_THRESHOLD_CENTS = 5900
const SHIPPING_FEE_CENTS = 800
const MAX_ORDER_ITEMS = 20
const MAX_ITEM_QUANTITY = 99

/** 商品满 ¥59.00 包邮，否则演示运费 ¥8.00 */
function shippingFeeFor(goodsAmountCents) {
  return goodsAmountCents > 0 && goodsAmountCents < FREE_SHIPPING_THRESHOLD_CENTS
    ? SHIPPING_FEE_CENTS
    : 0
}

module.exports = {
  FREE_SHIPPING_THRESHOLD_CENTS,
  SHIPPING_FEE_CENTS,
  MAX_ORDER_ITEMS,
  MAX_ITEM_QUANTITY,
  shippingFeeFor
}
