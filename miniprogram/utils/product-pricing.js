/**
 * 商品价格拆分（第七周）
 *
 * 只根据 SKU 上明确存储的字段计算，不在页面写估算公式：
 *   - 整盒价：sku.price_cents（整数分）
 *   - 包数：sku.package_count + sku.package_unit
 *   - 单包克重：sku.single_pack_weight_g，缺数据时返回「待核实」
 *   - 每泡价格：仅当按「包」计价时，整盒价 ÷ 包数，按一包一泡估算
 *
 * 模拟样例的 package_count 来自仓库已有演示规格，仅用于模拟估算；
 * 正式商品必须填写核验后的正式字段，不能用本模块回填模拟数据。
 */
const { fenToYuan } = require('./format')

function positiveInteger(value) {
  const number = Number(value)
  return Number.isInteger(number) && number > 0 ? number : null
}

function positiveNumber(value) {
  const number = Number(value)
  return Number.isFinite(number) && number > 0 ? number : null
}

/**
 * @param {object} product 商品记录（读取 is_simulated 仅用于估算文案）
 * @param {object} sku 当前选中的 SKU
 * @returns {object} 可直接用于商品详情页展示的拆分结果
 */
function buildPriceBreakdown(product, sku) {
  const source = sku || {}
  const priceCents = Number(source.price_cents)
  const hasPrice = Number.isFinite(priceCents) && priceCents >= 0
  const packageCount = positiveInteger(source.package_count)
  const packageUnit = source.package_unit || '包'
  const singlePackWeightG = positiveNumber(source.single_pack_weight_g)
  const isSimulated = !!(product && product.is_simulated === true)
  const perBrewApplicable = hasPrice && packageCount !== null && packageUnit === '包'
  const perBrewCents = perBrewApplicable ? Math.round(priceCents / packageCount) : null

  let pricingNote = '按一包一泡估算：整盒价 ÷ 包数'
  if (!hasPrice) {
    pricingNote = '整盒价待核实，暂不估算每泡价格'
  } else if (packageCount === null) {
    pricingNote = '包数待核实，暂不估算每泡价格'
  } else if (packageUnit !== '包') {
    pricingNote = '该规格按「' + packageUnit + '」计价，不适用一包一泡估算'
  } else if (isSimulated) {
    pricingNote = '模拟估算：按一包一泡，整盒价 ÷ 包数；单包克重与正式资料待核实'
  }

  return {
    box_price_cents: hasPrice ? priceCents : null,
    box_price_text: hasPrice ? fenToYuan(priceCents) : '待核实',
    box_price_label: packageUnit === '包' ? '整盒价' : '整份价',
    package_count: packageCount,
    package_unit: packageUnit,
    package_count_text: packageCount === null ? '待核实' : packageCount + ' ' + packageUnit,
    single_pack_weight_g: singlePackWeightG,
    single_pack_weight_text:
      singlePackWeightG === null ? '待核实' : singlePackWeightG + ' g/' + packageUnit,
    per_brew_applicable: perBrewApplicable,
    per_brew_cents: perBrewCents,
    per_brew_price_text:
      perBrewApplicable ? '约 ¥' + fenToYuan(perBrewCents) + '/泡' : '待核实',
    pricing_note: pricingNote,
    is_simulated: isSimulated
  }
}

module.exports = { buildPriceBreakdown }
