/**
 * 格式化工具：所有金额、时间、状态的展示转换集中在这里，
 * 页面里不写换算逻辑（验收第 9 条要求金额单位全链路一致）。
 */
const { REVIEW_STATUS_TEXT, ORDER_STATUS_TEXT } = require('./constants')

/**
 * 分 -> 元。金额全链路以整数分存储，只在渲染时转成两位小数字符串。
 * @param {number} cents 整数分，如 2990
 * @returns {string} 如 '29.90'
 */
function fenToYuan(cents) {
  const n = Number(cents)
  if (!isFinite(n)) return '0.00'
  return (n / 100).toFixed(2)
}

/**
 * ISO 8601 时间 -> YYYY-MM-DD
 * @param {string} iso 如 '2026-11-20T10:00:00+08:00'
 */
function formatDate(iso) {
  if (!iso || typeof iso !== 'string') return ''
  const d = new Date(iso)
  if (isNaN(d.getTime())) return iso.slice(0, 10)
  const p = (v) => (v < 10 ? '0' + v : '' + v)
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate())
}

/**
 * ISO 8601 时间 -> YYYY-MM-DD HH:mm（用于订单时间线）
 */
function formatDateTime(iso) {
  if (!iso || typeof iso !== 'string') return ''
  const d = new Date(iso)
  if (isNaN(d.getTime())) return iso
  const p = (v) => (v < 10 ? '0' + v : '' + v)
  return (
    d.getFullYear() +
    '-' +
    p(d.getMonth() + 1) +
    '-' +
    p(d.getDate()) +
    ' ' +
    p(d.getHours()) +
    ':' +
    p(d.getMinutes())
  )
}

/**
 * 审核状态 -> 中文
 */
function reviewStatusText(status) {
  return REVIEW_STATUS_TEXT[status] || '待审核'
}

/**
 * 订单状态 -> 中文
 */
function orderStatusText(status) {
  return ORDER_STATUS_TEXT[status] || '未知状态'
}

/**
 * 库存 -> 展示文案。零库存不显示"0 件"，而是给用户可理解的替代说法。
 * @param {number} stock
 * @param {string} status 商品上下架状态
 */
function stockText(stock, status) {
  if (status === 'off_shelf') return '已下架'
  if (!stock || stock <= 0) return '补货中'
  if (stock <= 5) return '仅剩 ' + stock + ' 件'
  return '现货 ' + stock + ' 件'
}

/**
 * 是否可加购/下单（零库存或下架一律拦住，验收第 6 条）
 */
function canBuy(product) {
  return !!product && product.status === 'on_sale' && product.stock > 0
}

module.exports = {
  fenToYuan,
  formatDate,
  formatDateTime,
  reviewStatusText,
  orderStatusText,
  stockText,
  canBuy
}
