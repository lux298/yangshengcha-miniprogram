/**
 * 环境配置 —— 交接后第一件事是改这个文件
 *
 * 两种运行模式：
 * 1) USE_CLOUD = false（默认）：全站读本地 mock 数据。不需要 AppID、不需要云环境，
 *    用开发者工具的"测试号"也能直接跑通首页，用于快速看界面、做评审。
 * 2) USE_CLOUD = true：首页数据走云函数 home + 云数据库。需要：
 *    a. project.config.json 的 appid 改成团队真实 AppID（测试号不支持云开发）
 *    b. CLOUD_ENV_ID 填云开发环境 ID（开发者工具 → 云开发 → 设置 → 环境 ID）
 *    c. 上传并部署 cloudfunctions/home 与 cloudfunctions/seed，然后调用一次 seed 灌数据
 *
 * 无论哪种模式，云端失败都会自动降级到本地 mock，保证演示不会白屏。
 */

// 云开发环境 ID，形如 'yangshengcha-test-1a2b3c'。留空则强制走 mock。
const CLOUD_ENV_ID = ''

// 是否启用云开发数据源
const USE_CLOUD = true

// 演示/联调开关：开启后支持首页 ?scene= 参数，用于重复演示各种状态
// scene 可选值：loading | offline | emptyKnowledge | emptyProducts | emptyAll
const ENABLE_DEBUG_SCENE = true

// 加载骨架屏最短展示时长（毫秒）。文档要求「加载中不超过 2 秒」，这里控制观感节奏
const SKELETON_MIN_MS = 260

module.exports = {
  CLOUD_ENV_ID,
  USE_CLOUD: USE_CLOUD && !!CLOUD_ENV_ID,
  ENABLE_DEBUG_SCENE,
  SKELETON_MIN_MS
}
