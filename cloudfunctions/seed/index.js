/**
 * 云函数 seed：一键灌入演示数据
 *
 * 使用方式（开发者工具）：
 *   云开发控制台 → 云函数 → seed → 云端测试 → 入参 {} → 运行
 *
 * 幂等：用 doc(_id).set() 覆盖写，重复执行不会产生重复数据。
 * 数据来源：同目录 data.json，由 scripts/export-mock.js 从 miniprogram/mock 生成。
 *
 * 注意：首次执行前需要先建好集合（云开发控制台 → 数据库 → 新建集合，名字见 COLLECTIONS）。
 * 云函数没有权限自动建集合，没建集合会报 "collection not exists"。
 */
const cloud = require('wx-server-sdk')
const data = require('./data.json')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

const COLLECTIONS = ['knowledge', 'recipes', 'products', 'orders', 'symptoms', 'scenes']

async function writeCollection(name, list) {
  const col = db.collection(name)
  let success = 0
  const failed = []
  for (let i = 0; i < list.length; i++) {
    const doc = Object.assign({}, list[i])
    const id = doc._id
    delete doc._id
    try {
      await col.doc(id).set({ data: doc })
      success++
    } catch (err) {
      failed.push(id + ': ' + (err.message || 'FAILED'))
    }
  }
  return { collection: name, success: success, total: list.length, failed: failed }
}

exports.main = async () => {
  const results = []
  for (let i = 0; i < COLLECTIONS.length; i++) {
    const name = COLLECTIONS[i]
    const list = data[name] || []
    results.push(await writeCollection(name, list))
  }

  const totalFailed = results.reduce((sum, r) => sum + r.failed.length, 0)
  console.log('[seed] 结果', JSON.stringify(results))

  return {
    ok: totalFailed === 0,
    message: totalFailed === 0 ? '演示数据写入完成' : '部分数据写入失败，请看 detail',
    detail: results
  }
}
