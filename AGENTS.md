# 项目规则与执行边界

Hugo + Blowfish 个人网站（`https://lyrumu.top/`，Cloudflare Pages 部署）。默认语言 `en`，文章可按原内容使用中文。

## 执行边界

- **先查后改**：修改前检查 `git status`、相关 diff 与调用链；保护用户已有 WIP，不覆盖无关改动。
- **架构变更先问**：涉及站点结构、导航、栏目、路由、taxonomy、内容组织、下载方式、技术选型或外部服务的改动必须先询问用户；局部可逆方案优先从简。
- **不自行发布或改线上**：未经明确授权，不 `git commit`、`push`、部署，也不修改 Cloudflare、GSC、GA、Firebase 等线上控制台。
- **不留常驻服务**：优先用临时目录生产构建验证，非必要不启动 Hugo server；浏览器视觉与交互由用户手动验收。
- **只读与功能保护**：`/Vault` 与 `themes/blowfish/` 视为只读（`themes/blowfish/layouts/partials/article-meta/basic.html` 已有定制，升级时需单独审计，勿在常规任务中夹带 Hugo/Blowfish 升级）。不得破坏 Firebase、Giscus、搜索、分享、音乐播放器、图片放大、复制功能或 Cloudflare Pages 行为。

## 内容与 SEO 判断原则

- **区分四层证据**：源文件、Hugo 生成物、已部署页面、搜索引擎/爬虫数据。只能声称实际验证过的层级，不用本地构建代替线上生效。
- **拒绝机械刷分**：不堆砌关键词、不虚构正文或伪造日期、不因字数/H2 数量阈值对栏目或 taxonomy 页自动 `noindex` 或注水。
- **页面身份与结构化数据**：每个可索引正式页应有且仅有一个清晰 H1、非空且与内容一致的 `description`、自引用 `canonical`；首页保留单一 `WebSite` JSON-LD，普通内容页输出 `Article`，非首页保留 `BreadcrumbList`，`mainEntityOfPage` 指向规范 URL。
- **不猜测个人事实**：个人身份、联系方式、`sameAs` 等无法从仓库确认的信息先询问用户。
- **详情与运维说明**：前端/主题注意事项见 `PROJECT_MAP.md`，Firebase 线上规则见 `FIREBASE_SECURITY.md`，快照构建说明见 `tools/counter-snapshot/README.md`。

## 验证命令（全局或模板改动必跑）

```sh
# 1. 仓库静态规范检查（CSS @import、notes front matter/映射、只读目录等）
python3 -B tests/repo_lint.py

# 2. JS 单元测试
node --test tests/*.test.cjs

# 3. 生产压缩构建到临时目录 + 生成物 SEO 回归
hugo --minify --themesDir themes --theme blowfish --config hugo.toml --destination /tmp/lyrumu-seo-check --cacheDir /tmp/lyrumu-seo-cache --cleanDestinationDir
python3 -B tests/seo_check.py /tmp/lyrumu-seo-check

# 4. 补丁格式检查（若失败来自既有 WIP，须指明归属而不顺手修改）
git diff --check
```
