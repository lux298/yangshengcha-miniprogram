/**
 * 通用状态视图：加载中 / 无网络 / 空内容 / 出错
 * 首页、知识列表、搜索页共用，保证"四种状态"在各页表现一致。
 */
const COPY_MAP = {
  loading: { title: '正在准备今天的内容', desc: '茶知识与推荐马上就来' },
  offline: { title: '网络开小差了', desc: '检查一下网络，或戳下面重试' },
  empty: { title: '这里还没有内容', desc: '换个关键词，或去看看其它茶' },
  error: { title: '加载失败了', desc: '可能是网络波动，重试一次看看' }
}

Component({
  properties: {
    // loading | offline | empty | error
    type: {
      type: String,
      value: 'empty'
    },
    title: {
      type: String,
      value: ''
    },
    desc: {
      type: String,
      value: ''
    },
    actionText: {
      type: String,
      value: ''
    },
    // 紧凑模式，用于页面内局部空态
    compact: {
      type: Boolean,
      value: false
    }
  },

  data: {
    defaultTitle: COPY_MAP.empty.title,
    defaultDesc: COPY_MAP.empty.desc
  },

  observers: {
    type(val) {
      this.applyCopy(val)
    }
  },

  lifetimes: {
    attached() {
      this.applyCopy(this.data.type)
    }
  },

  methods: {
    applyCopy(type) {
      const conf = COPY_MAP[type] || COPY_MAP.empty
      this.setData({ defaultTitle: conf.title, defaultDesc: conf.desc })
    },

    onAction() {
      this.triggerEvent('action', { type: this.data.type })
    }
  }
})
