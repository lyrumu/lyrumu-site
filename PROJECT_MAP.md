# 项目地图 — 个人网站 `f:\Notes\`

> 最后更新：2026-10-16 · 注释与维护入口核对 · 本地验证 Hugo v0.164.0 · Blowfish v2.103.0

---

## 1. 这是什么

一个基于 **本地 Obsidian Vault** 驱动的 **Hugo 静态站点**，部署在 **Cloudflare Pages**。
页面内容位于 `content/`，可从 Obsidian 笔记整理迁入；Git 推送后由 Cloudflare Pages 自动部署。当前工作区不包含旧的 Vault 同步脚本。

---

## 2. 快速查阅：我想改什么 → 改哪个文件

| 我想…… | 改这个文件 |
|---------|-----------|
| 改网站 favicon / 主屏图标 | `static/favicon.svg` 是玫瑰图标源文件；同目录 ICO、PNG 是同图各尺寸，`layouts/partials/favicons.html` 管理页面声明；Safari 单色图标另见 `static/safari-pinned-tab.svg` |
| 改首页首帧主标题 / 站点说明 / 滚动提示，或 `PRO TEMPLUM` / 题词 / 统计开关 / 全站导航头像 / 顶栏 GitHub 链接 | [`data/cover.yaml`](file:///f:/Notes/data/cover.yaml) |
| 改首页 Recent / Popular | `hugo.toml` 的 `[params.homepage]`：`showRecent / showRecentItems`；项目 `recent-articles/main.html`、`cardview.html` 与 `assets/js/home-feed.js`，复用共享文章卡与 Firebase 计数 |
| 改封面的颜色 | [`assets/css/_01_tokens.css`](file:///F:/Notes/assets/css/_01_tokens.css) 顶部 `:root` / `html.dark` 的 `--bg-base / --line / --accent`（首页颜色已不再单独存进 `cover.yaml`） |
| 改封面的字距 / 大小 / 音乐底片位置 / 弹性十字微纹点阵 | [`assets/css/_08_cover.css`](file:///F:/Notes/assets/css/_08_cover.css) 控制画布位置与尺寸；[`assets/js/cover-lattice.js`](file:///F:/Notes/assets/js/cover-lattice.js) 绘制 46×46 弹性分流十字微纹（小提琴与唱片三通道几何）及外围微针脚星尘 |
| 改内页"小封面"的文案 | 对应 `content/xxx/_index.md` 的 frontmatter `kicker / subtitle` |
| 改 /notes/ 入口展示方式（单列 / 3 列等）| `content/notes/_index.md` frontmatter `cardColumns`（1/2/3） |
| 改 /notes/ 文章封面图或降级图标 | [`data/notes.yaml`](data/notes.yaml) 的 `items[]`（每篇 `image` / `icon` / `fallback_tag`）+ `tag_icons` 映射（**图片放 `assets/image/notes/`，写 `image/notes/xxx`，Hugo 才能缩放/转 WebP/生成占位**） |
| 改面包屑样式 | [`assets/css/_02_chrome.css`](file:///f:/Notes/assets/css/_02_chrome.css) 的 `nav[aria-label="breadcrumb"]` 规则块（左竖线 + 浅背景指示器） |
| 改 `notes` 文章的 taxonomy / Edit Link / 上一篇下一篇规则 | [`content/notes/_index.md`](file:///f:/Notes/content/notes/_index.md) 的 `cascade`（只对 `notes` 下文章生效） |
| 改 `notes` 文章里 tags / categories / series 的维护规范 | [`BLOWFISH_FEATURE_AUDIT.md`](file:///f:/Notes/BLOWFISH_FEATURE_AUDIT.md) 末尾的 `Taxonomies 后续维护约定` |
| 微调上一篇 / 下一篇的视觉样式 | [`layouts/partials/article-pagination.html`](file:///f:/Notes/layouts/partials/article-pagination.html) + [`assets/css/_02_chrome.css`](file:///f:/Notes/assets/css/_02_chrome.css) |
| 改网站存在时间 / 静态统计摘要的起点日期 | [`data/site.yaml`](file:///f:/Notes/data/site.yaml) 的 `launch_date` |
| 改站点统计里显示哪些数字 | [`layouts/partials/site-stats.html`](file:///f:/Notes/layouts/partials/site-stats.html) |
| 换 /life/ 的子模块卡 | [`data/life.yaml`](file:///f:/Notes/data/life.yaml)（加图片 / 读书 / 旅行…都改这里） |
| 换 /life/music/ 的歌单 | [`data/music.yaml`](file:///f:/Notes/data/music.yaml)（加一首填一个 `- title/artist/cover/src/duration/size/...` 条目） |
| 改 /life/music/ 的外链平台 / 精确 URL | [`data/music.yaml`](file:///f:/Notes/data/music.yaml) 的 `links[].url`；白名单是 `apple` + `spotify`（写在 [`music-list.html`](file:///f:/Notes/layouts/shortcodes/music-list.html)）；**Apple 推荐用 iTunes Search API 返回的精确 trackViewUrl** |
| 改 /life/music/ 的合规声明 | [`content/life/music/_index.md`](file:///f:/Notes/content/life/music/_index.md) 末尾的 blockquote |
| 换 /life/music/ 的封面/SVG 动画 | [`assets/css/_05_cards.css`](file:///F:/Notes/assets/css/_05_cards.css) 的 `.life-sub-cover-*` 规则 |
| 换 /works/ 的作品卡与分类 | [`data/projects.yaml`](file:///f:/Notes/data/projects.yaml)（加一条填 `- name/category/page/desc/cover/icons/href/repo/npm/pi_package/tags/date/status/status_note/featured`） |
| 换 /works/resources/ 的资源卡 | [`data/resources.yaml`](file:///f:/Notes/data/resources.yaml)（加一条填 `- name/title/desc/cover/file/format/size/tags/date/source`） |
| 改 Works 整卡链接、状态徽章与详情头部 | `projects-list.html` 的 `.project-card-link`；`layouts/partials/works/status-badge.html`；`layouts/page.html` 的 work 分支与 `layouts/partials/works/project-info.html` |
| 加一个 Lucide icon | [`layouts/partials/cover/icon.html`](file:///f:/Notes/layouts/partials/cover/icon.html) 加 `else if` 分支 |
| 改 /about/ 个人内容块（Now / Focus / Path） | [`content/about/_index.md`](file:///f:/Notes/content/about/_index.md) |
| 改 /friends/ 友链页与条目 | `content/friends/_index.md` 控制页面文案、卡片列数与元信息；入口为 ABOUT ME 子菜单。沿用定制 `list.html` 与 `article-link/card.html`，条目使用 Blowfish 原生 `externalUrl`，按 `weight` 排序；友链分支沿用原生卡片外观，展示圆形头像、名称与简介 |
| 改 /about/ 联系方式图标 / 邮箱 | [`content/about/_index.md`](file:///f:/Notes/content/about/_index.md) + [`layouts/partials/about-contact.html`](file:///f:/Notes/layouts/partials/about-contact.html)（base64 邮箱解码 + Toast） |
| 改全站分隔符规则 | [`assets/css/_03_prose.css`](file:///f:/Notes/assets/css/_03_prose.css) + [`assets/css/_05_cards.css`](file:///f:/Notes/assets/css/_05_cards.css) + [`assets/css/_04_hero.css`](file:///f:/Notes/assets/css/_04_hero.css) + [`assets/css/_08_cover.css`](file:///f:/Notes/assets/css/_08_cover.css) |
| 改 /about/ 图标玻璃效果 | [`assets/css/_09_about.css`](file:///F:/Notes/assets/css/_09_about.css)（`.about-contact-glass` / `.about-contact-btn` / `.copy-toast`） |
| 调主题切换动画节奏 / 斜线角度 / 时长 | [`assets/css/_11_theme-transition.css`](file:///f:/Notes
| 改顶栏左侧品牌标识样式 | [`layouts/partials/header/basic.html`](file:///f:/Notes/layouts/partials/header/basic.html) + [`assets/css/_02_chrome.css`](file:///f:/Notes/assets/css/_02_chrome.css) 的 `.site-brand-badge` |
| 改顶栏的菜单项 | `hugo.toml` 的 `[[menu.main]]`：ABOUT ME 用 `identifier = 'about'`，个人介绍 / 友情链接 / DAILY 用 `parent = 'about'`；DOCS / WORKS 保留直接入口 |
| 改移动导航命中区 / 滚动隔离 | `mobile-menu.html` 的 `.site-mobile-actions`、原生 checkbox 和 `#mobile-menu`；`_02_chrome.css` 扩大命中区，开关保留键盘焦点，菜单内独立滚动，≤852px 开启时锁定根滚动，与主题 `md = 853px` 同步 |
| 改顶栏子菜单交互与样式 | `layouts/partials/header/components/menu-group.html` 供桌面、移动端复用原生 `details`，子项仅显示图标与标题；`assets/js/header-menu.js` 管理桌面 hover / 焦点 / Escape / 外部点击，移出延迟 150ms、过渡时长后关闭，由 `extend-head.html` 加载；`assets/css/_02_chrome.css` 的 `.site-menu-group` 定义 12rem、16px 圆角的半透明玻璃浮层，28px 背景模糊与细亮边；240ms 双向过渡从主项下方舒展 / 缩回，展开和收回使用不同缓动，减少动态效果时关闭位移、缩放和模糊动画。桌面 ABOUT 与 DOCS / WORKS 共用 hover 强调色，展开不另加下划线；鼠标移动到子菜单或连接空隙时，ABOUT 保持该颜色 |
| 改 DOCS/WORKS/DAILY 首页标题样式 | [`assets/css/_04_hero.css`](file:///f:/Notes/assets/css/_04_hero.css) 的 `.page-hero` 系列规则（2026-07-03 重构：左对齐+缩小+消除顶部空白） |
| 改 Umami 统计配置 | [`hugo.toml`](file:///f:/Notes/hugo.toml) 的 `[params.umamiAnalytics]` |
| 配置 Giscus 评论（显示页面/主题/仓库） | `layouts/partials/extend-footer.html` 用 Hugo 页面类型限定 notes 普通文章及 About / Projects / Music；`assets/js/giscus-loader.js` 维护仓库、pathname 映射与主题切换；`layouts/partials/footer.html` 按当前页面调用，不能无区分缓存 |
| 以后要启用 Blowfish 原生阅读数 / 点赞 | [`hugo.toml`](file:///f:/Notes/hugo.toml) 的 `showViews / showLikes` + `[firebase]`（原生方案推荐 Firebase） |
| 看 Firebase 安全规则怎么配 | [`FIREBASE_SECURITY.md`](file:///f:/Notes/FIREBASE_SECURITY.md) |
| 改计数离线保护与联网恢复 | `assets/js/firebase.js` 保留离线空快照保护并接收元数据事件。`assets/js/counter-cache.js` 提供即时缓存显示，`tools/counter-snapshot/` 提供构建快照，`.github/workflows/refresh-counter-snapshot.yml` 每周三触发 Pages 构建。上线步骤见 `tools/counter-snapshot/README.md`，回归见 `tests/firebase-override.test.cjs` 和 `tests/counter-cache.test.cjs` |
| 加一篇新文章 | 见下方 §4 |
| 从独立 Obsidian Notes 整理文章 | 调用 `$notes-to-hugo` 并指定 `/Users/lyrumu/project/Notes` 下的源文件；Skill 位于 [`.agents/skills/notes-to-hugo/SKILL.md`](.agents/skills/notes-to-hugo/SKILL.md) |
| 写 CSS（字体 / 颜色 / 间距） | 见下方 §3 · 选对模块文件 |
| 改文章内容样式 | [`assets/css/_03_prose.css`](file:///F:/Notes/assets/css/_03_prose.css) |
| 改文章作者位置 / 首屏信息间距 | `content/notes/_index.md` 的 `showAuthorBottom` cascade；实际文章模板为 `layouts/page.html`，排版在 `assets/css/_04_hero.css` |
| 改页面 CSS / 动效库加载范围 | `layouts/partials/head.html` 分组 CSS；`layouts/partials/extend-head-uncached.html` 按当前 Page 加载 Splitting、Works 分类状态、首页镜头 |
| 改首页 SEO 标题、taxonomy 与 DOCS 分页分享描述 | `content/_index.md` 的 `seoTitle` 仅改变首页 metadata 与分享标题，站名 / RSS 名称不变；`layouts/partials/head.html` 统一解析 description，同步首页、taxonomy 和 DOCS 分页的 OG / Twitter 描述，其他分享字段保留；`tests/seo_check.py` 检查标题与描述一致且不重复 |
| 改 DOCS 文章的 Markdown 复制功能 | [`layouts/partials/article-copy-markdown.html`](layouts/partials/article-copy-markdown.html) + [`assets/js/article-markdown-copy.js`](assets/js/article-markdown-copy.js) + [`assets/css/_17_article-copy.css`](assets/css/_17_article-copy.css) |
| 改文章图片点击放大行为 | [`layouts/partials/footer.html`](layouts/partials/footer.html) 的 `mediumZoom` 初始化 |
| 改"亮色" / "暗色" 主题的 CSS | [`assets/css/_01_tokens.css`](file:///F:/Notes/assets/css/_01_tokens.css) 顶部 `:root`（亮）和 `html.dark`（暗）— **v3 后是唯一调色数据源**，改一处全局生效（封面 + 卡片 + blowfish utility 全部跟着变） |
| 部署 / 更新站点 | 见 [`DEPLOY.md`](file:///f:/Notes/DEPLOY.md) |

---



## 3. 文件结构总览

```
f:\Notes\
├── .agents/skills/notes-to-hugo/  # ★ 只读 Notes → content/notes 的项目级整理工作流
│   ├── SKILL.md                   # 工作流、内容边界、风格学习与验证规则
│   └── agents/openai.yaml         # Codex UI 名称与默认调用提示
├── hugo.toml                       # 全局 Hugo 配置
├── DEPLOY.md                       # 部署与维护指南
├── BLOWFISH_FEATURE_AUDIT.md       # Blowfish / Hugo 原生能力审计与 taxonomy 维护约定
├── FIREBASE_SECURITY.md            # Firebase views / likes 的安全配置说明
├── data/site.yaml                  # 站点级元数据（当前用于 site-stats 的 launch_date）
├── PROJECT_MAP.md                  # ← 你正在看（本地保留）
│
├── assets/
│   ├── css/
│   │   ├── custom.css              # 文档索引（不再被加载，仅记录文件清单 + 加新文件 SOP）
│   │   ├── custom.css.bak.v2       # 历史备份（v2 = 拆分前的 3514 行原文件，紧急回滚用）
│   │   ├── _01_tokens.css          # ★ @font-face + CSS 变量 (light/dark) + html/body 基线
│   │   ├── _02_chrome.css          # ★ footer / 主菜单 / scroll-to-top / 分页 / TOC
│   │   ├── _03_prose.css           # ★ 长文章 .prose + reveal 滚动入场
│   │   ├── _04_hero.css            # ★ 内页 page-hero + 面包屑 + single 页头
│   │   ├── _05_cards.css           # ★ module / vault / article-link / life / music-list / file-tree / section-rule
│   │   ├── _06_works-cards.css     # ★ projects (整卡链接 + 详情页) + resources (瀑布流)
│   │   ├── _07_music-player.css    # ★ 全局音乐播放器 + copy-toast
│   │   ├── _08_cover.css           # ★ 首页全屏封面壳层（紧凑顶部信息带 + 音乐唱片底片）
│   │   ├── _09_about.css           # ★ About 页（profile + Now/Focus/Path + 标签 + 液态玻璃联系方式）
│   │   ├── _10_music-darkside.css  # ★ /life/music/ 暗主题外链玻璃质感
│   │   ├── _11_theme-transition.css # ★ 主题切换斜向擦除（View Transition API）
│   │   ├── _12_custom-cursor.css   # ★ 自定义光标（细环 + 延迟跟随）
│   │   ├── _13_notes-card.css      # ★ /notes/ 影像阴影式封面卡（全背景图 + 底部面板）+ blur-up 模糊占位
│   │   ├── _15_blur-image.css      # ★ 通用 LQIP blur-up 图片状态
│   │   ├── _16_cover-scroll.css    # ★ 首页定制首屏、轻微视差与原生近期内容布局
│   │   └── _17_article-copy.css     # ★ DOCS 文章 Markdown 复制按钮
│   ├── icons/                      # Simple Icons 品牌色 SVG（github/gmail/qq 等联系方式图标）
│   ├── image/notes/                # ★ /notes/ 卡片封面图（assets 目录 → Hugo 可缩放/转 WebP/生成 LQIP）
│   └── js/                         # ★ 项目级 JS（2026-07-22 从 static/js 迁入，走 Pipes Minify+Fingerprint）
│       ├── theme-transition.js     # 主题切换斜向擦除（extend-head.html 引用）
│       ├── header-menu.js          # 顶栏原生折叠菜单的鼠标悬停与关闭交互（extend-head.html 引用）
│       ├── works-filter.js          # 仅 Works 列表：分类 hash 与返回状态恢复
│       ├── blur-image.js            # 通用 LQIP 切换 + 失败降级（extend-head.html 引用）
│       ├── cover-scroll.js          # 仅首页：滚动 / 鼠标轻微视差与离屏暂停，不接管滚轮或触屏
│       ├── cover-lattice.js         # 仅首页：46×46 弹性十字微纹点阵（1:1 精确光标分流/拨弦驻波/点击涟漪）与外围微针脚星尘
│       ├── site-stats-days.js      # 站点在线天数前端校正（site-stats.html 引用）
│       ├── music-player.js         # 播放器入口（装配依赖）
│       └── music-player/           # 播放器模块（dom/storage/store/view/controller）
│                                   #   ↳ music-player.html 里 Concat 成 1 个 bundle 引用
│
├── archetypes/
│   ├── notes.md                    # `hugo new ... --kind notes` 的文章模板
│   └── work.md                     # 独立作品模板：type work，默认草稿，不继承 Notes 分类
│
├── content/                        # ★ 所有页面内容
│   ├（待整理）
│   ├── friends/_index.md           # /friends/ 友链列表；子页通过 cascade build.render: never 仅作卡片数据源，复用原生外链字段与定制卡片
│   ├── notes/                      # /notes/ 文章入口（layout:list + list.html 卡片列表）
│   │   └── _index.md               # notes 入口页（正文 + 自动文章列表 + cascade 控制后代文章的 taxonomy/edit/pagination）
│   ├── works/                      # /works/ 作品分类列表（Project / Demo）
│   │   ├── _index.md               # projects-list：整卡进入详情，默认 Project
│   │   ├── pi-diff/index.md         # README 快照与本地截图资源
│   │   ├── musicpocket/index.md     # README 快照与本地封面资源
│   │   ├── linear-algebra-calculator/index.md # README 快照
│   │   ├── resources/_index.md     # 资源子页源文件（build.render: never，待有内容再发布）
│   │   └── tools/_index.md         # 工具子页源文件（build.render: never，待有内容再发布）
│   ├── life/                       # /life/ 生活（可扩展子模块网格）
│   │   ├── _index.md               # 子模块入口（life-grid 短代码）
│   │   └── music/_index.md         # /life/music/ 子页
│   └── about/_index.md             # /about/ 关于（avatar + Now/Focus/Path + 联系方式 + 技术栈 + GitHub 热力图）
│
├── data/                           # ★ 数据驱动（改这里就能改 UI）
│   ├── cover.yaml                  # 首页首帧文案 / masthead 信息 / show_stats + 全站导航 avatar / 顶栏 GitHub repo_url
│   ├── about_timeline.yaml         # ABOUT ME 的 Path so far 里程碑（文字 / 顺序 / 可选图片）
│   ├── life.yaml                   # /life/ 子模块清单（music / 图片 / 读书…）
│   ├── music.yaml                  # /life/music/ 歌单
│   ├── site.yaml                   # 站点 launch_date（只填一次；site-stats 用它计算在线天数）
│   ├── projects.yaml               # /works/ 作品清单（category: project / demo）
│   ├── resources.yaml              # /works/resources/ 资源清单
│   └── notes.yaml                  # /notes/ 每篇文章的封面图 / 降级图标配置 + tag_icons 映射（图片在 assets/image/notes/）
│
├── layouts/                        # ★ 自定义模板（覆写主题）
│   ├── index.llms.txt              # 首页自定义 LLMS 输出模板，构建时自动生成 /llms.txt
│   ├── _default/list.html          # 栏目入口 → page-hero + 正文 + 子页面列表（notes/friends/about/works/life/music）
│   ├── _default/_markup/render-image.html # 正文 Markdown 图片：响应式 WebP + 24px LQIP blur-up
│   ├── page.html                   # kind=page 的项目级模板；当前 notes 普通文章也命中这里，taxonomy/edit/pagination 需在此补回
│   ├── partials/
│   │   ├── head.html               # ⚠️ [lyrumu 改造] 覆盖 Blowfish 主题版本
│   │   │                           #  原因：CSS `@import` 在 Hugo Pipes 不展开（详见 §8 踩坑提醒）
│   │   │                           #  改为：resources.Match "css/_*.css" + Concat
│   │   ├── article-pagination.html  # 项目级覆写上一篇/下一篇结构（保留逻辑，只改样式挂钩）
│   │   ├── article-link/card.html  # notes 封面卡、friends 头像卡及横向卡；首图标志由列表显式传入，不写共享 Scratch
│   │   ├── cover/icon.html         # Lucide SVG icon 字典
│   │   ├── cover/page-hero.html    # 内页"小封面" partial
│   │   ├── header/basic.html        # 全站顶部品牌徽章（导航头像 + 站点标题 + 桌面/移动菜单装配）
│   │   ├── home/custom.html        # 自定义首屏 + Blowfish 原生近期内容
│   │   ├── home/cover-intro.html    # 首屏主标题、站点说明与近期内容锚点
│   │   ├── site-stats.html         # 站点统计 partial（供 shortcode 与封面共用；当前显示 notes / projects / music / days online / last updated）
│   │   ├── header/components/
│   │   │   ├── desktop-menu.html   # 加 GitHub 按钮
│   │   │   ├── menu-group.html     # 桌面 / 手机共享的原生 details 子菜单
│   │   │   └── mobile-menu.html    # 加 GitHub 按钮
│   │   ├── extend-head.html        # 全站共享脚本与 IO reveal（按 Site 缓存）
│   │   ├── extend-head-uncached.html # 按 Page 加载 Splitting、Works 分类状态与首页镜头
│   │   ├── extend-footer.html      # Giscus 按 Hugo 页面类型加载（notes 普通文章 + 独立页面白名单，列表/分页不加载）；JS 负责配置与主题适配
│   │   ├── music-player.html       # 粘性音乐播放器（被 music-list 自动注入）
│   │   └── about-contact.html      # /about/ 联系方式图标卡 partial（被 about-contact shortcode 调）
│   └── shortcodes/
│       ├── page-hero.html          # {{< page-hero >}} 短代码
│       ├── life-grid.html          # /life/ 子模块网格
│       ├── music-list.html         # /life/music/ 歌曲列表
│       ├── projects-list.html      # /works/ 分类作品列表（整卡站内链接）
│       ├── resources-list.html     # /works/resources/ 资源列表（瀑布流）
│       ├── file-tree.html          # 可折叠文件树
│       ├── about-contact.html      # /about/ 联系方式图标卡（壳）
│       ├── site-stats.html         # 站点统计 shortcode 壳（实际渲染委托给 partial）
│       └── section-rule.html       # ✦ 分隔符
├── static/                         # 静态资源
│   ├── _headers                    # Cloudflare Pages 静态响应安全头
│   ├── _redirects                  # Cloudflare Pages 旧 URL 301 重定向
│   ├── fonts/                      # 字体文件（本地化）
│   ├── js/                         # ★ 仅第三方 JS（版本固定，无需指纹）
│   │   └── splitting.min.js        # Splitting.js 字符分割
│   ├── image/                      # 稳定 URL 图片（导航头像 / music 页装饰 / 小提琴蚀刻纹等）
│   │   │                           # 注：/notes/ 卡片封面图已迁到 assets/image/notes/（2026-08-05）
│   │   ├── life/music/             # /life/music/ 封面（用户自行放入）
│   │   └── works/                  # 旧 Works 静态封面目录
│   │       ├── projects/           # 旧项目封面位置；新图使用 assets/image/projects/
│   │       └── resources/          # /works/resources/ 资源封面（用户自行放入）
│   ├── life/music/                 # /life/music/ 30s 试听片段（fair use 抗辩）
│   └── works-resources/            # /works/resources/ 下载文件（用户自行放入）
│
├── themes/blowfish/                # 主题本体（一般不改）
│                                # ⚠️ 例外 1：layouts/_default/baseof.html
│                                # 加了 is-cover-page 类（[lyrumu 改造] 注释标记）
│                                # 升级主题时若被覆盖，按注释重新加这一段
│                                # ⚠️ 例外 2：layouts/partials/head.html
│                                # 被项目级 layouts/partials/head.html 覆盖（改 CSS 加载方式）
│                                # 升级主题时优先看 [lyrumu 改造] 段，对比后再决定
│                                # ⚠️ 例外 3：layouts/partials/vendor.html
│                                # 被项目级 layouts/partials/vendor.html 覆盖（Firebase 加载范围
│                                # 收紧为：首页 + notes 区 + term 页；2026-07-22。2026-10-13 起
│                                # SDK 改为 DOMContentLoaded 动态注入，避免 gstatic 被墙时堵住
│                                # 后面的 defer 脚本；仍走 fingerprint + integrity）
│                                # 升级主题时 diff 主题版，保留末尾 Firebase 段的 $firebaseNeeded 条件
│
├── DONE.md                         # 当前技术变更与接手记录（结果/关键位置/验证边界）
├── DONE_ARCHIVE.md                 # 2026-09-14 改版前完整历史日志，只读备份
└── .trae/rules/个人网站开发规则.md   # 项目宪法
```

---

## 4. 部件对应速查

### 封面（`/_index.md`）

| 元素 | 数据源 | 模板 |
|------|--------|------|
| 封面排版 / 音乐底片 / 上方 masthead | [`data/cover.yaml`](file:///f:/Notes/data/cover.yaml)（基础文案 / 统计开关 / repo_url） | [`layouts/partials/home/custom.html`](file:///f:/Notes/layouts/partials/home/custom.html) |
| 首帧主标题 / 站点说明 / 双尖头提示 | [`data/cover.yaml`](file:///f:/Notes/data/cover.yaml) 的 `headline / description / explore_label` | [`home/cover-intro.html`](layouts/partials/home/cover-intro.html) + [`_16_cover-scroll.css`](assets/css/_16_cover-scroll.css) + [`cover-scroll.js`](assets/js/cover-scroll.js) |
| 全站导航品牌头像 | [`data/cover.yaml`](file:///f:/Notes/data/cover.yaml) 的 `avatar` | [`layouts/partials/header/basic.html`](layouts/partials/header/basic.html) + [`assets/css/_02_chrome.css`](assets/css/_02_chrome.css) |
| 封面壳层 CSS（全屏画布 / masthead / 音乐唱片底片） | — | [`assets/css/_08_cover.css`](file:///F:/Notes/assets/css/_08_cover.css) |
| 页面底色（封面与内页一致） | 主题 `--color-neutral` / 暗色 `--color-neutral-800` | `layouts/_default/baseof.html` 的 body 背景类；封面画布透明，无独立渐变或纸纹 |
| 镜头移动 / 点阵交互 / 内容衔接 | — | `assets/js/cover-scroll.js` 以被动 scroll + rAF 更新封面进度、最多 48px 的滚动视差和 hover-area 内 ±12px 的鼠标视差；`assets/js/cover-lattice.js` 绘制 Canvas 点阵与星尘，处理光标弹性位移、弦振、点击涟漪、主题重绘及离屏/后台暂停；`_08_cover.css` 控制画布位置和尺寸，`_16_cover-scroll.css` 控制滚动时的内容过渡与桌面指针命中区 |
| 封面主题切换 | — | 直接复用主题原生顶栏按钮；首页不再保留封面专属切换器 |
| 首页首屏关键图 / 字体预加载 | — | [`layouts/partials/head.html`](file:///f:/Notes/layouts/partials/head.html) |
| 封面装饰元素（弹性十字微纹点阵与微针脚星尘） | — | `custom.html` 输出 `[data-cover-lattice]` 与 `[data-cover-stardust]` 双 Canvas 及 `<noscript>` 静态回退 SVG；`extend-head-uncached.html` 仅首页按需加载 `assets/js/cover-lattice.js`，旧 186 KB `cover-violin-engraving.svg` 已移除 |
| 封面调色（明 / 暗） | [`assets/css/_01_tokens.css`](file:///f:/Notes/assets/css/_01_tokens.css) 的全局变量 | [`custom.html`](file:///f:/Notes/layouts/partials/home/custom.html) 的 `<style>` 块只负责把全局变量派生到封面局部变量 |
| 首页 Recent / Popular | `hugo.toml` 的 `[params.homepage]` | `custom.html` 调用项目 `recent-articles/main.html`，固定使用当前卡片网格，不维护主题全宽 / 列表 / Show More 分支；`cardview.html` 按发布日期生成候选卡片，`home-feed.js` 切换最近六篇与热度最高六篇，无首页分页 |

**以后如何维护首页：**

- 首屏文字、统计开关和导航头像仍维护在 `data/cover.yaml`；左侧不再重复输出作者链接或栏目索引。
- Recent 在每次 Hugo 构建时通过 `RegularPages` 读取 `[params].mainSections`，只按发布日期倒序显示六篇（数量由 `showRecentItems` 控制），忽略 weight，首页隐藏置顶徽标；修改正文、lastmod 或 dateUpdated 不会自动提前。DOCS 列表的置顶规则保留。
- 点击标题可切换 Popular，再点击回到 Recent；`assets/js/home-feed.js` 从全部候选卡片的原生 Firebase 计数计算 `views + likes × 10`，同分按发布日期排序，取六篇。复用既有统计监听，不另建数据库查询或写入；当前候选全部随首页生成，新增文章后自动纳入。计数实时值优先，缺失时用 localStorage 缓存的上次值兜底（`home-feed-counts:v1`，按 span id 存），并提示 `Using counts from your last visit.`；实时到达后覆盖缓存。更新计数时保留榜单内的键盘焦点，焦点文章退出榜单时将焦点交回切换按钮。计数与缓存都缺失时保留 Recent 并提示加载，15 秒仍不完整则提示不可用，支持重试；无 JS 保留最近六篇，切换按钮禁用。真实 Firebase 排名与完整页面体验需在部署后核对。
- 桌面保留一屏左侧文字和音乐底片，封面随正常页面滚动离开；音乐层仅作最多 48px 的滚动视差。盘面静态彩色渐变与轨道保持方向，两个音符以 32 / 47 秒沿轨道游走，四个音符以 12 秒周期错峰浮起、消散；右侧 hover 提供最多 ±12px 分层视差，移出后平滑复位，离屏与后台暂停。没有扫光、sticky 停留、放大、负边距叠层、根元素滚动锁或输入拦截。
- 手机、减少动态效果与无 JS 环境使用静态首屏和正常内容网格；≤720px 与 ≤980px 且高度 ≤500px 的触控横屏采用紧凑静态排版（不强制 `100svh` 撑高，滚动提示回归文档流），避免大块空白或与文案重叠。手机音乐底片以纵向 mask 渐隐至同色背景，保留清晰文字与入口。近期内容锚点始终为 `#home-recent`。所有模式都不创建额外过渡高度。
- 滚动提示沿用原生平滑锚点与焦点跳转；`_16_cover-scroll.css` 抵消 Recent 内边距和标题上边距的叠加，使标题落在顶栏下方。桌面滚动时，`cover-scroll.js` 复用 rAF，累积 1px 位移后判定方向，停止滚动时保留意图：向下进入 Recent 时只有封面（包括文字）按退出进度模糊；向上回封面时只有 Recent 整块卡片模糊，封面的磨砂层同步关闭。进入的一侧立即清晰，退出的一侧用 200ms CSS 过渡和最多 12px 模糊、轻微淡化；不再延迟到临近视口边缘才模糊。手机、减少动态效果及无 JS 保留静态衔接，不改变内容读取与链接。
- `home/custom.html` 编排封面与近期内容；`home/cover-intro.html` 只渲染卷首语和滚动提示；镜头逻辑、专属 CSS 仍仅首页加载。

### 内页"小封面"（section 主页顶部）

| 元素 | 数据源 | 模板 |
|------|--------|------|
| kicker / subtitle / eyebrow | 各 `_index.md` frontmatter | [`layouts/partials/cover/page-hero.html`](file:///f:/Notes/layouts/partials/cover/page-hero.html) |
| 短代码调用 | — | [`layouts/shortcodes/page-hero.html`](file:///f:/Notes/layouts/shortcodes/page-hero.html) |
| CSS | — | [`assets/css/_04_hero.css`](file:///F:/Notes/assets/css/_04_hero.css)（2026-07-03 重构：左对齐 + 紧凑布局 + 标题从 3.75rem 缩小到 2.25rem） |

**说明（2026-07-03 更新）：**

- 当前样式为左上角紧凑布局，标题、kicker、subtitle 全部左对齐
- 顶部空白已消除：fixed header 占位高度从 148px 缩减到 56px
- 标题字号：`clamp(1.5rem, 4vw, 2.25rem)`（之前 `clamp(2.25rem, 6vw, 3.75rem)`）
- 分隔线宽度从 10-16rem 缩减到 4rem

### /notes/ 文章入口页

| 元素 | 数据源 | 模板 |
|------|--------|------|
| notes 入口页正文 | [`content/notes/_index.md`](file:///f:/Notes/content/notes/_index.md) | [`layouts/_default/list.html`](file:///f:/Notes/layouts/_default/list.html) |
| 文章卡列表 | `content/notes/**` 下的文章 | [`layouts/_default/list.html`](file:///f:/Notes/layouts/_default/list.html) + `article-link/card.html` |
| DOCS 顶部的固定分类入口 | 文章 front matter 的 `categories`；英文名称与三个选项定义在 DOCS 列表模板中 | `layouts/_default/list.html`；样式在 `assets/css/_14_docs-taxonomy.css`；有文章时链接到 Hugo 原生 taxonomy 列表，空分类仅显示名称与 0 |
| notes 分页页的独立标题、描述、H1 与 canonical | `content/notes/_index.md` 的文章集合 | `layouts/partials/head.html` 先按权重初始化分页；`layouts/_default/list.html` 显示页码标题 |
| 文章封面卡（影像阴影式：全背景图+底部面板） | `data/notes.yaml` `items[].image` → frontmatter `featureimage` → 页面资源 → 站点默认图；无图降级 Lucide 图标 | [`layouts/partials/article-link/card.html`](file:///f:/Notes/layouts/partials/article-link/card.html) + [`assets/css/_13_notes-card.css`](file:///f:/Notes/assets/css/_13_notes-card.css) |
| 列数控制 | `content/notes/_index.md` frontmatter `cardColumns` | [`layouts/_default/list.html`](file:///f:/Notes/layouts/_default/list.html) |
| hero + 描述左右并排布局 | — | [`assets/css/_05_cards.css`](file:///F:/Notes/assets/css/_05_cards.css) 的 `.notes-hero-row`（flex 行：左 hero / 右描述文字，640px 以下纵向堆叠） |
| 后代文章的 `taxonomy / Edit Link / 上一篇下一篇` 默认规则 | [`content/notes/_index.md`](file:///f:/Notes/content/notes/_index.md) 的 `cascade` | [`layouts/page.html`](file:///f:/Notes/layouts/page.html) + `article-meta/basic.html` + `article-pagination.html` |

**说明：**

- 旧版 `data/vault.yaml` 与 `layouts/shortcodes/vault-sections.html` 已不在当前工作区；`/notes/` 由文章列表模板渲染。
- `notes` 的 taxonomy / Edit Link / 上一篇下一篇不靠全局配置硬开，而是通过 `content/notes/_index.md` 的 `cascade` 只作用到 `notes` 后代文章
- 分类由作者逐篇决定：`categories: [tutorials]`、`categories: [share-resources]` 或 `categories: [engineering-practice]`，每篇选一项；对应 Tutorials、Share & Resources、Engineering Practice。未决定时可留空。
- 现有文章已分配到这三类；DOCS 顶部只列出这三类。分类通过文章字段维护，不新增 `content/categories` 栏目或空分类页；Hugo 继续根据实际文章生成原生 taxonomy 聚合页。
- tags 用于具体主题，可留空、通常 0–2 个；不自动补写或批量收敛。topics / series 按作者明确需求填写。新文章模板与 `.agents/skills/notes-to-hugo/SKILL.md` 遵守同一规则。

### /life/ 子模块网格

| 元素 | 数据源 | 模板 |
|------|--------|------|
| 子模块卡列表（music / 图片 / 读书…） | [`data/life.yaml`](file:///f:/Notes/data/life.yaml) | [`layouts/shortcodes/life-grid.html`](file:///f:/Notes/layouts/shortcodes/life-grid.html) |
| 封面 hover 动画（PNG 旋转 / SVG 呼吸 / emoji 翻转） | — | [`assets/css/_05_cards.css`](file:///F:/Notes/assets/css/_05_cards.css) 的 `.life-sub-cover-*` |
| 加新子模块 | 在 `data/life.yaml` 加一条 + 在 `content/life/<id>/_index.md` 建子页 | — |

### /life/music/ 歌曲列表 + 粘性播放器

| 元素 | 数据源 | 模板 |
|------|--------|------|
| 歌曲列表 | [`data/music.yaml`](file:///f:/Notes/data/music.yaml) | [`layouts/shortcodes/music-list.html`](file:///f:/Notes/layouts/shortcodes/music-list.html) |
| 播放模式/音量控制栏（sticky） | — | [`layouts/shortcodes/music-list.html`](file:///f:/Notes/layouts/shortcodes/music-list.html) 的 `.music-controls-bar` |
| 外链按钮（仅 apple + spotify） | `data/music.yaml` → `links[]`（白名单在 shortcode 里 hard-coded） | [`layouts/shortcodes/music-list.html`](file:///f:/Notes/layouts/shortcodes/music-list.html) 的 `.music-item-link` |
| 外链按钮视觉（浅色：淡底+边框；深色：玻璃质感；hover：跨主题流动光谱 + 三层外发光） | — | [`assets/css/_05_cards.css`](file:///F:/Notes/assets/css/_05_cards.css) 的 `.music-item-link*` + [`assets/css/_10_music-darkside.css`](file:///F:/Notes/assets/css/_10_music-darkside.css) 的 `html.dark .music-list .music-item-link` |
| 粘性播放器 HTML | — | [`layouts/partials/music-player.html`](file:///f:/Notes/layouts/partials/music-player.html) |
| 播放器逻辑（点击切歌 / 进度跳转 / 记忆位置 / 键盘 / 关闭清状态 / 播放模式 / 音量） | — | [`assets/js/music-player/controller.js`](file:///f:/Notes/assets/js/music-player/controller.js) |
| 外链点击不切歌（事件拦截） | — | [`assets/js/music-player/controller.js`](file:///f:/Notes/assets/js/music-player/controller.js) 的 `onItemClick`（`.closest('.music-item-link')` 拦截） |
| 版权声明（fair use + 全曲走外链 + 下架通道） | — | [`content/life/music/_index.md`](file:///f:/Notes/content/life/music/_index.md) 末尾的 blockquote |
| 列表样式 + 控制栏样式 + 播放器样式 | — | [`assets/css/_05_cards.css`](file:///F:/Notes/assets/css/_05_cards.css) 的 `.music-item*` + `.music-controls-bar` + [`_07_music-player.css`](file:///F:/Notes/assets/css/_07_music-player.css) 的 `.music-player` |
| 资源存放约定 | `static/life/music/<slug>.mp3` + `static/image/life/music/<slug>.jpg` | — |

**分页配置**：歌单超过 `$pageSize`（默认 7 首）时显示「加载更多」按钮。在 [`music-list.html`](file:///f:/Notes/layouts/shortcodes/music-list.html) 修改 `$pageSize` 变量即可调整每页数量。

**窄屏适配**：≤640px 模式/音量栏隐藏冗余文字标签保持紧凑单行，歌曲卡压缩内边距使 360px 窄屏外链并排；底部播放器收敛为约 60px 高的单行浮条 + 贴底全宽进度条，底部和正文空间计入 `safe-area-inset-bottom`。播放、音量和存储继续由现有控制器处理。

### /about/ 页面内容

| 元素 | 数据源 | 模板 |
|------|--------|------|
| 头像 + 个人信息 + 联系方式的整体排版 | [`content/about/_index.md`](file:///f:/Notes/content/about/_index.md) | markdown（`.about-profile` 容器 + `{{< about-contact >}}` 短代码） |
| `Technical stack` 下方的 `Current focus / Path so far` | [`content/about/_index.md`](file:///f:/Notes/content/about/_index.md) + [`data/about_timeline.yaml`](file:///f:/Notes/data/about_timeline.yaml) | markdown + data + [`layouts/shortcodes/about-timeline.html`](file:///f:/Notes/layouts/shortcodes/about-timeline.html) + [`assets/css/_09_about.css`](file:///F:/Notes/assets/css/_09_about.css) 的 `.about-focus-* / .about-timeline-group-* / .about-milestone-* / .about-timeline-*` |
| about 首屏头像 / 字体预加载 | — | [`layouts/partials/head.html`](file:///f:/Notes/layouts/partials/head.html) |
| 联系方式短代码壳 | — | [`layouts/shortcodes/about-contact.html`](file:///f:/Notes/layouts/shortcodes/about-contact.html)（仅调 partial） |
| 联系方式（GitHub / X / Gmail / QQ / 微信公众号） | `assets/icons/`，X 官方标志为 `assets/icons/x.svg` | [`layouts/partials/about-contact.html`](file:///f:/Notes/layouts/partials/about-contact.html) 负责账号链接、SVG、邮箱解码和二维码 |
| 液态玻璃效果 + 应用图标按钮 + 顶部 Toast | — | [`assets/css/_09_about.css`](file:///F:/Notes/assets/css/_09_about.css) |

**点击行为**：

| 按钮 | 跳转目标 | 额外动作 |
|------|---------|---------|
| GitHub | `https://github.com/lyrumu` | 新标签页打开 |
| Gmail | `https://mail.google.com/mail/?view=cm&fs=1&to=llyrumu@gmail.com`（URL 预填收件人） | 新标签页打开 |
| QQ Mail | `https://mail.qq.com`（QQ 已下线 cgi-bin/write 接口） | 新标签页打开 + 邮箱写入剪贴板 + 顶部 Toast 提示 |

**邮箱 base64 防爬**：HTML 中只有 `data-contact-b64="bGx5cnVtdUBnbWFpbC5jb20="`，JS 用 `atob` 解码后写入 `href`。无 JS 时降级到 `<noscript>` 块明文邮箱 + 跳转链接。

**加新联系方式**（如 Bilibili）：

1. 把 SVG 放入 [`assets/icons/`](file:///f:/Notes/assets/icons/)。
2. 在 [`layouts/partials/about-contact.html`](file:///f:/Notes/layouts/partials/about-contact.html) 添加链接，用 `resources.Get` 取得图标。
3. 邮箱类按钮还需要加 `data-contact-b64` + `data-contact-platform`，并在 JS 里加平台 URL 拼装分支

**调整 about 新增内容块**：

1. `Current focus` 和 `Path so far` 现在统一放在 `Technical stack` 下方，中间用 `{{< section-rule >}}` 分隔
2. `Path so far` 的正文现在不直接写在 markdown 或 shortcode 里，而是通过 [`data/about_timeline.yaml`](file:///f:/Notes/data/about_timeline.yaml) 提供内容，由 [`layouts/shortcodes/about-timeline.html`](file:///f:/Notes/layouts/shortcodes/about-timeline.html) 输出
3. `about_timeline.yaml` 现在支持 `groups`：每组都有自己的 `title / meta / default_open / items`
4. 每组内部的里程碑顺序按对应 `items` 顺序维护；当前约定仍是倒叙：最新阶段放最上面，最早阶段放最下面
5. 如果以后想给某个里程碑加左图：
   - 在对应条目里补 `image` 和 `image_alt`
   - 可选补 `image_caption`
   - 不填这些字段时，会自动保持纯文字卡片
   - 当前图片规则是“原比例优先 + 统一最大尺寸范围”：不会强制裁成同一比例，但会等比缩放到相近的视觉大小

### 全站分隔符规则

| 类型 | 来源 | 当前规则 |
|------|------|----------|
| 正文里的 `---` | markdown `hr` | 统一走 [`_03_prose.css`](file:///f:/Notes/assets/css/_03_prose.css) 的“横线 + ✦ + 横线”样式 |
| `{{< section-rule >}}` | [`layouts/shortcodes/section-rule.html`](file:///f:/Notes/layouts/shortcodes/section-rule.html) | 作为显式插入的块级分隔符，外观与正文 `hr`、hero divider 对齐 |
| 首页 / 内页 hero 分隔符 | [`custom.html`](file:///f:/Notes/layouts/partials/home/custom.html) / [`page-hero.html`](file:///f:/Notes/layouts/partials/cover/page-hero.html) | 基础视觉样式由 [`_05_cards.css`](file:///f:/Notes/assets/css/_05_cards.css) 统一，页面文件只保留位置和宽度差异 |

**维护规则：**

1. 全站只保留一种块级分隔语言：`横线 + ✦ + 横线`
2. 如果已经写了 `{{< section-rule >}}`，就不要在它前后再紧跟 `---`
3. list 页面底部 `{{< section-rule >}}` 已由 [`layouts/_default/list.html`](file:///f:/Notes/layouts/_default/list.html) 自动生成，**不再需要在 `_index.md` 里手动加**
4. [`_03_prose.css`](file:///f:/Notes/assets/css/_03_prose.css) 里有相邻分隔符去重规则：`section-rule + hr`、`hr + section-rule`、`section-rule + section-rule`、`hr + hr` 会自动隐藏后一个
5. `h2` 默认带顶部细线；但如果它前面紧挨着 `section-rule` 或 `hr`，[`_03_prose.css`](file:///f:/Notes/assets/css/_03_prose.css) 会自动取消这条线，避免看起来像“分隔符后又跟一条默认横线”
6. 想插一个显式分隔时，优先用 `{{< section-rule >}}`；`---` 更适合普通文章正文里的语义分段

**写作约定（最常用）**

- 正文里想分段：直接写 `---`
- 想插一个更明确的块级分隔：用 `{{< section-rule >}}`
- 不要把 `---` 和 `{{< section-rule >}}` 紧挨着写
- 如果分隔符后面马上是 `##`，系统会自动去掉标题自带的顶部细线，不需要手动处理

### 顶栏

| 元素 | 数据源 | 模板 |
|------|--------|------|
| 左侧品牌标识 | 站点标题 `lyrumu's page` | [`layouts/partials/header/basic.html`](file:///f:/Notes/layouts/partials/header/basic.html) + [`assets/css/_02_chrome.css`](file:///f:/Notes/assets/css/_02_chrome.css) 的 `.site-brand-badge`（圆角边框徽章样式，hover 时边框变 accent 色） |
| 面包屑导航 | Hugo 页面层级（Ancestors） | [`layouts/_default/list.html`](file:///f:/Notes/layouts/_default/list.html) / [`single.html`](file:///f:/Notes/layouts/_default/single.html) / [`page.html`](file:///f:/Notes/layouts/page.html) 包裹 `<nav aria-label="breadcrumb">`；样式见 [`_02_chrome.css`](file:///f:/Notes/assets/css/_02_chrome.css) 的 `nav[aria-label="breadcrumb"]`（左 accent 竖线 + 浅背景指示器） |
| 菜单项 | `hugo.toml` → `[[menu.main]]` | 主题默认 |
| GitHub 按钮 | `data/cover.yaml` → `repo_url` | [`desktop-menu.html`](file:///f:/Notes/layouts/partials/header/components/desktop-menu.html) / [mobile-menu.html](file:///f:/Notes/layouts/partials/header/components/mobile-menu.html) |

### /works/ 分类作品列表

原生单选框 + CSS 切换 `Project / Demo`，默认 Project。分类胶囊及数量徽章复用 `_14_docs-taxonomy.css`，数量按 `category` 自动统计。`works-filter.js` 仅在列表加载，恢复 `#project` / `#demo`，切换时更新当前地址且不跳动；无 JS 仍能手动切换。旧 `/works/projects/` 及其 RSS 保持 301。Works 全部页面不加载 Giscus。

| 元素 | 数据与入口 | 实现 |
|------|------------|------|
| 分类与整卡站内链接 | `data/projects.yaml` 的 `category` / `page` / `status` / `status_note` / `icons` | `projects-list.html` 与 `works/status-badge.html`；默认首屏卡片 `eager/high`，其余 `lazy/low`；卡片头右侧支持原色生态/仓库图标（`icon.html`）；封面 `nozoom` + LQIP blur-up，单一原生链接，无嵌套按钮 |
| 卡片反馈 | `_06_works-cards.css` | 标签底部对齐与状态徽章常显，可选状态简述；整卡进入详情，归档态加载后降低封面饱和度；边框、焦点与封面轻反馈，已移除倾斜库 |
| 独立内容模板 | `archetypes/work.md`，`type: work` / `layout: page` | 原生 Hugo 内容页，复用站内文章模板、目录、代码复制、图片放大 |
| 详情项目头部 | 数据中 `page` 对应当前 `.RelPermalink` | `works/project-info.html` 展示状态徽章、GitHub `README` 与可选 `npm` / `Pi Packages` 按钮（官方图标）；默认面包屑 Works 链接由项目级 `breadcrumbs.html` 补充分类 hash，不额外添加返回入口 |
| README 正文与来源 | 各叶子 bundle 的 `index.md` / `readmeSource` | 默认 README 本地快照，来源 URL 固定到提交且仅供源文件维护；徽章保持原始图片与链接 |
| 图片与徽章 | bundle 原图、`render-image.html` | 截图使用 WebP / srcset / LQIP；work 类型的 Shields 徽章输出行内 `nozoom` 图片，仍依赖外站可用性 |
| 发现范围 | `type: work` 区分于 `works` 栏目 | 收录到站内搜索与 sitemap，不加入首页 Recent / Popular；无相关文章推荐 |
| 日期 | 卡片数据 `date` / 内容 front matter `date` | 前者为项目首次提交年月，后者为站内快照创建日期，避免 RSS 零日期 |

### /works/resources/ 资源列表（暂不发布）

| 元素 | 数据源 | 模板 |
|------|--------|------|
| 资源卡列表 | [`data/resources.yaml`](file:///f:/Notes/data/resources.yaml) | [`layouts/shortcodes/resources-list.html`](file:///f:/Notes/layouts/shortcodes/resources-list.html) |
| 瀑布流（CSS columns） | — | [`assets/css/_06_works-cards.css`](file:///F:/Notes/assets/css/_06_works-cards.css) 的 `.resources-masonry` |
| 格式徽章 / 元信息 / 下载按钮 | `resources.yaml` → `format / size / date / file` | [`_06_works-cards.css`](file:///F:/Notes/assets/css/_06_works-cards.css) 的 `.resource-card-*` |
| 入场淡入 | `data-aos="fade-up"` + `data-aos-delay`（应用到 `.resource-card`） | `extend-head.html` 里的 IntersectionObserver reveal（AOS 已删） |
| 资源存放约定 | `static/works-resources/<file>` + `static/image/works/resources/<slug>.png` | — |

### 第三方动画库与滚动入场（works 用）

| 元素 | 来源 | 说明 |
|---|---|---|
| 资源卡入场 fade-up + stagger | `assets/css/_06_works-cards.css` 的 `.resource-card[data-aos]` + `.aos-animate` | IntersectionObserver 内联实现；支持 `data-aos` / `data-aos-delay` / `prefers-reduced-motion`（AOS 已删除） |

---

## 5. 调试 / 部署

| 事项 | 说明 |
|------|------|
| 本地预览 | `hugo server --port 8080`。`--themesDir` / `--theme` / `--config` / `--bind` 均等于 Hugo 默认值（`--theme` 已由 `hugo.toml` 根级声明），经产物对比实测为冗余。注意 `hugo server` 会把 `baseURL` 覆盖为 `http://localhost:<port>/`，因此本地预览的 canonical / JSON-LD / sitemap 绝对地址**不能**用于判断线上状态 |
| 生产构建 | `hugo --minify --themesDir themes --theme blowfish --config hugo.toml` |
| SEO 回归 | 构建至临时目录后运行 `python3 tests/seo_check.py <输出目录>`；优先级、扫描噪音与部署后检查见 `SEO_REPORT.md` |
| SEO 模板 | `layouts/partials/head.html` 生成分面元数据并支持文章 `seoTitle`；`layouts/_default/term.html` 区分 Tag / Category / Series 的 H1；分享覆写位于 `layouts/partials/sharing-links.html` |
| Cloudflare 响应头、重定向与邮箱分享 | `static/_headers` 添加基础安全头；`static/_redirects` 管理旧 URL；邮箱分享由 `sharing-links.html` 输出 Base64 `data-email`，再由 `email.js` 在客户端还原，不依赖 HTML 注释 |
| vault 同步 | 旧的 `scripts/vault-to-hugo.ps1` 不在当前工作区；不要直接使用历史同步命令。独立笔记迁移入口见 `notes-to-hugo` Skill |
| 部署到 Cloudflare Pages | 详见 [DEPLOY.md](file:///f:/Notes/DEPLOY.md) |
| 已知警告（Hugo + Blowfish 不兼容） | 正常，可忽略；详见 `.trae/rules/个人网站开发规则.md` |
| 卡片图片加载优先级（2026-10-16 修复） | 首页、DOCS 与 term 列表用局部顺序显式传入 `dict context/isFirst`，不再读写共享 `listCardIndex`；年份分组不重置计数，分页内重新计数。仅首张卡片的 Notes 封面使用 `eager/high`，其余为 `lazy/low`；直接传 Page 的主题调用默认延后加载。`tests/seo_check.py` 检查实际图片顺序；连续三次构建的 72 个 HTML 完全一致，跨年分组与普通/宽屏四种 term 分支通过。线上加载表现待部署验证 |

---

## 6. 常见修改路径

### 添加友情链接

`/friends/` 复用当前定制列表和 Blowfish 原生 `externalUrl` 外链字段，从 ABOUT ME 顶栏子菜单进入。已录入 Wangtanzhi 的 blog；共享卡片的 friends 分支沿用 Blowfish 卡片外观与外链箭头，增加左侧圆形头像，字体与颜色继续使用站点主题。

后续每个友链可放在 `content/friends/<slug>/index.md`，填写真实的 `title`、`description`、`externalUrl` 与排序用的 `weight`；头像放在同目录，使用 `avatar: "avatar.webp"` 指定（未指定时匹配 `avatar.*`）；Hugo 输出 64 / 128px WebP 与 1x / 2x 候选，页面显示为 64px 圆形头像，并生成 24×24 WebP 内嵌占位，复用 `.blur-img-wrapper` / `.blur-img` 与 `blur-image.js` 的统一模糊加载及失败降级。圆形容器固定尺寸，不拦截整卡链接；无 JS 时仍直接加载实际头像。日期、阅读时长、点赞等文章元信息由父级 `cascade` 默认关闭。卡片简介使用 `summary` 并设置 `showSummary: true`；`description` 用于页面元数据，不会自动作为卡片简介。没有头像资源时仅展示名称与简介，不填充默认图标；优先保存对方公开使用的真实头像，不依赖远程热链。

友链子条目仍遵循 Hugo 普通内容页的生成规则。当前搜索索引保留 `externalUrl`，搜索结果跳转外部站点；Blowfish sitemap 模板排除 HTTP(S) 外链条目。本地条目页面仍会生成，后续新增需核对这三类输出。

### 换字体

1. 下载字体文件 → 丢进 `static/fonts/`
2. [`assets/css/_01_tokens.css`](file:///F:/Notes/assets/css/_01_tokens.css) 顶部的 `@font-face` 块里加一行
3. 想改正文就改 `--font-sans`，想改标题就改 `--font-serif`

### 换颜色主题（v3 统一调色板）

**所有颜色（封面 + 卡片 + blowfish utility）都通过 `:root` / `html.dark` 两个变量块驱动**，改一处即可全局生效。

1. 亮色：改 [`assets/css/_01_tokens.css`](file:///F:/Notes/assets/css/_01_tokens.css) 顶部 `:root` 的 7 个核心变量：
   - `--bg-base`（页面背景）/ `--bg-deep`（更深容器）/ `--line`（边框）
   - `--fg-base`（正文文字）/ `--fg-mute`（次要文字）/ `--fg-soft`（弱文字）
   - `--accent`（强调色 / 链接 / 按钮）
2. 暗色：改同一文件 `html.dark` 块的同名变量（暗色值）
3. 封面不再维护独立 `palette` 字段；明暗颜色全部由上述全局变量自动派生
4. 页面底色沿用 `baseof.html` 的 `bg-neutral / dark:bg-neutral-800`；封面画布透明，不叠加渐变或纸纹，与内页保持一致

**派生链路**（自动生效，不用动）：

```
:root { --bg-base: #FAF9F5 }  ──→  封面背景 --pal-bg-from: var(--bg-base)
html.dark { --bg-base: #141413 }  ──→  卡片边框 border: 1px solid var(--line)
                                       blowfish bg-neutral-800 → rgb(20,20,19)
                                       全部一起变
```

**例外**（如果想完全脱离 princess）：
- `hugo.toml` 里 `colorScheme = 'blowfish'`（中性灰）→ 但亮主题所有 `text-primary-500` 等 utility 会变蓝
- `hugo.toml` 里 `colorScheme = 'congo'` / `'slate'` 等其他方案 → 各自风格不同，自行尝试

**调按钮颜色避坑指南**（projects 卡上的 `.project-card-btn` 是反面教材）：

| 陷阱 | 原因 | 修复 |
|---|---|---|
| 米白 `#FAF9F5` 在纯 accent `#D97757` 上看不清 | 对比度仅 3.08:1（差 AA 4.5:1）| background 用 `color-mix(accent 70%, fg-base 30%)` → 对比度 4.64:1 |
| hover 用 `color-mix(accent 80%, fg-base 20%)` | 对比度 4.06:1 仍差一点 AA | hover 用 `color-mix(accent 60%, fg-base 40%)` → 对比度 5.36:1 |
| 想"按钮变亮"让 hover 更显眼 | **方向反了**——亮化让对比度更低，文字更看不清 | 让 background **更深**而非更亮 |
| 浏览器默认 `<a>` 蓝色文字盖掉设的 color | `<a>` 特异性 (0,1,0)，默认浏览器样式 specificity 同级但位置优先 | 加 `:link/:visited` 状态选择器提高到 (0,2,0) |
| 浏览器默认 `<a>` 下划线 | user-agent stylesheet 默认 | 加 `text-decoration: none`（覆盖 hover/focus/active） |
| 重构把外层 `<a>` 移除后 z-index 保护丢了 | `.project-card-link` 旧版有 `z-index: 2`，外层移除后反光层蒙住按钮 | 按钮加 `position: relative; z-index: 2;` + 反光层加 `mix-blend-mode: multiply;`（双保险）|

### 加 Lucide icon

在 [`layouts/partials/cover/icon.html`](file:///f:/Notes/layouts/partials/cover/icon.html) 加一个分支：

```html
{{ else if eq $name "github" }}
<svg><!-- 这里的 Lucide SVG path --></svg>
```

然后在 yaml 的 `icon` 字段写 `github` 即可。

### 改页面的 section layout

所有 section 主页（/notes/ /works/ /life/ /about/）都走 [`layouts/_default/list.html`](file:///f:/Notes/layouts/_default/list.html)。每个页面的 `_index.md` 可以设自己的 `kicker` / `subtitle`。

**frontmatter 开关**（list.html 支持）：

| 参数 | 作用 | 默认 |
|---|---|---|
| `cardColumns` | 子页面卡片列数（1 = 单列 / 2 / 3） | 3 |
| `showChildList` | 是否显示子页面卡片网格 | true |
| `cardView` | 卡片视图 vs 简单列表 | true |
| `groupByYear` | 按年份分组 | false |
| `orderByWeight` | 按 weight 排序（false 则按日期） | true |

### 加 /notes/ 的文章

```bash
# 推荐：直接用 notes archetype 起稿
hugo new content notes/<slug>/index.md --kind notes
# 然后编辑生成的 index.md
# hugo server 验证，/notes/ 入口自动渲染（受 cardColumns 控制）
```

- 当前已提供 [`archetypes/notes.md`](file:///f:/Notes/archetypes/notes.md)
- 若该文章的图片/附件只服务它自己，后续可优先和 `index.md` 放在同目录，而不是继续堆进 `static/`
- 从 `/Users/lyrumu/project/Notes` 迁移并整理现有笔记时，优先调用 `$notes-to-hugo`；保留原意和信息，并通过标题层级、表格或列表、步骤、代码与提示词块、图片图注和阅读节奏完成网站化编排，同时配齐统一风格的卡片图。源文件只读，不提交或推送 Git。文章、排版、配图及其数据映射变更不写入 `DONE.md`，验证结果和待确认项只在本次交付中说明。
- `DONE.md` 仅记录网站架构、部署、前端、后端或服务集成变更，按日期倒序。常规条目保留 2–4 条：结果与动机、关键文件/模块、验证或限制；重大架构调整最多 6 条。不记录文章内容、操作过程、提示词、长篇报告或规则/Skill 维护。
- `DONE_ARCHIVE.md` 原样保存 2026-09-14 改版前的完整日志，仅供追溯，不再追加或整理；当前维护信息以 `DONE.md` 为准。

### 加 life 子模块（如「图片」）

1. 在 [`data/life.yaml`](file:///f:/Notes/data/life.yaml) 复制 music 条目往下加一段，改 `id / name / cover / href` 等
2. 新建 `content/life/<id>/_index.md`，正文按需写（套 page-hero / section-rule 即可）
3. 若新子页要自己的"列表 + 播放器"风格，按 `life/music/` 模式再写一个 shortcode + yaml 即可

### 加一首音乐

1. mp3 放进 `static/life/music/<slug>.mp3`（**注意：用英文 / 数字命名，不要有空格和中文**）
2. 封面放进 `static/image/life/music/<slug>.jpg`
3. 在 [`data/music.yaml`](file:///f:/Notes/data/music.yaml) 加一段：
   ```yaml
   - title: "歌名"
     artist: "歌手"
     album: "专辑"
     cover: "/image/life/music/<slug>.jpg"
     src:   "/life/music/<slug>.mp3"
     duration: "4:12"
     mood: "lofi"
     note: "一句话小记"
     links:
       - { label: "apple",   url: "https://music.apple.com/us/album/.../1538284651?i=1538284654" }
       - { label: "spotify", url: "https://open.spotify.com/search/<query>" }
   ```
4. `hugo server` 刷新就能看到

**外链 URL 取值约定（2026-07-20 更新）**：

- **Apple Music**：用 [iTunes Search API](https://itunes.apple.com/search?term=<query>&entity=song&limit=1) 查精确 `trackViewUrl`（点进去直达歌曲页，未登录也能命中）
- **Spotify**：官方 Web API 要 OAuth token 不适合 SSR；当前用 `open.spotify.com/search/<query>` 兜底，登录态能命中搜索结果（未登录态被引导登录）
- **白名单**：只有 `apple` 和 `spotify` 会在页面渲染；yaml 里写其它 label 会被静默忽略（在 [`music-list.html`](file:///f:/Notes/layouts/shortcodes/music-list.html) hard-coded）

### 改 /life/music/ 的版权声明

[`content/life/music/_index.md`](file:///f:/Notes/content/life/music/_index.md) 末尾的 blockquote。当前措辞覆盖：所有权归属 + ≤30s fair use 抗辩 + 全曲走外链 + 下架通道。改时保留"事实正确"原则：

- **不要**写"no audio files are hosted"——30s 试听片段是托管在本服务器的（30s 是 fair use 抗辩，不需要说"没托管"）
- **应该说**"full tracks are not hosted"——全曲确实没有托管

---

## 7. “相关”模块添加内容操作指南

> 本节是「加新内容」的完整 SOP。日常参考够用；更长的示例 / 排错细节看上面的 §2 §4 §8。

### 添加与更新作品（/works/）

卡片、分类与仓库链接统一维护在 `data/projects.yaml`；详情正文与快照来源维护在作品 bundle，避免重复填写展示信息。模板继续使用独立 `archetypes/work.md`。

1. **准备封面图**：放图到 `assets/image/projects/<slug>.png`（推荐 16:9 比例）
2. **编辑 yaml**：在 [data/projects.yaml](file:///f:/Notes/data/projects.yaml) 加一条：

   ```yaml
   - name: "项目名"
     title: "English Subtitle"
     category: project                  # project / demo
     page: "/works/<slug>/"              # 对应 type: work 的内容页
     desc: "衬线斜体描述，1-2 行"
     cover: "image/projects/<slug>.png"
     href: "https://demo.example.com"   # 可空（在线 demo）
     repo: "https://github.com/..."     # 可空（源码）
     tags: [tag1, tag2]                  # 技术栈标签
     date: "2025-11"                     # YYYY-MM
     featured: true                      # 加 FEATURED 角标（可选）
   ```

3. **创建原生作品内容页**：

   ```sh
   # 使用独立 work archetype 创建草稿。
   hugo new content --kind work works/<slug>/index.md
   ```

4. 填写 `title` / `description`，保留 `type: work` / `layout: page`；`date` 是快照创建日期，项目首次提交年月单独填写到作品数据。将 `readmeSource` 填成具体提交的 GitHub README URL，再将 `draft` 改为 false。
5. 适配默认 README：精简重复标题与介绍，保留正文、代码、许可和徽章；正文图片放进 bundle，相对链接按目标改为站内资源或来源提交。语言徽章链接 GitHub 对应版本，关键信息同时保留文字，避免外部徽章失效后空白。
6. 更新时手动比对 GitHub 提交，同步正文、图片、`readmeSource` 和 `lastmod`，首提交与快照创建日期不变；构建时不联网同步。运行临时目录生产构建、`tests/seo_check.py` 与补丁检查，核对目录、图片及链接。

### 添加新资源（/works/resources/）

1. **准备资源文件**：放到 `static/works-resources/<file>.zip`（mp3 / PDF / 字体包…任意格式）
2. **准备封面图**：放到 `static/image/works/resources/<slug>.png`（推荐 16:10）
3. **编辑 yaml**：在 [data/resources.yaml](file:///f:/Notes/data/resources.yaml) 加一条：

   ```yaml
   - name: "资源名"
     title: "English Subtitle"
     desc: "衬线斜体描述"
     cover: "/image/works/resources/<slug>.png"
     file: "/works-resources/<file>.zip"   # 也可以是外链 https://...
     format: "ZIP"                          # 右上角徽章文本
     size: "12 MB"                          # 文件大小（手动写）
     tags: [fonts, typography]
     date: "2025-11"
     source: "https://original.com"         # 可选，原始来源/致谢
   ```

4. **保存后** `hugo server` 刷新即可

### 微调视觉

| 想调什么 | 改哪里 |
|---|---|
| 卡片边框 / 焦点 / 封面缩放 | `assets/css/_06_works-cards.css` 的 `.project-card` 与 `.project-card-cover` |
| 资源卡入场动画时长 / 触发距离 | `assets/css/_06_works-cards.css` 的 `.resource-card[data-aos]` transition + `extend-head.html` 的 IntersectionObserver `rootMargin` |
| 卡片整体间距 / 圆角 / 边框 | [assets/css/_06_works-cards.css](file:///F:/Notes/assets/css/_06_works-cards.css) (projects / resources 共用) |
| 瀑布流列数 | [`_06_works-cards.css`](file:///F:/Notes/assets/css/_06_works-cards.css) 的 `.resources-masonry { column-count: ... }` |
| 加新 Lucide icon | [layouts/partials/cover/icon.html](file:///f:/Notes/layouts/partials/cover/icon.html) 加 `else if` 分支 |

### 通用注意事项

- **资源命名**：用英文 / 数字（不要空格、中文、特殊字符）—— 避免 URL 编码问题
- **文件大小**：手动写明，不会自动算
- **date 格式**：`YYYY-MM`（如 `2026-05`）
- **空数据**：`resources` / `projects` 为空时短代码会显示空态文案（"还没有项目" / "资源还在路上"），不会报错
- **图片加载失败**：shortcode 用 `onerror` 兜底（封面图变淡显示），但建议还是补上正确路径
- **a11y**：用户开启 `prefers-reduced-motion` 时资源卡 reveal 直接显示、不再有位移动画；作品卡片减少动态效果时关闭封面缩放过渡

---

## 8. CSS 模块化踩坑提醒 + 加新文件 SOP

### ⚠️ 踩坑提醒：CSS `@import` 在本项目不工作（最重要！）

**不要在 `custom.css` 里写 `@import url("_*.css")`** —— 这是新接手的人最容易踩的坑。

**原因**：Blowfish 主题的 [themes/blowfish/layouts/partials/head.html](file:///f:/Notes/themes/blowfish/layouts/partials/head.html) 用的是 `resources.Get "css/custom.css"` → 直接 append 到 cssResources，下游 `resources.Concat` 拼接原始字节流，**不会展开 CSS `@import`**。

**结果**：编译通过、bundle 正常生成，但浏览器收到 bundle 后去请求 `/_tokens.css` 等 → 全 404 → 自定义样式全没（封面 `is-cover-page` 失效、princess 紫调出现、卡片布局错乱）。

**当前方案**：项目级 [layouts/partials/head.html](file:///f:/Notes/layouts/partials/head.html) 用 `resources.Match "css/_*.css" + Concat`，**Hugo 编译期合并**，浏览器只请求一次 `main.bundle.css`。

**不要去掉 head.html 的 [lyrumu 改造] 段**——升级 Blowfish 主题时优先 diff `themes/blowfish/layouts/partials/head.html`，把项目级这段保留下来。

### 加新 CSS 文件的 SOP

```bash
# 例：加一个 /about/ 的 timeline 组件
1. 创建 assets/css/_10_timeline.css      # 下一个序号（_01~_09 已用完）
2. 顶部加 header 注释（职责 + 来源 + 加载顺序）
3. 保存即可 —— 不需要改 head.html、不需要改 custom.css
4. hugo server 验证
```

**序号规则**：
- `_01_` ~ `_09_` 已分配给现有模块（详见 §3）
- `_10_` music 暗主题、`_11_` 主题切换动画、`_12_` 自定义光标、`_13_` notes 封面卡 均已占用
- 新文件用下一个两位数 `_14_xxx.css`
- **序号大的在后面加载**（能覆盖前面的）
- 如果新文件依赖前面文件的变量（如 `--accent`），序号必须比被依赖的文件大
- 不要跳号（`_12_` 用完才能用 `_13_`，不能直接跳到 `_20_`）

**是否要拆 `_05_cards.css`**：
当前包含多类卡片（module / vault / article-link / life / music-list / file-tree / section-rule），review 价值仍可接受。**只在行数超过 1500 或某个子模块独立维护时才拆**，届时建议按"使用场景"再拆：`cards-list.css`（列表型） + `cards-grid.css`（瀑布流） + `shortcodes.css`（file-tree / section-rule 这种工具型）。

### 加新 CSS 模块的反模式（不要这样做）

❌ 在 `custom.css` 里加 `@import url("_10_xxx.css")` → 触发上面的踩坑  
❌ 直接编辑 `themes/blowfish/.../*.css` → 升级主题被覆盖  
❌ 把新样式塞进 `custom.css.bak.v2` → 备份文件不参与构建  
❌ 不加 `_NN_` 前缀（如 `_timeline.css`）→ `resources.Match "css/_*.css"` 匹配不上，文件不会被加载

### 紧急回滚 CSS 拆分

如果新拆的文件出问题想回滚：

```bash
cd f:\Notes
cp assets/css/custom.css.bak.v2 assets/css/_99_all.css   # 复制原文件作为最后加载的"全量兜底"
# head.html 不动（resources.Match 自动按字典序加载 _99 在最末）
# hugo server 验证 → 自定义样式按原版生效
```

回滚后即可定位是新文件的问题还是拆分本身的问题。

## 6. 前端资源与主题维护边界（2026-10-01）

- `head.html` 的 `main.bundle` 保留共享样式；`_08_cover.css`、`_16_cover-scroll.css` 合为仅首页加载的 `cover.bundle`，`_10_music-darkside.css` 仅在使用 `music-list` 的页面加载。顺序为共享样式后加载页面样式；新共享规则不要写入这三个页面文件。
- `_09_about.css` 仍包含首页也使用的 `site-stats` 和共享联系组件，不按文件名直接从其他页面移除；Splitting 基础和 `cover-fade` 关键帧放在共享 `_04_hero.css`。
- `extend-head.html` 按 Site 缓存，只承载共享逻辑；页面级库放在 `extend-head-uncached.html`：Splitting 给栏目头部 / `page-hero`，Works 分类脚本仅给 `projects-list`，镜头只给首页。作品卡片已不加载倾斜库。
- 首页音乐层视差只读取原生滚动进度，搜索浮层保留原生滚动；不锁根元素滚动，不拦截滚轮或触屏。封面仅约束超出的装饰，近期内容与页脚保持文档流。不要在限宽 `body` 上设置 overflow 裁剪，否则宽屏全屏封面会被截断。About 在 480px 以下纵排，页脚 RSS 使用明确的 SVG 尺寸，不依赖主题未编译的工具类。

### 版本与升级核对

当前本地验证版本：Hugo **0.164.0 extended**；主题 `package.json` 为 **2.103.0**，`config.toml` 声明 Hugo **0.158.0–0.161.1 extended**。构建可通过但兼容警告仍存在；这不等于主题官方支持 0.164.0。本次未升级、降级或修改 Pages 环境。部署版本需在 Cloudflare 控制台另行核实。

主题是随仓库跟踪的普通目录，不是 Git submodule。以仓库首版 `4d9b3a6` 为对照，之后的直接定制有两处（不是对官方发行包的完整差异审计）：

| 主题内文件 | 定制 / 升级注意点 |
|---|---|
| `themes/blowfish/layouts/_default/baseof.html` | 首页 class、版心、光标；当前由项目 `layouts/_default/baseof.html` 覆写，维护以后者为准 |
| `themes/blowfish/layouts/partials/article-meta/basic.html` | 同名 category/tag 的可理解标签；仍实际使用，升级必须保留或迁到同路径项目 partial |

升级时另行比对项目 `layouts/` 的覆写，优先检查 `head`、`vendor`、`schema`、`baseof`、`page.html`、列表/卡片、图片、分享和 header/footer。不要用主题文件覆盖项目定制，也不要为新工具类全量重编译主题依赖。

验证入口：`node --test tests/cover-scroll.test.cjs`、生产构建、`python3 -B tests/seo_check.py <生成目录>`、`git diff --check`。镜头测试从忽略规则中单独放行，随源码保留；浏览器仍需检查搜索滚动、四档窄屏、深色与减少动态效果，线上服务和部署验证单独进行。
