# Git 提交记录

范围：`e017cac`（第三周末尾）→ `HEAD`（合并 lq 分支后）

## 提交历史

```
678ed91 Merge branch 'lq' into main
d291996 fix: 配方详情页口味标签重复，原始 taste 移作副标题
1ed8689 feat: 第四周核心功能 - 四维偏好筛选、配方详情页、多条件组合筛选、推荐理由、无匹配处理
c287e3a 第四周
```

## 变更规模

```
20 files changed, 1246 insertions(+), 116 deletions(-)
```

## 分支信息

- 分支：`main`
- 合并自：`lq`（本地分支）
- 合并方式：三方合并 + 手动解决冲突（detail.wxml / detail.wxss 的 BOM 字符 + 标签结构，均采纳 lq 改进版本）