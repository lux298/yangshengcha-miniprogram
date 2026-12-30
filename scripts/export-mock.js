/**
 * 把 miniprogram/mock/*.js 导出成 cloudfunctions/seed/data.json
 *
 * 为什么需要这个脚本：
 * 小程序目录和云函数目录是两个独立的打包单元，云函数运行时读不到 miniprogram 下的文件，
 * 所以演示数据必须复制一份给 seed 云函数。为了避免"两份数据各改各的"，
 * 约定 miniprogram/mock/*.js 是唯一真源，改完数据执行：
 *
 *   node scripts/export-mock.js
 *
 * 这样 cloudfunctions/seed/data.json 永远是 mock 的镜像。
 */
const fs = require('fs')
const path = require('path')

const root = path.resolve(__dirname, '..')
const mockDir = path.join(root, 'miniprogram', 'mock')

const { KNOWLEDGE } = require(path.join(mockDir, 'knowledge.js'))
const { RECIPES } = require(path.join(mockDir, 'recipes.js'))
const { PRODUCTS } = require(path.join(mockDir, 'products.js'))
const { ORDERS } = require(path.join(mockDir, 'orders.js'))
const { SYMPTOMS } = require(path.join(mockDir, 'symptoms.js'))
const { SCENES } = require(path.join(mockDir, 'scenes.js'))

const scenes = SCENES.map((s, i) => ({
  _id: s.key,
  key: s.key,
  label: s.label,
  desc: s.desc,
  order: i + 1
}))

const symptoms = SYMPTOMS.map((s, i) => {
  const pad = i + 1 < 10 ? '0' + (i + 1) : String(i + 1)
  return Object.assign({ _id: 'SYM' + pad }, s)
})

const payload = {
  knowledge: KNOWLEDGE.map((k) => Object.assign({ _id: k.id }, k)),
  recipes: RECIPES.map((r) => Object.assign({ _id: r.recipe_id }, r)),
  products: PRODUCTS.map((p) => Object.assign({ _id: p.product_id }, p)),
  orders: ORDERS.map((o) => Object.assign({ _id: o.order_id }, o)),
  symptoms: symptoms,
  scenes: scenes
}

const outPath = path.join(root, 'cloudfunctions', 'seed', 'data.json')
fs.writeFileSync(outPath, JSON.stringify(payload, null, 2), 'utf8')

const count = Object.keys(payload).map((k) => k + ':' + payload[k].length).join(', ')
console.log('[export-mock] 已生成 ' + path.relative(root, outPath))
console.log('[export-mock] ' + count)
