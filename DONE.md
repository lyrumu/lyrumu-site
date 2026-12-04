# 网站技术变更记录

> 记录网站架构、部署、前端、后端及服务集成的有效变更，按日期倒序。同批次的相关小改动合并为一条，保留结果、关键位置和验证限制。文章内容、排版、单篇配图及映射不记录。
>
> 2026-09-14 改版前的完整过程日志原样保存在 [`DONE_ARCHIVE.md`](DONE_ARCHIVE.md)，仅供追溯，不再追加。当前实现以代码、`PROJECT_MAP.md` 和本文件为准。

> 以下 2026-10-04～05 的变更均未提交或部署；Hugo 0.164.0 超出 Blowfish 声明范围的既有兼容警告保留。

## 2026-12-04 · 同源 prefetch 与浏览器配色声明

- `extend-head.html` 新增 Speculation Rules（仅 `prefetch`、`moderate` 悬停触发，不 prerender，排除下载/mp3/RSS/`llms.txt`/外链/`nofollow`），`head.html` 新增 `<meta name="color-scheme" content="light dark">`；同时移除 `cover-scroll.js` 中已无 CSS 对应的 `is-orbit-looping`。


## 2026-12-02 · SEO 细节收尾、自动生成 `llms.txt` 与旧资源清理

- 补全 `schema.html`（`Article` 图片/作者/发布者、`sameAs`、含首页的有序面包屑），移除 `music-player.html` 空 `src`，修复 `/works/` 卡片标题跳级并锁定原样式；改为由 `hugo.toml` + `layouts/index.llms.txt` 自动生成 `/llms.txt`，友链子页配置 `build.render: never` 消除空页；清理无引用的 `static/notes-assets/` 与 6 个历史素材（共约 42 MB），并补齐固定页 `lastmod`。
- 同步扩充 `tests/seo_check.py` 与 `PROJECT_MAP.md`；本地通过生产构建、49 页 SEO 回归、31 项 Node 单测与补丁检查，浏览器抽查与线上部署待验证。

## 2026-11-30 · 全站默认社交分享预览图

- 新增 `static/image/og-cover.png`（1200×630），在 `hugo.toml` 配置 `params.images` 输出全站默认 `og:image` / `twitter:image` 与 `summary_large_image`，并在 `tests/seo_check.py` 补齐对应回归检查。
- 本地通过生产构建、50 页 SEO 回归与补丁格式检查；线上部署及 X 卡片刷新待验证。

## 2026-12-02 · 首页封面右侧升级为弹性十字微纹点阵与微针脚星尘

- 将首页封面右侧由原静态渐变圆盘、11 圈噪点刻纹、186 KB 自动描边小提琴 SVG 及平行五线谱/漂浮字符音符，替换为 `assets/js/cover-lattice.js` 驱动的 46×46 弹性十字微纹点阵（`▪ / + / × / ✦` 三通道几何分层：石板蓝光盘、墨色小提琴、陶土琴弦）与外围微针脚星尘，并移除旧 `assets/image/cover/cover-violin-engraving.svg`（`layouts/partials/home/custom.html`、`layouts/partials/extend-head-uncached.html`、`assets/css/_08_cover.css`、`assets/css/_16_cover-scroll.css`）。
- 交互按每帧 `getBoundingClientRect()` 做 1:1 局部光标坐标映射，支持 44px 弹簧阻尼弹性分流、扫过琴弦触发横向驻波震颤及点击扩散声波涟漪；离屏、切后台自动停帧，移动端、减少动态效果与无 JS 环境分别走静态首帧和 `<noscript>` 轻量 SVG 回退，并监听 `html.dark` 切换即时重绘配色。
- 本地通过生产压缩构建、SEO 回归、`cover-scroll` 与全量 Node 单测及 `git diff --check`；桌面/移动端真实浏览器渲染观感、指针手感与线上部署待验证，未提交或部署，Hugo 0.164.0 既有主题兼容警告保留。

## 2026-11-26 · UI 细节修复与全站分隔线统一

- `/life/` 为透明暗色线稿封面增加 `cover_surface: "light"` 可选暖米托底，修复深色模式不可见；顶栏下拉菜单 `clip-path` 右/下/左外扩 48px，消除浅色模式圆角外直角阴影裁切（`data/life.yaml`、`life-grid.html`、`_05_cards.css`、`_02_chrome.css`）。
- 全站页脚由 `footer.html` 统一输出 `.site-footer-divider` 星型分隔线并移除 `#site-footer` 的 `border-top` 及 `list.html` 底部重复 `.section-rule`；同步移除 `.prose h2`、`.article-pagination-grid`、空列表提示的 `border-top` 并将 `single.html` 评论区 `<hr>` 统一为星型线（`footer.html`、`list.html`、`single.html`、`term.html`、`_02_chrome.css`、`_03_prose.css`、`_08_cover.css`）。
- 本地通过生产构建、49 页 SEO 回归（含页脚星型线去重与 `life-sub-cover--light` 断言）、31 项 Node 单测及补丁格式检查；浏览器浅暗主题观感与线上部署待验证，未提交或部署。

## 2026-11-26 · Works 作品状态、归档说明与细节优化

- 为 `/works/` 列表卡片与作品详情头部新增统一状态徽章（`Updating` / `Archived` 红色 / `Live` / `Draft`）及可选卡片说明，并移除冗余副标题：`pi-diff`（统一标题，移除 `PLUGIN` 后缀）标为 `Updating`、卡片头右侧以品牌原色展示 `pi`、`npm` 与 `GitHub` 图标，详情头部新增 `npm` 与 `Pi Packages` 官方图标外链按钮；`MusicPocket` 与 `Linear Algebra Calculator` 标为 `Archived` 并附简短原因，移除后者冗余的 `featured` 标记（`data/projects.yaml`、`layouts/partials/cover/icon.html`、`status-badge.html`、`projects-list.html`、`project-info.html`、`_06_works-cards.css`）。
- 列表封面保持默认首卡 `eager/high`、其余 `lazy/low` 的有序 LQIP 模糊加载，并在加载完成后对归档封面降饱和度；同排卡片标签改为底部对齐；`/works/musicpocket/` 替换为归档说明并删除未引用的 `readme-cover.png`，`/works/linear-algebra-calculator/` 正文顶部补充归档提示。
- 本地通过生产构建、SEO 回归（含状态徽章、`npm` 按钮、有序加载与 `readme-cover.png` 清理断言）、Works 筛选单测及补丁格式检查；浏览器浅暗主题观感与线上部署待验证，未提交或部署，Hugo 既有兼容警告及 `content/works/pi-diff/` 未提交 WIP 保留。

## 2026-11-25 · 移动端布局与样式修复

- `/life/music/` 移动端改单行紧凑 MiniPlayer（含贴底全宽进度条与亮色底轨修复）、歌曲卡 360px 外链并排与均衡器对齐、吸顶控制栏对齐 64px 顶栏并收敛单行（`_05_cards.css`、`_07_music-player.css`、`_10_music-darkside.css`）。
- 首页 `≤720px` 移除 `100svh` 空隙；About 修微信二维码遮挡、头像变方及 Timeline 双层留白；文章页与全站修移动 TOC、表格横向滚动、封面卡图钉避让、64px 顶栏占位、`#mobile-menu` 字号、`.page-divider` 及 `#scroll-to-top`（`_02_chrome.css`、`_03_prose.css`、`_04_hero.css`、`_08_cover.css`、`_09_about.css`、`_13_notes-card.css`、`_16_cover-scroll.css`）。
- 本地通过生产构建、49 页 SEO、31 项 Node 回归与补丁格式检查；真机实测与部署待验证，未提交或部署，Hugo 既有兼容警告保留。

## 2026-11-22 · About 联系方式

- About 加入 X 链接和官方图标，统一 GitHub 与 X 的深浅主题配色，并调整窄屏二维码弹层（`about-contact.html`、`_09_about.css`）。生产构建和 49 页 SEO 检查通过，浏览器交互与部署待验证。

## 2026-11-11 · 每周刷新 Firebase 计数快照

- `.github/workflows/refresh-counter-snapshot.yml` 改为每周三 UTC 05:23 直接触发 Pages 构建，省去每日检查，保留手动触发。
- 本地通过工作流解析、Deploy Hook 模拟和补丁格式检查。默认分支上的自动运行待验证。

## 2026-11-07 · Firebase 计数即时缓存

- 已有计数缓存立即显示，Firebase 后台监听到新值后更新；Popular 区分缓存与服务器数据，保留缓存提示。计数写入和鉴权逻辑不变。
- 构建脚本可读取 Firebase 快照并嵌入 HTML，GitHub Actions 每四天通过 Deploy Hook 触发 Pages 构建。读取失败会阻止发布并保留上次成功部署。此前验证真实 Firebase 匿名读取 81 条，线上工作流、构建配置和浏览器体验待验证。

## 2026-11-04 · 自定义光标与内容卡片调整

- 自定义光标在 `body` 起始处以内联压缩脚本执行；跨页时仅保存有效位置并校验恢复，激活过程避免重复写入 class。切换标签页或窗口失焦时保留自定义光标接管但隐藏旧坐标圆环，直到下一次真实鼠标移动才在新位置恢复。
- 友链、作品、Daily 入口及其他普通内容卡片共用不透明暖灰白 / 深灰底色和深色悬停反馈；封面卡和音乐播放列表保留专属样式。
- 曾在本地浏览器验证 About → 首页的光标恢复；Node 回归、生产构建、49 页 SEO 与补丁格式检查通过。卡片最终观感及线上表现待确认；未提交或部署，Hugo 既有主题兼容警告保留。

## 2026-11-02 · 自定义光标悬停不再回退

- ABOUT ME 展开时下拉层上移 6px，底部命中会从触发器跳到浮层再跳回，自定义光标因此闪回系统光标。`_02_chrome.css` 用与上移同步的 `clip-path` 裁掉这截重叠，菜单项和中间留白仍可悬停；外观位移不变。
- `custom-cursor.js` 忽略视口内的误报 `mouseleave`，也不再因空的 `pointerout.relatedTarget` 取消悬停。真正移出窗口仍会隐藏。`tests/custom-cursor.test.cjs` 覆盖这两条边界。
- 光标回归通过。未提交或部署；系统光标是否完全不再闪动，需在桌面浏览器里实际悬停 ABOUT ME 确认。Hugo 0.164.0 的既有主题兼容警告保留。

## 2026-10-25 · 友链头像复用统一模糊加载

- `article-link/card.html` 为本地友链头像生成 24×24 WebP 内嵌占位，复用现有 `.blur-img-wrapper` / `.blur-img` 和 `blur-image.js`；保留 64px 圆形尺寸、64 / 128px 高清候选及原生懒加载，无 JS 时仍显示实际头像。容器不拦截整卡链接，未新增公共脚本或样式。
- `tests/seo_check.py` 增加头像占位、加载标记、尺寸与资源候选检查；旧产物可触发回归，修复后生产构建、49 页 SEO 及补丁格式检查通过。73 个 HTML 路径、sitemap、搜索索引和链接均未变，仅友链列表 HTML 更新；维护入口同步至 `PROJECT_MAP.md`。
- 未提交或部署，浏览器过渡观感与线上表现待确认；Hugo 0.164.0 的既有主题兼容警告保留。

## 2026-10-16 · 卡片首图加载优先级稳定

- 共享文章卡改由调用方传入 `context/isFirst`；首页、DOCS、term 列表各自计算当前页顺序，移除共享 `listCardIndex` Scratch，避免同一文章并发渲染时互相覆盖。年份分组只优先首张卡片，分页内重新计数，兼容主题直接传 Page。
- `tests/seo_check.py` 新增首图与后续图片优先级回归，并按当前作品名和 README 按钮文案更新预期。旧产物能触发新回归，修复后 48 页 SEO、25 项 Node 回归与补丁格式检查通过。
- 连续三次构建的 72 个 HTML 完全一致；跨年份与普通/宽屏四种 term 分支、原生 Page 调用兼容性通过，路由、sitemap 和链接输出不变。未提交或部署，浏览器及线上加载表现待验收，既有主题兼容警告保留。

## 2026-10-16 · Works 原文按钮悬停统一

- `_06_works-cards.css` 将 GitHub 原文按钮的 hover、按下与键盘聚焦对齐 DOCS 操作按钮，统一使用站点强调色文字、描边和淡色背景；深浅色均生效，保留原尺寸、常态外观及链接行为。
- 生产构建、48 页 SEO 与补丁格式检查通过；最终悬停观感待浏览器确认，未提交或部署，既有主题兼容警告保留。

## 2026-10-16 · ABOUT ME 光标悬停连续性

- `assets/js/custom-cursor.js` 将桌面菜单整体纳入光标 hover 区域，避免在标题、连接留白和下拉项之间上下移动时圆环反复缩放；菜单展开、关闭逻辑和视觉参数保持原样。
- 新增并单独放行 `tests/custom-cursor.test.cjs`，覆盖上下往返、离开菜单及普通链接；修复前失败、修复后通过。光标 / 菜单 3 项回归、生产构建、48 页 SEO 与补丁格式检查通过；最终浏览器观感及实际掉帧仍待确认，未提交或部署，既有主题兼容警告保留。

## 2026-10-16 · Works、计数与 SEO 优化

- Works 改为 Project / Demo 分类及数量，复用 DOCS 样式；原生筛选默认 Project，面包屑恢复分类。整卡进入独立 work archetype 详情，保留键盘支持，移除倾斜库及冗余入口；README 固定快照保留徽章、图片本地化，首提交与快照日期分存，提供 GitHub 原文按钮。详情进入搜索 / sitemap，排除首页流与评论；清理旧分组，HTML / RSS 301、内链及维护文档同步。
- Firebase 动态加载避免阻塞交互；`counter-cache.js` 提供 15 秒计数兜底与 Popular 缓存排序，实时值优先。项目级监听保护离线空快照、修复联网恢复及重复加载状态，读写与鉴权不变。
- 首页 SEO 标题同步 HTML / OG / Twitter，更新栏目摘要、补齐 DOCS 分页社交摘要页码；正文分隔线星星背景透明。
- 此前生产构建、48 页 SEO、24 项 Node、资源 / archetype 及 URL / 内链检查通过，仅新增放行缓存、监听、分类三份测试。未提交或部署；浏览器、真实网络 / Firestore、线上 301 待验收，主题兼容警告保留；README 手动同步，外部徽章直连问题仍在。实现位置见 `PROJECT_MAP.md`。

## 2026-10-06 · 移动端响应式检查与优化

- `_02_chrome.css` 与移动菜单模板扩大顶栏和 DOCS / WORKS 命中区，保留图标位置；导航开关可用键盘操作，菜单开启时锁定背景滚动，达到主题桌面断点 853px 后释放。
- `_05_cards.css` 允许窄屏音乐模式 / 音量栏换行；`_07_music-player.css` 在 ≤540px 将播放器按钮移至第二行，扩大进度条和按钮命中区、显示滑块，并预留底部安全区及正文空间。歌曲、播放与存储逻辑不变。
- `_16_cover-scroll.css` 与 `cover-scroll.js` 对 ≤980px 且高度 ≤500px 的触控设备沿用紧凑静态封面，解决横屏文字与滚动提示重叠；普通桌面布局和动效保留。
- 本地模拟触屏、横屏尺寸与桌面前后对照通过，9 项回归、60 页构建及 46 页 SEO 通过；截图工具多次超时，视觉观感、iOS Safari 与实际设备仍待用户验收，未提交或部署。

## 2026-10-06 · 手机导航与封面衔接

- `header-menu.js` 在失焦目标为空时保留子菜单，避免触屏先失焦、后 click 导致 About 三个链接提前隐藏；键盘移出、外部点击与 Escape 仍可收起。
- `_16_cover-scroll.css` 仅在 ≤720px 对音乐底片增加纵向渐隐，保留一屏高度、文字与滚动入口；桌面封面效果不变。
- 菜单事件回归、首页排序 / 滚动回归、生产构建、SEO 与补丁格式检查通过；手机实际跳转与渐隐观感待用户确认，未提交或部署。

## 2026-10-05 · WSL2 旧系列页重定向

- `static/_redirects` 将 `/series/wsl2` 和 `/series/wsl2/` 直接 301 到 `/notes/linux-getting-started/`。
- 生产构建、46 页 SEO、规则与目标页面检查通过；Cloudflare 实际 301 响应待部署后核对。

## 2026-10-05 · 首页 Recent / Popular

- `recent-articles/main.html`、`cardview.html` 和 `home-feed.js` 展示最新六篇，并支持点击标题切换热度最高六篇；Recent 忽略置顶，Popular 按 `浏览量 + 点赞量 × 10` 排序，同分优先新文章。复用共享卡片与既有 Firebase 计数监听，首页无分页，DOCS 置顶规则保留。
- 计数完整后切换，15 秒超时可重试；无 JS 默认 Recent。实时更新保留键盘焦点，文章退出榜单时焦点回到切换按钮；候选随构建更新，全部卡片与统计监听的规模随文章数量增加。清除未用模板分支和重复样式，排序测试不再绑定固定标题。
- 7 项排序 / 焦点 / 封面回归、60 页构建与 46 页 SEO 通过；离线浏览器确认焦点行为，首页计数 ID 无重复。真实 Firebase 排名与完整页面体验待验证。

## 2026-10-05 · 首页封面与正常滚动

- `home/custom.html`、`cover-intro.html` 与 `_16_cover-scroll.css` 保留暖白衬线、卷首语、统计与音乐底片，改用正常文档流衔接近期内容；移除三卡轮播及其数据、模板、脚本和样式，滚动提示跳到 `#home-recent`。
- `_08_cover.css` 和 `cover-scroll.js` 保留静态蓝橙盘面、小提琴与 11 圈手绘刻纹，增加轨道音符和浮起动画；滚动视差最多 48px，鼠标视差最多 ±12px，移出复位、离屏与后台暂停。按滚动方向只模糊退出的一侧，进入侧立即清晰；窄屏、减少动态效果及无 JS 保留静态衔接。
- 生产构建、SEO 与回归通过；本地浏览器核对滚动反向、锚点焦点、音乐动效及深浅色。其余尺寸、实际设备流畅度与最终渐变浓度待用户检查。

## 2026-10-05 · 顶栏分组导航与友链页面

- `hugo.toml` 将 ABOUT ME 分为个人介绍、友链和 DAILY，DOCS / WORKS 保留直接入口；桌面与手机共用 `menu-group.html` 的原生 `details`，移除重复 Friends 入口与未用子菜单描述分支。
- `header-menu.js` 与 `_02_chrome.css` 提供玻璃浮层、240ms 双向舒展、150ms 移出延迟及统一悬停强调色；支持键盘焦点、Escape、外部点击、触屏与减少动态效果。
- `/friends/` 复用列表与 `externalUrl`，按权重排序、默认隐藏文章统计；`article-link/card.html` 输出圆形头像与简介，本地头像生成 64 / 128px WebP，无头像时只显示文字。搜索跳到外站，sitemap 排除外链条目。
- 构建、SEO、头像 / 外链 / 搜索 / sitemap 检查通过；本地浏览器核对菜单展开、收回、键盘与 320–768px 布局。友链卡片最终视觉及其他设备观感待检查。

## 2026-10-05 · 统一 taxonomy 页面与分享描述

- `head.html` 统一 taxonomy 的 description 与原生 OG / Twitter 描述，缩短默认文案，保留自定义描述优先级和其他分享字段。
- 构建、SEO、描述一致性及 URL / sitemap / 链接对比通过；分享展示待验证。既有共享 Scratch 导致个别卡片图片加载优先级不稳定的问题仍保留。

## 2026-10-04 · 修复 DOCS 分页误加载评论

- `extend-footer.html` 根据 Hugo 页面类型，仅在 notes 普通文章及 About / Projects / Music 加载 Giscus；`footer.html` 按当前页面调用，取消无区分缓存，JS 保留配置与主题切换。
- `seo_check.py` 检查全站加载范围，构建及回归通过，URL 与链接不变；浏览器和线上评论待验收。

## 2026-10-01 · 前端可读性、交互与资源加载优化

- 宽屏复核修正：限宽 `body` 的 overflow 会截断越出版心的全屏封面；改为根元素锁定滚动、封面自身约束装饰，保留 body 溢出可见。375 / 1440 / 1698 / 2048px 在普通及减少动态效果模式下均无标题裁剪或横溢，滚轮展开正常。上轮只检查窄屏，未覆盖此宽屏回归。
- 首页手势限定在封面内，搜索浮层恢复原生滚动；桌面动态布局仅在允许动画时启用，修复减少动态效果模式的文字与卡片重叠。项目卡片倾斜也遵循该偏好。
- About 窄屏资料纵排、页脚 RSS 固定尺寸并支持换行；浅色辅助文字提高对比度，DOCS 作者介绍移至正文后，收紧首屏元信息。保留现有视觉、路由及服务集成。
- 首页 / 音乐专用 CSS 与共享资源分离，Splitting、VanillaTilt 按页面加载；首页少加载一份约 46 kB 斜体字体。普通内页 CSS 的本地 gzip 估算减少约 18%，不作为线上加载或 Core Web Vitals 成绩。资源与主题维护边界见 `PROJECT_MAP.md`。
- 58 页生产构建、45 页 SEO 回归、7 项轮播检查与补丁格式检查通过，URL、sitemap 和页面链接集合不变；浏览器验证搜索滚动、320–768px 布局、深色与减少动态效果。Hugo 0.164.0 超出主题声明范围的既有警告保留；未提交或部署，Firebase / Giscus 等线上服务未做写入验证。

## 2026-09-28 · 清理分类收敛后的抓取死链

- Cloudflare Pages 将已弃用的 `ai` / `development` / `devops` / `tools` 分类 URL 统一 301 到 `/categories/`，不恢复旧分类页或改动当前三类结构。
- Git 指南中的 GitHub 隐私邮箱示例改用 `[at]` 表达，避免 Cloudflare Email Address Obfuscation 把示例文本改写成 `/cdn-cgi/l/email-protection` 404；邮箱分享功能不变。
- SEO 回归同时检查该邮箱字面量和 4 条重定向；本地构建只能确认生成物，真实 301 响应与 Cloudflare 不再改写需部署后复查。

## 2026-09-27 · 固定 DOCS 分类入口

- DOCS 顶部显示 Tutorials、Share & Resources、Engineering Practice 三个分类名称与文章数，沿用现有胶囊样式；有文章时链接到 Hugo 原生分类列表，空分类显示为非链接文本。
- 分类只通过文章 `categories` 字段维护，取值为 `tutorials` / `share-resources` / `engineering-practice`；作者已分配现有文章。不新增内容栏目或空分类页。
- 生产构建及 SEO 回归通过；分类路径更新为 `/categories/share-resources/`，文章路径与 sitemap 集合未变。浏览器表现与上线结果待用户验收；Hugo 既有主题兼容警告仍在。

## 2026-09-26 · 统一网站图标

- 从现有玫瑰 SVG 生成 ICO、16/32px favicon、Apple 主屏图标及 Android 图标，覆盖 Blowfish 自带的默认资源；`favicons.html` 同时声明兼容格式，保留 SVG 与 Safari 单色图标。
- Hugo 生产压缩构建（57 页）、44 页 SEO 回归、输出资源一致性及 `git diff --check` 通过；Hugo 仍提示主题支持版本不含当前 v0.164.0。线上图标与 Bing 搜索展示待部署及重新抓取后验证。

## 2026-09-25 · About 学习历程卡片采用暖白底色

- `Current focus` 与 `Path so far` 容器统一使用 `--bg-base`，在白色页面上呈现一致的浅暖黄色卡片底色，暗色模式继续跟随主题。

## 2026-09-25 · 封面底色与内页一致

- 移除首页独立渐变、纸纹层及浅色 body 底色覆写，封面直接显示与内页相同的主题底色；浅色为白色，暗色沿用现有深色。
- 内页背景与全局模板保持原实现，未添加公共背景层；同步更新 `PROJECT_MAP.md`。卡片环绕排版和统计降权保留。
- Hugo 生产构建（57 页）、SEO 回归（44 页）、首页与内页背景类检查及 `git diff --check` 通过；生成路径和 sitemap 不变。既有主题兼容警告仍在，未做浏览器验收或部署。

## 2026-09-25 · 提升首页圆盘环绕卡片的可读性

- 桌面三卡继续围绕唱片排列，侧卡取消倾斜并提高显示比例；卡片说明字号增大，移除编号、细分标签和重复装饰，改为直述各栏目内容。
- 封面统计保留原数据和逻辑，降低对比度与数字强调；`PROJECT_MAP.md` 更新首页入口维护字段。
- Hugo 生产构建（57 页）、生成页面入口检查和 `git diff --check` 通过；未部署，浏览器视觉验收和真实访客行为仍待确认。

## 2026-09-24 · DOCS 分页页独立页面身份

- 新增笔记后 `/notes/` 出现第 2 页；`layouts/partials/head.html` 按原有卡片顺序初始化分页，为后续页输出独立 title、description 和自引用 canonical；`layouts/_default/list.html` 同步显示页码 H1。
- 生产压缩构建与 44 页 SEO 回归通过；新 URL 仅增加文章与 `/notes/page/2/`，原有 URL 保留。线上页面与浏览器效果待部署后检查。

## 2026-09-23 · 邮件分享链接避开 Cloudflare 改写

- `layouts/partials/sharing-links.html` 不再把邮件分享的 `mailto:` 放进源 HTML，改用站内现有 `email.js` 从 `data-email` 还原链接；其他分享链接和页面内容保持原样。
- 移除仅为旧 `email_off` 方案保留注释的压缩配置，并更新 `tests/seo_check.py` 校验邮件正文与标题。42 页生产压缩构建、SEO 回归、邮件脚本行为和 `git diff --check` 通过；线上修复仍需部署后复查，本机代理不可用。

## 2026-09-23 · 修正文章结构化数据的页面地址

- `layouts/partials/schema.html` 将 `Article.mainEntityOfPage` 从字符串 `"true"` 修为文章的规范 URL，符合 Schema.org 的 URL 类型；页面和后端逻辑不受影响。
- `tests/seo_check.py` 增加对应回归断言；生产压缩构建、42 页 SEO 检查与 `git diff --check` 通过。未启动本地服务，也未验证发布后的 Google 重新抓取结果。

## 2026-09-22 · 区分文章页同名分类与标签

- 文章同时属于同名分类和标签时，共享元信息徽章显示 `Ai Category`、`Ai Tag`，避免两枚相同的 `Ai`；链接继续分别指向分类页和标签页，其余徽章名称不变。
- 修复位于 `themes/blowfish/layouts/partials/article-meta/basic.html`，由文章页和列表卡片共用；`tests/seo_check.py` 检查同一页面的分类、标签徽章不再重名。
- 生产压缩构建、42 页 SEO 回归和实际文章输出检查通过；未启动本地服务，最终视觉留待手动查看。

## 2026-09-21 · Google Analytics 接入

- 在 `hugo.toml` 根级配置 GA4 衡量 ID `G-5ZD6M1S9NG`，复用 Blowfish 原生 Analytics partial，不重复维护手写脚本。
- 统计代码仅在生产环境构建时注入；56 页生产构建通过且首页仅生成一份 gtag 脚本。未发布，实时数据需部署后在 Google Analytics 中确认。

## 2026-09-21 · SEO 抓取问题修复

- 分类与标签页按分面生成独立标题、H1 和描述；共享卡片补齐锚文本，分享链接补齐安全关系和查询参数编码。关键入口为 `layouts/partials/head.html`、`layouts/_default/term.html`、`layouts/partials/article-link/card.html` 和 `layouts/partials/sharing-links.html`。
- 邮箱分享添加 Cloudflare `email_off` 排除标记，并在 `hugo.toml` 保留压缩后的 HTML 注释，防止邮件分享被改写成可抓取的 404；`static/_headers` 增加 HSTS、框架限制、Referrer-Policy 和不限制现有脚本/连接的基础 CSP。
- Markdown 图片使用 Hugo 原生 WebP 变体并修正小图 srcset 宽度；35 张默认展示图从 7,055,121 降至 1,197,100 字节，原图保留。高分辨率候选仍有 7 张超过 100 kB，不以压低扫描阈值牺牲清晰度。
- 生产压缩构建、42 页 SEO 回归与 `git diff --check` 通过；测试入口 `tests/seo_check.py`，28 类报告及处理边界见 `SEO_REPORT.md`。未启动服务、未发布；Cloudflare 实际响应头和邮箱改写需部署后复查，基础 CSP 不等同于完整 XSS 防护。

## 2026-09-16 · Notes 卡片计数骨架宽度修复

- Firebase 计数加载时的脉冲占位固定为约两个数字宽，避免慢网下 `loading` 文案撑大卡片 meta 条；数据返回后仍按真实数字自然伸缩。
- 仅调整 `assets/css/_13_notes-card.css`，未改 Firebase 请求、计数和错误处理逻辑。
- `git diff --check` 与 Hugo 内存构建通过（55 pages）；按项目约定未启动本地服务，慢网视觉效果留待手动确认。

## 2026-09-15 · 文章图片放大不再等待原图

- 修复慢网下点击文章图片后，`medium-zoom` 先覆盖页面、再无限等待原图而阻塞其他操作的问题；放大层现在直接使用浏览器已加载的响应式图片立即打开。
- 修复位于共享入口 `layouts/partials/footer.html`：未加载完成的图片忽略点击，已加载图片在 zoom 创建副本时临时隐藏高清源属性，随后恢复页面图片属性。
- Hugo 构建、生成脚本结构和 Git 空白检查通过；未启动本地服务，实际点击手感留待手动确认。

## 2026-09-15 · DOCS 文章 Markdown 一键复制

- 每篇 `/notes/` 文章页新增 `Copy Markdown`，复制正文时将文章包内的 `image/` 相对路径改为本站完整 URL，粘贴到其他 Markdown 平台后仍可加载图片。
- `layouts/partials/article-copy-markdown.html` 在构建期准备原始正文，`assets/js/article-markdown-copy.js` 使用 Clipboard API 并提供旧浏览器回退；不包含 YAML front matter，也不修改文章内容。
- Hugo 构建、脚本语法、生成页面结构和复制文本解析检查通过；图片仍依赖 `lyrumu.top` 托管。

## 2026-09-14 · 首页展开三卡等比响应

- 桌面展开态以约 `1440×800` 内容区为视觉基准，卡片宽高、左右间距和侧卡下沉距离改为由视口宽高共同约束的同一比例，消除宽屏、矮窗口之间的构图变形。
- `assets/css/_16_cover-carousel.css` 移除 `721–980px` 独立卡片尺寸覆盖，避免跨过 `980px` 时突变；卡内文字保留可读字号，移动端横向滑动、减少动态效果和无 JavaScript 回退均不变。
- 轮播 Node 测试 6 项、Hugo 内存构建与 `git diff --check` 通过；未启动本地服务，最终显示比例留待真实窗口手动确认。

## 2026-09-14 · 正文表格宽度修复

- Blowfish 的全局 `table { display: block; }` 会让表格外框占满正文、内部列区却按内容收缩；`assets/css/_03_prose.css` 现将正文表格恢复为原生 table 布局并固定为容器宽度。
- 保留现有边框、圆角和单元格样式；修复作用于所有 Markdown 正文表格，不改文章内容或代码高亮表格。
- Hugo 内存构建与生成 CSS 检查通过；窄屏长内容仍由单元格正常换行。

## 2026-09-05 · 封面首次展开资源准备优化

- 首页三卡高清图改为在封面插画与字体就绪后低优先级预取，显示前等待图片解码；移动端和减少动态效果模式直接准备可见卡片，无 JavaScript 时保留静态图片。
- `layouts/partials/home/carousel-image.html` 与 `assets/js/cover-carousel.js` 使用 `data-cover-candidates` 保存响应式候选，避开 Hugo 将 srcset 编码成无效单一 URL 的问题；失败时继续显示 LQIP。
- `sizes` 按实际卡片槽位收紧，减少过大资源选择；未改变卡片位置、动画时长、路由或数据契约。
- Node 时序检查、Hugo 构建与实际浏览器加载通过；真实冷加载帧率仍依赖设备和网络。

## 2026-09-03 · GitHub Contribution 刷新稳定性

- About 页贡献图刷新时优先显示上一次成功缓存，再后台拉取公开数据；首次加载使用同尺寸骨架，接口失败时给出明确状态。
- 实现在 `assets/js/github-contrib.js`，入口为 `layouts/shortcodes/github-contrib.html`；避免旧版图片与年份视图切换时闪烁。
- 脚本语法、Hugo 构建和生成结构断言通过。

## 2026-08-29 · 修复 Hugo 根级主题配置

- `theme = 'blowfish'` 曾被 TOML 表作用域误归入作者配置，导致不带 `--theme` 的裸 `hugo` 构建无法加载主题；现已移至 `hugo.toml` 根级。
- 命令行显式主题参数仍可用，Cloudflare 构建行为不变；`hugo config`、裸构建和完整构建均验证通过。

## 2026-08-29 · About 技术栈图例与年度贡献图

- `content/about/_index.md` 与 `assets/css/_09_about.css` 增加技术栈颜色图例，并保持明暗主题一致。
- `layouts/shortcodes/github-contrib.html` 和 `assets/js/github-contrib.js` 实现年份切换、年度贡献数、53 周网格及窄屏滚动；接口失败时显示可理解的降级状态。
- 数据来自公开贡献接口，前端直连；接口可用性仍是外部依赖。

## 2026-08-13 · 首页音符盘环形卡片交互

- 桌面首页改为滚轮/触控板触发展开与返回：DOCS 为默认主卡，侧卡首次点击切换，主卡再次点击进入页面；移动端继续使用原生横向滚动。
- 核心状态和交互位于 `assets/js/cover-carousel.js`，舞台、音符盘、轨道和卡片布局位于 `assets/css/_16_cover-carousel.css`，结构由 `layouts/partials/home/` 负责。
- `prefers-reduced-motion`、无 JavaScript、键盘焦点和离开视口暂停均有降级；未新增动画依赖。
- Node 语法、Hugo 构建与真实链接检查通过；最终滚动手感需在实际触控板和设备上复核。

## 2026-08-09 · 首页数据驱动首帧与三入口契约

- 首页文案迁入 `data/cover.yaml`，DOCS / WORKS / DAILY 三入口迁入 `data/home_highlights.yaml`；模板在构建期校验数量、唯一 ID、目标路由、视觉类型和图片数量。
- `layouts/partials/home/cover-carousel.html` 负责语义结构和路由，`carousel-image.html` 负责响应式 WebP、尺寸与 LQIP，JavaScript 只处理状态与显现进度。
- 清理旧首页 JSON、Start Here 数据和无消费者钩子，修复嵌套 `<main>`；首页保持单一 H1、单一 main 和无 JavaScript 可访问入口。
- Hugo 生产构建和生成结构断言通过。

## 2026-08-05 · Notes 卡片图片管线

- Notes 卡片图片统一从 `assets/image/notes/` 进入 Hugo Resources，自动生成 600/1200px WebP、24px LQIP、srcset 和加载优先级；网络失败时降级为图标。
- 图片解析和生成位于 `layouts/partials/article-link/card.html`，展示状态由 `assets/js/blur-image.js` 与 `assets/css/_13_notes-card.css` 处理，文章映射位于 `data/notes.yaml`。
- 修复 data 图片已命中却跳过 resize 的守卫位置问题；卡片原图不再直接从 `static/` 大文件加载。
- 构建产物已核对 WebP、LQIP、srcset 和失败降级结构。

## 2026-08-05 · Notes 影像封面卡重构

- `/notes/` 列表改为双列全背景封面卡，底部实色面板承载标题，顶部显示日期和 taxonomy；无图按 tag 映射 Lucide 图标。
- `data/notes.yaml` 管理文章图片、图标及 tag 降级，`layouts/partials/article-link/card.html` 管理渲染优先级，`assets/css/_13_notes-card.css` 管理布局和响应式。
- 整卡链接与 tag 链接分层，避免点击背景图打开资源文件；移动端回到单列。

## 2026-08-04 · SEO 与结构化数据基础修复

- 补齐站点及关键页面 description，修复 About 标题和作者链接，并在 `layouts/partials/schema.html` 的首页 WebSite JSON-LD 中加入站点别名。
- 主要配置位于 `hugo.toml` 和页面 front matter；沿用 Hugo/Blowfish 原生 Open Graph、Twitter Card、sitemap 和 JSON-LD 链路。
- Hugo 构建、页面标题/摘要、sitemap 与单一 WebSite 节点检查通过；搜索引擎收录结果仍由外部平台决定。

## 2026-08-04 · 桌面自定义光标

- `assets/js/custom-cursor.js` 和 `assets/css/_12_custom-cursor.css` 实现中心点直接跟随、外环缓动及交互状态。
- 粗指针、720px 以下视口和 `prefers-reduced-motion` 自动使用系统光标；结构由 `layouts/partials/custom-cursor.html` 注入。
- 未改变移动端输入行为，也未引入第三方依赖。

## 2026-07-25 · 移除 AOS 并外置 Giscus 控制器

- 资源卡入场改用原生 `IntersectionObserver`，移除 AOS CSS/JS；继续兼容原有 `data-aos-delay`，减少渲染阻塞资源。
- Giscus 的路径白名单、主题同步和异步加载从内联脚本迁入 `assets/js/giscus-loader.js`，由 `layouts/partials/extend-footer.html` 指纹化加载。
- 资源卡动画和减少动态效果降级保留；Giscus 页面范围不因外置而扩大。

## 2026-07-23 · 前端资源加载与脚本维护优化

- 项目脚本迁入 `assets/js/` 并通过 Hugo Pipes 压缩、指纹化；音乐播放器模块合并为一个 bundle，减少请求和固定 URL 缓存问题。
- `layouts/partials/vendor.html` 将 Firebase SDK 限定到首页、Notes 和相关 term 页，避免无关页面加载及写入浏览量。
- 图片缩放脚本延迟加载，首页装饰动画改用 transform；`prefers-reduced-motion` 下停止非必要动画。
- Hugo 构建、脚本语法和页面资源范围检查通过。

## 2026-07-20 · Music 外链与版权边界

- 音乐页外链收敛为 Apple Music 与 Spotify，Apple 使用精确曲目地址；点击外链不会同时触发播放器切歌。
- 链接数据位于 `data/music.yaml`，白名单与渲染位于 `layouts/shortcodes/music-list.html`，主题样式位于 `_05_cards.css` 和 `_10_music-darkside.css`。
- 页面保留试听和来源说明；第三方曲目、封面和平台可用性仍受版权及外部服务影响。

## 2026-07-12 · 主题切换斜向擦除

- 使用 View Transition API 和 CSS mask 实现 900ms 斜向硬边擦除，替代早期 clip-path 动画。
- `assets/js/theme-transition.js` 负责切换锁、方向和降级，`assets/css/_11_theme-transition.css` 负责动画；不支持 API 时直接切换主题。
- 桌面与移动端切换入口共用同一控制逻辑，避免动画期间重复点击。

## 2026-07-11 · Music 列表性能与分页

- 曲目列表初始显示 7 首并按批加载，事件委托替代逐项监听；屏外项目使用 `content-visibility`，封面声明尺寸以降低布局偏移。
- 分页与播放器编排位于 `assets/js/music-player/controller.js`，结构位于 `layouts/shortcodes/music-list.html`，批量大小由数据属性控制。
- 播放控制保持 sticky；移动端与深色主题使用同一分页行为。

## 2026-07-10 · 内页导航、Notes 入口与分隔符

- 列表页、文章页和普通页面统一语义化 breadcrumb；Notes 入口采用 hero 与说明并排，窄屏纵向堆叠。
- 分隔符由 `_03_prose.css` 的伪元素统一绘制，list 页面由模板自动补底部分隔，避免内容文件重复插入。
- 关键位置为 `layouts/_default/list.html`、`layouts/_default/single.html`、`layouts/page.html`、`assets/css/_02_chrome.css` 与 `_03_prose.css`。

## 2026-07-06 · Giscus 条件加载与主题同步

- 评论仅在允许的页面和 Notes 文章加载，列表、taxonomy、404 等页面不注入；主题切换时同步 Giscus iframe。
- 当前实现已外置到 `assets/js/giscus-loader.js`，由 `layouts/partials/extend-footer.html` 负责加载。
- 评论可用性依赖 GitHub Discussions、仓库配置及外部网络。

## 2026-07-05 · 音乐播放器模块化

- 原单文件播放器拆为 `dom / storage / store / view / controller` 五个职责模块，`assets/js/music-player.js` 只装配依赖。
- 模板使用 `data-role` 与 `data-track` 契约，移除硬编码 ID；播放模式、音量和状态持久化集中在 storage/store。
- Hugo Pipes 将模块合并为一个指纹化 bundle；旧 ID 选择器和外部全局引用已清理。

## 2026-07-04 · 搜索、RSS 与 sitemap 入口

- 全站搜索增加快捷键与可见提示，RSS/sitemap 入口补入页面导航，提升内容发现和订阅能力。
- 继续使用 Blowfish/Hugo 原生生成能力，未增加搜索后端。

## 2026-06-30 · 图片格式与加载策略

- 站内主要 PNG/JPG 批量转换为 WebP 并同步引用，首屏品牌资源设为高优先级，非首屏图片延迟解码或低优先级加载。
- Hugo Resources 后续继续承担卡片缩放和响应式变体；源图转换脚本仅用于一次性维护，不进入运行时。
- 构建和引用扫描通过；新增图片应优先进入现有资源管线，避免直接发布大尺寸原图。

## 2026-06-27 · Notes 原生功能、Firebase 与统计

- `content/notes/_index.md` 通过 cascade 为 Notes 文章统一开启 taxonomy、编辑入口、上一篇/下一篇、阅读量和点赞，避免每篇重复配置。
- Firebase 前端配置位于 `hugo.toml`，真实安全边界是 Firestore Rules 与 Anonymous Auth，维护说明见 `FIREBASE_SECURITY.md`。
- Umami 曾通过 Blowfish 原生配置接入，现因国内连接开销在 `hugo.toml` 中关闭；重新启用前需评估网络影响。
- 页面功能和生成结构已验证；线上计数仍依赖 Firebase 配置与规则。

## 2026-06-26 · 数据驱动组件与统一视觉规则

- About 时间线、Start Here 和站点统计逐步改为 YAML 数据驱动，展示逻辑集中在 shortcodes/partials，减少 Markdown 内重复结构。
- 全站颜色、边线和强调色收口到 `assets/css/_01_tokens.css`；内页 hero、prose、卡片和分隔符复用同一套变量与排版逻辑。
- 站点在线天数由 `data/site.yaml` 提供起点、前端脚本校正当前值，避免手工更新。

## 2026-06-25 · 首页收口为快速入口

- 首页定位为 ABOUT / DOCS / WORKS / DAILY 的快速入口，并补齐音乐下载路径；内页继续由 section landing 承担具体内容。
- 首页结构位于 `layouts/partials/home/`，数据位于 `data/cover.yaml` 和相关模块 YAML；页面不再承担文档目录职责。

## 2026-06-24 · 默认语言、导航与页面结构调整

- 站点默认语言由 zh-CN 改为 en，保留 `hasCJKLanguage` 以支持中文文章；顶栏入口统一读取 `hugo.toml` 菜单。
- 删除独立 `/start/` 大厅，将个人入口并入 About；桌面和移动菜单跳过重复的 home 项。
- 关键位置为 `hugo.toml`、`layouts/partials/header/` 和 `layouts/partials/home/custom.html`。

## 2026-06-23 · CSS 模块化与模板维护边界

- 将约 3514 行 `assets/css/custom.css` 拆为编号模块 `_01_*.css` 起，按基础、组件、页面职责组织；`custom.css` 仅保留索引作用。
- `layouts/partials/head.html` 使用 Hugo Resources 匹配并合并 `css/_*.css`，因此新增样式应放入下一个编号模块，不能依赖 CSS `@import`。
- 项目级模板覆写集中在 `layouts/`；`themes/blowfish/` 默认不直接修改，升级主题时需对照覆写契约。
- Hugo 构建确认模块加载顺序和生成 CSS 正常。

## 2026-06-23 · 前端安全与 About 组件整理

- 当时保留的第三方 CDN 资源加入 SRI 与匿名跨域校验；后续已移除的依赖不再需要维护对应哈希。
- About 联系方式和内联样式迁入可复用 shortcode/partial 与 `assets/css/_09_about.css`，邮箱复制使用本地 Toast。
- 当前第三方脚本入口应通过 `layouts/partials/head.html`、`extend-head*` 或 `extend-footer.html` 统一维护。

## 2026-06-21 · Works 模块与暗色主题统一

- 建立 `/works/`、Projects 与 Resources 数据驱动结构；数据分别位于 `data/works.yaml`、`data/projects.yaml`、`data/resources.yaml`，页面由对应 shortcode 渲染。
- Projects 使用网格和倾斜交互，Resources 使用响应式资源卡；页面结构与交互分离，后续内容维护优先改 YAML。
- 暗色主题从多套独立色板收口到全局 tokens，使封面、卡片和 Blowfish utility 同步变化。

## 2026-06-20 · Life 子模块与音乐架构

- `/life/` 使用 `data/life.yaml` 驱动可扩展子模块，音乐页使用 `data/music.yaml`、HTML5 Audio 和统一播放器。
- 页面结构由 `layouts/shortcodes/music-list.html` 与 `layouts/partials/music-player.html` 提供，样式和状态逻辑分别位于 `_07_music-player.css` 与 `assets/js/music-player/`。
- 新增 Life 子模块只需增加数据项和对应页面；需要新交互时再增加独立 shortcode。

## 2026-06-19 · Hugo 架构与首次部署

- 项目确定为 Hugo + vendored Blowfish 的静态站，内容使用 Markdown/front matter，页面能力通过项目级 layouts、shortcodes、YAML 数据和静态资源扩展。
- 初始内容目录与路由按 Vault 层级建立，后续内容源保持只读；当前 Notes 迁移以项目 Skill 为入口，不再依赖一次性全量迁移脚本。
- Cloudflare Pages 连接 GitHub 仓库，构建命令为 `hugo --minify --themesDir themes --theme blowfish --config hugo.toml`，输出 `public/`，并固定兼容的 Hugo Extended 版本。
- 生产域名为 `https://lyrumu.top`；部署、域名和外部服务变更应继续记录在本文件。
