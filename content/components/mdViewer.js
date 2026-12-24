// JquanUI component documentation: mdViewer
export default {
  "id": "mdViewer",
  "title": "MdViewer",
  "chinese": "Markdown 渲染器",
  "category": "浏览器工具",
  "version": "1.4.0",
  "file": "dist/components/mdViewer.js",
  "api": "JquanUIComponents.mdViewerApi",
  "summary": "1.4 可通过 blocks:true 按需渲染提示、折叠区、步骤和卡片。1.3 支持按需加载交互目录，点击跳转并随滚动高亮。1.2.1 每次解析独立传入渲染选项，保留清洗后的 data-jq-md-heading-anchor 和 data-jq-md-mermaid。单篇重复标题自动避开已占用的数字后缀，目录仍使用 level、text、id。支持 Markdown 渲染、TOC、Mermaid、代码块联动。",
  "install": "JquanUI.use(JquanUIComponents.codeBlock);\nJquanUI.use(JquanUIComponents.mdViewer);",
  "declarative": "<div jq-md id=\"doc-md\" data-md-source=\"#doc-md-source\"></div>\n<script id=\"doc-md-source\" type=\"text/markdown\">\n# 标题\n\n- 列表\n- 代码块\n</script>",
  "imperative": "JquanUIComponents.mdViewerApi.mount('#doc-md', {\n  source: '# 标题\\n\\n- 支持列表\\n- 支持代码块'\n});",
  "attrs": [
    [
      "`jq-md` / `data-jq-md`",
      "渲染入口"
    ],
    [
      "`data-md-source`",
      "从其他节点读取 Markdown 源"
    ],
    [
      "`data-md-source-text`",
      "直接提供内联 Markdown 文本"
    ]
  ],
  "methods": [
    ["`mountToc(target, handle, options?)`", "为已挂载的阅读器按需导入交互目录。阅读器重新渲染后自动同步，销毁时一并释放。"],
    [
      "`mount(target, options)`",
      "挂载渲染器"
    ],
    [
      "`render / update`",
      "重渲染与局部更新"
    ],
    [
      "`parse(markdown, options)`",
      "只做解析"
    ],
    [
      "`destroy(target)`",
      "销毁"
    ]
  ],
  "notes": [
    "标题锚点仅过渡透明度；系统减弱动效时立即出现。",
    "交互目录完整示例见 examples/md-viewer-outline.html。静态链接沿用 toc:true 和 tocSelector。交互目录由 mountToc 按需导入 contentOutlinePanel，无需再手动挂载。",
    "如果组件文档后续想支持 md 源文件渲染，这个组件很合适。",
    "目标字符串先做 CSS 查询，未命中再按裸 id 查找；直接节点仅接受当前 realm HTMLElement。DOM 为 optional：只导入本组件不下载 dom，显式 await JquanUI.import('dom') 后复用 dom.query，旧 DOM 缺少 query 时保留原生回退；Full 精选清单不变。",
    "非法或空CSS保留SyntaxError；缺失容器抛组件Error。mount同ID退休旧实例；get对节点核对身份。存活mount/get/render/update复用稳定句柄；退休element/options为null，html/markdown为空串，toc为空数组，render为Promise<null>、update为null、destroy为false。API.render找不到实例仍reject。",
    "新render、update、destroy或同ID重挂使旧任务及时返回null，并AbortController取消该任务自己的源Markdown fetch；已发生的DOM提交或通知不回滚，第三方共享加载/已开始的高亮、Mermaid、MathJax工作不自动中断。每任务持有独立内容子树，失效任务不继续更新TOC、状态类或回调。",
    "autoRender:false挂载不加载解析器；render/parse仍依赖marked12.0.2和DOMPurify3.1.6 CDN，Mermaid/MathJax按开关与内容加载。destroy保留已提交DOM和外部TOC，断开实例observer、取消任务并清理其loadingClass与自有子组件资源。",
    "观察器在本任务渲染期间断开，完成后按当前autoObserve重连，避免自身DOM写入循环；期间的外部内容变化不另排队。update只更新配置/观察开关并使旧任务失效，不自动render。onRender返回后如回调销毁/重挂/再render，旧render返回null。autoRender挂载期间实例退休时mount返回null，且不再创建观察器。",
    "1.2 通过实际 codeBlockApi.mount 挂载高亮，以 pre 为来源节点，保存返回句柄。先显式 await JquanUI.import(\"codeBlock\",{install:false})，再导入/挂载 MdViewer；CodeBlock 是可选协作组件，单独导入 MdViewer 不会下载高亮库。缺少 CodeBlock 时保留普通代码。",
    "新内容提交前释放旧内容的 CodeBlock 句柄与 MathJax.typesetClear([container]) 记录；destroy 释放同一资源集合，保留已提交 HTML/TOC 的既有契约。已开始的第三方任务仍运行在原内容子树，晚到 CodeBlock 句柄会立即销毁，晚到数学排版会再次清理记录；不销毁无关 CodeBlock、MathJax 或共享库。update 不移除已完成内容的资源，直到下次实际替换或 destroy；进行中任务仍被取消。",
    "marked/DOMPurify、Mermaid、MathJax 和 CodeBlock 高亮核心/语言包加载失败后，下次显式 render/parse/mount 可重新尝试；同一时间共享一次加载，不后台循环重试。ES 模块失败可能被浏览器缓存，后续失败重试请求给相同版本 URL 附加 jq-retry 计数，首次 URL 和库版本不变。必需解析依赖仍 reject/onError；可选图表/数学/高亮仍按原策略降级。",
    "MathJax 可保留业务预配置，等待 script load/startup.promise 后使用 API；自有失败脚本移除，外部脚本不删除。Mermaid 只缓存完成 initialize 的对象。自定义 CDN/CSP/网络需允许这些版本与失败重试查询串；不声称真实第三方语法、净化和图形渲染已由生命周期夹具验收。",
    "失败重试针对各固定版本入口 URL；第三方传递依赖的浏览器缓存策略不由本组件管理，传递依赖持续失败时仍可能需要刷新页面。加载成功后保留共享模块，不因单个实例销毁而卸载。"
  ],
  "kind": "service",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<div jq-md id=\"doc-md\" data-md-source=\"#doc-md-source\"></div>\n<script id=\"doc-md-source\" type=\"text/markdown\">\n# 标题\n\n- 列表\n- 代码块\n</script>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "JquanUIComponents.mdViewerApi.mount('#doc-md', {\n  source: '# 标题\\n\\n- 支持列表\\n- 支持代码块'\n});",
      "preview": false
    },
    {
      "id": "blocks", "title": "Markdown 内容块", "language": "html", "preview": false, "code": "<script src=\"./dist/core/JquanUI@Core.js\"></script>\n<article id=\"guide\"></article>\n<script type=\"module\">\nconst md = await JquanUI.import('mdViewer', {install:false});\nconst source = [\n  '::: warn 出发前', '先查看天气预报。', ':::',\n  '::: steps', '1. 下载地图', '2. 确认路线', ':::',\n  '::: details 装备清单 open', '雨衣和饮用水', ':::',\n  '::: cards cols=2', '::: card 东线', '沿溪走三公里。', ':::',\n  '::: card 西线', '经竹林到山顶。', ':::', ':::'\n].join('\\n');\nconst view = await md.mount('#guide', {source, blocks:true, highlight:false});\naddEventListener('pagehide', () => view?.destroy(), {once:true});\n</script>"
    },
    {
      "id": "interactive-outline",
      "title": "按需加载交互目录",
      "language": "html",
      "preview": false,
      "code": "<script src=\"./dist/core/JquanUI@Core.js\"></script>\n<nav id=\"outline\" aria-label=\"手册章节\"></nav>\n<div id=\"reader\" class=\"h-40 overflow-auto\" tabindex=\"0\">\n  <article id=\"post\" class=\"p-3 pb-40\"></article>\n</div>\n<script type=\"module\">\nconst md = await JquanUI.import('mdViewer', {install:false});\nconst article = await md.mount('#post', {\n  source: ['# 手册','## 起步','打开页面。','## 预览','选择章节。','## 发布','检查内容。'].join('\\n\\n'),\n  highlight:false\n});\nconst toc = await md.mountToc('#outline', article, {\n  root:document.getElementById('reader'), levels:[2,3], offset:12\n});\naddEventListener('pagehide', () => article.destroy(), {once:true});\n</script>"
    },
    {
      "id": "resolver-lifecycle",
      "title": "最小完整示例：延迟解析配置与卸载",
      "language": "html",
      "preview": false,
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n<script src=\"./dist/core/JquanUI@Core.js\"></script></head>\n<body class=\"p-4\"><main class=\"mx-auto max-w-2xl grid gap-4\"><article id=\"sample\">等待显式渲染的 Markdown</article><output id=\"sample-status\"></output></main>\n<script type=\"module\">\nconst api = await JquanUI.import('mdViewer', {install:false});\nconst handle = await api.mount('sample', {source:'# 项目说明',autoRender:false,highlight:false,mermaid:false});\n// 首次 await handle.render() 会按现有实现加载 marked 和 DOMPurify CDN。\n// destroy 使任务返回 null，取消源文件 fetch，保留已提交 DOM。\ndocument.querySelector('#sample-status').textContent = '已挂载';\nwindow.resolverExample = {name:'mdViewer',handle};\nwindow.addEventListener('pagehide',()=>{handle.destroy();document.querySelector('#sample-status').textContent='已销毁';},{once:true});\n</script></body></html>"
    },
    {
      "id": "stable-lifecycle",
      "title": "最小完整示例：最新渲染、重挂与卸载",
      "language": "html",
      "preview": false,
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n<script src=\"./dist/core/JquanUI@Core.js\"></script></head><body class=\"p-4\"><main class=\"mx-auto max-w-2xl grid gap-4\"><article id=\"preview\"></article><output id=\"lifecycle-status\"></output></main>\n<script type=\"module\">\nconst api = await JquanUI.import('mdViewer', {install:false});\nconst options = {autoRender:false,highlight:false,mermaid:false,math:false};\nconst old = await api.mount('#preview', options);\nconst first = old.render({source:'# 第一版'});\nconst latest = old.render({source:'# 最新版'});\nconst [discarded] = await Promise.all([first,latest]); // 旧任务返回 null\nold.destroy();\nconst live = await api.mount('#preview', options);\nconst retired = await old.render({source:'# 旧句柄写入'}); // null，不触碰重挂实例\nawait live.render({source:'# 重挂后的内容'});\ndocument.querySelector('#lifecycle-status').textContent = '旧任务丢弃：' + (discarded === null) + '；旧句柄隔离：' + (retired === null);\nwindow.mdLifecycleExample = {old,live,discarded,retired};\nwindow.addEventListener('pagehide',()=>live.destroy(),{once:true});\n</script></body></html>"
    },
    {
      "id": "resource-lifecycle",
      "title": "最小完整示例：按需高亮与子组件释放",
      "language": "html",
      "preview": false,
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><script src=\"./dist/core/JquanUI@Core.js\"></script></head>\n<body class=\"p-4\"><main class=\"mx-auto max-w-2xl grid gap-4\"><article id=\"preview\"></article><output id=\"status\"></output></main><script type=\"module\">\nawait JquanUI.import('codeBlock',{install:false});const api=await JquanUI.import('mdViewer',{install:false});\nconst handle=await api.mount('#preview',{autoRender:false,highlight:true,mermaid:false,math:false});\ntry{await handle.render({source:'# Guide\\n\\n```javascript\\nconst value = 1;\\n```'});document.querySelector('#status').textContent='已渲染';}catch(error){document.querySelector('#status').textContent='加载失败，可再次调用 handle.render()';}\nwindow.resourceExample={handle};addEventListener('pagehide',()=>handle.destroy(),{once:true});\n</script></body></html>"
    }
  ],
  "schema": {
    "mountToc": {
      "signature": "await api.mountToc(target, handle, options?)",
      "options": [
        ["target", "string | HTMLElement", "必填", "正文外独立空容器，请勿附加自动挂载标记。已被其他实例占用时返回 null。"],
        ["handle", "MdViewerHandle", "必填", "当前阅读器的有效句柄，每个阅读器管理一个交互目录。"],
        ["root", "HTMLElement | null", "null", "正文的滚动容器，省略时跟随窗口。"],
        ["levels", "number[]", "全部", "只显示指定级别，handle.toc() 仍保留全部标题。"],
        ["offset", "number", "0", "顶部遮挡高度，单位为像素。"]
      ],
      "returns": "Promise<OutlineHandle | null>。无效句柄、离线目标或过期请求返回 null。模块加载失败时拒绝，可重试。只用 tocSelector 仍生成静态链接。示例见 examples/md-viewer-outline.html。"
    },
    "mount": {
      "signature": "api.mount(target, options)",
      "options": [
        [
          "target",
          "string | HTMLElement",
          "必填",
          "当前realmHTMLElement；CSS/裸id，非法/空串保留SyntaxError。"
        ],
        [
          "source / src",
          "string",
          "''",
          "内联文本优先，否则读取 URL；src 使用原生 fetch。"
        ],
        [
          "autoRender / autoObserve",
          "boolean",
          "true / false",
          "挂载时渲染；可选观察内容变化。"
        ],
        [
          "highlight / mermaid / math",
          "boolean",
          "true / true / false",
          "可选代码高亮、图表、公式；相关资源另行加载。"
        ],
        [
          "toc / tocSelector",
          "boolean / string",
          "false / ''",
          "生成目录，tocSelector 也支持 CSS→裸 id 解析。"
        ],
        [
          "blocks", "boolean", "false", "启用 mdBlocks 1.0。支持 mount、render 和 parse，详细语法见 MdBlocks。"
        ],
        [
          "sanitize",
          "boolean",
          "true",
          "DOMPurify 清理输出；解析器和清理库仍来自 CDN。"
        ]
      ],
      "returns": "Promise<handle|null>；容器缺失/当前任务错误reject；autoRender期间实例退休为null。get为同一存活句柄或null，同节点重复mount仍替换实例。"
    },
    "lifecycle": {
      "signature": "handle.render(override?) / update(patch?) / destroy()",
      "options": [
        [
          "override / patch",
          "object",
          "{}",
          "同挂载配置；render合并配置并渲染，显式source空串直接渲染空内容。update只合并配置/观察开关且取消旧任务。"
        ],
        [
          "onRender / onError",
          "function | null",
          "null",
          "只通知当前任务；onRender({id,element,html,markdown,toc})，onError(error)。已发生的通知不回滚。"
        ]
      ],
      "returns": "render为Promise<同一handle|null>，失效null、当前错误reject；update为同一句柄或退休null；destroy首次true/退休false。已提交DOM保留；element/options退休null、html/markdown空串、toc空数组。依赖、取消和销毁边界见notes。"
    },
    "resources": {
      "signature": "handle.render(options?) / handle.destroy()",
      "options": [
        [
          "highlight / mermaid / math",
          "boolean",
          "true / true / false",
          "高亮需先导入 CodeBlock；共享库按内容与开关加载。"
        ]
      ],
      "returns": "render 为 Promise<稳定句柄|null>；当前必需依赖失败 reject；destroy 为 boolean 并释放自有子组件登记，不撤销 HTML。"
    }
  }
};
