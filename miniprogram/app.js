const { CLOUD_ENV_ID, USE_CLOUD } = require('./config/env')

App({
  globalData: {
    // 数据源标记：'cloud' | 'mock'，页面上可以用来显示"演示数据"角标
    dataSource: 'mock',
    cloudReady: false,
    // 系统信息缓存，首页自定义导航栏要用
    statusBarHeight: 20,
    windowWidth: 375
  },

  onLaunch() {
    this.measureWindow()

    if (USE_CLOUD && wx.cloud) {
      try {
        wx.cloud.init({
          env: CLOUD_ENV_ID,
          traceUser: true
        })
        this.globalData.cloudReady = true
        // 真正数据源由 home/catalog 请求成功后写入，避免只初始化成功就误报云端
        console.info('[app] 云开发已初始化，环境：' + CLOUD_ENV_ID)
      } catch (err) {
        // 初始化失败不阻塞启动，首页会自动降级到本地 mock
        console.warn('[app] 云开发初始化失败，降级本地 mock：', err)
      }
    } else {
      console.info('[app] 当前为本地 mock 模式（未配置云环境 ID 或已关闭云开发）')
    }
  },

  /**
   * 取一次窗口信息，兼容新旧基础库。
   */
  measureWindow() {
    let info = null
    try {
      info = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync()
    } catch (e) {
      info = null
    }
    if (info) {
      this.globalData.statusBarHeight = info.statusBarHeight || 20
      this.globalData.windowWidth = info.windowWidth || 375
    }
  }
})
