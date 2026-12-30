/**
 * 前五周功能回归检查（Node，无第三方依赖）
 *
 * 运行：node scripts/verify-five-weeks.js
 * 检查真实样例数据、种子同步、页面逻辑和症状审核隔离，不替代微信开发者工具视觉验收。
 */
const assert = require('node:assert/strict')
const path = require('node:path')

const root = path.resolve(__dirname, '..')
const mock = require(path.join(root, 'miniprogram/mock/index.js'))
const seed = require(path.join(root, 'cloudfunctions/seed/data.json'))
const { KNOWLEDGE } = require(path.join(root, 'miniprogram/mock/knowledge.js'))
const { RECIPES } = require(path.join(root, 'miniprogram/mock/recipes.js'))
const { PRODUCTS } = require(path.join(root, 'miniprogram/mock/products.js'))
const { ORDERS } = require(path.join(root, 'miniprogram/mock/orders.js'))
const { SYMPTOMS } = require(path.join(root, 'miniprogram/mock/symptoms.js'))
const { SCENES } = require(path.join(root, 'miniprogram/mock/scenes.js'))
const { REVIEW_STATUS } = require(path.join(root, 'miniprogram/utils/constants.js'))

const calls = []
let appStub = { globalData: {} }

global.wx = {
  navigateTo(options) {
    calls.push(['navigateTo', options.url])
  },
  switchTab(options) {
    calls.push(['switchTab', options.url])
  },
  setNavigationBarTitle() {},
  showToast(options) {
    calls.push(['toast', options.title])
  },
  showModal(options) {
    calls.push(['modal', options.title])
  }
}
global.getApp = () => appStub

function loadPage(relativePath) {
  let pageDefinition
  global.Page = (definition) => {
    pageDefinition = definition
  }
  const absolutePath = path.join(root, relativePath)
  delete require.cache[require.resolve(absolutePath)]
  require(absolutePath)
  return Object.assign({}, pageDefinition, {
    data: JSON.parse(JSON.stringify(pageDefinition.data)),
    setData(patch) {
      Object.assign(this.data, patch)
    }
  })
}

const tests = []
function test(name, fn) {
  tests.push({ name, fn })
}

test('样例数据数量和审核状态正确', () => {
  assert.equal(KNOWLEDGE.filter((item) => item.review_status === 'published').length, 30)
  assert.equal(KNOWLEDGE.filter((item) => item.review_status === 'returned').length, 4)
  assert.equal(KNOWLEDGE.filter((item) => item.review_status === 'pending').length, 1)
  assert.equal(RECIPES.filter((item) => item.review_status === 'published').length, 6)
  assert.equal(PRODUCTS.filter((item) => item.status === 'on_sale').length, 6)
  assert.equal(PRODUCTS.reduce((sum, item) => sum + item.skus.length, 0), 7)
  assert.equal(ORDERS.length, 3)
  assert.equal(SYMPTOMS.filter((item) => item.review_status === 'published').length, 13)
  assert.equal(SYMPTOMS.filter((item) => item.review_status === 'returned').length, 2)
  assert.ok(SYMPTOMS.every((item) => item.review_status))
  assert.ok(KNOWLEDGE.filter((item) => item.review_status === 'published').every((item) => item.source))
  assert.deepEqual(mock.getHomeRaw().knowledge.map((item) => item.id), ['K036', 'K035'])
})

test('订单样例字段、金额快照和模拟标记一致', () => {
  const ids = ORDERS.map((item) => item.order_id)
  assert.equal(new Set(ids).size, 3)
  assert.equal(REVIEW_STATUS.RETURNED, 'returned')
  for (const order of ORDERS) {
    assert.equal(order.is_simulated, true)
    assert.ok(['created', 'paid', 'shipped', 'completed', 'closed', 'refunding'].includes(order.status))
    assert.ok(order.address_snapshot.name && order.address_snapshot.phone && order.address_snapshot.detail)
    let goods = 0
    for (const item of order.items) {
      assert.equal(item.subtotal_cents, item.price_cents * item.quantity)
      assert.ok(item.product_id && item.sku_id && item.specs && item.price_cents > 0)
      goods += item.subtotal_cents
    }
    assert.equal(order.goods_amount_cents, goods)
    assert.equal(order.payable_amount_cents, goods + order.shipping_fee_cents)
  }
})

test('云端种子与本地 mock 逐条一致', () => {
  const groups = [
    { name: 'knowledge', key: 'id', items: KNOWLEDGE, id: (item) => item.id, strip: (item) => item },
    { name: 'recipes', key: 'recipe_id', items: RECIPES, id: (item) => item.recipe_id, strip: (item) => item },
    { name: 'products', key: 'product_id', items: PRODUCTS, id: (item) => item.product_id, strip: (item) => item },
    { name: 'orders', key: 'order_id', items: ORDERS, id: (item) => item.order_id, strip: (item) => item },
    { name: 'symptoms', key: 'keyword', items: SYMPTOMS, id: (item) => item.keyword, strip: (item) => item },
    {
      name: 'scenes',
      key: 'key',
      items: SCENES,
      id: (item) => item.key,
      strip: (item) => ({ key: item.key, label: item.label, desc: item.desc })
    }
  ]
  for (const group of groups) {
    assert.equal(seed[group.name].length, group.items.length, group.name + ' 数量不一致')
    for (const source of group.items) {
      const remote = seed[group.name].find((item) => item[group.key] === group.id(source))
      assert.ok(remote, group.name + ' 缺少 ' + group.id(source))
      const normalized = Object.assign({}, remote)
      delete normalized._id
      if (group.name === 'scenes') delete normalized.order
      assert.deepEqual(normalized, group.strip(source), group.name + ' 的 ' + group.id(source) + ' 字段不一致')
    }
  }
})

test('首页、搜索和直达均按审核状态隔离症状词', () => {
  assert.equal(mock.getHomeRaw().symptoms.length, 13)
  assert.equal(mock.getSymptoms().length, 13)
  const hidden = SYMPTOMS.filter((item) => item.review_status !== 'published')
  assert.deepEqual(hidden.map((item) => item.keyword).sort(), ['咳嗽', '手脚发凉'].sort())
  for (const item of hidden) {
    assert.equal(mock.getSymptom(item.keyword), null)
    assert.equal(mock.getSymptom(item.aliases[0]), null)
    assert.equal(mock.searchAll(item.keyword).symptoms.length, 0)
  }
  assert.equal(mock.getSymptom('睡不着').keyword, '失眠')
  assert.equal(mock.getSymptom('嗓子痒').keyword, '咽干咽痒')
  assert.ok(mock.searchAll('失眠').symptoms.some((item) => item.keyword === '失眠'))
  const empty = mock.searchAll('骨折')
  assert.equal(empty.knowledge.length + empty.recipes.length + empty.products.length + empty.symptoms.length, 0)
})

test('知识、配方、商品搜索字段与别名口径一致', () => {
  assert.ok(mock.searchAll('普洱').recipes.some((item) => item.recipe_id === 'R004'))
  assert.ok(mock.searchAll('普洱').products.some((item) => item.product_id === 'P004'))
  assert.ok(mock.searchAll('睡不着').symptoms.some((item) => item.keyword === '失眠'))
  assert.ok(mock.searchAll('发酵').knowledge.length > 0)
  assert.ok(mock.searchAll('粳米').recipes.some((item) => item.recipe_id === 'R006'))
  assert.ok(mock.searchAll('熟普洱').products.some((item) => item.product_id === 'P004'))
})

test('症状详情拦截未通过词条，已通过词条含就医提示和关联科普', async () => {
  const page = loadPage('miniprogram/pages/symptom/index.js')
  await page.loadDetail('手脚发凉')
  assert.equal(page.data.detail, null)
  await page.loadDetail('咳嗽')
  assert.equal(page.data.detail, null)
  await page.loadDetail('失眠')
  assert.ok(page.data.detail && page.data.detail.see_doctor)
  await page.loadRelated(page.data.detail.related_knowledge_ids)
  assert.ok(page.data.relatedKnowledge.length > 0)
})

test('搜索页提示、无结果和已审核结果正常', async () => {
  const page = loadPage('miniprogram/pages/search/index.js')
  await page.loadHints()
  assert.equal(page.data.hints.length, 13)
  assert.ok(!page.data.hints.includes('手脚发凉'))
  assert.ok(!page.data.hints.includes('咳嗽'))
  await page.doSearch('手脚发凉')
  assert.equal(page.data.result.symptoms.length, 0)
  await page.doSearch('骨折')
  assert.equal(page.data.total, 0)
  await page.doSearch('失眠')
  assert.ok(page.data.result.symptoms.some((item) => item.keyword === '失眠'))
  await page.doSearch('   ')
  assert.equal(page.data.searched, false)
})

test('选茶四维筛选、推荐理由、无匹配和重置正常', async () => {
  const page = loadPage('miniprogram/pages/tea/index.js')
  await page.loadData()
  assert.equal(page.data.list.length, 6)
  assert.equal(page.data.tasteOptions.length, 6)
  assert.equal(page.data.sceneOptions.length, 4)
  assert.equal(page.data.materialOptions.length, 14)
  page.onTapTaste({ currentTarget: { dataset: { value: 'sweet' } } })
  assert.deepEqual(page.data.list.map((item) => item.recipe_id), ['R002'])
  assert.match(page.data.list[0].reason, /甘甜/)
  page.onReset()
  page.onTapScene({ currentTarget: { dataset: { value: '饭后' } } })
  page.onTapTaste({ currentTarget: { dataset: { value: 'mellow' } } })
  assert.deepEqual(page.data.list.map((item) => item.recipe_id), ['R004'])
  page.onReset()
  page.onTapScene({ currentTarget: { dataset: { value: '睡前' } } })
  page.onTapTea({ currentTarget: { dataset: { value: 'yes' } } })
  assert.equal(page.data.list.length, 0)
  page.onReset()
  assert.equal(page.data.list.length, 6)
  assert.equal(page.data.conditions.length, 0)
})

test('首页场景条件正确带入选茶页', async () => {
  appStub = { globalData: { teaFilter: { scene: 'after_meal' } } }
  const page = loadPage('miniprogram/pages/tea/index.js')
  await page.loadData()
  page.onShow()
  assert.equal(page.data.active.scene, '饭后')
  assert.equal(page.data.list.length, 2)
  assert.equal(appStub.globalData.teaFilter, null)
  appStub = { globalData: {} }
})

test('商城列表、详情规格价格库存、零库存和下架 SKU 正常', async () => {
  const shop = loadPage('miniprogram/pages/shop/index.js')
  await shop.loadData()
  assert.equal(shop.data.list.length, 6)
  assert.ok(shop.data.list.every((item) => item.recipe_name && item.price_text && item.stock_text))

  const page = loadPage('miniprogram/pages/product/detail.js')
  await page.loadDetail('P004')
  assert.equal(page.data.skus.length, 2)
  assert.equal(page.data.priceText, '35.90')
  assert.equal(page.data.stockText, '现货 28 件')
  assert.equal(page.data.skus.find((item) => item.sku_id === 'S005').disabled, true)
  page.onTapSku({ currentTarget: { dataset: { id: 'S005' } } })
  assert.equal(page.data.activeSkuId, 'S004')
  calls.length = 0
  page.onTapRecipe()
  assert.deepEqual(calls[0], ['navigateTo', '/pages/recipe/detail?id=R004'])

  calls.length = 0
  await page.loadDetail('P002')
  assert.equal(page.data.buyable, false)
  page.onBuy()
  assert.deepEqual(calls[0], ['toast', '零库存暂不可下单'])
})

test('数据源标记跟随实际取数结果，不误报云端', async () => {
  const { fetchHome } = require(path.join(root, 'miniprogram/services/home.js'))
  appStub = { globalData: { dataSource: 'cloud', cloudReady: false } }
  const result = await fetchHome({ forceMock: true })
  assert.equal(result.dataSource, 'mock')
  assert.equal(appStub.globalData.dataSource, 'mock')
  appStub = { globalData: {} }
})

;(async () => {
  let passed = 0
  const failures = []
  for (const item of tests) {
    try {
      await item.fn()
      passed += 1
      console.log('PASS  ' + item.name)
    } catch (err) {
      failures.push({ name: item.name, error: err })
      console.error('FAIL  ' + item.name + '：' + (err && err.message))
    }
  }
  console.log('SUMMARY ' + passed + '/' + tests.length + ' passed')
  if (failures.length) process.exitCode = 1
})()
