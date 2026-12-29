# 澄光编辑台 Clarity Editorial

基于 JquanUI 4.75（CDN `Core.min`）的内容编辑台实例：既是「中性冷淡风博客 / 编辑后台」的 UI 主题，也是 JquanUI 原子引擎与组件的能力检验场。

设计基准来自 `design-references/articles-reference.png` 与 `blog-reference.png`，关键词：留白、摄影内容、编辑感、低对比、天蓝强调色。界面默认中文，可一键切英文，双主题（浅色 / 深色）。

## 页面（18）

| 分组 | 页面 |
| --- | --- |
| 编辑 Editorial | `dashboard.html`、`articles.html`、`blog.html`、`content.html`、`editor.html`、`article-detail.html` |
| 素材库 Library | `media-library.html`、`author-list.html`、`author-detail.html`、`taxonomy.html` |
| 社区 Community | `comments.html`、`subscribers.html` |
| 账户 Account | `profile.html`、`settings.html`、`login.html`、`signup.html` |
| 其他 | `search.html`、`404.html` |

侧栏与头部由 `scripts/clarity-chrome.cjs` 单独定义（`GROUPS` + `PAGE_GROUP`），不许各页各写一套：改导航只改这一处，再跑 `node scripts/sync-clarity-chrome.cjs`。

## 目录

```
design-system/tokens/clarity-jquan.config.js   浏览器运行时主题（颜色、shortcut、深色档）
design-system/tokens/clarity-theme.css         原子类表达不了的部分（深色映射、开关、动画）
scripts/clarity-chrome.cjs                     侧栏/头部唯一来源
scripts/clarity-preferences.js                 语言 + 主题：词条表、短语模板、偏好持久化
scripts/clarity-interactions.js                导航 flyout、图片淡入、reveal、筛选、批量、素材选取
scripts/build-clarity-pages.cjs                生成受管的 11 页
scripts/sync-clarity-chrome.cjs                刷新既有页的侧栏/头部
scripts/sync-clarity-head.cjs                  统一 18 页的 head 脚本链与 use 顺序
scripts/sync-extractor-config.cjs              从运行时配置生成 jquan.config.cjs（提取器/doctor 用）
scripts/verify-clarity-pages.cjs               静态闸门（44 项）
scripts/generate-meta.cjs                      注入 18 页 description / canonical / og / twitter / theme-color / icon / JSON-LD（幂等，已挂 build 末尾）
scripts/generate-seo-assets.cjs                产出 sitemap.xml / robots.txt / site.webmanifest（幂等，已挂 build 末尾）
scripts/enhance-image-size.cjs                 读图片真实像素给 `<img>` 补 width/height 防 CLS（幂等，已挂 build 末尾）
scripts/enhance-card-tables.cjs                补窄屏卡片表标记（幂等，已挂 build 末尾）
scripts/audit-clarity-quality.cjs              质量体检：title/description/og/inline style/`<style>`/alt/lazy/aria/空状态
scripts/shot-focus-ring.cjs                    发真实 Tab 键触发 :focus-visible 并截图（CDP 9350）
scripts/sweep-dark.cjs                         一个 CDP 会话遍历 18 页深色截图 + 计算色回报（CDP 9350）
scripts/extract-clarity-copy.cjs               抽取页面文案，输出 verification/clarity-copy.json
```

## 硬约束

- 页面使用全屏 `ce-stage` / `ce-screen` canvas，主内容在 `.ce-content` 内部滚动。
- 主题配置必须在 core 之前加载，且带 `?v=` 版本号（改主题不换版本号会被浏览器缓存吃掉）。
- **页面不写 page-level `<style>`，不写 inline `style=""`**：样式只能来自原子类、shortcut 或 `clarity-theme.css`。
- 语义档优先：`text-[13px]` → `text-sm`、`text-[16px]` → `text-md`、`text-[10px]` → `text-xs`、`leading-[1.6]` → `leading-relaxed`、`rounded-[6px]` → `rounded-md`，只有引擎没有对应档位时才写 `[]` 任意值。
- 组件用 `dist/components`，但 **popover / select 依赖 `overlayManager`**：缺它 `JquanUI.use()` 抛错被吞、组件静默不挂载（页面只剩原生控件）。head 里 overlay 必须排在两个组件之前，且 `use()` 放在 `DOMContentLoaded` 里逐个 try。
- 图片必须本地（`assets/articles/*.jpg`），**一页都不许引外链图**（断网/被墙就开天窗）：`img:no-remote-src` 闸门守着。首屏大图不加 `loading="lazy"`，其余补 `loading="lazy" decoding="async"`。
- head 的整块元信息由 `scripts/generate-meta.cjs` 写进 `<!-- ce:meta:start -->` … `<!-- ce:meta:end -->`：`description` / `canonical` / 双 `theme-color` / `icon` / `manifest` / `og` / `twitter` / JSON-LD（英文，与静态 title 同语言 —— 爬虫不执行 JS，页面源码本身就是英文）。**别手改这一块**，改文案去映射表；重建会整块覆盖。
- `<img>` 的 `width` / `height` 由 `scripts/enhance-image-size.cjs` 读真实像素补，**别手写**，重建会重来一遍。
- 键盘焦点环在 `clarity-theme.css`，用 `:where(...)` 零特异性写（`:where(a, button, summary, input, select, textarea, [tabindex]):focus-visible`），不压组件自己的焦点样式。注意程序化 `focus()` 不触发 `:focus-visible`，要验只能用真实键盘事件（`scripts/shot-focus-ring.cjs`）。

## 检索与站点外壳

- 结构化数据每页一个 `@graph`：全站 `WebSite`（dashboard 额外带 `SearchAction`）、非首页 `BreadcrumbList`（Home → 栏目 → 当前页）、`article-detail` 再加 `BlogPosting`。
- `sitemap.xml`（18 条，`lastmod` 取页面 mtime，dashboard priority 1.0 / article 0.8）、`robots.txt`、`site.webmanifest` 由 `scripts/generate-seo-assets.cjs` 生成，已挂 build 末尾。
- 图形资产：`assets/brand/favicon.svg`；manifest 的 `start_url` 是相对自身位置的 `./pages/dashboard.html`，`theme_color` 与页面 canvas 一致（`#F7F9FC`）。
- 上线换域名：`$env:CLARITY_ORIGIN="https://your-domain.com"; node scripts/generate-meta.cjs; node scripts/generate-seo-assets.cjs`（部署到域名根时再加 `$env:CLARITY_BASE=""`）。`robots.txt` 与 `sitemap.xml` 要落在**域名根**，项目里的这份是构建产物。

## 双语与主题

- 机制：`textMap` 整节点词条 + `phraseTemplates` 占位符模板 + 正则（日期、相对时间、计数）+ `phrasePairs` 句内短语。
- 中文值必须唯一，否则 `reverseMap` 会串味、切回英文时还原成错误的 key。`verify-clarity-pages.cjs` 的 `i18n:unique-zh-values` 会拦住这类问题。
- 数字位置与中文语序冲突的文案（`3 edited this week`、`+124 this month`、`Showing 6 of 24`）不要靠词条，写成 `data-ce-phrase` + `data-n` 模板。
- 数据层不翻译：slug、标签、分类名、作者名、邮箱、文章标题等内容文本，加 `data-ce-raw` 让翻译器跳过子树。
- 深色不靠覆盖：`theme.extend.colors` 在 4.75 只吃字符串色（写成 `{light,dark}` 对象会让 `bg-*` 解析失败变透明），深色一律用 `dark:` 变体 + `clarity-theme.css` 兜底，不写 `!important` 覆盖层。
- 组件自带的英文文案（select 的 `Search...`、`Select option`）i18n 词条扫不到，由 `clarity-preferences.js` 的 `applySelectCopy()` 在 `applyLocale` 与 MutationObserver 两处补齐（面板是懒创建的，只在 applyLocale 补会漏）。
- 组件视觉与主题对齐放 `clarity-theme.css`：组件样式运行时注入到 head 末尾，必须用比它更高特异性的选择器（如 `[jq-select-wrap] > [jq-select-trigger]`）压过去，而不是 `!important`。

## 编辑器与打印

- 编辑器工具条（`data-ce-tools` 内 5 个 `[data-ce-cmd]`）是真的能改正文：按钮 `mousedown` 先 `preventDefault()` 防止 contenteditable 失焦丢选区，`selectionchange` 持续存 `cloneRange`，执行前还原。
- 插图不要用 `range.insertNode`：会把光标所在段落劈成两段。改为插到光标所在块级祖先之后，生成 `<figure><img loading="lazy"><figcaption>`。
- 打印只出正文：`@media print` 隐藏 `.ce-sidebar` / `.ce-header` / `.ce-preferences` / `[data-ce-tools]` / `[data-ce-print-hide]` / `[jq-select-wrap]`；列表页另加：`.overflow-x-auto` 取消滚动（否则滚动条会被画成灰杠）、`table` 撑满纸宽、`thead` 每页重复、`th/td:has(input|button|[jq-select-wrap])` 与 `[jq-pagination]` 不印。编辑页的右侧设置列与顶部动作区标了 `data-ce-print-hide`。
- `defaultLocale` 必须是 `zh-CN`：新访客没有 localStorage，写到 `en-US` 会让第一眼就是英文。静态闸门 `i18n:default-locale-zh` 守住这条。
- core 兜底脚本里的结束标签必须写成 `<\/script>`（inline script 里写裸 `</script>` 会让脚本提前闭合：兜底失效 + 泄漏的 `');` 变成页面左上角的文字）。`core:fallback-escaped` 闸门守着 18 页。

- 台账（`content` / `dashboard` / `subscribers` / `taxonomy`）在 767px 以下由 CSS 变成卡片：表格标 `data-ce-card-table`，每个数据单元格前有 `<span class="ce-cell-label">列名</span>`。列名用真实文本节点而不是 `data-label` + `attr()`，否则 i18n 翻不到英文态会显示中文。标记由 `scripts/enhance-card-tables.cjs` 补，已挂在 build 末尾，**别手改这四页的表格结构**（重建会覆盖）。标题右侧的 28px 只给带勾选框的行留（`tr:has(input[type="checkbox"])`）。
- 深色下组件（分页、select 面板）不走 class，改不动就用属性钩子在 `clarity-theme.css` 覆盖：`html.dark [jq-select-option]` / `[data-active="true"]` / `[jq-select-check]`，分页则靠 slate 档位映射（`.text-slate-700` 等）。改完用 `node scripts/sweep-dark.cjs` 复核 —— 注意同步加 `dark` 类后立刻读计算样式拿到的是旧值，要等一帧。
- 素材库（`media-library.html`）的文件名/分组写在 build 脚本的 `ASSET_META`，体积用 `fs.statSync` 读真实字节，**新增素材只需把文件丢进 `assets/articles/` 并加一行**。

## 验证

```bash
cd "D:\OneDrive\Documents\web\JquanUI V3.2"
python -m http.server 5181            # 站点根必须是仓库根，页面用 ../../../ 引 dist
cd projects/clarity-editorial
node scripts/verify-clarity-pages.cjs # 静态闸门，当前 44/44
```

打印、键盘与深色的核对工具（都要先有一个 `--remote-debugging-port=9350` 的 Edge）：

```bash
node scripts/probe-print-media.cjs "http://127.0.0.1:5181/projects/clarity-editorial/pages/content.html"
node scripts/capture-print-shot.cjs  "http://127.0.0.1:5181/projects/clarity-editorial/pages/content.html" out.png 794
node scripts/shot-focus-ring.cjs     "http://127.0.0.1:5181/projects/clarity-editorial/pages/content.html" out.png 4
node scripts/sweep-dark.cjs          # 18 页深色截图 → verification/dark-<page>.png
```

运行时探针（组件是否真挂载）与截图见 `GATES.md`，证据图在 `verification/`。
