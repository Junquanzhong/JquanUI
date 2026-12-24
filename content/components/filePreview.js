// JquanUI component documentation: filePreview
export default {
  "id": "filePreview",
  "title": "FilePreview",
  "chinese": "文件预览",
  "category": "内容与媒体",
  "kind": "ui",
  "version": "1.1.0",
  "file": "dist/components/filePreview.js",
  "api": "JquanUIComponents.filePreviewApi",
  "summary": "从文件卡预览 UTF-8 文本、Markdown 和常见位图。可选 PDF 翻页、DOCX 正文和 XLSX 多表分页，默认点击加载。超限、格式不支持或预览失败时，保留已授权地址的下载入口。",
  "install": "const api = await JquanUI.import('filePreview');",
  "declarative": "<script src=\"./dist/core/JquanUI@Core.js\"></script>\n<div jq-file-preview class=\"grid gap-4 rounded-xl border p-5\"\n     data-file-preview-src=\"./examples/trail-list.txt\"\n     data-file-preview-name=\"行前清单.txt\"></div>\n<script type=\"module\">\n  await JquanUI.import('filePreview');\n</script>",
  "imperative": "// 在页面放置 <div id=\"attachment\"></div>\nconst api = await JquanUI.import('filePreview', {install:false});\nconst card = api.mount('#attachment', {src:'./examples/trail-notes.md'});\nconst result = await card.render();\nconsole.log(result?.status);\ncard.setSrc('./examples/video-bg-lake.webp');\naddEventListener('pagehide', e => { if (!e.persisted) card.destroy(); });",
  "attrs": [
    [
      "`src / data-file-preview-src`",
      "相对或绝对 HTTP(S) 地址。JS 还可以传入用户选择的 File，不上传文件。"
    ],
    [
      "`name / data-file-preview-name`",
      "显示名。按最后一个扩展名选择预览方式，默认使用文件名或 URL 路径末段。"
    ],
    [
      "`size / data-file-preview-size`",
      "可选的文件字节数，用于下载前判断上限。File 使用自身大小。"
    ],
    [
      "`mode / data-file-preview-mode`",
      "默认 manual，点击预览或调用 render() 时加载。auto 在挂载或更换文件时加载。"
    ],
    [
      "`maxBytes / data-file-preview-max-bytes`",
      "普通文件默认 2 MiB。启用文档预览后，PDF 和 DOCX 上限 8 MiB，XLSX 上限 12 MiB。maxBytes 可进一步调低文档上限。检查声明大小、响应头和实际读取字节。"
    ],
    [
      "`allowedOrigins`",
      "仅 JS 传入完整来源数组，默认同源，跨域读取需要 CORS。预览拒绝重定向。来源不合法时隐藏下载链接。"
    ],
    [
      "`office / data-file-preview-office`",
      "默认 false。JS 传 true 或声明式属性填 \"true\" 开启 DOCX 和 XLSX。需要现代浏览器的 DecompressionStream（deflate-raw）。"
    ],
    [
      "`pdfBase`",
      "仅 JS，默认关闭。传受信任的同源目录，例如 /vendor/pdfjs/。从同一版 pdfjs-dist/build 复制 pdf.mjs、pdf.worker.mjs 到该目录，按 JavaScript MIME 提供并允许模块 Worker。勿使用附件提供的路径。"
    ]
  ],
  "methods": [
    [
      "`mount(target, options?) / getHandle(target)`",
      "选择器或元素。挂载并返回句柄，重复挂载复用。getHandle 只查询，未命中返回 null。"
    ],
    [
      "`render()`",
      "Promise<FilePreviewState | null>。请求、解析或解码失败时返回 fallback。切换文件或卸载会取消旧任务并返回 null。"
    ],
    [
      "`setSrc(input)`",
      "传入 URL 字符串、File 或 { src, name?, size? }。返回当前句柄，销毁后返回 null。"
    ],
    [
      "`getState()`",
      "返回 name、adapter、status、bytes、fallbackReason。adapter 为 text、markdown、image、pdf、docx、xlsx 或 download。bytes 表示已完整读取的字节数。销毁后返回 null。"
    ],
    [
      "`destroy() / api.destroy(target)`",
      "终止请求与 PDF Worker，释放对象 URL 并恢复原节点。成功返回 true，重复调用返回 false。"
    ]
  ],
  "events": [
    [
      "`jquan:file-preview:idle / loading / ready / fallback`",
      "状态变化时在挂载节点冒泡，detail 为状态快照。fallbackReason 可能为 address、size、unsupported、timeout 或 error。"
    ]
  ],
  "notes": [
    "效果预览可在文本、Markdown 与图片文件之间切换，旁侧显示 adapter、加载状态、文件大小和回退原因；office 预览保持默认关闭。",
    "支持 TXT、LOG、CSV、JSON 原文，MD 和 Markdown 排版，PNG、JPEG、GIF 和 WebP 位图。SVG、HTML、旧版 DOC 和 XLS 文件只提供下载。位图还需通过文件签名和浏览器解码检查。",
    "部署时保留 dist/adapters/filePreview.mjs 与组件的相对路径。PDF 和 Office 默认只下载。开启后首次预览才请求适配器，PDF.js 由站点独立托管。",
    "PDF 使用单页画布和上一页、下一页按钮。测试版本 pdfjs-dist 5.4.624。未提供文本选择、表单和密码输入。缺少字体资源时部分字形可能缺失。",
    "DOCX 只读正文文字。XLSX 每页 50 行，显示可见工作表的原始数据和公式缓存值，不计算公式，不还原格式、日期样式或图片。可见表合计最多 32 张、5000 行、50000 个单元格、200 万字符，最多 128 列。",
    "Office 仅读取所需 XML，单项解压上限 8 MiB，合计 12 MiB。仅支持普通 ZIP 的存储和 Deflate 压缩。校验失败、缺少依赖、加密或超限时保留下载。",
    "Markdown 预览才导入 mdViewer，使用其 marked 和 DOMPurify 依赖。只保留基础排版，不启用远程图片、可点击链接或组件行为。加载失败可重试。",
    "预览等待限时 15 秒。仅使用宿主授权的附件来源。下载使用原始地址，跨域下载行为取决于服务端响应头。字节限制不等同于图片解码后的内存限制。",
    "通过本地 HTTP 服务打开 examples/file-preview.html，查看多附件和本地文件示例。"
  ],
  "examples": [
    {
      "id": "declarative",
      "title": "点击预览文本文件",
      "language": "html",
      "preview": false,
      "code": "<script src=\"./dist/core/JquanUI@Core.js\"></script>\n<div jq-file-preview class=\"grid gap-4 rounded-xl border p-5\"\n     data-file-preview-src=\"./examples/trail-list.txt\"\n     data-file-preview-name=\"行前清单.txt\"></div>\n<script type=\"module\">\n  await JquanUI.import('filePreview');\n</script>"
    },
    {
      "id": "imperative",
      "title": "预览 Markdown 并切换到图片",
      "language": "javascript",
      "preview": false,
      "code": "// 在页面放置 <div id=\"attachment\"></div>\nconst api = await JquanUI.import('filePreview', {install:false});\nconst card = api.mount('#attachment', {src:'./examples/trail-notes.md'});\nconst result = await card.render();\nconsole.log(result?.status);\ncard.setSrc('./examples/video-bg-lake.webp');\naddEventListener('pagehide', e => { if (!e.persisted) card.destroy(); });"
    },
    {
      "id": "documents",
      "title": "开启文档预览并切换附件",
      "language": "javascript",
      "preview": false,
      "code": "// 页面放置 <div id=\"documents\"></div>，并准备同源附件和 PDF.js\nconst api = await JquanUI.import('filePreview');\nconst viewer = api.mount('#documents', {\n  src:'/files/report.pdf', pdfBase:'/vendor/pdfjs/', office:true\n});\nawait viewer.render();\n// 在用户选择另一个附件时调用\nasync function showFile(file) {\n  viewer.setSrc(file);\n  return viewer.render();\n}\naddEventListener('pagehide', e => { if (!e.persisted) viewer.destroy(); });"
    }
  ]
};
