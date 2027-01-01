/**
 * 商品资料核验与展示门禁（第七周第一步）
 *
 * 三个维度必须分开判断，互不替代：
 *   - 模拟样例身份：is_simulated === true
 *   - 真实资料核验状态：verification_status === 'verified'
 *   - 商品 / SKU 上下架状态：status === 'on_sale'
 *
 * 本地演示入口只额外放行「明确标记的模拟样例」；云端真实入口以及本地
 * 真实商品分支只放行「明确 is_simulated === false 且已核实」的商品。
 * 缺少字段、未知状态、待核实记录一律不进入展示链路。
 */

function isVerifiedRealProduct(product) {
  return !!(
    product &&
    product.is_simulated === false &&
    product.verification_status === 'verified'
  )
}

/**
 * 详情读取门禁：待核实 / 缺字段不能按 ID 直达展示。
 * 上下架状态由调用方的列表或详情逻辑单独处理，不在这里代替核验状态。
 */
function isReadableProduct(product, allowSimulated) {
  if (!product) return false
  if (allowSimulated === true && product.is_simulated === true) return true
  return isVerifiedRealProduct(product)
}

/** 列表、搜索、筛选、推荐门禁：先通过资料门禁，再要求商品在售。 */
function isDisplayableProduct(product, allowSimulated) {
  return !!(
    product &&
    product.status === 'on_sale' &&
    isReadableProduct(product, allowSimulated)
  )
}

module.exports = {
  isVerifiedRealProduct,
  isReadableProduct,
  isDisplayableProduct
}
