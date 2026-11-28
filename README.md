# 养生茶小程序 · 体验版（知识与选茶）

面向年轻成年人的养生茶小程序：**先看有来源的茶知识 → 再按口味/场景挑茶 → 最后完成一次模拟购买**。


> 合规基线：不诊断、不处方、不宣称疗效。症状词只做常识科普与就医提示。所有交易环节标注「模拟」。

---

## 30 秒跑起来（不需要 AppID）

1. 打开微信开发者工具 → 导入项目 → 目录选本仓库根目录（`project.config.json` 所在目录，**不要选到 miniprogram 里面**）
2. AppID 处点「测试号」（云开发不可用，但界面能跑）
3. 编译。首页会直接出现内容，右上角显示「演示数据」

此时走的是**本地 mock 数据**，用来快速看界面、做评审。

### 不装开发者工具也想看效果

直接用浏览器打开 `preview/index.html`（双击即可，不需要服务器）。左侧可以切换首页的 5 种状态和「云端降级」提示，底部 5 个 Tab 可点。这是给评审/汇报用的静态预览，样式与小程序一一对应，但**不是**运行时代码，改动请改 `miniprogram/` 下的文件。

## 接上云开发（5 步）

1. `project.config.json` 的 `appid` 换成团队真实 AppID
2. 开发者工具左上角「云开发」→ 开通 → 新建环境，记下**环境 ID**
3. 打开 `miniprogram/config/env.js`，把 `CLOUD_ENV_ID` 填成上一步的环境 ID（`USE_CLOUD` 保持 `true`）
4. 云开发控制台 → 数据库 → 新建 5 个集合：`knowledge` `recipes` `products` `symptoms` `scenes`
5. 右键 `cloudfunctions/home`、`cloudfunctions/catalog`、`cloudfunctions/seed` → 上传并部署（云端安装依赖）；
   然后云开发控制台 → 云函数 → `seed` → 云端测试 → 入参 `{}` → 运行

完整步骤与踩坑清单见 [docs/01-环境搭建.md](docs/01-环境搭建.md)。

---

## 目录结构

```
yangshengcha-miniprogram/
├── project.config.json          开发者工具项目配置（appid、编译参数、自定义编译条件）
├── miniprogram/                 小程序主体
│   ├── app.js / app.json / app.wxss
│   ├── config/env.js            ★ 唯一需要改的配置文件（云环境 ID / 数据源开关）
│   ├── utils/
│   │   ├── constants.js         枚举中文映射、免责声明（全站唯一出处）
│   │   └── format.js            分转元、日期、库存、审核状态文案
│   ├── mock/                    ★ 演示数据唯一真源（改数据只改这里）
│   │   ├── knowledge.js         7 条知识（6 已发布 + 1 待审核样例）
│   │   ├── recipes.js           6 个配方
│   │   ├── products.js          6 个商品 / 7 个 SKU
│   │   ├── symptoms.js          4 个症状词（只科普）
│   │   ├── scenes.js            4 个场景标签 + Banner 固定文案
│   │   └── index.js             数据访问层（业务规则：只返回已发布、价格取最低在售 SKU）
│   ├── services/
│   │   ├── home.js              首页数据：云优先 → 超时/失败降级 mock → 归一化
│   │   ├── catalog.js           知识/配方/商品/症状/搜索，同样的降级策略
│   │   └── remote.js            云函数调用封装（统一 2.5s 超时）
│   ├── components/
│   │   ├── state-view/          加载中 / 无网络 / 空 / 错误 四态通用组件
│   │   └── product-card/        商品卡（card / row 两种形态）
│   └── pages/
│       ├── index/               ★ 首页（本次重点，含 5 种状态）
│       ├── knowledge/index      知识列表（分类筛选）
│       ├── knowledge/detail     知识详情（来源、审核、更新时间、免责）
│       ├── search/index         搜索（知识/配方/商品/症状词四类）
│       ├── symptom/index        症状词科普（合规重点页，无商品推荐位）
│       ├── product/detail       商品详情（SKU 切换、零库存拦截）
│       ├── tea/index            选茶（场景筛选，第 4 周扩展四维筛选）
│       ├── shop/index           商城（体验版只浏览）
│       └── mine/index           我的 + 演示控制台（一键切换首页 5 种状态）
├── cloudfunctions/
│   ├── home/                    首页聚合
│   ├── catalog/                 内容目录查询（action 分发）
│   └── seed/                    一键灌演示数据（幂等，数据来自 data.json）
├── scripts/export-mock.js       把 mock 导出成 seed 用的 data.json
├── docs/                        环境搭建 / 首页说明 / 数据与云开发 / 验收对照 / 交接清单
└── preview/index.html           手机尺寸的网页预览，评审不用装开发者工具
```

---

## 演示数据概览

| 集合 | 数量 | 说明 |
| --- | --- | --- |
| knowledge | 7（6 已发布） | K007 故意保留「待审核」，用于验证未审核不展示 |
| recipes | 6 | 覆盖甘甜 / 醇厚 / 清香 / 酸甜 / 辛甜五种口味 |
| products | 6 | P002 零库存、P004 含一个下架 SKU，用于演示拦截 |
| symptoms | 4 | 上火 / 湿气重 / 睡不好 / 吃撑了，只做科普 |
| scenes | 4 | 办公室 / 饭后一杯 / 熬夜后 / 换季 |

字段命名、金额单位、枚举取值全部按《7.1 命名与类型约定》与《7.2—7.4 字段字典》，差异点（商品与 SKU 拆两层）已在 [docs/03-数据与云开发.md](docs/03-数据与云开发.md) 说明。

---

## 文档索引

| 文档 | 什么时候看 |
| --- | --- |
| [docs/01-环境搭建.md](docs/01-环境搭建.md) | 第一次跑项目、给新同学配环境、上体验版 |
| [docs/02-首页开发说明.md](docs/02-首页开发说明.md) | 接手首页、要改首页结构或加区块 |
| [docs/03-数据与云开发.md](docs/03-数据与云开发.md) | 改字段、加集合、换真实后端 |
| [docs/04-验收对照表.md](docs/04-验收对照表.md) | 评审前自查、向上汇报进度 |
| [docs/05-交接清单.md](docs/05-交接清单.md) | 把项目交给别人时逐项过 |

---

## 当前进度与边界

已完成：首页（含 5 种状态）、知识列表与详情、搜索、症状词科普、商品详情（SKU 切换 / 零库存拦截）、选茶与商城的浏览链路、云函数与演示数据。

未完成（按原计划在第 2—8 周）：配方详情页、四维筛选与推荐理由、购物车与地址、模拟支付与订单状态机、后台发货、售后流程、Tab 图标与商品图。

体验版**不接真实支付、不接真实库存、不对外销售**。
