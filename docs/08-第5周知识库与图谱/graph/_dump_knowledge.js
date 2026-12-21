/**
 * 把小程序真源 knowledge.js 导出为 JSON，供 _graph_build.py 取正文段落做关系级依据定位。
 * 用法：node _dump_knowledge.js <输出文件路径>
 */
const fs = require('fs')
const path = require('path')

const mockDir = path.resolve(__dirname, '../../../miniprogram/mock')
const { KNOWLEDGE } = require(path.join(mockDir, 'knowledge.js'))

const out = KNOWLEDGE.map((k) => ({
  id: k.id,
  title: k.title,
  category: k.category,
  status: k.review_status,
  source: k.source,
  source_ids: k.source_ids,
  paragraphs: String(k.content).split('\n').map((s) => s.trim()).filter(Boolean),
}))
fs.writeFileSync(process.argv[2], JSON.stringify(out, null, 2), 'utf8')
console.log('dumped', out.length)
