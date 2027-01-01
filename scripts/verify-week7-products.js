/**
 * 第七周第一步：商品资料核验与展示门禁回归
 *
 * 运行：node scripts/verify-week7-products.js
 * 说明：只在本进程内存中临时注入夹具，不写回 miniprogram/mock/products.js；
 *      本轮交付未获授权运行测试，脚本是否通过以待授权后的实际运行结果为准。
 */
const assert = require('node:assert/strict')
const Module = require('node:module')
const path = require('node:path')

const root = path.resolve(__dirname, '..')
const { PRODUCTS } = require(path.join(root, 'miniprogram/mock/products.js'))
const { RECIPES } = require(path.join(root, 'miniprogram/mock/recipes.js'))
const { KNOWLEDGE } = require(path.join(root, 'miniprogram/mock/knowledge.js'))
const { ORDERS } = require(path.join(root, 'miniprogram/mock/orders.js'))
const { SYMPTOMS } = require(path.join(root, 'miniprogram/mock/symptoms.js'))

function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

/* ------------------------- 本地页面 / 服务运行桩 ------------------------- */

const store = {}
const calls = []
let appStub = { globalData: { cloudReady: false, dataSource: 'mock' } }

global.wx = {
  getStorageSync(key) {
    return store[key] === undefined ? '' : clone(store[key])
  },
  setStorageSync(key, value) {
    store[key] = clone(value)
  },
  getNetworkType(options) {
    if (options && typeof options.success === 'function') options.success({ networkType: 'wifi' })
  },
  navigateTo(options) {
    calls.push(['navigateTo', options.url])
  },
  redirectTo(options) {
    calls.push(['redirectTo', options.url])
  },
  switchTab(options) {
    calls.push(['switchTab', options.url])
  },
  showToast(options) {
    calls.push(['toast', options.title])
  },
  setNavigationBarTitle() {},
  stopPullDownRefresh() {}
}
global.getApp = () => appStub

function resetLocalState() {
  Object.keys(store).forEach((key) => delete store[key])
  calls.length = 0
  appStub = { globalData: { cloudReady: false, dataSource: 'mock' } }
}

function loadPage(relativePath) {
  let definition
  global.Page = (pageDefinition) => {
    definition = pageDefinition
  }
  const absolutePath = path.join(root, relativePath)
  delete require.cache[require.resolve(absolutePath)]
  require(absolutePath)
  return Object.assign({}, definition, {
    data: clone(definition.data),
    setData(patch) {
      Object.assign(this.data, patch)
    }
  })
}

const mockIndex = require(path.join(root, 'miniprogram/mock/index.js'))
const catalog = require(path.join(root, 'miniprogram/services/catalog.js'))
const orderService = require(path.join(root, 'miniprogram/services/order.js'))
const { buildPriceBreakdown } = require(path.join(root, 'miniprogram/utils/product-pricing.js'))

/* --------------------------- 云端目录内存数据库 --------------------------- */

const dbState = {
  knowledge: [],
  recipes: [],
  products: [],
  symptoms: [],
  scenes: []
}

function matches(doc, condition) {
  return !condition || Object.keys(condition).every((key) => doc[key] === condition[key])
}

class Query {
  constructor(state, name) {
    this.state = state
    this.name = name
    this.condition = null
    this.max = 100
    this.sort = null
  }

  where(condition) {
    const query = new Query(this.state, this.name)
    query.condition = condition
    query.max = this.max
    query.sort = this.sort
    return query
  }

  orderBy(field, direction) {
    const query = new Query(this.state, this.name)
    query.condition = this.condition
    query.max = this.max
    query.sort = { field: field, direction: direction }
    return query
  }

  limit(max) {
    const query = new Query(this.state, this.name)
    query.condition = this.condition
    query.max = max
    query.sort = this.sort
    return query
  }

  async get() {
    let list = (this.state[this.name] || []).filter((doc) => matches(doc, this.condition)).map(clone)
    if (this.sort) {
      const field = this.sort.field
      const sign = this.sort.direction === 'desc' ? -1 : 1
      list = list.sort((left, right) =>
        left[field] < right[field] ? -sign : left[field] > right[field] ? sign : 0
      )
    }
    return { data: list.slice(0, this.max) }
  }
}

class Collection {
  constructor(state, name) {
    this.state = state
    this.name = name
  }

  where(condition) {
    return new Query(this.state, this.name).where(condition)
  }

  orderBy(field, direction) {
    return new Query(this.state, this.name).orderBy(field, direction)
  }

  limit(max) {
    return new Query(this.state, this.name).limit(max)
  }

  async get() {
    return new Query(this.state, this.name).get()
  }
}

const fakeCloud = {
  DYNAMIC_CURRENT_ENV: 'week7-product-gate-test',
  init() {},
  database() {
    return {
      collection(name) {
        return new Collection(dbState, name)
      }
    }
  }
}

const originalLoad = Module._load
Module._load = function (request, parent, isMain) {
  if (request === 'wx-server-sdk') return fakeCloud
  return originalLoad.apply(this, arguments)
}

const homeFunction = require(path.join(root, 'cloudfunctions/home/index.js'))
const catalogFunction = require(path.join(root, 'cloudfunctions/catalog/index.js'))

dbState.knowledge = KNOWLEDGE.map((item) => Object.assign({ _id: item.id }, clone(item)))
dbState.recipes = RECIPES.map((item) => Object.assign({ _id: item.recipe_id }, clone(item)))
dbState.symptoms = SYMPTOMS.map((item, index) =>
  Object.assign({ _id: 'SYM' + (index + 1) }, clone(item))
)

/* ------------------------------ 临时夹具工具 ------------------------------ */

function makeFixture(overrides) {
  return Object.assign(
    {
      product_id: 'P900',
      recipe_id: 'R004',
      name: '核验门禁临时夹具',
      images: [],
      ingredients: ['夹具原料'],
      tags: ['夹具关键词'],
      is_simulated: false,
      verification_status: 'pending',
      status: 'on_sale',
      cover_text: '夹',
      cover_tone: 'green',
      skus: [
        {
          sku_id: 'S900',
          specs: '1 包/盒（夹具规格）',
          price_cents: 100,
          stock: 99,
          status: 'on_sale'
        }
      ]
    },
    overrides || {}
  )
}

async function withLocalFixture(record, recipeId, run) {
  const recipe = RECIPES.find((item) => item.recipe_id === recipeId)
  const linkedBefore = recipe ? recipe.linked_product_ids.slice() : null
  PRODUCTS.unshift(record)
  if (recipe) recipe.linked_product_ids = linkedBefore.concat(record.product_id)
  try {
    return await run()
  } finally {
    const index = PRODUCTS.indexOf(record)
    if (index >= 0) PRODUCTS.splice(index, 1)
    if (recipe) recipe.linked_product_ids = linkedBefore
  }
}

async function withCloudProducts(records, run) {
  const previous = dbState.products
  dbState.products = records.map((record) =>
    Object.assign({ _id: record.product_id }, clone(record))
  )
  try {
    return await run()
  } finally {
    dbState.products = previous
  }
}

function idsOf(list) {
  return (list || []).map((item) => item.product_id)
}

async function assertHiddenInLocal(record, keyword, recipeId) {
  const productId = record.product_id

  assert.equal(mockIndex.getProduct(productId), null, '本地商品详情直达应拦截 ' + productId)
  assert.ok(!idsOf(mockIndex.listProducts()).includes(productId), '本地商城列表不应包含 ' + productId)
  assert.ok(
    !idsOf(mockIndex.getHomeRaw().products).includes(productId),
    '本地首页推荐不应包含 ' + productId
  )
  assert.ok(
    !idsOf(mockIndex.searchAll(keyword).products).includes(productId),
    '本地搜索不应返回 ' + productId
  )

  const homePage = loadPage('miniprogram/pages/index/index.js')
  await homePage.loadHome()
  assert.equal(homePage.data.pageState, 'ready')
  assert.ok(!idsOf(homePage.data.products).includes(productId), '首页页面不应展示 ' + productId)

  const shopPage = loadPage('miniprogram/pages/shop/index.js')
  await shopPage.loadData()
  assert.ok(!idsOf(shopPage.data.list).includes(productId), '商城页面不应展示 ' + productId)

  const searchPage = loadPage('miniprogram/pages/search/index.js')
  await searchPage.doSearch(keyword)
  assert.ok(
    !idsOf(searchPage.data.result.products).includes(productId),
    '搜索页面不应展示 ' + productId
  )

  const recipePage = loadPage('miniprogram/pages/recipe/detail.js')
  await recipePage.loadDetail(recipeId)
  assert.equal(recipePage.data.notFound, false, '配方仍应可读：' + recipeId)
  await recipePage.loadLinkedProducts(recipePage.data.detail)
  assert.ok(
    !idsOf(recipePage.data.linkedProducts).includes(productId),
    '配方关联商品不应包含 ' + productId
  )
  assert.ok(
    idsOf(recipePage.data.linkedProducts).includes('P004'),
    'R004 原有的模拟样例 P004 不应被夹具门禁误伤'
  )

  const detailPage = loadPage('miniprogram/pages/product/detail.js')
  await detailPage.loadDetail(productId)
  assert.equal(detailPage.data.notFound, true, '商品详情页应进入 notFound：' + productId)
  assert.equal(detailPage.data.product, null, '商品详情页不应残留商品数据：' + productId)
}

async function assertHiddenInCloud(record, keyword) {
  const productId = record.product_id

  const homeResult = await homeFunction.main({})
  assert.equal(homeResult.ok, true)
  assert.ok(
    !idsOf(homeResult.data.products).includes(productId),
    '云端首页推荐不应包含 ' + productId
  )

  const listResult = await catalogFunction.main({ action: 'list_products' })
  assert.equal(listResult.ok, true)
  assert.ok(!idsOf(listResult.data).includes(productId), '云端商城列表不应包含 ' + productId)

  const searchResult = await catalogFunction.main({ action: 'search', keyword: keyword })
  assert.equal(searchResult.ok, true)
  assert.ok(
    !idsOf(searchResult.data.products).includes(productId),
    '云端搜索不应返回 ' + productId
  )

  const detailResult = await catalogFunction.main({ action: 'get_product', id: productId })
  assert.equal(detailResult.ok, true)
  assert.equal(detailResult.data, null, '云端商品详情直达应拦截 ' + productId)
}

/* --------------------------------- 用例 --------------------------------- */

const tests = []
function test(name, run) {
  tests.push({ name: name, run: run })
}

test('G1 本地模拟样例可从首页/商城/搜索/配方/详情查看，模拟下单入口仍可到达', async () => {
  resetLocalState()

  assert.equal(PRODUCTS.length, 6)
  assert.ok(PRODUCTS.every((item) => item.is_simulated === true))
  assert.ok(PRODUCTS.every((item) => item.verification_status === 'pending'))
  assert.ok(PRODUCTS.filter((item) => item.status === 'on_sale').length === 6)
  assert.equal(PRODUCTS.reduce((sum, item) => sum + item.skus.length, 0), 7)

  const list = mockIndex.listProducts()
  const p001 = list.find((item) => item.product_id === 'P001')
  const p003 = list.find((item) => item.product_id === 'P003')
  assert.equal(list.length, 6); assert.ok(p001 && p003, '本地商城应仍能读取 P001 / P003')
  assert.equal(p001.is_simulated, true)
  assert.equal(p001.verification_status, 'pending')
  assert.equal(p001.skus[0].sku_id, 'S001')
  assert.equal(p001.skus[0].price_cents, 2990)
  assert.equal(p001.skus[0].stock, 42)
  assert.equal(p003.is_simulated, true)
  assert.equal(p003.verification_status, 'pending')
  assert.equal(p003.skus[0].sku_id, 'S003')
  assert.equal(p003.skus[0].price_cents, 2690)
  assert.equal(p003.skus[0].stock, 35)

  const catalogRes = await catalog.listProducts()
  assert.equal(catalogRes.dataSource, 'mock'); assert.equal(catalogRes.list.length, 6)
  const c001 = catalogRes.list.find((item) => item.product_id === 'P001')
  const c003 = catalogRes.list.find((item) => item.product_id === 'P003')
  assert.ok(c001 && c003)
  assert.equal(c001.sample_label, '模拟商品')
  assert.equal(c003.sample_label, '模拟商品')
  assert.equal(c001.price_text, '29.90')
  assert.equal(c003.price_text, '26.90')

  const homePage = loadPage('miniprogram/pages/index/index.js')
  await homePage.loadHome()
  assert.equal(homePage.data.pageState, 'ready')
  assert.ok(homePage.data.products.some((item) => item.product_id === 'P001'))
  assert.ok(
    homePage.data.products.filter((item) => item.is_simulated).every((item) => item.sample_label === '模拟商品')
  )

  const shopPage = loadPage('miniprogram/pages/shop/index.js')
  await shopPage.loadData()
  assert.ok(idsOf(shopPage.data.list).includes('P001')); assert.equal(shopPage.data.list.length, 6)
  assert.ok(idsOf(shopPage.data.list).includes('P003'))
  assert.ok(shopPage.data.list.every((item) => item.sample_label === '模拟商品'))

  const searchPage = loadPage('miniprogram/pages/search/index.js')
  await searchPage.doSearch('生姜')
  assert.ok(idsOf(searchPage.data.result.products).includes('P001'))
  await searchPage.doSearch('菊花')
  assert.ok(idsOf(searchPage.data.result.products).includes('P003'))

  const recipePage = loadPage('miniprogram/pages/recipe/detail.js')
  await recipePage.loadDetail('R001')
  await recipePage.loadLinkedProducts(recipePage.data.detail)
  assert.ok(
    recipePage.data.linkedProducts.some(
      (item) => item.product_id === 'P001' && item.sample_label === '模拟商品'
    )
  )
  await recipePage.loadDetail('R003')
  await recipePage.loadLinkedProducts(recipePage.data.detail)
  assert.ok(
    recipePage.data.linkedProducts.some(
      (item) => item.product_id === 'P003' && item.sample_label === '模拟商品'
    )
  )

  const teaPage = loadPage('miniprogram/pages/tea/index.js')
  await teaPage.loadData()
  const r001 = teaPage.data.all.find((item) => item.recipe_id === 'R001')
  const r003 = teaPage.data.all.find((item) => item.recipe_id === 'R003')
  assert.equal(r001.linked_products[0].sample_label, '模拟商品')
  assert.equal(r003.linked_products[0].sample_label, '模拟商品')

  assert.equal((await catalog.listRecipes()).list.length, 6)
  assert.ok(await catalog.getRecipe('R001'))
  assert.equal((await catalog.listKnowledge()).list.length, 30)
  assert.equal(mockIndex.listOrders().length, 3)
  assert.equal(mockIndex.getOrder('O001').items[0].product_id, 'P001')

  for (const expected of [
    { productId: 'P001', skuId: 'S001', priceText: '29.90' },
    { productId: 'P003', skuId: 'S003', priceText: '26.90' }
  ]) {
    const detailPage = loadPage('miniprogram/pages/product/detail.js')
    await detailPage.loadDetail(expected.productId)
    assert.equal(detailPage.data.notFound, false)
    assert.equal(detailPage.data.product.is_simulated, true)
    assert.equal(detailPage.data.product.verification_status, 'pending')
    assert.equal(detailPage.data.buyable, true)
    assert.equal(detailPage.data.activeSkuId, expected.skuId)
    assert.equal(detailPage.data.priceText, expected.priceText)
    calls.length = 0
    detailPage.onBuy()
    assert.equal(calls.length, 1)
    assert.equal(calls[0][0], 'navigateTo')
    assert.ok(
      calls[0][1].indexOf(
        '/pages/order/confirm?mode=direct&product_id=' +
          expected.productId +
          '&sku_id=' +
          expected.skuId
      ) === 0
    )
  }

  const created = await orderService.createOrder({
    items: [
      { product_id: 'P001', sku_id: 'S001', quantity: 1 },
      { product_id: 'P003', sku_id: 'S003', quantity: 1 }
    ],
    address_snapshot: {
      name: '演示收货人',
      phone: '138****0001',
      province: '演示省',
      city: '演示市',
      district: '演示区',
      detail: '养生路 1 号（演示地址）'
    },
    request_id: 'REQ-WEEK7-G1'
  })
  assert.equal(created.duplicate, false)
  assert.equal(created.order.is_simulated, true)
  assert.deepEqual(created.order.items.map((item) => item.product_id), ['P001', 'P003'])
  assert.deepEqual(created.order.items.map((item) => item.sku_id), ['S001', 'S003'])
})

test('G2 在售有库存仅待核实的临时真实商品：首页/商城/搜索/配方关联/详情直达均不出现', async () => {
  resetLocalState()
  const pending = makeFixture({
    product_id: 'P900',
    name: '核验门禁待核实夹具',
    ingredients: ['待核实夹具原料'],
    tags: ['待核实夹具'],
    is_simulated: false,
    verification_status: 'pending',
    status: 'on_sale'
  })
  pending.skus[0].sku_id = 'S900'
  pending.skus[0].stock = 99
  pending.skus[0].status = 'on_sale'

  await withLocalFixture(pending, 'R004', async () => {
    await assertHiddenInLocal(pending, '待核实夹具', 'R004')
  })
  await withCloudProducts([pending], async () => {
    await assertHiddenInCloud(pending, '待核实夹具')
  })
})

test('G3 去掉核验字段的旧记录不会被当成已核实（本地 + 云端）', async () => {
  resetLocalState()
  const legacyNoFlags = makeFixture({
    product_id: 'P901',
    name: '核验门禁旧记录夹具',
    ingredients: ['旧记录夹具原料'],
    tags: ['旧记录夹具']
  })
  delete legacyNoFlags.is_simulated
  delete legacyNoFlags.verification_status

  const legacyNoVerification = makeFixture({
    product_id: 'P903',
    name: '核验门禁缺核验夹具',
    ingredients: ['缺核验夹具原料'],
    tags: ['缺核验夹具'],
    is_simulated: false
  })
  delete legacyNoVerification.verification_status

  const legacyVerifiedNoIdentity = makeFixture({
    product_id: 'P905',
    name: '核验门禁缺身份夹具',
    ingredients: ['缺身份夹具原料'],
    tags: ['缺身份夹具'],
    verification_status: 'verified'
  })
  delete legacyVerifiedNoIdentity.is_simulated

  const cases = [
    { record: legacyNoFlags, keyword: '旧记录夹具' },
    { record: legacyNoVerification, keyword: '缺核验夹具' },
    { record: legacyVerifiedNoIdentity, keyword: '缺身份夹具' }
  ]
  for (const item of cases) {
    await withLocalFixture(item.record, 'R004', async () => {
      await assertHiddenInLocal(item.record, item.keyword, 'R004')
    })
    await withCloudProducts([item.record], async () => {
      await assertHiddenInCloud(item.record, item.keyword)
    })
  }
})

test('G4 真实已核实商品可通过云端真实入口；模拟身份本身不能进入云端真实入口', async () => {
  resetLocalState()
  const verified = makeFixture({
    product_id: 'P902',
    name: '核验门禁已核实真实夹具',
    ingredients: ['已核实真实夹具原料'],
    tags: ['已核实夹具'],
    is_simulated: false,
    verification_status: 'verified'
  })
  verified.skus[0].sku_id = 'S902'

  await withCloudProducts([verified].concat(PRODUCTS), async () => {
    const homeResult = await homeFunction.main({})
    assert.equal(homeResult.ok, true)
    assert.ok(idsOf(homeResult.data.products).includes('P902'), '已核实真实商品应进入首页')
    assert.ok(!idsOf(homeResult.data.products).includes('P001'), '模拟样例不应进入云端首页')

    const listResult = await catalogFunction.main({ action: 'list_products' })
    assert.equal(listResult.ok, true)
    assert.ok(idsOf(listResult.data).includes('P902'), '已核实真实商品应进入商城')
    assert.ok(!idsOf(listResult.data).includes('P001'), '模拟样例不应进入云端商城')
    assert.ok(!idsOf(listResult.data).includes('P003'), '模拟样例不应进入云端商城')
    assert.ok(!listResult.data.some((item) => item.is_simulated === true))

    const verifiedDetail = await catalogFunction.main({ action: 'get_product', id: 'P902' })
    assert.equal(verifiedDetail.ok, true)
    assert.ok(verifiedDetail.data && verifiedDetail.data.product_id === 'P902')

    const simulatedDetail = await catalogFunction.main({ action: 'get_product', id: 'P001' })
    assert.equal(simulatedDetail.ok, true)
    assert.equal(simulatedDetail.data, null, '模拟样例不能从云端详情直达展示')

    const simulatedSearch = await catalogFunction.main({ action: 'search', keyword: '生姜' })
    assert.equal(simulatedSearch.ok, true)
    assert.ok(!idsOf(simulatedSearch.data.products).includes('P001'))

    const verifiedSearch = await catalogFunction.main({ action: 'search', keyword: '已核实夹具' })
    assert.equal(verifiedSearch.ok, true)
    assert.ok(idsOf(verifiedSearch.data.products).includes('P902'))
  })
})

test('G5 选茶支持排除原料，空结果放宽口味后排除仍生效并可重置', async () => {
  resetLocalState()
  const page = loadPage('miniprogram/pages/tea/index.js')
  await page.loadData()
  assert.equal(page.data.list.length, 6)
  assert.equal(page.data.excludeOptions.length, 14)
  assert.ok(page.data.excludeOptions.every((item) => item.selected === false))

  page.onTapExclude({ currentTarget: { dataset: { value: '生姜' } } })
  assert.equal(page.data.list.length, 4)
  assert.ok(
    page.data.list.every((item) => (item.material_tags || []).indexOf('生姜') === -1),
    '排除生姜后所有结果都不应含生姜'
  )
  assert.ok(
    page.data.list.every((item) => item.reason.indexOf('不含生姜') >= 0),
    '命中理由应逐项写出已排除的原料'
  )
  assert.ok(
    page.data.conditions.some(
      (item) => item.dim === 'exclude' && item.value === '生姜' && item.label === '不含生姜'
    )
  )
  assert.ok(page.data.excludeOptions.find((item) => item.label === '生姜').selected)

  page.onTapTaste({ currentTarget: { dataset: { value: 'spicy_sweet' } } })
  assert.equal(page.data.list.length, 0, '辛甜配方 R001 含生姜，应被排除形成空结果')
  assert.ok(page.data.conditions.some((item) => item.dim === 'exclude' && item.value === '生姜'))

  page.onTapTaste({ currentTarget: { dataset: { value: 'spicy_sweet' } } })
  assert.equal(page.data.active.taste, '', '再次点击口味应取消口味筛选')
  assert.equal(page.data.list.length, 4, '放宽口味后排除生姜仍应保留')
  assert.ok(page.data.list.every((item) => (item.material_tags || []).indexOf('生姜') === -1))
  assert.ok(page.data.conditions.some((item) => item.dim === 'exclude' && item.value === '生姜'))

  page.onTapTaste({ currentTarget: { dataset: { value: 'sweet' } } })
  assert.equal(page.data.list.length, 1)
  assert.equal(page.data.list[0].recipe_id, 'R002')
  assert.ok(page.data.conditions.some((item) => item.dim === 'exclude'))

  page.onRemoveCondition({ currentTarget: { dataset: { dim: 'exclude', value: '生姜' } } })
  assert.equal(page.data.list.length, 1)
  assert.ok(!page.data.conditions.some((item) => item.dim === 'exclude'))

  page.onRemoveCondition({ currentTarget: { dataset: { dim: 'taste' } } })
  assert.equal(page.data.list.length, 6)

  page.onTapExclude({ currentTarget: { dataset: { value: '生姜' } } })
  assert.equal(page.data.list.length, 4)
  page.onTapMaterial({ currentTarget: { dataset: { value: '生姜' } } })
  assert.equal(page.data.active.material, '生姜')
  assert.ok(page.data.active.exclude.indexOf('生姜') === -1, '选择包含某原料时应自动取消同名排除项')
  assert.deepEqual(page.data.list.map((item) => item.recipe_id).sort(), ['R001', 'R006'])

  page.onReset()
  assert.equal(page.data.list.length, 6)
  assert.equal(page.data.conditions.length, 0)
  assert.equal(page.data.active.exclude.length, 0)
})

test('G6 商品详情从 SKU 字段展示整盒价、包数、单包克重和每泡估算', async () => {
  resetLocalState()

  const p001 = (await catalog.getProduct('P001')).detail
  const s001 = p001.skus.find((item) => item.sku_id === 'S001')
  const b001 = buildPriceBreakdown(p001, s001)
  assert.equal(b001.box_price_label, '整盒价')
  assert.equal(b001.box_price_text, '29.90')
  assert.equal(b001.package_count_text, '10 包')
  assert.equal(b001.single_pack_weight_text, '待核实')
  assert.equal(b001.per_brew_cents, 299)
  assert.equal(b001.per_brew_price_text, '约 ¥2.99/泡')
  assert.match(b001.pricing_note, /模拟估算/)

  const p003 = (await catalog.getProduct('P003')).detail
  const s003 = p003.skus.find((item) => item.sku_id === 'S003')
  const b003 = buildPriceBreakdown(p003, s003)
  assert.equal(b003.box_price_text, '26.90')
  assert.equal(b003.package_count_text, '10 包')
  assert.equal(b003.per_brew_cents, 269)
  assert.equal(b003.per_brew_price_text, '约 ¥2.69/泡')

  const p006 = (await catalog.getProduct('P006')).detail
  const s007 = p006.skus.find((item) => item.sku_id === 'S007')
  const b006 = buildPriceBreakdown(p006, s007)
  assert.equal(b006.package_count_text, '3 餐')
  assert.equal(b006.per_brew_applicable, false)
  assert.equal(b006.per_brew_price_text, '待核实')
  assert.match(b006.pricing_note, /不适用/)

  const detailPage = loadPage('miniprogram/pages/product/detail.js')
  await detailPage.loadDetail('P001')
  assert.equal(detailPage.data.priceLabel, '整盒价')
  assert.equal(detailPage.data.packageCountText, '10 包')
  assert.equal(detailPage.data.singlePackWeightText, '待核实')
  assert.equal(detailPage.data.perBrewPriceText, '约 ¥2.99/泡')
  assert.match(detailPage.data.pricingNote, /模拟估算/)

  const realSku = {
    sku_id: 'S910',
    specs: '8 包/盒（夹具）',
    package_count: 8,
    package_unit: '包',
    single_pack_weight_g: 5.5,
    price_cents: 3200,
    stock: 10,
    status: 'on_sale'
  }
  const real = makeFixture({
    product_id: 'P910',
    skus: [realSku],
    is_simulated: false,
    verification_status: 'verified'
  })
  const realBreakdown = buildPriceBreakdown(real, real.skus[0])
  assert.equal(realBreakdown.box_price_text, '32.00')
  assert.equal(realBreakdown.package_count_text, '8 包')
  assert.equal(realBreakdown.single_pack_weight_text, '5.5 g/包')
  assert.equal(realBreakdown.per_brew_cents, 400)
  assert.equal(realBreakdown.per_brew_price_text, '约 ¥4.00/泡')
  assert.doesNotMatch(realBreakdown.pricing_note, /模拟/)

  const missing = makeFixture({
    product_id: 'P911',
    skus: [
      {
        sku_id: 'S911',
        specs: '夹具',
        price_cents: 1000,
        stock: 1,
        status: 'on_sale'
      }
    ]
  })
  const missingBreakdown = buildPriceBreakdown(missing, missing.skus[0])
  assert.equal(missingBreakdown.package_count_text, '待核实')
  assert.equal(missingBreakdown.per_brew_price_text, '待核实')
  assert.equal(missingBreakdown.per_brew_cents, null)
})

test('G7 原料排除逐个过滤关联商品配料，放宽口味后仍只保留不含该原料的商品', async () => {
  resetLocalState()
  const redDateProduct = makeFixture({
    product_id: 'P907',
    recipe_id: 'R004',
    name: '核验排除夹具含红枣商品',
    ingredients: ['红枣'],
    tags: ['夹具'],
    is_simulated: true,
    verification_status: 'pending',
    status: 'on_sale'
  })
  redDateProduct.skus[0].sku_id = 'S907'

  await withLocalFixture(redDateProduct, 'R004', async () => {
    const page = loadPage('miniprogram/pages/tea/index.js')
    await page.loadData()

    const before = page.data.all.find((item) => item.recipe_id === 'R004')
    assert.deepEqual(
      before.linked_products.map((item) => item.product_id).sort(),
      ['P004', 'P907'],
      '夹具配方 R004 应同时关联不含红枣的 P004 与含红枣的 P907'
    )

    page.onTapExclude({ currentTarget: { dataset: { value: '红枣' } } })
    assert.deepEqual(
      page.data.list.map((item) => item.recipe_id),
      ['R002', 'R003', 'R004', 'R005']
    )
    const filtered004 = page.data.list.find((item) => item.recipe_id === 'R004')
    assert.deepEqual(
      filtered004.linked_products.map((item) => item.product_id),
      ['P004'],
      '排除红枣后 R004 只应保留不含红枣的关联商品 P004'
    )
    assert.ok(
      page.data.list.every((recipe) => (recipe.material_tags || []).indexOf('红枣') === -1),
      '配方自身含红枣的 R001/R006 也不应出现'
    )
    assert.ok(
      page.data.list.every((recipe) =>
        (recipe.linked_products || []).every(
          (product) => (product.ingredients || []).every((name) => String(name).indexOf('红枣') === -1)
        )
      ),
      '所有展示的关联商品配料都不应含红枣'
    )

    page.onTapTaste({ currentTarget: { dataset: { value: 'mellow' } } })
    assert.deepEqual(page.data.list.map((item) => item.recipe_id), ['R004'])
    assert.deepEqual(
      page.data.list[0].linked_products.map((item) => item.product_id),
      ['P004']
    )

    page.onTapTaste({ currentTarget: { dataset: { value: 'mellow' } } })
    assert.equal(page.data.active.taste, '')
    assert.deepEqual(
      page.data.list.map((item) => item.recipe_id),
      ['R002', 'R003', 'R004', 'R005'],
      '放宽口味后排除红枣仍应保留'
    )
    const relaxed004 = page.data.list.find((item) => item.recipe_id === 'R004')
    assert.deepEqual(
      relaxed004.linked_products.map((item) => item.product_id),
      ['P004'],
      '放宽口味后 R004 的含红枣商品仍不得回流'
    )
    assert.ok(
      page.data.conditions.some(
        (item) => item.dim === 'exclude' && item.value === '红枣'
      )
    )

    page.onReset()
    const restored004 = page.data.list.find((item) => item.recipe_id === 'R004')
    assert.deepEqual(
      restored004.linked_products.map((item) => item.product_id).sort(),
      ['P004', 'P907'],
      '清除排除条件后原有关联商品应恢复'
    )
  })
})

test('G8 选茶排除条件传入配方详情，关联商品在列表和详情两处都不回流', async () => {
  resetLocalState()
  const redDateProduct = makeFixture({
    product_id: 'P907',
    recipe_id: 'R004',
    name: '核验排除夹具含红枣商品',
    ingredients: ['红枣'],
    tags: ['夹具'],
    is_simulated: true,
    verification_status: 'pending',
    status: 'on_sale'
  })
  redDateProduct.skus[0].sku_id = 'S907'

  await withLocalFixture(redDateProduct, 'R004', async () => {
    const teaPage = loadPage('miniprogram/pages/tea/index.js')
    await teaPage.loadData()
    teaPage.onTapExclude({ currentTarget: { dataset: { value: '红枣' } } })

    calls.length = 0
    teaPage.onTapCard({ currentTarget: { dataset: { id: 'R004' } } })
    assert.equal(calls.length, 1)
    const url = calls[0][1]
    assert.ok(
      url.indexOf('/pages/recipe/detail?id=R004&exclude=') === 0,
      '选茶页跳转应携带排除原料参数'
    )

    const rawQuery = url.split('?')[1] || ''
    const params = {}
    rawQuery.split('&').forEach((pair) => {
      const index = pair.indexOf('=')
      if (index >= 0) params[pair.slice(0, index)] = pair.slice(index + 1)
    })

    const detailPage = loadPage('miniprogram/pages/recipe/detail.js')
    await detailPage.onLoad(params)
    assert.equal(detailPage.data.linkedProductsLoaded, true)
    assert.equal(detailPage.data.excludedText, '红枣')
    assert.deepEqual(
      detailPage.data.linkedProducts.map((item) => item.product_id),
      ['P004'],
      '配方详情应接受选茶排除条件并移除含红枣的 P907'
    )

    const detailWithoutExclude = loadPage('miniprogram/pages/recipe/detail.js')
    await detailWithoutExclude.onLoad({ id: 'R004' })
    assert.equal(detailWithoutExclude.data.linkedProductsLoaded, true)
    assert.equal(detailWithoutExclude.data.excludedIngredients.length, 0)
    assert.deepEqual(
      detailWithoutExclude.data.linkedProducts.map((item) => item.product_id).sort(),
      ['P004', 'P907'],
      '没有排除条件的普通配方详情入口应保留原有全部关联商品'
    )
  })
})

;(async () => {
  let passed = 0
  const failures = []
  for (const item of tests) {
    try {
      await item.run()
      passed += 1
      console.log('PASS  ' + item.name)
    } catch (err) {
      failures.push(item.name)
      console.error('FAIL  ' + item.name + '：' + (err && err.stack ? err.stack : err))
    }
  }
  console.log('SUMMARY ' + passed + '/' + tests.length + ' passed')
  if (failures.length) process.exitCode = 1
})()
