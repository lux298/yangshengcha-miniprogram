/**
 * 商品 / SKU 数据（正式录入版 v2）
 *
 * 《7.4 商品 / SKU product & sku》原表把商品与 SKU 字段并列在一张表里，
 * 实现时拆成 products 与 products[].skus 两层，字段名保持一致：
 *   商品层：product_id / recipe_id / name / images / ingredients / tags / status
 *   SKU 层：sku_id / specs / price_cents / stock / status
 *
 * 金额一律整数分（price_cents），页面渲染时才用 utils/format.fenToYuan 转元。
 * images 暂为空数组：V1 用纯色 + 首字占位，接入设计稿后替换为云存储 fileID 或 https 地址。
 *
 * 六个商品对应 recipes.js 的六张配方卡，原料与来源可逐条追溯。
 * 价格与库存是演示值，不是真实定价，第 5 周（于江楠）做茶包商城时需替换。
 *
 * 故意保留的演示用例：
 *   P002 全规格库存为 0 -> 演示"补货中"与"零库存阻止下单"
 *   P004 的 SKU S005 下架 -> 演示多规格切换时下架规格不可选
 */

const PRODUCTS = [
  {
    product_id: 'P001',
    recipe_id: 'R001',
    name: '生姜红枣茶包',
    images: [],
    ingredients: ['生姜', '红枣'],
    tags: ['无茶叶', '辛甜', '换季'],
    status: 'on_sale',
    cover_text: '姜',
    cover_tone: 'amber',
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
    name: '桂圆枸杞茶包',
    images: [],
    ingredients: ['桂圆肉', '枸杞子'],
    tags: ['无茶叶', '甜', '办公室'],
    status: 'on_sale',
    cover_text: '桂',
    cover_tone: 'rose',
    skus: [
      {
        sku_id: 'S002',
        specs: '12 包/盒',
        price_cents: 3290,
        stock: 0,
        status: 'on_sale'
      }
    ]
  },
  {
    product_id: 'P003',
    recipe_id: 'R003',
    name: '菊花决明子茶包',
    images: [],
    ingredients: ['杭白菊', '炒决明子'],
    tags: ['无茶叶', '清香', '办公室'],
    status: 'on_sale',
    cover_text: '菊',
    cover_tone: 'green',
    skus: [
      {
        sku_id: 'S003',
        specs: '10 包/盒',
        price_cents: 2690,
        stock: 35,
        status: 'on_sale'
      }
    ]
  },
  {
    product_id: 'P004',
    recipe_id: 'R004',
    name: '陈皮普洱茶包',
    images: [],
    ingredients: ['陈皮', '熟普洱'],
    tags: ['含茶叶', '醇厚', '饭后'],
    status: 'on_sale',
    cover_text: '陈',
    cover_tone: 'brown',
    skus: [
      {
        sku_id: 'S004',
        specs: '12 包/盒',
        price_cents: 3590,
        stock: 28,
        status: 'on_sale'
      },
      {
        sku_id: 'S005',
        specs: '20 包礼盒',
        price_cents: 5900,
        stock: 0,
        status: 'off_shelf'
      }
    ]
  },
  {
    product_id: 'P005',
    recipe_id: 'R005',
    name: '山楂荷叶茶包',
    images: [],
    ingredients: ['干山楂', '干荷叶'],
    tags: ['无茶叶', '微酸', '饭后'],
    status: 'on_sale',
    cover_text: '楂',
    cover_tone: 'plum',
    skus: [
      {
        sku_id: 'S006',
        specs: '10 包/盒',
        price_cents: 2490,
        stock: 51,
        status: 'on_sale'
      }
    ]
  },
  {
    product_id: 'P006',
    recipe_id: 'R006',
    name: '山药莲子芡实粥料',
    images: [],
    ingredients: ['粳米', '鲜山药', '莲子', '芡实', '红枣', '生姜'],
    tags: ['无茶叶', '软糯', '睡前'],
    status: 'on_sale',
    cover_text: '粥',
    cover_tone: 'gold',
    skus: [
      {
        sku_id: 'S007',
        specs: '3 餐/袋',
        price_cents: 3990,
        stock: 24,
        status: 'on_sale'
      }
    ]
  }
]

module.exports = { PRODUCTS }
