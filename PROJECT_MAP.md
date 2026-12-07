# 项目注意事项与维护边界

> 仓库结构与样式/模板细节请直接查阅源码；`tests/repo_lint.py` 与 `tests/seo_check.py` 已覆盖可机检规则。本文仅保留静态检查无法捕捉的架构约束与踩坑注意事项。

## 1. 调试与本地预览边界

- **本地预览**：`hugo server --port 8080` 会把 `baseURL` 覆盖为 `http://localhost:<port>/`，因此本地预览输出的 `canonical` / JSON-LD / `sitemap` 绝对地址**不能**用于判断线上状态。
- **已知兼容警告**：本机 Hugo 0.164.0 extended 超出 Blowfish `config.toml` 声明的 `0.158.0–0.161.1`，构建时的版本警告正常且可忽略；升级主题时须单独审计。
- **主题直接定制**：除 `layouts/` 项目级覆写外，`themes/blowfish/layouts/partials/article-meta/basic.html` 仍有项目级定制（同名 category/tag 标签区分），升级 Blowfish 时必须保留或迁至项目 `layouts/partials/`。

## 2. CSS 与前端资源加载边界

- **页面专属样式隔离**：`layouts/partials/head.html` 将 `_08_cover.css`、`_16_cover-scroll.css` 打为仅首页加载的 `cover.bundle`，`_10_music-darkside.css` 仅在含 `music-list` 的页面加载。**不要把全局共享规则写入这三个文件**。
- **跨页复用耦合**：`_09_about.css` 包含首页也使用的 `site-stats` 与共享联系组件，不可按文件名从其他页面移除；`Splitting` 基础与 `cover-fade` 关键帧位于共享 `_04_hero.css`。
- **脚本缓存边界**：`layouts/partials/extend-head.html` 按 Site 缓存（仅放共享逻辑）；按页面条件加载的脚本（`Splitting`、Works 筛选、首页镜头、`cover-lattice.js`）放在 `extend-head-uncached.html`。`footer.html` 中的 Giscus 也按当前页面调用，不可无区分缓存。
- **禁止锁根滚动或裁剪宽屏**：首页音乐层视差与 `cover-scroll.js` 仅读取原生滚动，不锁根元素滚动、不拦截滚轮/触屏；不要在限宽 `body` 上设置 `overflow` 裁剪，否则宽屏全屏封面会被截断。
- **按钮对比度避坑**：暖白 `#FAF9F5` 在纯 `--accent`（`#D97757`）上对比度仅 3.08:1（低于 AA 4.5:1）。强调色实心按钮需用 `color-mix(accent, fg-base)` **加深**背景（hover 进一步加深而非变亮），并显式设置 `:link/:visited` 与 `text-decoration: none` 覆盖浏览器默认 `<a>` 样式。

## 3. 全站分隔符约定

- 全站统一使用 `横线 + ✦ + 横线`（正文分段用 `---`，显式块级分隔用 `{{< section-rule >}}`）。
- `layouts/_default/list.html` 已在页面底部自动输出 `{{< section-rule >}}`，不要在各 `_index.md` 末尾重复添加。
- `_03_prose.css` 会自动隐藏相邻重复分隔符及紧跟在分隔符后的 `h2` 顶部细线，写作时无需手动规避 `h2` 细线，但应避免 `---` 与 `{{< section-rule >}}` 紧挨。

## 4. 各栏目内容维护注意点

- **首页 Recent / Popular**：Recent 按发布日期倒序取 `[params].mainSections` 前 6 篇，**忽略 `weight`**；修改正文、`lastmod` 或 `dateUpdated` 不会置顶。Popular 在客户端按 `views + likes × 10` 重排，无 JS 时按钮禁用并保留 Recent。
- **`/life/music/` 版权与外链**：`content/life/music/_index.md` 末尾声明必须保留“仅托管 ≤30s 试听片段、不托管全曲”的事实底线——**写 `"full tracks are not hosted"`，不要写 `"no audio files are hosted"`**。Apple Music 优先用 iTunes Search API 的精确 `trackViewUrl`；Spotify 用 `open.spotify.com/search/<query>` 兜底。
- **`/about/` 邮箱防爬**：联系按钮通过 `data-contact-b64` 在客户端 `atob` 解码拼接 `href`，无 JS 时降级 `<noscript>`。新增邮箱类入口需同步补 `data-contact-platform` 分支。
- **`/works/` 作品与资源**：`readmeSource` 固定指向具体 commit 的 GitHub README URL，构建时不联网同步；资源文件名只用英文/数字，`size` 需手动填写，`date` 用 `YYYY-MM`。
- **`/friends/` 友链**：卡片简介读取 `summary`（需设 `showSummary: true`），`description` 仅用于页面元信息；头像放同目录 `avatar.*`，本地化保存不依赖远程热链。
