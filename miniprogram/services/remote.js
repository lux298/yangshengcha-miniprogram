/**
 * 云函数调用封装
 * 统一超时、统一错误对象，方便上层做降级。
 */

const DEFAULT_TIMEOUT = 2500

/**
 * @param {string} name 云函数名
 * @param {object} data 入参
 * @param {number} timeout 超时毫秒
 * @returns {Promise<object>} 云函数 result
 */
function callFunction(name, data, timeout) {
  const limit = timeout || DEFAULT_TIMEOUT

  return new Promise((resolve, reject) => {
    if (!wx.cloud || !wx.cloud.callFunction) {
      reject(new Error('CLOUD_UNAVAILABLE'))
      return
    }

    let settled = false
    const timer = setTimeout(() => {
      if (settled) return
      settled = true
      reject(new Error('CLOUD_TIMEOUT'))
    }, limit)

    wx.cloud.callFunction({
      name: name,
      data: data || {},
      success: (res) => {
        if (settled) return
        settled = true
        clearTimeout(timer)
        const result = res && res.result
        if (result && result.ok === false) {
          reject(new Error(result.message || 'CLOUD_FAILED'))
          return
        }
        resolve(result)
      },
      fail: (err) => {
        if (settled) return
        settled = true
        clearTimeout(timer)
        reject(new Error((err && err.errMsg) || 'CLOUD_FAILED'))
      }
    })
  })
}

/**
 * 当前网络是否可用
 * @returns {Promise<boolean>}
 */
function isOnline() {
  return new Promise((resolve) => {
    if (!wx.getNetworkType) {
      resolve(true)
      return
    }
    wx.getNetworkType({
      success: (res) => resolve(res.networkType !== 'none'),
      fail: () => resolve(true)
    })
  })
}

/**
 * 记录最近一次实际取数结果（cloud / mock）。
 * 「我的」页据此展示数据源，云函数初始化成功但实际调用失败时不会误报云端。
 */
function setRuntimeDataSource(source) {
  try {
    if (typeof getApp !== 'function') return
    const app = getApp()
    if (app && app.globalData) app.globalData.dataSource = source
  } catch (err) {
    // 启动早期或测试桩缺少 getApp 时不影响取数流程
  }
}

module.exports = { callFunction, isOnline, setRuntimeDataSource }
