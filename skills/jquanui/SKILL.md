---
name: jquanui
description: 使用 JquanUI 构建、重构或审查前端界面、原子类、主题、变体、组件及 runtime/build-time 提取。Use for JquanUI HTML/JS UI work; prefer semantic atomic classes and existing components over custom CSS or arbitrary values.
---

# JquanUI AI 开发规范

<!-- jquanui-version:start -->
JquanUI: 4.75.0
<!-- jquanui-version:end -->

Data 见 [DATA.md](./DATA.md)。Core 前设 window.JQUAN_CONFIG 和 componentLoader.baseURL。版本用 npm run build:skill 同步。组件骨架在源码根目录用 `jquan-gen component NAME [--ui] [--write]`，或 `node scripts/scaffold-component.cjs NAME` 加相同可选参数。默认预览服务骨架。重建见 docs/build-integrations.md#component-scaffold。

4.73.0 已移除 27 个组件入口。迁移按 CHANGELOG.md 检查调用方，旧项目可锁定 4.72.0。npm run build:core 生成 dist/core/JquanUI@Core.min.js，npm run build:components 生成 dist/components/JquanUI@components.min.js 和 dist/full/JquanUI@full.min.js。浏览器子路径为 jquanui/core.min、jquanui/components.min。4.75 起 npm 不含 Full，原 jquanui/full 和 jquanui/full.min 改用 Core + await JquanUI.import("tabs")。CDN 默认 Core.min，优先使用显式版本和标准 dist/core/ 路径。本地复制 dist/core 和 dist/components；Full 只在 GitHub 发行源码中提供。压缩与普通版本选其一，npm run check:dist 核对一致性。

## 文档与 UI 区块

4.75 开发基线：先对照 CHANGELOG 首个版本标题与 package.json，不把示例 CDN 固定版本当开发版号。改动后按需 build:core、build:components、manifest，运行 check:version、check:version-contract、check:fonts、check:css-475 和 check:docs。发布候选另跑 verify。详见 docs/4.75-css.md。

EX 字体使用 fonts/ex-vf/faces.css 自动按 unicode-range 请求；不预加载全量或向 Core 塞字体。浏览器脚本可在 Core 前设置 `window.JQUAN_CONFIG = { ex: true }`，让 Core 按同源发行路径注入 EX；也可用 `ex: { source: 'jsdelivr' | 'unpkg' }`、`ex: { href: '...' }`，动态补载调用 `JquanUI.loadEx()`。npm 仍推荐 `import 'jquanui/ex.css'`。文档页 `font-vf` 演示 MiSans 的 `[--wght:...]`（轴 150–700）以及 Mona Sans 的 `[--opsz:...] [--wdth:...] [--wght:...] [--ital:...]` 四轴。`.font-mona` 内部用合法的 `font-variation-settings` 声明消费这些变量，因此滑块应更新变量类，不要直接拼接带引号的轴标签。四轴控制器是文档页演示，不是独立组件；页面内的 `input[data-vf-axis]` 规则保持轨道和圆点垂直居中。原有 Light/Regular/Medium/Semibold 类映射到对应的命名实例。npm run build:ex-fonts -- <原始字体根目录> 生成，WOFF2 单片不得超过 300000 字节。替换字体须核对分发条款；font-ali-agile 需要业务自行提供字体文件。

打印：简单隐藏使用 print:hidden，分页使用 print:break-before-page、print:break-inside-avoid-page、print:orphans-3 和 print:widows-3。纸型或报表引入 jquanui/print.css（或 dist/print.css），根节点用 print-a4 / print-a4-landscape / print-letter，组合 print-document、print-report、no-print、print-only、print-keep、print-keep-next、print-new-page。自定义顶层 @page receipt 配 page-name-[receipt]。见 content/print-layout.js。

中文使用 lang="zh-CN" 配 prose-cn / headline-cn / vertical-cn 和 ruby。条件颜色用 variant-primary 或 variant-danger 配 bg-variant / text-variant，浏览器 if() 探测与变量回退同步；不要只改 --variant。父容器 [--density:compact] 配子节点 @style-[--density:compact]:p-2；scoped: 作用于 data-jq-scope 到 data-jq-scope-end。基线 @property --jq-reading，类型令牌可用 jquan-tokens properties，流体字号仍用 clamp()。

现代 CSS 先给回退：grid supports-grid-lanes:grid-lanes，圆角加 corner-squircle / corner-bevel / corner-scoop / corner-notch，独立 border-shape-[circle(50%)]；container-type-scroll-state 的后代用 stuck-top: / snapped-x: / scrollable-bottom:。select 配 supports-base-select:appearance-base-select picker-select:appearance-base-select；原生折叠用 details-content: 和 details-open:details-content:。滚动标记见 scroll-marker-group-after、scroll-marker:、scroll-button-left:、scroll-button-right:；滚动动效 reveal-on-scroll 和 reading-progress 尊重减弱偏好。配色 [--jq-surface:#4338ca] bg-[var(--jq-surface)] text-white supports-contrast-color:text-contrast；同级元素用 stagger-siblings / w-siblings。媒体 playing: / paused: / muted: / seeking: / buffering: 按浏览器支持增强，关联锚点后用 w-anchor / h-anchor。见 content/modern-css.js。

CSS 文档查原子类，组件文档查交互 API，UI 展示页复制 HTML。CSS Extras（EX）示例见 ex.html。EX 从本地样式表读取类名，可按分类或搜索复制。文档代码块基础样式和高亮由 css/app.css 提供。仅在需要额外特效的页面引入 css/JquanUIex@3.0.css，避免全站加载旧版提示和全局样式；npm 用户可直接 `import 'jquanui/ex.css'`。

EX 色彩见 ex.html#theme。在 Core 前用 <style>@import url("./css/JquanUIex@3.0.css") layer(extras);</style>。容器 theme-red 取 red-500，配合 solid-primary、solid-secondary、solid-accent。中式色阶仅在 EX，例如 bg-placergold-500、text-jadegreen-700、solid-skyazure-600、border border-coralorange-400、ring-2 ring-royalblue-500。保留独立样式表，不依赖 Core 提取 EX 类。样式装饰用 pre.ex-code.code-block > code 或 data-tips，动态提示用 tooltip。更多见 docs/architecture/style-stack.md。

UI 展示页的基础样式用 admin-blocks.html#breadcrumb、#pages、#tags、#stripedTable、#starRating，使用纯 HTML 和 Core 原子类。旧 EX 面包屑、分页条、标签、表格和星级样式已移除。EX 内容容器用 theme-indigo 等主题类，亮色代码块光晕继承 --primary-hue-500。主题页提供 bg、text、border、solid 与 primary、secondary、accent 组合的 12 个类。placergold 和 bg-placergold 均为 bg-placergold-500 的背景别名。行内代码 .code 在代码块页。其他样式索引只收录尚未归类的独立样式，空时隐藏。bg-clouds 使用三层 SVG 径向渐变，同页多份实例请同步更改渐变 id 和引用。bg-abstract-spin 使用 bg-primary 和四条旋转路径。两者从 ex.html#motion 复制完整 SVG 及高度容器。

卡片和双面翻转见 admin-blocks.html#card，图片条纹遮罩见 admin-blocks.html#imghover。复制后按需替换本地图片与链接，保留 group-hover、group-focus 和 motion-reduce。旧 hover-* 辅助类使用 hover:text-green-500 等 Core 变体替代。选项卡、轮播图、图片滚动查组件文档，避免依赖旧 EX 样式。

EX 字体见 ex.html#fonts，含 text-monoton 等九种拉丁字体，保留 fonts 相对路径，font-ali-bold 依赖本机字体，缺少时回退 MiSans。经典渐变和发光见 ex.html#classic，复制完整组合 bg-gradient bg-seasalt glowing。按钮用 btn btn-indigo btn-sm，描边追加 btn-outline。背景装饰器放入 theme-indigo relative isolate h-40 overflow-hidden 容器，使用 deco-morninglight absolute inset-0 z-0 overflow-hidden rounded-[inherit] pointer-events-none w-full h-full。bg-vortexfade 需复制 ex.html#motion 的双层列表结构。EX 代码示例使用 pre[data-ex-code][data-language] 和 code.bg-transparent，静态 HTML 用 data-code-source="#sample-source" 引用 script[type="text/plain"] 中的原始标签，动态源码以 textContent 写入，await JquanUI.import('codeBlock',{install:false}) 后 await api.mount(pre)，替换前调用 handle?.destroy()。

应用外壳、看板、收件箱、动态流、统计卡、审计时间线和记录侧栏改用 admin-blocks.html 中的静态模板。路由用 router，标签用 tabs，业务状态由宿主维护。旧组件名与替代示例见 docs/ui-layout-migration.md。

## 强制优先级

优先语义 HTML、原子类和变体。查 JquanUI.resolve()。复用令牌与 shortcuts，必要时用任意值或插件。

text-slate-400 是内置色阶。text-primary/40 需要先配置 primary。Tooltip 接管 data-tips，contentOutlinePanel 只渲染文本，Carousel 离屏页 inert。1.10 单页轮播在 jq-carousel-item 上声明 data-carousel-video-src 和 data-carousel-video-poster，保持 autoplay，默认静音播放至结束。严格定时用 videoAdvance: 'interval'。多页只用封面。用 jquan:carousel:media 监听播放、结束和失败，销毁调用 handle.destroy()。通知用 msg，文档复制提示与组件共用 z-[2147483640] 层级。

视频背景用 await JquanUI.import('videoBg')。在 relative h-80 overflow-hidden bg-slate-800 容器中放 <div jq-video-bg data-video-bg-src="./hero.webm" data-video-bg-poster="./hero.webp"></div>，前景用 relative z-10。默认小屏、减弱动效、省流量时用海报。用 api.get(target) 获取句柄，提供 pause()/play() 按钮，手动 mount 的实例离开时 destroy()。完整示例见 examples/video-bg.html。

附件预览用 await JquanUI.import('filePreview') 和 <div jq-file-preview data-file-preview-src="./notes.md"></div>。默认点击加载，限 2 MiB，远端默认同源。只对宿主授权来源配置 allowedOrigins。支持 UTF-8 文本、Markdown、PNG/JPEG/GIF/WebP。SVG、DOC、XLS 仅下载。文档预览默认关闭，部署时保留 dist/adapters/filePreview.mjs。api.mount('#attachment',{src:file,office:true,pdfBase:'/vendor/pdfjs/'}) 开启 DOCX 正文（8 MiB）、XLSX 可见表（12 MiB，共 5000 行，每页 50 行，仅缓存值）及 PDF 单页画布（8 MiB）。声明式 Office 用 data-file-preview-office="true"。pdfBase 仅用受信同源目录，部署同版 pdfjs-dist/build 下的 pdf.mjs 与 pdf.worker.mjs，勿从附件地址推导。JS 传 File，切换用 handle.setSrc(file)，手动模式再 await handle.render()，卸载 handle.destroy()。见 examples/file-preview.html。

## 原子类、变体与主题

独立微信小程序不加载浏览器 Core。4.75.0 用 `jquanui/postcss` 的 `target: 'wxss'` 扫描 WXML，复用 `theme.extend`，在构建输入写 `@jquanui utilities;`，生成后从 `app.wxss` 导入。动态类用完整 `safelist`；默认 1rem 转 16px，rpx 显式设置 `wxssRemUnit` 和 `wxssRemBase`。设 `failOnWarn: true`，通过 `report.wxssSkippedRules` 查被拒绝的规则。仅支持基础原子类；不复制 Web 基线。见 docs/build-integrations.md 的 WXSS 小节，用 `npm run check:postcss` 验证输出，并在微信开发者工具和真机验证渲染。

4.75.0 的 transition-discrete 设置 transition-behavior 为 allow-discrete，transition-normal 恢复 normal。原生 popover 用 opacity-0 [transition-property:opacity,display,overlay] transition-discrete duration-300 popover-open:opacity-100 starting:popover-open:opacity-0 motion-reduce:transition-none。圆角增强用 rounded-2xl [corner-shape:squircle]。吸顶容器加 [container-type:scroll-state]，在原生 @container scroll-state(stuck: top) 中只调整后代并保留边框回退。

组合见 content/modern-css.js，如 position-try-order-*、view-transition-types-*。jquan-tokens properties 导出带回退的类型令牌。基础类可用 relative，增强类用 supports-anchor-position:fixed。另有 supports-container-queries:、supports-light-dark:。JS 探测用 JquanUI.capabilities，动效与强制配色字段实时读取。

ShadowRoot 用 adopt/JquanUI.detach，静态视图用 observe: false。诊断用 getAdoptionStatus/JquanUI.getMetrics()。borderRadius/boxShadow/fontSize/fontWeight、DEFAULT、customUtilities、darkMapping、configWarnings/invalid-value 见 content/theme-darkmode.js 和 check:core-config。

动态类写完整字符串。JquanUI.compile/JquanUI.flush 的 processed/pending/cancelled/unresolved/failed、stylesheet-unavailable/config-changed 见 content/jit-syntax.js 和 check:core-compile。

JquanUI.prefetch(classes, options) 用完整类，避开 hover:*，预算见 maxClasses/maxBytes/timeoutMs 和 max-classes。JquanUI.checkClasses 只读，含 resolved/unresolved/error/ignored(jquan-ready)/skipped。resolve-error/insert-error 与 check:core-diagnostics 见 content/architecture.js。

命名主题 setTheme() 在变量生效后向 document 发送 jquan:theme:change，detail 为 theme/previousTheme。SVG 水印可在回调里重算颜色，卸载时取消监听再 destroy。见 Watermark 示例。

### JquanUI 全生态复用规范与文档闸门

先扩原组件/API。方法内按需导入的组件在 config/component-dependencies.json 同步登记 optional 和 lazyImports，运行 npm run build:component-deps 更新依赖矩阵。查 docs/component-deps.md、docs/component-reuse.md，跑 check:anti-patterns。新功能同步文档、skill、类型、回归测试和产物，跑 check:docs/check:component-docs。新组件提交前跑 check:component-contract。CI 快检用 npm run check -- --only quick。干净检出可以直接运行回归；截图检查按需创建 verification/ 输出目录，不提交生成的截图。安装与发布验收见 docs/build-integrations.md。CSS 文档的 pre code 用 bg-transparent。

文章排版按需引入 jquanui/prose.css，用 jq-prose 和 lang，短摘录加 jq-prose-vertical。见现代 CSS 文档。

材质按需引入 jquanui/materials.css。用 data-jq-material 选预设，jq-material 标记表面，--jq-material-tone 调色。

## 组件调用规范

Table 2.14 列宽与固定列：`resizable: true` 开启列宽拖拽，单列可用 `resizable: false` 退出；`columns[].width` 限制在 48–800px，聚焦手柄可用方向键调整，Home/End 跳至边界；`columns[].pinned: 'left' | 'right'` 固定列在横向滚动时保持可见，省略 width 时固定列为 160px。任务、名称等关键字段可固定，窄屏减少固定列。 Table 2.13 剪贴板默认关闭。内置 `editable: true` 列 + 唯一 rowKey + onCellEdit；`clipboard: true` 让聚焦的编辑按钮复制单格原值，再传 `onPaste(edits, handle, signal)` 接入 Excel 纯文本 TSV（单格也走 onPaste）。按当前页排序、筛选和可见列定位，可跨虚拟窗口。最多 1000 格 / 262144 个 UTF-16 代码单元。选项写 ID，多选用逗号或 JSON 数组，日期 YYYY-MM-DD，布尔 true/false/1/0。整块先校验，遇到只读、越界或无效值不提交，`onPasteError({ code, row, column, key }, handle)` 的位置从 1 起算。只传发生变化的格子，保存成功且 !signal.aborted 时一次 `handle.update({ data })`，不要逐格保存。卸载 destroy()。示例见 examples/table-typed.html。

Table 2.12：`{ key: 'owner', type: 'person', options: [{ value: 'lin', label: '林晓', avatar: './lin.png' }], editable: true }` 存单人 ID，头像可选。`type: 'tags'` 用同样的 value/label 选项和勾选编辑，存去重的字符串 ID 数组；保留仍选中的未知 ID。两者 `filterable: true` 后按 ID 精确筛选，如 `table.setFilter('owner', 'lin')`。`type: 'attachment'` 存单个 HTTP(S) 或相对地址，文件名打开，另设按钮编辑，拒绝 data URI、协议相对地址。配置 `cellEditorLabels.editAttachment/invalidAttachment`。清空人员、附件回传 null，标签回传 []。由宿主提供候选项和上传能力，唯一 rowKey 配合 onCellEdit 保存后 update({ data })，卸载 destroy()。见 examples/table-typed.html。

Table 2.11 图片列用 `{ key: 'cover', type: 'image', imageAlt: '封面', editable: true }`，圆形头像用 `type: 'avatar'`。接受页面相对路径、站内绝对路径、HTTP(S) 和 Base64 PNG/JPEG/GIF/WebP，不用协议相对地址或 SVG data URI。原生懒加载；失败显示 `emptyText`，不改数据。`imageAlt` 默认列标题，装饰图传空串。`onCellEdit` 提交地址或清空后的 null，宿主保存后用 `handle.update({ data })` 回填；上传另接 `upload`。用 `cellEditorLabels.invalidMedia` 配置校验文案，链接和联系方式分别用 `invalidLink`、`invalidContact`。示例见 examples/table-typed.html。

Table 2.10 增加 progress 和 color 类型。进度默认 0–100，可用 progressMax、progressLabel 配置；空评分和空进度与 0 区分。颜色只接受 3、4、6、8 位十六进制（带 #），普通色使用原生选择器，带 alpha 的值以文本编辑，用 `cellEditorLabels.invalidColor` 配置错误提示。保存仍走 onCellEdit，进度值需在范围内，非法颜色显示为空。

Table 2.9 增加 `email`、`phone`、`rating` 类型。邮箱和电话只把校验通过的值渲染成 mailto/tel 链接；rating 默认 5 星，可用 `ratingMax`、`ratingSymbol` 和 `ratingLabel` 配置。三者的编辑继续走 `onCellEdit`，评分值必须是范围内整数。无效联系方式只显示文本。

Table 2.8 在 `api.mount(target, { keyboardNavigation: true, ...options })` 中可选启用编辑按钮间的方向键导航。左右跳过只读列，上下保持列并支持窗口化；Tab 和编辑器内的方向键仍用原生行为。重绘丢弃未提交草稿，并尽量恢复同一单元格的焦点。见 examples/table-typed.html，回归用 `npm run check:table-lifecycle`。

Table 2.7 增加 `text`、`longText`、`link` 类型。非空文本保留首尾空白，长文本用 Enter 换行、Ctrl/Cmd+Enter 或保存按钮提交，窗口化下预览单行；链接仅接受绝对 HTTP(S) 地址，打开和编辑是独立操作。用 `cellEditorLabels.editLink/invalidLink` 配置文案；异步保存仍走 `onCellEdit` 后回填。示例：examples/table-typed.html。

4.75.0  Table 2.6 可在原有 columns 中启用 `number`、`date`、`datetime`、`select`、`multiSelect`。数字格式用 `locale` 和 `numberFormat`，日期用 YYYY-MM-DD，时间用无时区的 YYYY-MM-DDTHH:mm；选项使用字符串 ID，`options` 设 value/label。区间用 `setFilter(key, '10..50')`，选项筛选传原始 ID。复用 `onCellEdit` 保存后回填，按 `edit.type` 区分值类型；无类型列默认行为不变。完整示例见 examples/table-typed.html。

4.75.0  Table 2.5 在 `columns` 配置 `type: 'boolean'`；只有 true/false 显示状态，空值或其他类型走 `emptyText`（默认 —），`render` 优先。需要开关时加 `editable: true`、唯一 `rowKey` 和 `onCellEdit(edit, table, signal)`。由宿主保存后用 `table.update({ data })` 回填；失败用 `onCellEditError`，卸载调用 `destroy()`，异步回填前检查 `signal.aborted`。可用 `booleanLabels` 本地化，看 examples/table-boolean.html，回归 `npm run check:table-lifecycle`。不为类型列另建表格组件。

Select 1.7.1 优先用原生 label 或 aria-labelledby 命名字段，补充说明用 aria-describedby。不要把清除按钮放到触发按钮内。virtual 模式下 Enter 或空格打开时保留已选项位置。键盘与读屏范例见 examples/select-accessibility.html，自动化回归用 node scripts/check-select-browser.cjs。

4.75.0  Select 1.7 用 data-select-virtual="true" 或 api.mount('#city',{virtual:true,options})。默认关闭。超过 16 个结果时按固定单行高度渲染，保留键盘活动项，使用 handle.state().filteredCount 读取总数，卸载 handle.destroy()。不要改写行高。长列表远程搜索仍使用 remoteMethod。

普通表单开关复制 admin-blocks.html#switch（原生 checkbox + role="switch"，无需 JS）。Table 2.14.1 布尔编辑器仅在 onCellEdit 中用 handle.update({ data }) 提交新值时滑动，遵循减少动效偏好。纯展示用 admin-blocks.html#notificationCenterPanel 和 #assetFolderTree；需要未读计数、标记已读或激活路径联动再导入同名组件。

UI 展示页提供 admin-blocks.html#stepper、#segmentedControl、#emptyState 和 #skeleton。直接复制 HTML 和原子类。分段选择器用同名 radio，各组使用不同 name。更新步骤时移动 aria-current="step"，加载结束时移除骨架并更新 aria-busy。

4.75.0  Carousel 1.11 在 jq-carousel 上设 data-carousel-pause-offscreen="true"，或 mount 时传 pauseOnOffscreen:true。默认关闭。支持 IntersectionObserver 时等待进入视口，离开后暂停计时及视频。state().offscreen 表示等待可见或离屏。手动 pause() 后用 play() 恢复，卸载 destroy()。

日期区间参见 dateTimePicker 文档 date-range 示例。用两个原生 date 输入和 await JquanUI.import('dateTimePicker',{install:false})。开始日决定结束日 min，结束日决定开始日 max。onChange 中销毁并重挂另一端，允许同日，清空时解除限制。reset 默认动作完成后同步两端，离开时销毁并解绑。

4.75.0 可在 Core 前设置 window.JQUAN_CONFIG = { componentLoader: { source: 'jsdelivr' } }，单次用 await JquanUI.import('tabs', { source: 'local' })。auto 默认跟随标准 Core/Full 路径，local 以 document.baseURI 为基准找 ./dist/components/。jsdelivr、unpkg 固定 engineVersion，先确认 npm 有该版本。按单次 baseURL、单次 source、全局 baseURL、全局 source、auto 依次选择。依赖跟随来源，已注册或同名在途脚本复用，失败显式换源重试。已发布的 4.73.0 只使用自动推导或 baseURL。

在介绍与安装页的组件加载方案勾选组件、比较 Core 与 GitHub 本地 Full 的 gzip 估算和请求数，复制 HTML 并合并已有配置。生成表仅供文档使用。导入器变更先 node scripts/build-component-import.cjs，再 npm run build:core、npm run build:components、npm run check:dist 和 node scripts/check-load-plan.mjs。

Core 后 await JquanUI.import(name)。命令式用 install:false 再 mount。动态声明用 JquanUI.enhance(root)。卸载释放监听并 destroy，20 个高频组件支持 jquanui/components/NAME 类型导入，细节见组件页。

### 常用组件

### 组件文档展示与体验审查

组件文档应先展示用户看到的结果和常见交互，再给出 API。不要用“更偏向 API / 组合用途”的通用占位句替代真实内容：适合视觉验证的组件应提供可操作演示；解析器、数据服务等不直接渲染 UI 的模块，可展示“输入/配置 ↔ 输出/状态”的对应；没有合适的可视场景时隐藏效果预览区，并把可运行的声明式、API 示例和结果说明放在页面下方。

Table 2.14 任务台示例演示 sortable、filterable、selectable、`type: 'person' | 'select' | 'progress' | 'boolean'`、Boolean `editable`、宿主 `onCellEdit` 回填、全局列宽调整和左固定列；“查看 2500 行”切换至 `virtual: {height:340,rowHeight:48,overscan:5}`，卸载销毁句柄。新增列类型或编辑行为时同步更新视觉示例和 `content/components/table.js`，不要只堆 API 参数名。

mdBlocks 文档以 `mdViewer` 的 `blocks:true` 在同页并排渲染源文和预览，适合同时展示普通 Markdown 与内容块标记。修改块源码、呈现或校验时同步检查解析统计、未知块保留、清洗和独立结束行的表现；更新文档以 `npm run check:component-docs` 和 `npm run check:component-docs:browser` 回归。

Video / Audio 文档演示应暴露真实的 `setPlaybackRate()` 倍速入口，并将状态反馈与本地媒体绑定；已有 API 不应只停留在参数表里。需要新增交互时，优先把现有能力做成可观察的最小闭环，再判断是否扩展组件 API。

Upload 文档使用本地模拟请求展示添加、首次失败、重试成功和状态反馈。组件 mount 会添加 jq-upload 属性，使用已安装插件的文档宿主需先声明 jq-upload 并完成增强，再配置演示实例，防止自动增强覆盖手动实例。离页销毁句柄；浏览器回归必须点击真实按钮，不用直接调用 API 掩盖绑定失效。Markdown 预览需要测试编辑和清空，Table 需测试编辑后切换数据集仍保留结果。

其他交互示例应让用户能直接观察状态变化、内容结果或焦点/卸载行为：dateTimePicker 可演示日期选择与语言切换，filePreview 可演示多种文件 adapter，videoBg 可演示播放状态和 poster 回退，overlayManager 可演示焦点约束与关闭，Review Mode 应按点击触发 `JquanUI.import('reviewMode')`。重运行文档时必须销毁上一次句柄和监听。

组件能力盘点先按真实实现检查声明式入口、命令式 API、键盘/读屏、动态更新、失败回退、销毁和数据规模；再用实际场景确定缺口。组件自身处理通用行为，业务字段、服务端事务和页面布局由宿主组合承担。改功能时同步类型、组件页、项目 Skill 与回归；纯展示调整不改 API 和运行时。

Template 1.6 独立片段用 await JquanUI.import('template') 与 <jq-fragment src="./trail-card.html"></jq-fragment>。文件用 application/jq-template 脚本和 data-role="data" 的 JSON 对象。data-props 覆盖默认值。仅加载可信文件，默认同源，跨域用 allowedOrigins 精确授权。具名复用先 loadFragment 再 registerFragment，include 时传数据。命令式 mountFragment 卸载用 api.destroy(target)。见 examples/template-fragments.html。

mdViewer 1.4 在 mount、render、parse 传 blocks:true 才加载 mdBlocks。行首 ::: note/tip/warn/danger、details、steps、cards（含 card）都用独立一行 ::: 闭合，最多三层。编辑时 const api = await JquanUI.import('mdBlocks')，保存 api.serialize(api.parse(source))，保留未知块原文。

mdViewer 保留默认清洗。静态目录用 tocSelector，交互目录用 await api.mountToc(目录元素, 阅读器句柄, {levels:[2,3],offset:80})。root 指滚动容器。阅读器 destroy 会释放目录。锚点用 data-jq-md-heading-anchor。

SchemaForm 字段设 enhance:true 可复用已加载的 select、numberInput、dateTimePicker。卸载 destroy()。

Table 大列表用 virtual:{height,rowHeight,overscan}。固定行高，卸载 destroy()。见 Table 文档。

Dialog/Drawer 用 OverlayManager。Popover 用 data-popover-pos 设首选方向。Popover、Dropdown、Select 打开时跟踪滚动与尺寸。Select 箭头适配减弱动效，跑 check:select。模板用 safe:true。

Copy 用 jq-copy-trigger 或 copyText(text,{trigger})。仅最新请求更新反馈，本地化见 content/components/copy.js。

### Iframe 通信组件 / Favicon 图标组件

iframeBridgeApi 用 createParent/createChild 配置 targetOrigin，默认 MessageChannel。faviconApi.watch 跟随 prefers-color-scheme。loading 跟随 prefers-reduced-motion。示例见组件页。

### i18n 国际化

寻址为 locale→namespace→key。

| 组织 | 注册 | 节点 key |
| --- | --- | --- |
| 默认 common | registerMessages({'zh-CN':{greeting:'你好'}}) | greeting |
| 显式多 namespace | registerMessages({'zh-CN':{common:{greeting:'你好'}}},{nested:true}) | common.greeting |
| 单 namespace | registerLocale('zh-CN',{title:'账户'},{namespace:'account'}) | account.title |

registerMessages 后 init，再用 setLocale。持久化与卸载见 content/components/i18n.js。动态节点用 translate(root) 或 observe(root)，卸载 disconnect。data-i18n 写纯文本，结构化节点分配各自的 key，data-i18n-html 用净化后的内容。

4.75 移除 siteLocaleSwitcher.js。语言按钮用 admin-blocks.html#siteLocaleSwitcher：先 await JquanUI.import('i18n')、registerMessages 和 init，再用 data-i18n-switcher="en-US" 或 await i18n.setLocale('en-US')。用 i18n.on('change', handler) 监听，卸载时 off。仅内容筛选用原生 select，不切换全站语言。权限用 permission.has / hasRole / can 控制前端展示，服务端独立鉴权。构建提取忽略浏览器专用 ex 配置，EX 样式独立引入。

### 样式边界

布局用原子类与公开 classes。验收亮暗、键盘与 390/1280px。SSR 的 createVueSSRAdapter/createSvelteSSRAdapter/createNuxtSSRAdapter 见 content/build-toolchain.js。性能用 npm run benchmark:core、npm run check:core-performance，可设 JQUAN_BROWSER。

### Carousel / Tabs 最小闭环

Tabs 按 semantic 适配亮暗。减弱动效验收用 check:semantic-theme 和 check:accordion-lifecycle。

优先 JquanUI.import() 处理依赖。Tabs 样式已内置，Select、Popover 先注册 OverlayManager。

Carousel/Tabs 的 lifecycle/api-lifecycle 含完整例。表单错误定位跟随减弱动效，Modal 组合见 submit-owner。

## 可视化审查模式（reviewMode 0.22.0）

按需加载，manifest onDemandOnly，依赖 Copy。完整例见 content/components/reviewMode.js。

configure 可传 `editableFields:['text','utility:font-size','attribute:title','component:tabs.loop']`，省略开放全部支持字段，空数组只读。最新自动复制成功后 `onExport(plan)` 收到独立快照。

选择模式下双击文字，Ctrl/Cmd+Enter 提交，Esc 取消。间距组查看四向盒模型，修改清单对比原值和最终值。

客户调样式见 examples/review-mode-typography.html。清空搜索后用字号滑块（松开提交，方向键逐档）和间距 ±，项目字号、方向间距及 m-auto 用下拉框明确选择。整体间距会替换方向类。文字、背景、边框色板区分项目色、常用色和可展开的更多颜色。沿用 setUtility 与最终值方案，保留响应式和状态变体。

```js
const review=await JquanUI.import('reviewMode'); // JquanUIComponents.reviewModeApi
review.configure({enabled:true,root:'#preview',allowURL:false});
review.open(); review.select('#title'); review.setText('新标题');
review.setUtility('font-size','text-lg'); review.setAttribute('title','说明');
await review.copyPlan(); review.destroy();
```

唯一 data-jq-review-key/id，navigate 限 root。查看用 utilities/changes/exportPlan，回退用 undo/redo/reset/revert。componentOptions()/setComponentOption 支持 component:carousel.indicators、component:carousel.progress、component:tabs.loop、component:select.disabled、component:popover.open，对应 setIndicators/setProgress、setLoop、setDisabled/setSearchable/setClearable/control()、open/close。

copyPlan 可手动复制。Ctrl/Cmd+Z 与 aria-keyshortcuts 见组件页。草稿用 saveDraft/loadDraft/clearDraft。applyPlan 默认 dryRun:true，before-mismatch 零修改。跑 check:review-mode。
源码定位 `node scripts/review-source.cjs --templates --mount review.json index.html app.js`。template、innerHTML、insertAdjacentHTML 用唯一键。支持 const 字符串插值。见 docs/build-integrations.md#review-source。

### 组件更新与卸载

审批流程、筛选条、媒体选择、权限矩阵等布局使用 UI 展示页。穿梭框见 admin-blocks.html#transfer，两个列表之间的移动由业务层实现。用法见 [组件更新索引](../../docs/build-integrations.md#组件更新与卸载)。

### 组件动效与媒体

全库动效覆盖与验证见 docs/component-motion.md。DateTimePicker 与 TagInput 仅淡入面板，不改变定位或延迟焦点；关闭立即生效。日期面板用 @starting-style 渐进增强，标签建议用 Web Animations 且输入刷新不重播。InfiniteScroll 1.0.1 用 jq-infinite-scroll-content 包住滚动项，speed 按 60Hz 标尺；系统减弱动效时仅允许直接拖动，手动 pause() 后只用 play() 恢复。按钮、表格、树等控件的状态反馈不延迟操作，减弱动效时直接切换。

Carousel 1.11.2 安装插件后，手动 mount 与声明式根节点均自动定位左右箭头。非循环首尾拖动有阻尼，松手或手势被取消会回到合适位置；取消不翻页。手势期间暂停自动播放，回到当前页时沿用剩余时间，翻页后重新计时，手动暂停不被手势解除。speed:0 与减弱动效都直接对齐，不等待轨道过渡。

Dropdown 1.6.2 顶部展开/向上收起，不过渡浮层坐标。Accordion 2.1.4 默认 260/330ms，data-duration 或 duration 同时覆盖，0 禁用面板过渡。内容和外框随同一条高度动画收起，不另做淡出；折叠完成后面板通过 hidden 退出布局，保留 DOM 与表单状态。Tooltip 1.3.4 淡入/淡出 260/240ms。data-tips-pos="top|right|bottom|left" 指气泡位置（四选一，默认 top），箭头使用与气泡相同的 slate-950 色阶，自动朝向触发器并避开圆角，不需额外偏移。减弱动效时立即切换；保留键盘焦点、ARIA 和卸载处理。

Video 1.1.1 自定义全屏需安装 video，根下先放 video 或单层画面容器，再放控制栏和 jq-video-fullscreen 按钮；全屏时画面按 contain 填充剩余高度。Audio/Video 1.1 默认优先原生控制栏；无业务增强时直接用 HTML 原生元素。需要事件或脚本控制时用 await JquanUI.import("audio") 或 "video"，以包装根挂载，handle.setPlaybackRate(1.25) 可设置倍速。自定义模式用 data-audio-controls="custom" 或 data-video-controls="custom"，也可传 nativeControls:false 并提供按钮/范围控件。离开页面可先 pause 再 destroy，后者不清空媒体。视频用 block aspect-video w-full object-contain，字幕由原生 track 提供。

相关演示见 examples/component-interaction.html。Popover 不过渡坐标，滚动和翻边时直接更新定位。

Msg / Toast 1.2.1 仅过渡透明度和短距离位移，同组通知补位不跳动；onClose 在移除时触发一次。Select 1.7.2 仅淡入面板，不动画定位或延迟焦点。系统减弱动效时直接切换。

Modal 2.3.2 / Drawer 1.2.1 同步过渡遮罩与整个面板（入场 260ms、退场 200ms），中途关闭从当前帧接续。Modal 的 fade 只改透明度，Drawer 按 placement 定向滑动。等实际退场完成再释放浮层与归还焦点；路由卸载仍用 destroy()。Tabs 2.7.1 的 slide / fade 使用实际 duration，static 或 duration:0 立即完成；焦点不等待动画，快速操作以最后一次选择为准，只有完成的切换发出回调与事件。
