# 项目维护与 Git 同步说明

最后整理日期：2026-12-30

## 1. 先记住唯一的运行目录

- 真正的微信小程序代码在 `miniprogram/`，开发者工具根目录导入仓库根目录，`project.config.json` 的 `miniprogramRoot` 已指向 `miniprogram/`。
- 根目录旧版 `app.*`、`pages/`、`mock/` 等副本已于 2026-12-30 移到 `archive/legacy-root-copies/`，只作历史参考，**不要修改或运行**它们。
- `docs/08-第5周知识库与图谱` 中属于历史快照的文字若仍提到“根目录旧拷贝”，以本说明和 `archive/legacy-root-copies/README.md` 为准。
- 云端函数在 `cloudfunctions/`；内容真源在 `miniprogram/mock/`；测试在 `scripts/`；说明在 `docs/`。
- 根目录 `preview/index.html` 是首页静态预览，不是小程序运行入口，也不包含订单页面。

## 2. 快速运行与数据源

1. 在微信开发者工具中导入仓库根目录（不是 `miniprogram/`）。
2. 只做本地演示时可选“测试号”；`miniprogram/config/env.js` 的 `CLOUD_ENV_ID` 留空即可走 mock。
3. 本地演示数据保存在本机 Storage：订单 `yangshengcha_orders_v1`、购物车 `yangshengcha_cart_v1`、演示 SKU 价格/库存 `yangshengcha_inventory_v1`。首次访问自动加载 3 条样例订单（O001—O003）和商品样例库存，新建订单按当前最大序号递增（通常从 O004 开始）。
4. “我的 → 重置演示订单”会清除本机新增订单、支付/售后记录并恢复 3 条初始样例，同时重置演示库存；它不会清空购物车，购物车需在页面中清空。清除开发者工具缓存会同时丢失本机订单、购物车和演示改价改库存结果。
5. “我的 → 当前数据源”由实际取数结果驱动：云函数调用失败并降级到本地时，会显示本地 mock，不再误报云端。
6. 配置云环境后，订单读写、取消、售后和演示后台会优先调用 `cloudfunctions/order`，订单写入云端 `orders`，库存直接事务更新 `products`；写操作失败会报错，不会静默改成本机数据。本机 `inventory` 与云端 `products` 是两套独立演示状态。

## 3. 为什么有时还看到旧页面

本项目原有根目录与 `miniprogram/` 两套同名页面；旧副本已归档到 `archive/legacy-root-copies/`。如果开发者工具已经打开过旧工程，可能仍缓存旧页面或旧编译结果，尤其是商城旧文案“购物车与模拟下单在第 6—7 周开放”。

按下面顺序处理：

1. 确认导入目录是仓库根目录，且 `project.config.json` 中 `miniprogramRoot` 是 `"miniprogram/"`。
2. 关闭当前项目窗口，从最近项目列表重新导入仓库根目录。
3. 如果仍显示旧内容，使用“清缓存 → 全部清除”后再编译；或删除开发者工具中的项目记录后重新导入（不要删除仓库文件）。
4. 正常编译时，调试器 Console 应出现：

```text
[app] 当前为本地 mock 模式（未配置云环境 ID 或已关闭云开发）
```

5. 检查调试器 AppData 的 `pages` 应包含 `pages/order/confirm`、`pages/order/detail`、`pages/order/list`、`pages/cart/index`、`pages/admin/orders`、`pages/admin/catalog`，总页面数为 16（以 `miniprogram/app.json` 为准）。

## 4. 数据修改与测试

修改 `miniprogram/mock/` 后，需要重新生成云端种子：

```powershell
npm run sync:seed
```

运行全部本地回归：

```powershell
npm run verify
```

也可以分别执行：

```powershell
node scripts/verify-five-weeks.js
node scripts/verify-week6-orders.js
node scripts/verify-cloud-order.js
```

- 前五周回归：样例数据与种子同步、审核隔离、搜索、选茶、商城、数据源状态。
- 本地交易增强回归：购物车多规格合并、多商品下单、省市区与运费、库存预占/回补、支付失败重试/重复支付、取消、演示后台发货/完成/售后、改价改库存、订单号查询、状态筛选与分页。
- 云端订单事务回归：用内存数据库和模拟 `wx-server-sdk` 事务验证多商品下单、重复下单、支付幂等、用户隔离、取消回库、管理员发货/完成/售后退款、改价改库存与越权拒绝；**不连接真实腾讯云**。
- 这些是无第三方依赖的 Node 逻辑回归，不替代微信开发者工具中的界面目视、真实云环境联调和真机检查。

## 5. 上传 GitHub

上传源代码不需要先完成云开发；本地 mock 和模拟交易都能运行。`.gitignore` 已排除 `project.private.config.json`、`node_modules/`、日志和本机 IDE 配置。

当前目录如果还没有初始化 Git，可以执行：

```powershell
git init
git add .
git commit -m "养生茶小程序：前六周功能与模拟交易"
git branch -M main
git remote add origin https://github.com/你的用户名/仓库名.git
git push -u origin main
```

注意：

- 不要提交密码、Token、私钥、真实用户信息或支付凭证。
- `project.config.json` 中的 `appid` 不是密码；演示阶段可保留，公开仓库如不想展示可改成占位值。
- `project.private.config.json` 是本机配置，`.gitignore` 已忽略；不要强制加入版本库。
- `preview/index.html` 和 `archive/legacy-root-copies/` 是有意保留的参考文件，不是运行时依赖。

## 6. 云开发和后续功能

云开发是可选运行环境，不是 GitHub 同步的前提。具体开通、集合、云函数部署步骤见 `docs/01-环境搭建.md`。

当前边界：

- 云端已提供 `home`、`catalog`、`seed`、`order` 四个函数代码，但当前测试号环境未部署；`order` 需要真实 AppID/云环境、`orders` 集合和 `ORDER_ADMIN_OPENIDS` 才能上线验证。本地模式不依赖云环境。
- 本地已有购物车、多规格合并、可编辑省市区、模拟运费、取消、演示后台发货/完成/售后和 SKU 改价改库存；尚未实现地址簿、真实管理员登录、真实支付、真实物流/退款和真实库存。
- 云端订单只列出当前 openid 的记录，`seed` 中没有 `user_id` 的 O001—O003 不在云端个人列表；本地样例订单与云端订单也不会自动合并。
- 所有订单、支付按钮和记录均为模拟，不能作为真实交易或财务凭证。

## 7. 提交前自查

- [ ] `npm run verify` 全部 PASS。
- [ ] 开发者工具导入的是仓库根目录，页面数量与 `miniprogram/app.json` 一致。
- [ ] 云端环境已部署四个云函数，`cloudfunctions/order` 已配置 `ORDER_ADMIN_OPENIDS`；若尚未部署，已在交付说明中明确标注而不是当作已完成。
- [ ] 没有把 `project.private.config.json`、`node_modules/` 或 `.log` 加入暂存区。
- [ ] 删除或重置订单演示数据后，不把本机缓存提交到仓库。
- [ ] 新增内容如涉及云函数，已重新部署；如涉及 mock 数据，已执行 `npm run sync:seed`。
