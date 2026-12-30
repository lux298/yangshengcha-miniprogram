/**
 * 场景标签（首页「场景选茶」4 个标签）
 * key 用于选茶页筛选参数，label 用于展示，desc 是给用户的一句解释。
 */
const SCENES = [
  { key: 'office', label: '办公室', desc: '能续杯、不挑器具' },
  { key: 'after_meal', label: '饭后一杯', desc: '醇厚解腻，含茶叶' },
  { key: 'late_night', label: '熬夜后', desc: '低咖啡因，口感温和' },
  { key: 'season', label: '换季', desc: '温热甜润，暖手暖胃' }
]

/**
 * 首页 Banner 固定文案（4.4：固定文案，不接营销内容）
 */
const BANNER = {
  title: '先了解，再选茶',
  subtitle: '看懂茶类与冲泡，再按口味挑一包合适的',
  primary: { text: '看知识', url: '/pages/knowledge/index' },
  secondary: { text: '去选茶', url: '/pages/tea/index' }
}

module.exports = { SCENES, BANNER }
