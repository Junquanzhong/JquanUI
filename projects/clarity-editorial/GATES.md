# Gates: Clarity Editorial

OWNS: projects/clarity-editorial/**, scripts/verify-clarity-pages.cjs

Scope: build and verify the second JquanUI editorial-style instance（18 页，默认中文 + 英文切换，浅色 / 深色双主题）。

## 静态闸门

- [x] G1: 18 页结构、原子化约束、脚本顺序一次跑完
  CHECK: `node scripts/verify-clarity-pages.cjs`
  EXPECT: `33/33 checks passed`，退出码 0
  EVIDENCE: 页面清单 18/18、无 inline style（0）、无 `<style>`（0）、core 全为 `JquanUI@Core.min.js` 4.75（18/18）、`overlayManager` 排在 `popover` 之前（18/18）、`use()` 均在 `DOMContentLoaded` 内（18/18）、引用的组件文件全部存在、`data-ce-phrase` 键全部能解析、中文值无重复（304 条词条）。

- [x] G2: 提取器能解析页面类名
  CHECK: `node ../../dist/cli/jquan-extract.cjs --doctor --input pages --config jquan.config.cjs --json`
  EXPECT: `unresolvedClassCount` ≤ 4，且剩余项必须全是主题自定义类（`ce-*`），不能出现原子类缺失
  CWD: projects/clarity-editorial
  EVIDENCE: 从 22 降到 2。根因是 `jquan.config.cjs`（提取器用）长期手抄一份 shortcut 表，与运行时 `clarity-jquan.config.js` 漂移，本轮新增的 27 个 `ce-*` shortcut 与 `success-deep`/`warm-deep` 没同步进去。已改为由 `scripts/sync-extractor-config.cjs` 从运行时配置生成（68 shortcuts / 13 colors），此后不再手改。
  当前 4 项已用 `--report` 取到实名：`ce-cell-label`（卡片表列名）、`ce-tool`（编辑器工具条）、`ce-switch` / `ce-switch-knob`（开关）。它们是 `clarity-theme.css` 里的自定义组件类，本来就不该由原子引擎解析 —— 属于统计噪音，不是样式缺失。要拿到实名必须走 `--report <file>` 读 `unresolvedClasses`，`--json` 的顶层输出不带这个数组。
  NOTE: 运行时另用 `JquanUI.checkClasses()` 复核过页面全部类名，未解析项全部是 `ph*` 图标（Phosphor，非工具类）与上述标记类。

- [x] G3: 项目 JS 全部通过语法检查
  CHECK: `node scripts/verify-clarity-scripts.cjs`
  EXPECT: `clarity script verification passed`

## 运行时闸门（组件是否真的挂载）

4.75 的组件用 `api.addBehaviors({ selector })` 在 `JquanUI.use()` 时注册，而 `requires` 缺失会抛错并被吞掉 —— 页面看起来"有控件"，其实只是一个原生元素。因此每类组件都必须用 DOM 证据确认，而不是看页面长得像。

- [x] G4: select 与 pagination 真的挂载
  EVIDENCE: `content.html` 实测 `[jq-select-wrap]`=2、原生 `select` 计算样式 `display:none`、`[jq-pagination] button`=11、分页文案 `共 64 条 / 上一页 / 8 条/页 / 跳至`。`articles`/`subscribers` 分页分别为 8 与 9 个按钮。
  NOTE: 修此问题的关键两步是「补 `overlayManager.js` 且排在最前」和「`use()` 放进 `DOMContentLoaded`」。

- [x] G5: tabs 真的切换面板
  EVIDENCE: `comments.html` 4 tab / 4 panel，点击第 3 个 tab 后可见 panel 从索引 0 切到索引 3；面板按状态拆分，条数 6 / 3 / 2 / 1。

- [x] G6: 中文态无肉眼可见英文残留（界面层）
  EVIDENCE: 逐页走查 `dashboard` / `content` / `editor` / `comments` / `taxonomy` / `subscribers` / `settings` / `search` / `author-list` / `media-library` / `404`，残留仅剩数据层（作者名、邮箱、评论正文、文章标题、slug、标签、时区）—— 这些用 `data-ce-raw` 显式排除。证据图 `verification/z*-zh.png`。

- [x] G7: 双主题 token 正确
  EVIDENCE: 浅色 `bodyBg=rgb(247,249,252)`、面板 `#FFFFFF`；深色 `bodyBg=rgb(14,22,30)`、侧栏/面板 `rgb(23,35,49)`、标题 `rgb(238,244,250)`。深色由 `dark:` 变体 + `clarity-theme.css` 承担，无 `!important` 覆盖层。

- [x] G8: 18 页在 390 窄屏均无横向溢出
  EVIDENCE: 18/18 页实测 `documentElement.scrollWidth = 390`、`.ce-content` 与 `.ce-header` 宽度均为 390（此前是 722：`.ce-workspace` 只声明了 `grid-rows`，隐式列被内容顶开，补 `grid-cols-[minmax(0,1fr)]` 后收敛）。头部用户名在窄屏隐藏，只留头像与偏好开关。逐页证据 `verification/m6-<page>-390.png`（404 / article-detail / articles / author-detail / author-list / blog / comments / editor / login / profile / search / settings / signup + 早前 m5 三页）。

- [x] G9: 表单控件与下拉组件视觉同源
  EVIDENCE: select 组件自带 14px 圆角，与主题「方角编辑感」（`.ce-button` 0px、`.ce-input` 4px）冲突；已在 `clarity-theme.css` 用 `[jq-select-wrap] > [jq-select-trigger]`（(0,2,0) 特异性压过组件运行时注入的 `button[jq-select-trigger]`，无需 `!important`）统一为 4px，面板 6px、搜索框与选项 4px。实测 `triggerR=4px inputR=4px panelR=6px`。
  ALSO: 组件内部写死的英文占位（`Search...` / `Select option`）i18n 词条扫不到，已在 `clarity-preferences.js` 加 `applySelectCopy()`（applyLocale 与 MutationObserver 各调一次，覆盖面板懒创建），实测中文态 `search.placeholder = 搜索…`。证据 `verification/n8-settings-select-open-zh.png`、`n6-login-light-zh.png`。

- [x] G10: 原子一致性与数据层边界
  EVIDENCE: `text-[11px]`（18 处）+ `text-[10px]`（4 处）全部收敛为 `text-xs`，复查扫描 `text-[NNpx]` 计数为 0；`dark:text-[#EEF4FA]` 13 处删除（`html.dark .text-ink` 已兜底，页面里属重复声明）；18 页 `<html lang>` 由 `en` 改为 `zh-CN`（此前与默认中文不符，导致中文标题的字距规则 `html:lang(zh-CN)` 首屏不生效）；素材库 14 张素材卡加 `data-ce-raw`，此前名称中英混排（部分词条被翻译、`White ribs` 因无词条留英文）。证据 `verification/p3-media-library-raw.png`。

## 编辑器与交付形态

- [x] G11: 编辑器工具条是真的能改正文，不是装饰
  EVIDENCE: 5 个按钮（加粗 / 斜体 / 引用 / 链接 / 插图）由 `initEditorTools()` 接 `execCommand`。三个真实坑都已解决：① 点按钮会让 contenteditable 失焦丢选区 → `mousedown` 先 `preventDefault()`，并用 `selectionchange` 持续存 `cloneRange`，执行前还原；② 首版用 `range.insertNode` 插图把段落劈成两段 → 改为插到光标所在块级祖先之后（实测 `pBefore=3 pAfter=3`，`figNext=P`）；③ `queryCommandState` 判断不稳 → 补 `ancestorMatches(['B','STRONG'])` / `['I','EM']` / `['BLOCKQUOTE']` 兜底，按钮 `data-active=true` 有高亮底色。空选区点链接给中文 toast「先选中要加链接的文字」。证据 `verification/q4-editor-tools.png`（不劈段）、`q5-editor-quote.png`（引用竖线 + 加粗高亮）。

- [x] G12: 打印只出正文
  CHECK: Edge `--headless=new --print-to-pdf`，读第 1 页
  EXPECT: 内容页只留标题 + 正文卡片；列表页只留标题 + 台账；侧栏 / 头部 / 偏好条 / 工具条 / 设置列 / 动作按钮 / 筛选条 / 批量条 / 分页 / 复选框列 / 操作列 / 表单控件一律不进纸
  EVIDENCE: `verification/print-editor.pdf`（34,889 B）、`verification/print-content.pdf`（95,169 B）。
  DETAIL: 第一版印出了设置卡的 select（连 × 与 caret 都被打印），因此给动作区与设置列加 `data-ce-print-hide`，并与 `[jq-select-wrap]` 一起 `display:none`。列表页更麻烦：滚动条会被画成一条灰杠、筛选行与分页把表头挤下去、复选框列留白 —— 统一在 `@media print` 里处理：`.overflow-x-auto{overflow:visible}`、`table{width:100%;min-width:0;font-size:11px}`、`thead{display:table-header-group}`、`th/td:has(input|button|[jq-select-wrap]){display:none}`、`[jq-pagination]` 与页面级 `.ce-button` 隐藏。`@page margin:18mm 16mm`，卡片 `break-inside:avoid`。
  NOTE: 这份 PDF 顺带暴露了一个真实 bug —— 首次打印是**英文**，因为 `defaultLocale` 写的是 `en-US`，新访客（无 localStorage）第一眼就是英文。已改为 `zh-CN` 并加静态闸门 `i18n:default-locale-zh` 守住。

- [x] G13: core 走 CDN 但不会裸奔
  EVIDENCE: 曾有一次截图整页无样式（原子类全丢），复测 `Invoke-WebRequest unpkg` 返回 200 —— 是 CDN 瞬时不可达，不是代码问题。加固：保留 CDN 为主，core 标签后追加 `window.JquanUI||document.write('<script src="../../../dist/core/JquanUI@Core.min.js"><\/script>')`。静态闸门 `core:local-fallback` 断言 18/18 页都带这行。

- [x] G14: 兜底脚本的结束标签必须转义（否则兜底是死的）
  EVIDENCE: G13 的加固本身写错过一次：inline script 里写成裸 `</script>` 会让 HTML 解析器**提前闭合**这段脚本 —— ① 兜底代码变成 `window.JquanUI||document.write('<script src="...">`，语法错误，CDN 真挂掉时根本救不了场；② 残留的 `');` 变成文本节点，被渲染在页面左上角（就是这个项目里那个莫名的小括号，打印件上也在）。
  FIX: 三处都要 `<\/script>` —— 页面 HTML、`build-clarity-pages.cjs` 的模板字符串（JS 里 `"\/"` 会被求值成 `/`，所以模板里必须写 `\\/`）、一次性批改脚本。
  CHECK: `core:fallback-escaped`（`verify-clarity-pages.cjs`）断言 18/18 页写的是 `<\/script>`，不再只看"有没有这行"。
  VERIFY: 用 CDP `Emulation.setEmulatedMedia({media:'print'})` + `document.body.childNodes` 确认 body 首节点不再是 `');` 文本；`scripts/probe-print-media.cjs`、`scripts/capture-print-shot.cjs` 就是为这类核对留下的工具。

- [x] G15: 台账在 390 变成卡片，桌面与打印都不受影响
  EVIDENCE: `content`（8 列 / 8 行）与 `dashboard`（5 列 / 4 行）两张表加 `data-ce-card-table`，每个数据单元格前插一个 `.ce-cell-label` 列名。窄屏探针：`tr display=block`、`thead display=none`、卡片 `border-top=1px`、`scrollWidth=390`、`labels=20`（dashboard）。视觉 `verification/s1-content-390.png`、`s6-dashboard-table-390.png`。
  DETAIL: 不复制第二套 DOM —— 卡片由 CSS 生成（`@media screen and (max-width:767px)`）：`tr` 变卡片、`td` 变「列名 + 值」两栏、勾选框绝对定位到右上角、操作列（`th` 内是 `sr-only` 文本的那列）做成底部工具条。列名用真实文本节点而不是 `data-label` + `attr()`，因为 `attr()` 的内容进不了 i18n 的 textMap，英文态会显示中文列名。
  NO-REGRESSION: 桌面 1440 截图与改动前逐像素同尺寸（`s3-content-1440.png` 与 `r2-content-1440.png` 同为 71,595 B）；打印件重新生成仍为 95,169 B —— 卡片规则限定 `screen`，`print` 媒体走 G12 的表格规则，`.ce-cell-label` 在打印里 `display:none`。
  BUILD: 标记由 `scripts/enhance-card-tables.cjs` 补，已挂在 `build-clarity-pages.cjs` 末尾（幂等：已有 `data-ce-card-table` 就跳过），所以重建不会丢。
  EXTEND: 后来把 `subscribers`（Email/Source/Joined/Status，无勾选框、无操作列）与 `taxonomy`（Name/Slug/Posts + `sr-only` 操作列）也纳入，`PAGES` 从 2 页扩到 4 页。顺手修掉一个只对勾选框成立的假设：标题原本无条件 `padding-right: 28px`，那是给右上角勾选框留位；改成 `tbody tr:has(input[type="checkbox"])` 才留，否则这两页标题右侧会多一条无用的 28px 空白。视觉 `verification/s7-subscribers-390.png`、`s8-taxonomy-390.png`。

- [x] G16: 一页都不许靠外网图，元信息得自己带
  EVIDENCE: 质量体检发现三处硬缺口 —— ① `description` 18 页全缺、`og` 全站没有（分享卡与收录都是空白）；② 12 处 Unsplash 外链图（blog 5 / author-detail 4 / article-detail 2 / login 1），断网或被墙就开天窗，而且违反项目自己"不引外链占位图"的约束；③ 图片 `loading="lazy"` 只覆盖了一部分。
  FIX: 11 张外链图下载进 `assets/articles/`（按内容自动判 webp/jpeg 扩展名）并替换引用；`scripts/generate-meta.cjs` 按 18 页映射表注入 `description` + `og:type/site_name/title/description` + `twitter:card`（英文，与静态 title 同语言，因为爬虫不执行 JS，页面源码本身就是英文）；lazy 按位置补，首屏大图（`absolute inset-0 h-full w-full`、`ce-aspect-16-7`、`mt-10 ce-aspect-16-9`）豁免。
  CHECK: `meta:description-og`（18/18 页）、`img:no-remote-src`（0 页仍有外链图）。`node scripts/audit-clarity-quality.cjs` 可随时复检。
  VERIFY: `verification/t1-blog-local-images.png` —— blog 的 5 张图全部本地渲染。

- [x] G17: 键盘用户必须看得见自己在哪
  EVIDENCE: `:focus-visible` 在全站几乎不存在（`theme.css` 只有 `.ce-prose:focus` 一条），纯键盘走一遍页面，焦点位置完全不可见。
  FIX: `theme.css` 加 `:where(a, button, summary, input, select, textarea, [tabindex]):focus-visible` —— 零特异性，不会压掉组件自己写的焦点样式；浅色 `#4A9BFF`、深色 `#8CC2FF`，`2px` outline + `2px` offset。
  CHECK: `a11y:focus-visible`。
  VERIFY: 程序化 `focus()` 和 `focus({focusVisible:true})` **都不会**触发 `:focus-visible`（实测 `fv:false`、outline 透明），所以必须发真实键盘事件：`scripts/shot-focus-ring.cjs` 走 CDP `Input.dispatchKeyEvent` 连按 Tab，探针实测 `focusVisible:true`、`outline solid 2px rgb(74,155,255)`、`offset 2px`，截图 `verification/t2-focus-ring.png`（焦点环落在侧栏「文章」菜单项上，二级菜单也随之展开 —— 键盘可达性顺带验证）。

- [x] G18: 站点外壳与检索资产不是"正文写完再说"的收尾件
  EVIDENCE: 18 页做完仍是无 `canonical`、无结构化数据、无 `robots.txt`/`sitemap.xml`、无 favicon、无 manifest —— 分享卡片能看，但收录侧和"装到桌面"侧基本是裸的。
  FIX: ① `assets/brand/favicon.svg`（渐变蓝底 + 三条不等长排线，呼应编辑台，单文件不受暗色影响）；② `scripts/generate-meta.cjs` 扩成整块 `ce:meta` 标记块：`description` + `canonical` + 双 `theme-color`（浅 `#F7F9FC` / 深 `#0E161E`，走 `prefers-color-scheme`）+ `icon` + `manifest` + `og`/`twitter` + JSON-LD；③ `scripts/generate-seo-assets.cjs` 产出 `sitemap.xml`（18 条、`lastmod` 取文件 mtime、dashboard 1.0 / article 0.8）、`robots.txt`、`site.webmanifest`。
  DETAIL: JSON-LD 每页一个 `@graph`：全站 `WebSite`（dashboard 额外带 `SearchAction` → `search.html?q={search_term_string}`），非首页加 `BreadcrumbList`（Home → 栏目 → 当前页，栏目取侧栏一级分组），`article-detail` 再加 `BlogPosting`（含 `wordCount`、`timeRequired`、`author`、`publisher`）。`start_url` 用相对 manifest 自身位置的 `./pages/dashboard.html`，不拼部署前缀。
  CHECK: `meta:canonical`、`meta:json-ld`（18/18 且 JSON 可解析、`@graph` 非空）、`meta:icon-manifest`、`seo:site-assets`、`seo:sitemap-covers-pages`。
  DEPLOY: 域名与路径由 `$env:CLARITY_ORIGIN` / `$env:CLARITY_BASE` 覆盖（默认 `https://clarity.example.com` + 本地预览前缀）。`robots.txt` 与 `sitemap.xml` 上线时须落在**站点根**，项目内的这一份是给构建与核对用的。

- [x] G19: 图片必须带内在尺寸，否则首屏会跳
  EVIDENCE: 全站 64 个 `<img>` 一个 `width`/`height` 都没有，图片解码前高度为 0，长列表与图墙加载过程会明显抖动（CLS）。
  FIX: `scripts/enhance-image-size.cjs` 直接读文件真实像素（JPEG 走 SOF 段、PNG 走 IHDR、WebP 走 VP8X/VP8/VP8L，不装依赖），给缺属性的 `<img>` 前置 `width` / `height`；已是 `h-full w-full object-cover` 或定比例容器的图不受影响，属性只提供内在比例。
  CHECK: `img:intrinsic-size`（64/64）。
  BUILD: 挂在 build 末尾 —— 重建会重写 11 页并丢掉这些属性（实测重跑会补回 27 个、跳过 37 个），所以不能只在页面里手写一次。

- [x] G20: 深色不是"加个 dark 类"就算完
  EVIDENCE: 加 `html.dark` 后 18 页画布确实变暗（`#0E161E`），但**组件自己生成的 DOM 没跟着变**：分页按钮底色被 `.bg-white` 映射成 `#172331`，文字还是 tailwind 的 `slate-700 #334155` —— 深底深字，分页基本读不出来；select 面板更隐蔽，选项没有 class（`[jq-select-option]` 直接写 `#0F172A`），连 `.text-slate-*` 这条路都没有，白圆点勾选标记在暗底上像四个白点。
  FIX: ① `html.dark` 下把组件会用到的 slate 档位映射到主题 token（`.text-slate-700/600/500`、`.border-slate-200/300`、`.bg-slate-100`、`.hover\:bg-slate-100`），分页按钮一次性恢复可读；② select 面板按组件自己的属性钩子重写 —— `[jq-select-option]` + `[jq-select-option-label]` 浅字、`[data-active="true"]` 用 `#1B2836` 底白字、`[jq-select-check]` 暗底浅边、`[data-selected="true"]` 的勾选点填 `#4A9BFF`、`[jq-select-search]` 暗底。
  VERIFY: `scripts/sweep-dark.cjs` 一个 CDP 会话遍历 18 页，切深色、截图、回报 `.ce-screen` 与标题的计算色 —— 18/18 `dark=true`、画布 `rgb(14,22,30)`、标题 `rgb(238,244,250)`，疑似未套用 0 页；证据 `verification/dark-<page>.png`（18 张）、`dark-pagination.png`、`dark-select-panel.png`。
  NOTE: 探针有个坑 —— 同步 `classList.add('dark')` 后立刻 `getComputedStyle` 读到的仍是旧值（`slate-700` / 白底），要看效果得等下一帧再读或直接看图，否则会误判"规则没生效"。

- [x] G21: 演示站里的数字要么真、要么不说
  EVIDENCE: 素材库页面写死 14 张、每张体积手编成 `1.8 MB`，而 `assets/articles/` 实际有 25 个文件、最大的才 130 KB；存储条写 `6.2 GB of 10 GB used`。演示站最容易被一眼看穿的就是这种"账面数据对不上文件"。
  FIX: `ASSETS` 改成 `[文件, 名称, 分组]` 三段式，体积由 `fs.statSync` 读真实字节并按 KB/MB 格式化；文件夹计数（`All 25 / Editorial covers 12 / Author portraits 3 / Archive 10`）与存储条（`1.5 MB of 10 GB used`、宽度 `w-[2%]`）全部由数据算出，不再手写。新增的 11 张本地素材一并入册，页面与磁盘一一对应。
  VERIFY: `verification/s9-media-library-1440.png`（25 张、57 KB/54 KB… 真实体积）、`dark-media-library.png`（深色同页）。

## 已知取舍
- `articles` / `blog` / `article-detail` 等旧页的文章正文、评论正文、作者名保留英文：它们是内容而非界面，翻译反而失真。
- `settings` 的时区值与语言名保留英文原值（`Asia/Shanghai`、`English`），因为它们是要落库的枚举。
- `content` / `dashboard` / `subscribers` / `taxonomy` 四张台账在 390 已卡片化，不再横向滚动；`taxonomy` 的 `Slug` 列名保留英文（技术术语，译成"别名"反而增加理解成本）。
- 图片无 `srcset`（已有 `loading="lazy"` + `decoding="async"` + 真实 `width`/`height`）：素材是本地摄影图，演示站不做多分辨率切片。
- 打印：编辑页只出正文，列表页只出台账（筛选、分页、复选框列、操作列都不进纸）；卡片表规则限定 `screen`，与打印互不影响。
- 深色对组件的适配全部写在 `clarity-theme.css`（slate 档位映射 + `[jq-select-option]` 等属性钩子），没有改 `dist/components` 源码 —— 组件升级时这些覆盖要重新核对。
