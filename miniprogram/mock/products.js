/**
 * 商品 / SKU 演示数据
 * 《7.4 商品 / SKU product & sku》原表把商品与 SKU 字段并列在一张表里，
 * 实现时拆成 products 与 products[].skus 两层，字段名保持一致：
 *   商品层：product_id / recipe_id / name / images / ingredients / tags / status
 *   SKU 层：sku_id / specs / price_cents / stock / status
 *
 * 金额一律整数分（price_cents），页面渲染时才用 utils/format.fenToYuan 转元。
 * images 暂为空数组：V1 用纯色 + 首字占位，接入设计稿后替换为云存储 fileID 或 https 地址。
 *
 * 故意保留的演示用例：
 *   P002 的 SKU 库存为 0  -> 演示"补货中"与"零库存阻止下单"
 *   P004 的 SKU S005 下架 -> 演示 SKU 切换时下架不可选
 */

const PRODUCTS = [
  {
    product_id: 'P001',
    recipe_id: 'R001',
    name: '百合茯苓茶包',
    images: [],
    ingredients: ['干百合', '茯苓片', '红枣片'],
    tags: ['无茶叶', '甘甜', '睡前'],
    status: 'on_sale',
    cover_text: '百',
    cover_tone: 'green',
    skus: [
      {
        sku_id: 'S001',
        specs: '10 包/盒',
        price_cents: 2990,
        stock: 42,
        status: 'on_sale'
      }
    ]
  },
  {
    product_id: 'P002',
    recipe_id: 'R002',
    name: '陈皮普洱茶包',
    images: [],
    ingredients: ['熟普洱', '陈皮'],
    tags: ['含茶叶', '醇厚', '饭后'],
    status: 'on_sale',
    cover_text: '陈',
    cover_tone: 'brown',
    skus: [
      {
        sku_id: 'S002',
        specs: '12 包/盒',
        price_cents: 3580,
        stock: 0,
        status: 'on_sale'
      }
    ]
  },
  {
    product_id: 'P003',
    recipe_id: 'R003',
    name: '桂花乌龙茶包',
    images: [],
    ingredients: ['乌龙茶', '干桂花'],
    tags: ['含茶叶', '清香', '办公室'],
    status: 'on_sale',
    cover_text: '桂',
    cover_tone: 'gold',
    skus: [
      {
        sku_id: 'S003',
        specs: '8 包/罐',
        price_cents: 4200,
        stock: 18,
        status: 'on_sale'
      }
    ]
  },
  {
    product_id: 'P004',
    recipe_id: 'R004',
    name: '玫瑰红枣茶包',
    images: [],
    ingredients: ['干玫瑰花', '红枣片', '枸杞'],
    tags: ['无茶叶', '甘甜', '下午茶'],
    status: 'on_sale',
    cover_text: '玫',
    cover_tone: 'rose',
    skus: [
      {
        sku_id: 'S004',
        specs: '10 包/盒',
        price_cents: 2680,
        stock: 25,
        status: 'on_sale'
      },
      {
        sku_id: 'S005',
        specs: '20 包/礼盒',
        price_cents: 4680,
        stock: 0,
        status: 'off_shelf'
      }
    ]
  },
  {
    product_id: 'P005',
    recipe_id: 'R005',
    name: '桂花酸梅汤原料包',
    images: [],
    ingredients: ['乌梅', '山楂片', '干桂花', '冰糖'],
    tags: ['无茶叶', '酸甜', '夏日'],
    status: 'on_sale',
    cover_text: '酸',
    cover_tone: 'plum',
    skus: [
      {
        sku_id: 'S006',
        specs: '6 包/袋',
        price_cents: 1980,
        stock: 60,
        status: 'on_sale'
      }
    ]
  },
  {
    product_id: 'P006',
    recipe_id: 'R006',
    name: '姜枣暖饮包',
    images: [],
    ingredients: ['生姜片', '红枣片', '红糖'],
    tags: ['无茶叶', '辛甜', '换季'],
    status: 'on_sale',
    cover_text: '姜',
    cover_tone: 'amber',
    skus: [
      {
        sku_id: 'S007',
        specs: '10 包/盒',
        price_cents: 2880,
        stock: 3,
        status: 'on_sale'
      }
    ]
  }
]

module.exports = { PRODUCTS }
