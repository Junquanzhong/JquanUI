// JquanUI component documentation: mdBlocks
export default {
  "id": "mdBlocks",
  "title": "MdBlocks",
  "chinese": "Markdown 内容块",
  "category": "浏览器工具",
  "version": "1.0.0",
  "file": "dist/components/mdBlocks.js",
  "api": "JquanUIComponents.mdBlocksApi",
  "kind": "service",
  "summary": "在 Markdown 中编写提示、折叠区、步骤和卡片。效果预览并排显示可编辑的 Markdown 源文与 mdViewer 渲染结果；组件本身负责解析和序列化内容块，不额外引入 UI。",
  "install": "const api = await JquanUI.import('mdBlocks', {install:false});",
  "declarative": "<script src=\"./dist/core/JquanUI@Core.js\"></script>\n<article id=\"guide\"></article>\n<script type=\"module\">\nconst md = await JquanUI.import('mdViewer', {install:false});\nconst source = [\n  '::: warn 出发前', '先查看天气预报。', ':::',\n  '::: steps', '1. 下载地图', '2. 确认路线', ':::',\n  '::: details 装备清单 open', '雨衣和饮用水', ':::',\n  '::: cards cols=2', '::: card 东线', '沿溪走三公里。', ':::',\n  '::: card 西线', '经竹林到山顶。', ':::', ':::'\n].join('\\n');\nconst view = await md.mount('#guide', {source, blocks:true, highlight:false});\naddEventListener('pagehide', () => view?.destroy(), {once:true});\n</script>",
  "imperative": "const api = await JquanUI.import('mdBlocks', {install:false});\nconst nodes = api.parse('::: tip 提示\\n先保存。\\n:::');\nif (nodes[0].type === 'callout') nodes[0].attrs.title = '发布之前';\nconsole.log(api.serialize(nodes));",
  "attrs": [
    [
      "::: note / tip / warn / danger 标题",
      "提示块。标题按纯文本处理，正文支持 Markdown。"
    ],
    [
      "::: details 标题 open",
      "原生 details。末尾单独的 open 表示默认展开，省略则折叠。"
    ],
    [
      "::: steps",
      "正文写 Markdown 有序列表。"
    ],
    [
      "::: cards cols=2",
      "列数为 1 到 4，默认 2。每张卡片用 ::: card 标题 开始并独立闭合。"
    ]
  ],
  "methods": [
    [
      "parse(source: string)",
      "返回 MdBlockNode[]。容器含 type、attrs、children、raw、source。普通 Markdown 与原文节点分别为 markdown 和 literal。"
    ],
    [
      "serialize(nodes)",
      "返回 Markdown 字符串。规范化已识别的块头与默认列数，修改属性时保持单行标题和合法枚举。非法色调、列数和多行标题会抛 TypeError。"
    ],
    [
      "extension()",
      "返回 marked 12 的块扩展。独立使用时传给新的 Marked({extensions:[api.extension()]})，渲染结果需要调用方清洗。"
    ]
  ],
  "notes": [
    "效果预览左侧可直接修改 Markdown，右侧展示通过 mdViewer 的 blocks:true 渲染结果；标题、提示块、details、步骤和卡片会在同一份源文中保持对应。此演示依赖 mdViewer 使用的 Marked 与 DOMPurify CDN。",
    "标记从行首开始，使用单独一行 ::: 闭合。反斜杠转义和代码围栏内的标记按普通 Markdown 处理。最多解析三层，未知、未闭合和过深的块保留为原文。",
    "编辑时保存 Markdown。修改容器 attrs 或子节点 raw 后再序列化。外部传入的 source 为 html 的节点按 raw 原样保存。不要把未经清洗的原文直接注入 DOM。",
    "独立解析无第三方依赖、无实例和销毁步骤。mdViewer 1.4 启用 blocks 后才加载本组件，统一执行默认清洗，阅读器卸载调用 destroy()。"
  ],
  "examples": [
    {
      "id": "module",
      "title": "四种内容块",
      "language": "html",
      "code": "<script src=\"./dist/core/JquanUI@Core.js\"></script>\n<article id=\"guide\"></article>\n<script type=\"module\">\nconst md = await JquanUI.import('mdViewer', {install:false});\nconst source = [\n  '::: warn 出发前', '先查看天气预报。', ':::',\n  '::: steps', '1. 下载地图', '2. 确认路线', ':::',\n  '::: details 装备清单 open', '雨衣和饮用水', ':::',\n  '::: cards cols=2', '::: card 东线', '沿溪走三公里。', ':::',\n  '::: card 西线', '经竹林到山顶。', ':::', ':::'\n].join('\\n');\nconst view = await md.mount('#guide', {source, blocks:true, highlight:false});\naddEventListener('pagehide', () => view?.destroy(), {once:true});\n</script>",
      "preview": false
    },
    {
      "id": "api",
      "title": "修改标题并保存",
      "language": "javascript",
      "code": "const api = await JquanUI.import('mdBlocks', {install:false});\nconst nodes = api.parse('::: tip 提示\\n先保存。\\n:::');\nif (nodes[0].type === 'callout') nodes[0].attrs.title = '发布之前';\nconsole.log(api.serialize(nodes));",
      "preview": false
    }
  ]
};
