# Firebase 计数构建快照

`fetch.mjs` 使用现有 Firebase Web 配置匿名登录，分页读取 views、likes 并生成被 Git 忽略的 `data/counter_snapshot.json`；完整成功后才原子替换。Hugo 模板将其嵌入 HTML。没有快照时保留原占位；Firebase 监听成功后继续更新。读取完整集合后不存在的文档显示为 0。用户浏览器缓存优先于构建快照，因两者未比较时间，缓存可能更旧。

生产 Pages 构建命令需要在原 Hugo 命令前增加 `node tools/counter-snapshot/fetch.mjs &&`，具体 Hugo 参数保持 Pages 当前配置。Node 需要支持原生 fetch、AbortSignal.timeout（Node 18.17 或更新版本）。快照读取失败时构建失败，保留上一次成功部署，而不是发布空数据；这也会阻止当次代码更新部署。构建每次匿名登录会创建匿名 Firebase 用户，应检查账户清理策略及配额，Firestore Rules 必须允许匿名用户列出这两个集合。

## 当前线上配置

GitHub 默认分支与 Cloudflare Pages 生产分支为 `master`。Pages 构建命令在原 Hugo 命令前运行 `node tools/counter-snapshot/fetch.mjs &&`。GitHub Actions Secret `PAGES_DEPLOY_HOOK` 保存 Pages Deploy Hook URL，不要把该 URL 写入仓库、日志或公开文档。

`.github/workflows/refresh-counter-snapshot.yml` 每周三 UTC 05:23 触发 Pages 构建。多伦多冬令时为 00:23，夏令时为 01:23。也可以在 GitHub 的 **Actions → Refresh counter snapshot → Run workflow** 手动运行。

2026-12-03 已确认工作流处于启用状态，周三定时运行成功，关联的 Cloudflare Pages 部署也成功。GitHub 运行记录见 https://github.com/lyrumu/lyrumu-site/actions/runs/47041667186。GitHub 定时任务可能延迟；公开仓库长期没有活动时可能被停用。任务或构建失败时，线上继续提供上一次成功部署，快照可能超过七天。
