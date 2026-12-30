/**
 * 商品卡片（首页推荐 / 商城列表共用）
 * 只负责展示 + 抛事件，不处理跳转和加购，保持可复用。
 *
 * 展示要素（4.4 推荐茶包要求）：名称、价格、库存、关联配方
 * 事件名用 select 而不是 tap，避免与原生 tap 冒泡同名导致触发两次。
 */
Component({
  properties: {
    product: {
      type: Object,
      value: {}
    },
    // card | row 两种形态
    layout: {
      type: String,
      value: 'card'
    }
  },

  methods: {
    onTap() {
      this.triggerEvent('select', { product: this.data.product })
    }
  }
})
