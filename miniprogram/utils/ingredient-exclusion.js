/**
 * 原料排除匹配（第七周补齐）
 *
 * 排除不能只看配方标签：同一个配方可以关联多个商品，关联商品的配料也必须逐个
 * 检查。这里统一处理字符串 / { name } 两种配料写法，并兼容仓库里的
 * 「炒决明子 / 决明子」「干山楂 / 山楂」「鲜山药 / 山药」等归一口径。
 */

function ingredientName(item) {
  if (typeof item === 'string') return item.trim()
  if (item && typeof item.name === 'string') return item.name.trim()
  return ''
}

function nameContains(name, ingredient) {
  if (!name || !ingredient) return false
  return name === ingredient || name.indexOf(ingredient) >= 0
}

/** 配方本身是否含被排除原料：优先看归一化 material_tags，同时兜底检查 ingredients */
function recipeContainsIngredient(recipe, ingredient) {
  if (!recipe || !ingredient) return false
  const tags = recipe.material_tags || []
  if (tags.some((tag) => nameContains(String(tag), ingredient))) return true
  return (recipe.ingredients || []).some((item) =>
    nameContains(ingredientName(item), ingredient)
  )
}

/** 实际关联商品是否含被排除原料，检查商品自身 ingredients / material_tags */
function productContainsIngredient(product, ingredient) {
  if (!product || !ingredient) return false
  const names = (product.ingredients || []).map(ingredientName)
  const tags = product.material_tags || []
  return names.concat(tags).some((name) => nameContains(String(name || ''), ingredient))
}

function productExcluded(product, excluded) {
  return (excluded || []).some((ingredient) => productContainsIngredient(product, ingredient))
}

function recipeExcluded(recipe, excluded) {
  return (excluded || []).some((ingredient) => recipeContainsIngredient(recipe, ingredient))
}

/** 选茶页 → 配方详情页传递排除项；使用逗号分隔并整体 URL 编码 */
function encodeExcluded(excluded) {
  return encodeURIComponent((excluded || []).join(','))
}

/** 配方详情页读取 exclude 参数；非法编码或空值返回空数组 */
function parseExcluded(value) {
  if (!value) return []
  try {
    return decodeURIComponent(String(value))
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)
  } catch (err) {
    return []
  }
}

module.exports = {
  ingredientName,
  recipeContainsIngredient,
  productContainsIngredient,
  productExcluded,
  recipeExcluded,
  encodeExcluded,
  parseExcluded
}
