// JquanUI component documentation: mediaLibraryPanel
export default {
  "id": "mediaLibraryPanel",
  "title": "MediaLibraryPanel",
  "chinese": "媒体库面板",
  "category": "内容与媒体",
  "version": "1.0.1",
  "file": "dist/components/mediaLibraryPanel.js",
  "api": "JquanUIComponents.mediaLibraryPanelApi",
  "summary": "面向 CMS 素材库的选择面板，支持搜索、选中和素材结果输出。",
  "install": "// Core 之后，在 module 或 async 函数中：\nconst component = await JquanUI.import('mediaLibraryPanel');\n// 手动 script：加载组件脚本后 JquanUI.use(JquanUIComponents.mediaLibraryPanel);",
  "declarative": "<section jq-media-library-panel id=\"demo-media-library-panel\"></section>",
  "imperative": "const panel = JquanUIComponents.mediaLibraryPanelApi.mount('#demo-media-library-panel', {\n  items\n});\n\npanel.select('asset-1');\npanel.values();",
  "attrs": [
    [
      "`jq-media-library-panel`",
      "根节点"
    ],
    [
      "`items[].id / title / type / url / meta`",
      "素材项字段"
    ],
    [
      "`jq-media-library-search`",
      "搜索输入"
    ],
    [
      "`jq-media-library-item`",
      "素材项"
    ]
  ],
  "methods": [
    [
      "`mount(target, options)`",
      "挂载媒体库面板"
    ],
    [
      "`setItems(items)`",
      "替换素材列表"
    ],
    [
      "`select(id)`",
      "程序化选中素材"
    ],
    [
      "`clear()`",
      "清空选中"
    ],
    [
      "`values() / state()`",
      "读取选中结果和状态"
    ],
    [
      "`destroy(target) / handle.destroy()`",
      "API 返回成功销毁的 boolean；handle.destroy() 释放实例。页面卸载时主动调用。"
    ]
  ],
  "notes": [
    "适合封面图、视频、附件选择，也适合资源库抽屉内容区。",
    "1.0.1 优先复用 DOM 1.3 resolveElement；import 自动先加载/安装 DOM。手动 script 未加载 DOM、旧 DOM 缺少该方法时保留原生回退，晚加载后自动复用。requires 保持原值；状态、事件和更新方法保持原契约。",
    "target 为选择器字符串或元素；未命中/falsy/非元素节点返回 null，非法选择器抛 SyntaxError，无 id/根回退。重复 mount 返回原句柄；传参挂载的根节点不加 jq 自动增强属性。销毁释放自有监听和实例标记，保留已渲染内容；重挂得到新句柄。"
  ],
  "kind": "ui",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<section jq-media-library-panel id=\"demo-media-library-panel\"></section>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const panel = JquanUIComponents.mediaLibraryPanelApi.mount('#demo-media-library-panel', {\n  items\n});\n\npanel.select('asset-1');\npanel.values();",
      "preview": false
    },
    {
      "id": "import-lifecycle",
      "title": "按需导入、参数化挂载与卸载",
      "language": "html",
      "code": "<section id=\"content-root\"></section>\n<script src=\"./dist/core/JquanUI@Core.js\"></script>\n<script type=\"module\">\n  const component = await JquanUI.import('mediaLibraryPanel');\n  const handle = component.mount('#content-root', { items: [{ id: 'cover', title: '封面', type: 'image' }], selected: [] });\n  window.addEventListener('pagehide', () => handle?.destroy(), { once: true });\n</script>",
      "preview": false
    }
  ]
};
