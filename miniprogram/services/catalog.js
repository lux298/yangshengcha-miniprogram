/**
 * 内容目录服务（知识 / 配方 / 商品 / 症状词 / 搜索）
 *
 * 与 home 一样走"云优先 + 本地降级"，页面只调用这里，不直接 require mock。
 * 云端对应云函数 catalog，action 分发（见 cloudfunctions/catalog/index.js）。
 *
 * 这些页面在第 2—4 周会继续细化（筛选、分页、排序），
 * 当前先把"能看、能跳、来源可查"做通。
 */
const mock = require('../mock/index')
const { callFunction, setRuntimeDataSource } = require('./remote')
const { USE_CLOUD } = require('../config/env')
const { normalizeKnowledge, normalizeProduct } = require('./home')
const { applyLocalInventory } = require('./inventory')
const { isDisplayableProduct, isReadableProduct } = require('../utils/product-gate')

function cloudReady() {
  const app = getApp()
  return USE_CLOUD && app && app.globalData && app.globalData.cloudReady
}

/**
 * 统一的"调云函数，失败用本地"包装
 * @param {string} action
 * @param {object} payload
 * @param {function} localFallback 返回本地数据
 */
async function callOrLocal(action, payload, localFallback) {
  if (!cloudReady()) {
    setRuntimeDataSource('mock')
    return { data: localFallback(), dataSource: 'mock' }
  }
  try {
    const res = await callFunction('catalog', Object.assign({ action: action }, payload || {}), 2500)
    setRuntimeDataSource('cloud')
    return { data: res.data, dataSource: 'cloud' }
  } catch (err) {
    console.warn('[catalog] ' + action + ' 失败，使用本地数据：', err && err.message)
    setRuntimeDataSource('mock')
    return { data: localFallback(), dataSource: 'mock' }
  }
}

async function listKnowledge() {
  const res = await callOrLocal('list_knowledge', {}, () => mock.listKnowledge())
  return { list: (res.data || []).map(normalizeKnowledge), dataSource: res.dataSource }
}

async function getKnowledge(id) {
  const res = await callOrLocal('get_knowledge', { id: id }, () => mock.getKnowledge(id))
  if (!res.data) return { detail: null, dataSource: res.dataSource }
  return { detail: res.data, dataSource: res.dataSource }
}

async function listProducts() {
  const res = await callOrLocal('list_products', {}, () => mock.listProducts())
  const allowSimulated = res.dataSource === 'mock'
  const list = (res.data || [])
    .filter((item) => isDisplayableProduct(item, allowSimulated))
    .map((item) =>
      normalizeProduct(allowSimulated ? applyLocalInventory(item) : item)
    )
  return { list: list, dataSource: res.dataSource }
}

async function getProduct(id) {
  const res = await callOrLocal('get_product', { id: id }, () => mock.getProduct(id))
  const allowSimulated = res.dataSource === 'mock'
  const detail =
    res.data && isReadableProduct(res.data, allowSimulated)
      ? allowSimulated
        ? applyLocalInventory(res.data)
        : res.data
      : null
  return { detail: detail, dataSource: res.dataSource }
}

async function listRecipes() {
  const res = await callOrLocal('list_recipes', {}, () => mock.listRecipes())
  return { list: res.data || [], dataSource: res.dataSource }
}

async function getRecipe(id) {
  const res = await callOrLocal('get_recipe', { id: id }, () => mock.getRecipe(id))
  return { detail: res.data || null, dataSource: res.dataSource }
}

async function searchAll(keyword) {
  const res = await callOrLocal('search', { keyword: keyword }, () => mock.searchAll(keyword))
  const data = res.data || { knowledge: [], recipes: [], products: [], symptoms: [] }
  const allowSimulated = res.dataSource === 'mock'
  return {
    keyword: data.keyword || keyword,
    knowledge: (data.knowledge || []).map(normalizeKnowledge),
    recipes: data.recipes || [],
    products: (data.products || [])
      .filter((item) => isDisplayableProduct(item, allowSimulated))
      .map((item) =>
        normalizeProduct(allowSimulated ? applyLocalInventory(item) : item)
      ),
    symptoms: data.symptoms || [],
    dataSource: res.dataSource
  }
}

async function getSymptom(keyword) {
  const res = await callOrLocal('get_symptom', { keyword: keyword }, () => mock.getSymptom(keyword))
  return { detail: res.data || null, dataSource: res.dataSource }
}

async function listSymptoms() {
  const res = await callOrLocal('list_symptoms', {}, () => mock.getSymptoms())
  return { list: res.data || [], dataSource: res.dataSource }
}

module.exports = {
  listKnowledge,
  getKnowledge,
  listProducts,
  getProduct,
  listRecipes,
  getRecipe,
  searchAll,
  getSymptom,
  listSymptoms
}
