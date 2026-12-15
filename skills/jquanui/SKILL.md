---
name: jquanui
description: 使用 JquanUI 构建、重构或审查前端界面、原子类、主题、变体、组件及 runtime/build-time 提取。Use for JquanUI HTML/JS UI work; prefer semantic atomic classes and existing components over custom CSS or arbitrary values.
---

# JquanUI AI 开发规范

<!-- jquanui-version:start -->
JquanUI: 4.73.0
<!-- jquanui-version:end -->

Data 见 [DATA.md](./DATA.md)。Core 前设 window.JQUAN_CONFIG 和 componentLoader.baseURL。版本用 npm run build:skill 同步。组件骨架在源码根目录用 `jquan-gen component NAME [--ui] [--write]`，或 `node scripts/scaffold-component.cjs NAME` 加相同可选参数。默认预览服务骨架。重建见 docs/build-integrations.md#component-scaffold。

4.73.0 已移除 27 个组件入口。迁移按 CHANGELOG.md 检查调用方，旧项目可锁定 4.72.0。npm run build:core 生成 dist/core/JquanUI@Core.min.js，npm run build:components 生成 dist/components/JquanUI@components.min.js 和 dist/full/JquanUI@full.min.js。浏览器子路径为 jquanui/core.min、jquanui/components.min、jquanui/full.min。使用 Core 按需导入，或先加载 Core 再加载 Components，Full 可单独使用。压缩与普通版本选其一，npm run check:dist 核对一致性。

## 文档与 UI 区块

CSS 文档查原子类，组件文档查交互 API，UI 展示页复制 HTML。CSS Extras（EX）示例见 ex.html。EX 从本地样式表读取类名，可按分类或搜索复制。文档代码块基础样式和高亮由 css/app.css 提供。仅在需要额外特效的页面引入 css/JquanUIex@3.0.css，避免全站加载旧版提示和全局样式。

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

组合见 content/modern-css.js，如 position-try-order-*、view-transition-types-*。jquan-tokens properties 导出带回退的类型令牌。基础类可用 relative，增强类用 supports-anchor-position:fixed。另有 supports-container-queries:、supports-light-dark:。JS 探测用 JquanUI.capabilities，动效与强制配色字段实时读取。

ShadowRoot 用 adopt/JquanUI.detach，静态视图用 observe: false。诊断用 getAdoptionStatus/JquanUI.getMetrics()。borderRadius/boxShadow/fontSize/fontWeight、DEFAULT、customUtilities、darkMapping、configWarnings/invalid-value 见 content/theme-darkmode.js 和 check:core-config。

动态类写完整字符串。JquanUI.compile/JquanUI.flush 的 processed/pending/cancelled/unresolved/failed、stylesheet-unavailable/config-changed 见 content/jit-syntax.js 和 check:core-compile。

JquanUI.prefetch(classes, options) 用完整类，避开 hover:*，预算见 maxClasses/maxBytes/timeoutMs 和 max-classes。JquanUI.checkClasses 只读，含 resolved/unresolved/error/ignored(jquan-ready)/skipped。resolve-error/insert-error 与 check:core-diagnostics 见 content/architecture.js。

命名主题 setTheme() 在变量生效后向 document 发送 jquan:theme:change，detail 为 theme/previousTheme。SVG 水印可在回调里重算颜色，卸载时取消监听再 destroy。见 Watermark 示例。

### JquanUI 全生态复用规范与文档闸门

先扩原组件/API。方法内按需导入的组件在 config/component-dependencies.json 同步登记 optional 和 lazyImports，运行 npm run build:component-deps 更新依赖矩阵。查 docs/component-deps.md、docs/component-reuse.md，跑 check:anti-patterns。新功能同步文档、skill、类型、回归测试和产物，跑 check:docs/check:component-docs。新组件提交前跑 check:component-contract。CI 快检用 npm run check -- --only quick。安装与发布验收见 docs/build-integrations.md。CSS 文档的 pre code 用 bg-transparent。

文章排版按需引入 jquanui/prose.css，用 jq-prose 和 lang，短摘录加 jq-prose-vertical。见现代 CSS 文档。

材质按需引入 jquanui/materials.css。用 data-jq-material 选预设，jq-material 标记表面，--jq-material-tone 调色。

## 组件调用规范

Core 后 await JquanUI.import(name)。命令式用 install:false 再 mount。动态声明用 JquanUI.enhance(root)。卸载释放监听并 destroy，20 个高频组件支持 jquanui/components/NAME 类型导入，细节见组件页。

### 常用组件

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

SiteLocaleSwitcher 的内容语言联动示例见 content/components/siteLocaleSwitcher.js。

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
