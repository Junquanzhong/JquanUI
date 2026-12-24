# JquanUI 组件迭代计划 · 2026-12-14

依据八份外部评估和本地 4.72.0 开发目录。第一批修补与第二批布尔配置审计、Markdown 解析修复及第三批交互目录、第四批 Markdown 内容块与第五批模板片段、第六批视频轮播及第七批视频背景、第八批文件预览已落地，其余版本号、接口名及预算均为候选。npm 暂停发布。

## 第一批修补与证据

四个浏览器入口指 Core、压缩 Core、Full 和 Components。使用同一页和真实鼠标悬停，对照修改前后的计算样式与焦点。组件源文件、文档及项目 Skill 已同步。重建前先核对聚合产物，保留 Core 源码和压缩 Core。

| 项目 | 本地基线与实测 | 本轮交付 |
| --- | --- | --- |
| Tooltip 三层背景 | 1.3.0 与 JquanUIex@3.0.css 同用时，触发元素的 ::after 和 JS 气泡同时显示相同文字。第三层的颜色随项目变化。 | 1.3.1 为接管节点增加 jq-tooltip-ready，CSS 用 :where 排除接管节点，卸载释放自有标记。JS 兼容旧 CSS，保留 badge。建议同时更新样式表以消除旧定位和 overflow 规则。 |
| Carousel 视频方案中的基础缺陷 | 本地已是 1.9.0。样式选择器与箭头类名不符，计算值为 static。aria-hidden 页仍能聚焦。 | 1.9.1 将箭头定位恢复为 absolute。按可见窗口设置 inert 和 aria-hidden，多项联动中选中状态单独计算。视频尚未加入。 |
| mdViewer 目录树的前置修补 | contentOutlinePanel 1.0.1 会把标题及备注里的 b、i 标签变成真实节点。 | 1.0.2 用文本写入标题和备注。原有点击、激活及 setItems 仍可用。此改动不涉及 mdViewer 的 Markdown 清洗。 |

复测命令见下方。Tooltip 的 compile 调用在四入口中均得到可用的 fixed 气泡。淡入淡出、装饰性触发器的 Tab 策略仍需独立评估。不能仅从猜测调整键盘可达性。

## 第二批 · 布尔配置与 mdViewer 1.2.1

### 布尔配置复测

使用 `node scripts/check-boolean-options-browser.cjs`。常规 component-lifecycle 分组也运行这项检查。测试仅在浏览器临时返回的脚本中读取实例注册表，生产组件未增加调试接口。每项覆盖 10 种情况，包括 setup 属性缺失、空串、true、false、off、0，mount 显式覆盖两个方向、仅写 false 属性和销毁后重新 setup。26 项均通过。

| 组件 | 实测字段 | mount 是否读取这组选项对应的属性 |
| --- | --- | --- |
| carousel | autoplay、pauseOnHover、arrows、indicators、keyboard、drag、infinite | 是 |
| tabs | keyboard、swipeable、pauseOnHover、loop | 是 |
| accordion | collapsible、keyboard | 是 |
| infiniteScroll | autoScroll、pauseOnHover、drag | 是 |
| select | searchable、clearable、closeOnSelect | 是 |
| upload | multiple、autoUpload、paste | 仅声明式 setup 读属性 |
| dateTimePicker | clearable | 是 |
| formValidator | validateOnBlur | 仅声明式 setup 读属性 |
| popover | autoFocus | 是 |
| tagInput | suggest | 是 |

这 26 个字段在声明式测试中只有小写 false 字符串会关闭。显式布尔 false 均可生效。本轮保留 off、0 和手动挂载的兼容行为。测试覆盖默认业务模式，FormValidator 的 manual 模式仍单独禁用失焦校验。

### Markdown 复测

使用项目锁定的 marked 12.0.2 和 DOMPurify 3.1.6 实测。将环境变量 JQUAN_MD_MODULES 指向包含这两个库的 node_modules 目录后运行 `node scripts/check-md-viewer-lifecycle-browser.cjs --real-parser`。默认生命周期与资源重试仍使用独立模拟依赖。

- 修复清洗后的锚点标记丢失，检查标题 ID、href 和目录条目一致。Mermaid 容器也使用 data 属性。
- 每次 parse 独立传入 renderer、gfm 和 breaks。并发解析保留外部 marked 默认配置。
- 同一文档出现“标题、标题、标题-2”时，目录 ID 分别为“标题、标题-2、标题-2-2”。跨文档同名锚点仍需由宿主处理。
- 四个入口均通过真实解析、31 项生命周期和 27 项资源检查。压缩包 888808 字节，原上限剩余 24 字节。未发布 npm。
- 后续仍需复核 SVG、style、foreignObject 的清洗策略，并实施交互目录与滚动高亮。当前未增加新的目录 API。

## 第三批 · mdViewer 1.3.0 与 contentOutlinePanel 1.1.0

- 已交付 [交互目录示例](../../examples/md-viewer-outline.html)。沿用 tocSelector 的旧页面保留静态链接。调用 await md.mountToc(target, handle, options) 时才导入面板，levels 只筛选面板，保留 handle.toc() 的全部标题。通过 root 与 offset 适配内部滚动和固定页头。
- 目录支持鼠标与键盘跳转、滚动高亮、末节定位、图片加载后重算和减弱动效。阅读器重渲染同步条目，销毁时释放监听。组件文档、项目 Skill、类型、聚合包和清单已更新。未修改 Core 与压缩 Core。
- 依赖契约新增 lazyImports 登记，保留 87 条自动加载边。26 个故障样例被拦截，4 个对照通过。旧页面使用静态目录时没有发起面板脚本请求。
- Edge 实测四个入口均通过真实解析、重复中文标题定位、焦点保持、重新渲染、卸载以及每入口 31 项生命周期和 27 项资源检查。1280 和 390 像素视口通过 Tab、回车、平滑滚动高亮及横向溢出检查。DOM 两组回归、TypeScript 严格模式、快检、文档、组件文档、构建一致性和装包检查均通过。
- 与第二批基线对比，独立 gzip 增量分别为 308 和 1514 字节。实包 145 个文件、解包 4185459 字节、压缩 893055 字节，增长 4247 字节。压缩预算从 868 KiB 调至 873 KiB，余量 897 字节，文件数量与解包预算不变。下批应先评估体积，npm 仍暂停发布。
- 后续单列 SVG、style、foreignObject 与链接策略审计。mdBlocks 仍在计划中。

复测前按第二批说明设置 JQUAN_MD_MODULES。

```sh
npm run check:component-deps
node scripts/check-md-viewer-lifecycle-browser.cjs --real-parser
node scripts/check-md-viewer-lifecycle-browser.cjs --real-parser --outline-example
node scripts/check-md-viewer-lifecycle-browser.cjs
node scripts/check-md-viewer-lifecycle-browser.cjs --examples
node scripts/check-md-resources-browser.cjs
node scripts/check-dom-resolver-browser.cjs --batch remaining
```

## 第四批 · mdBlocks 1.0.0 与 mdViewer 1.4.0

- 独立组件 [mdBlocks](../../dist/components/mdBlocks.js) 提供 parse、serialize 和 marked 扩展。支持 callout、details、steps、cards 与卡片子项。编辑以 Markdown 为准，保留未知、未闭合与超过三层的原文，已识别块的头部会规范化。
- mdViewer 的 mount、render、parse 支持显式传入 blocks 为 true。默认关闭，启用后独立创建解析器，块与正文一起交给默认清洗器。组件只按需分发，Core 仅更新导入目录。已同步组件文档、Skill、类型、依赖矩阵和聚合包。
- 往返、原文保留、标题编辑、代码围栏、转义和 5000 层输入测试通过。使用 marked 12.0.2 和 DOMPurify 3.1.6 验证四个入口的按需加载、清洗、嵌套、目录和关闭扩展。直接加载 [组件文档](../../content/components/mdBlocks.js) 中的示例，390 和 1280 像素视口分别显示一列和两列。
- 快检、文档、组件文档、组件依赖、DOM 边界、Core 回归及真实性能、组件构建与装包检查通过。独立脚本 gzip 2269 字节。实包 147 文件，4194700 解包字节，896058 压缩字节。较上一批增加 3003 字节。新增独立脚本与类型后文件预算调整至 147，压缩上限从 873 KiB 调至 876 KiB，解包上限不变。
- 下一阶段为 template 1.6 组件化分发。编辑器联调、扩展块类型和 SVG 清洗专项仍待后续验证。未发布 npm。

复测真实解析器仍使用第二批的 JQUAN_MD_MODULES。

```sh
node scripts/check-md-blocks.cjs
node scripts/check-md-viewer-lifecycle-browser.cjs --real-parser
npm run check:component-deps
npm run check:dom-boundary
npm run check:core
npm run check:core-performance
```

## 第五批 · Template 1.6.0 组件化分发

[独立路线卡片](../../examples/trail-card.html) 和 [双卡片宿主页面](../../examples/template-fragments.html) 可通过 HTTP(S) 预览。宿主用 jq-fragment 与 data-props 复用同一个 HTML 文件。通过 parseFragment 和 loadFragment 获取模板正文、默认数据和元信息，调用 mountFragment 挂载。具名 include 沿用原注册表，registerFragment 仅登记模板，调用方负责合并默认数据。

只加载可信片段。默认同源，跨域由调用方用 allowedOrigins 精确授权，拒绝 HTTP 重定向。模板表达式具有执行能力，safe 模式不构成沙箱。挂载不引入片段脚本或样式，不支持嵌套 jq-fragment。缓存默认 60 秒，请求超时 10 秒，支持并发去重、错误重试、invalidateFragment 失效及卸载后忽略迟到响应。

- Edge 四入口通过解析、同名拒绝、循环 include、跨域、缓存隔离、并发重挂与销毁测试。390 和 1280 像素的双卡片页面均只请求一次片段文件。
- 原模板运行时、构建、性能及组件校验通过。1000 次渲染基线 18 ms，本轮 20 ms，均符合现有阈值。快检、组件依赖、DOM 边界、文档、类型和装包检查通过。
- npm 实包 147 文件，解包 4216254 字节，压缩 902243 字节，较前一批增加 6185 字节。压缩预算由 876 KiB 调到 882 KiB，余量 925 字节。未发布 npm。

```sh
node scripts/check-template-fragment-browser.cjs
node scripts/check-template-component.cjs
node scripts/check-template-runtime.cjs
node scripts/check-template-build.cjs
node scripts/check-template-performance.cjs
```

## 第六批 · Carousel 1.10.0 视频轮播

- 单页模式在 jq-carousel-item 声明 data-carousel-video-src 与 data-carousel-video-poster。视频静音、行内播放，激活时挂源，离开即暂停。默认等待播放结束，可选按 interval 切页。声明视频后不复制首尾项。单页 infinite 在边界直接回到另一端，多页只显示海报。已有普通轮播继续使用原克隆策略。
- 拒播、资源错误和进度超时后按普通间隔推进。主动暂停后切换标签页不自动恢复。减弱动效时不自动加载视频。组件文档、项目 Skill、事件和状态类型、构建产物已同步。
- Edge 的 Core 入口用 MediaRecorder 在内存录制 WebM，确认超过 1200 ms 仍在视频页，结束只推进一次。Core、压缩 Core、Full、Components 均通过切页、暂停、失败回退、卸载与减弱动效测试。Review Mode 控件联动、布尔配置、主题动效、快检、类型、文档、构建和装包检查通过。尚未在 iOS Safari 真机验证。
- 独立脚本 gzip 从 9392 到 10815 字节，增加 1423 字节。分发包 147 文件，解包 4234052 字节，压缩 906693 字节，较前一批增加 4450 字节。压缩预算从 882 KiB 调至 886 KiB，余量 571 字节。未发布 npm。

```sh
node scripts/check-carousel-video-browser.cjs
node scripts/check-review-mode-carousel-controls-browser.cjs
node scripts/check-boolean-options-browser.cjs
node scripts/check-semantic-theme-browser.cjs
```

## 第七批 · videoBg 1.0.0 视频背景

- 用 JquanUI.import('videoBg') 加载，独立脚本不进入 Full 或 Components。参见 [组件文档](../../content/components/videoBg.js) 和 [暮色入湖示例](../../examples/video-bg.html)。示例使用本地 WebM 与 WebP，提供暂停和继续按钮。
- 进入视口后才取流。离屏、切换标签页、pagehide 时暂停，恢复可见性时尊重手动暂停。视频不可用时回退海报，海报缺失时露出容器背景。小屏策略读取挂载时的 md 断点，可用 mobile 参数单独启用小屏播放。仍遵循系统减弱动效和可用的网络信号。
- Edge 四入口通过按需加载、回退、拒播、延迟回调、解码异常、反复挂载和销毁检查。Core 入口另测真实 WebM、滚动与播放超时。示例页在 1280 像素下可播放及暂停，在 390 像素下使用海报，未请求视频。自定义 md 为 960px 时，900px 视口也使用海报。
- 快检、Core 回归和性能、依赖、DOM 边界、类型、文档及装包检查通过。独立脚本 gzip 2779 字节。实包 149 文件，4245160 解包字节、909384 压缩字节，较第六批增长 2691 字节。压缩预算从 886 KiB 调至 889 KiB，文件数上限加 2，解包上限未变。
- 此批仅含原生静音视频背景。HLS 适配、弹层、画布回调仍在后续计划。未运行发布候选全量 verify，未发布 npm。

```sh
node scripts/check-video-bg.cjs
npm run check -- --only quick
npm run check:component-deps
npm run check:dom-boundary
npm run check:core
npm run check:core-performance
npm run check:packlist
```

## 第八批 · filePreview 1.0.0 首批文件预览

[组件文档](../../content/components/filePreview.js) 和 [附件示例](../../examples/file-preview.html) 已同步。通过 JquanUI.import('filePreview') 独立加载。默认点击才读取，支持 HTTP(S) 地址与本机 File。默认只允许同源预览，跨域需由宿主通过 allowedOrigins 显式授权。超限、未知格式或加载失败时保留合法文件的下载入口。

- 首批预览 UTF-8 文本、Markdown、PNG、JPEG、GIF 和 WebP。Markdown 通过 mdViewer 按需解析并仅保留基本排版。SVG、PDF 和 Office 文档目前仅下载。PDF worker、DOCX 和 XLSX 仍在后续计划。
- 默认 2 MiB，检查已知大小、响应头和流式读取字节数。超过 15 秒超时回退。切换文件与销毁会取消旧请求、丢弃过时结果并释放对象 URL。字节限制不保证位图解码后的内存用量。
- Edge 四入口通过真实解析器和解析库不可用两种回归。390 与 1280 像素视口通过示例检查，首次点击前未请求文件或 Markdown 库。本机选择 TXT 后没有新增网络资源请求。快检、类型、文档、DOM 边界、组件依赖、Core 性能和构建一致性均通过。
- 组件独立 gzip 4004 字节。装包 151 文件，解包 4258971 字节，压缩 913523 字节，增加 4139 字节。新增独立 JS 与声明文件，文件上限从 149 调为 151，压缩预算从 889 KiB 调到 893 KiB，解包上限未变。npm 仍暂停发布。

真实解析测试沿用第二批的 JQUAN_MD_MODULES 配置。

```sh
node scripts/check-file-preview.cjs
node scripts/check-file-preview.cjs --real-parser
npm run check -- --only quick
npm run check:component-deps
npm run check:dom-boundary
npm run check:core
npm run check:core-performance
npm run check:packlist
```

## 第九批 · filePreview 1.1.0 文档预览

- [文档](../../content/components/filePreview.js) 与[本机文件示例](../../examples/file-preview.html) 已同步。默认保留下载行为。office 开启 DOCX 纯正文和 XLSX 可见工作表，pdfBase 指向受信同源的 PDF.js 目录。浏览器在首次文档预览时加载 dist/adapters/filePreview.mjs。
- PDF 使用独立模块 Worker 和单页画布。PDF、DOCX 各限 8 MiB，XLSX 限 12 MiB 和合计 5000 行。只读必要的 ZIP 条目，核对解压字节与 CRC，XML 单项 8 MiB、累计 12 MiB。表格每页 50 行，公式只读缓存值。文件与解压上限不代表浏览器进程的总内存上限。
- Edge 四入口验证 PDF 翻页、切换和销毁、缺失模块与 Worker、中文正文、跨表选择、超限和损坏文件回退。真实样本由 docx 9.5.1、exceljs 4.4.0、pdf-lib 1.17.1 生成。JQUAN_DOC_MODULES 指向包含这些包与 pdfjs-dist 5.4.624 的独立 node_modules。可运行 `node scripts/check-file-preview.cjs --real-docs`。默认测试使用内存生成的 ZIP 样本。
- 组件 gzip 4324 字节，预算 4096 → 4352。按需模块 gzip 4276 字节，独立上限 4608。装包文件 151 → 152，压缩预算 893 → 898 KiB。实包 918404 字节，增加 4881 字节。快检、类型、文档、聚合包一致性与本地安装通过。暂停 npm 发布。

## 后续计划与最初排期

### P1 · 组件一致性审计

10 处文件命中是静态线索。Carousel、Tabs、Accordion 的默认值是模块内常量，公开 mount 将显式选项放在属性之后。用缺省属性和 indicators 为 false 的轮播验证，实际保留了 false。没有证据表明 10 个组件都有可修改的全局 defaults 或全部出现线上覆盖。缺属性时硬编码 true 仍有默认值漂移风险。

- 已为上述三件和 infiniteScroll、select、upload、dateTimePicker、formValidator、popover、tagInput 建表。按实际声明式和命令式入口测缺失、空串、true、false、显式 false 和重挂。将 0、off 当成兼容性决策，避免直接改变旧站行为。
- 缺少属性时仅合并已声明的项。确认存在复用需求后在 DOM 工具评估共享读取器。保留 Core 的 CSS 引擎职责。不要对所有配置的 null 做统一回填。
- 浮层、存储家族先列出职责、相互依赖和卸载行为。沿用现有 DOM 边界和组件复用检查。switch、图片浏览、富文本按项目需求另列，暂不合并现有组件。

### P1 · mdViewer 1.3 与 contentOutlinePanel 1.1（交付情况见第三批）

已复测锚点、表格和代码。其余按实际锁定的 marked 和 DOMPurify 验证清洗后锚点、表格、代码、公式、SVG 和重复渲染。1.2.1 已改用 data 标记。逐项核对 style、foreignObject 和链接策略。隔离每次解析的 renderer，验证交替渲染两篇文章时目录不串用。

保留现有 tocSelector 和 {level,text,id} 输出。交互目录显式开启，按需导入面板，兼容 text 到 title。由面板独占交互容器，避免每次滚动重建按钮。页面与内部容器均测固定头部偏移、重复标题、图片延迟加载、跳转锁、焦点保持和 destroy 后监听归零。

### P1 · mdBlocks 1.0（交付情况见第四批）

同意独立协议。Markdown 源文可保留，解析结果供查看器和未来编辑器共享。第一批仅 callout、details、steps、cards。用围栏代码、转义、中文、未知块、未闭合块和三层嵌套做往返测试。要求 parse → serialize → parse 结构等价，未识别片段逐字保留。关闭扩展时输出与未启用版本一致。用真实清洗器检查 data-jq-block。

### P1 · template 1.6 组件化分发（交付情况见第五批）

基于 1.5.0 现有 registerTemplate、异步取源和 include。第一步定义独立 HTML 片段的模板、JSON 数据和元信息，解析不执行脚本。第二步接入声明式 jq-fragment、具名注册和 include，第三步处理缓存、失效、并发、错误上下文和文档。默认同源，跨域逐个精确授权，校验重定向目标。第一版不开放任意来源和任意远端样式。验收重复注册、递归引用、并发去重、失败重试、卸载后迟到响应及现有运行时和构建性能。

### P2 · Carousel 视频与 videoBg（视频轮播见第六批，视频背景见第七批）

- 视频轮播建议从 1.10 开始。先支持单项可见、显式视频模式、原生视频与海报。绕开媒体克隆，激活才挂源，切走暂停。默认等 ended，拒播、错误和超时都能继续。验证隐藏页、减弱动效、快速连切、销毁、无视频回归。多项可见与缩略图同步的播放规则需另定。
- videoBg 先交付视频、海报、容器背景三级回退。可见性、节流网络、减弱动效、手动暂停与销毁共享媒体测试。弹层复用 video 控件。dialog 1.5 的 openRecord 在安装闭包内，先评估公开接口与焦点恢复。HLS、画布和弹层后置，禁止默认加载播放器依赖。

### P2 · filePreview（见第八、九批）

采用审计勘误，Markdown 调用 mdViewer。首批纯文本、Markdown、普通位图与下载卡。文本走纯文本节点，拒绝主动内容，不直接内嵌 SVG。第二批引入 PDF worker。DOCX 和 XLSX 作为可选适配器，处理库按需自托管。文件链接由宿主授权，类型不明、超限和失败时保留下载入口。以 DOCX 8 MiB、XLSX 12 MiB 和 5000 行为初始试验值，另测解压与内存上限。验收切换取消、对象 URL 释放、过期结果丢弃及首次预览前零库请求。

## 分发与验收

第一批实包 145 文件、888785 字节，距 868 KiB 上限仅 47 字节。新增功能前先对照消费者清单测量独立文件、聚合包和 npm 包。按需导入能减少浏览器请求，npm 包仍可能包含这些文件。大库和转换器优先外置。每批同步类型、组件文档、项目 Skill、清单和必要产物。

```sh
node scripts/check-tooltip-lifecycle-browser.cjs
node scripts/check-tooltip-lifecycle-browser.cjs --examples
node scripts/check-dom-resolver-browser.cjs --batch content
node scripts/check-semantic-theme-browser.cjs
node scripts/check-semantic-overlays-browser.cjs
node scripts/check-review-mode-carousel-controls-browser.cjs
npm run check -- --only quick
npm run build:components -- --check
npm run check:component-docs
npm run check:docs
npm run check:packlist
```

上述专项通过。发布候选仍需全量 verify。
