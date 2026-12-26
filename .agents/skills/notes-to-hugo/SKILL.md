---
name: notes-to-hugo
description: 将指定 Obsidian 笔记迁移或整理为 Hugo 文章；保留原意，优化网页编排，并制作站点风格的卡片配图。源文件只读，不执行 Git 发布。
---

# Notes to Hugo

把用户指定的 Notes 笔记整理为适合本站阅读的 Hugo 文章；也可只更新已有文章或补卡片图。

## 优先级与边界

- **内容保真**：保留原文的措辞、观点、信息、例子、命令、提示词、叙述顺序、第一人称和个人语气。可调整标题、列表、表格、步骤或图注，但不改变原意、不遗漏信息，也不为“完整”补写观点、教程、风险段落、开场或总结。仅对明确错字、重复粘贴、代码块换行损坏、难懂指代或必要前提作最小修正；拿不准就保留并在交付时指出。
- **只读与范围**：`/Users/lyrumu/project/Notes` 全目录只读。仅写目标文章包 `content/notes/<name>/`、对应卡片图 `assets/image/notes/` 及 `data/notes.yaml` 中该文章的映射；保护现有 WIP，不 `git add`/commit/push/部署或启动长期 Hugo server。

## 读取与前置确认

- **完整迁移**：先查 `git status --short`，完整读原稿、`archetypes/notes.md`、`content/notes/_index.md` 及 2–4 篇相近已有文章学习排版节奏。未点名源文件、匹配多个文件或无法确认目标目录时先问。
- **动手前一次性确认三项**（若作者未提前指定）：`categories`（必选且仅选一项：`tutorials` / `share-resources` / `engineering-practice`，附建议）、`tags`（默认留空，通常 0–2 个）、封面核心元素与形式（原版 Logo 合成或插画生成）。
- **已有文章更新 / 仅补图**：更新正文时合并站点侧人工改动，不整篇覆盖；仅补图时只读目标文章及卡片链路。

## 网站化编排与读者视角

- 正文不重复页面标题；主要章节用 `##`，并列方法/阶段用 `###`，确有下一级才用 `####`。至少两个稳定字段的短信息优先用表格；有先后关系用有序列表，否则用无序列表。
- 终端命令用带语言标记的围栏代码块，可复制 prompt 用 `text` 围栏；行内代码只放简短术语/参数。版本范围、必要前提或注意紧邻相关内容用引用块。
- 图片放在对应说明或步骤之后并写准确 `alt`；连续图片逐张说明。仅在主要章节转换时用独立一行 `***`。若成稿除 front matter、链接和空行外几乎未变，视为迁移未完成。
- 面向首次到访读者：不写“原笔记记下了”“按你的要求”等交付口吻，不把整理行为写成作者经历；待办与疑点放在交付回复。
- 网页剪藏/AI 原始材料：可去导航/广告等噪音，保留来源署名与原稿时间语境，不把第三方内容冒充原创。

## 目标、图片与卡片配图

- **目录与创建**：目录名沿用用户指定或源文件名去 `.md`（仅连续空格改 `-`，保留 Unicode）。新文章用 `hugo new content "notes/<name>/index.md" --kind notes` 创建（不用 `--force`）；更新文章保留原 `date`，有实质更新才启用 `showDateUpdated`。
- **正文附件**：只复制正文引用的本地附件到目标包 `image/`；将 `![[...]]` 改为带准确 `alt` 的相对 Markdown 链接，默认截图名与不规范文件名统一重命名为语义化 kebab-case 英文名。检查副本尺寸与隐私信息：含个人 IP/邮箱/主机名时仅在副本打码；竖长图或超大截图注意展示比例与体积，必要时压缩副本（保持点击放大清晰）。远程图片不自动下载，必要时先问。
- **卡片配图（默认必做）**：先读 `layouts/partials/article-link/card.html`、`assets/css/_13_notes-card.css`、`data/notes.yaml` 并查看 2–3 张近期配图。做到遮住标题也能一眼识别主题与关键对象，避免通用抽象图标；保持与暖米白底色协调，优先使用原版官方 Logo（可从 `/Applications/*.app/Contents/Resources/*.icns` 提取或官方来源获取），默认无文字/字母/伪代码。主体放 16:9 中央安全区并缩至卡片尺寸核验居中裁切；落盘 `assets/image/notes/<name>.<ext>`（无 `-v2`/`-v3` 后缀）并在 `data/notes.yaml` 添加唯一映射。

## 完成检查与交付

1. 完整迁移时核对源 Markdown 与引用附件 SHA-256 未变，逐段核对无漏写/擅改。
2. 运行仓库校验、生产构建与 SEO 回归（本机 `hugo` 若不在默认 `PATH` 用 `/opt/homebrew/bin/hugo`）：
   - `python3 -B tests/repo_lint.py`
   - `hugo --minify --themesDir themes --theme blowfish --config hugo.toml --destination /tmp/lyrumu-seo-check --cacheDir /tmp/lyrumu-seo-cache --cleanDestinationDir`
   - `python3 -B tests/seo_check.py /tmp/lyrumu-seo-check`
   - `git diff --check`
3. 检查 `/tmp/lyrumu-seo-check/notes/index.html` 中新卡片命中 WebP `srcset` 与 `data-lqip="1"`。交付时简报目标文件、复制附件、卡片图与构图、非排版改动理由、源文件未变证明及验证结果，明确未做 Git 发布。
