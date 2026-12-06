// JquanUI component documentation: contentOutlinePanel
export default {
  "id": "contentOutlinePanel",
  "title": "ContentOutlinePanel",
  "chinese": "内容大纲面板",
  "category": "页面结构",
  "version": "1.0.1",
  "file": "dist/components/contentOutlinePanel.js",
  "api": "JquanUIComponents.contentOutlinePanelApi",
  "summary": "用于展示文档或长内容的大纲导航，支持层级缩进和当前节点高亮。",
  "install": "// Core 之后，在 module 或 async 函数中：\nconst component = await JquanUI.import('contentOutlinePanel');\n// 手动 script：加载组件脚本后 JquanUI.use(JquanUIComponents.contentOutlinePanel);",
  "declarative": "<aside jq-content-outline-panel id=\"demo-content-outline-panel\"></aside>",
  "imperative": "const outline = JquanUIComponents.contentOutlinePanelApi.mount('#demo-content-outline-panel', {\n  items\n});\n\noutline.activate('section-2');\noutline.state();",
  "attrs": [
    [
      "`jq-content-outline-panel`",
      "根节点"
    ],
    [
      "`items[].title / level / meta`",
      "大纲项字段"
    ]
  ],
  "methods": [
    [
      "`mount(target, options)`",
      "挂载大纲面板"
    ],
    [
      "`activate(itemId)`",
      "激活当前项"
    ],
    [
      "`setItems(items)`",
      "更新大纲列表"
    ],
    [
      "`state()`",
      "读取当前状态"
    ],
    [
      "`destroy(target) / handle.destroy()`",
      "API 返回成功销毁的 boolean；handle.destroy() 释放实例。页面卸载时主动调用。"
    ]
  ],
  "notes": [
    "适合文档编辑、长文章编辑器、知识库详情页。",
    "1.0.1 优先复用 DOM 1.3 resolveElement；import 自动先加载/安装 DOM。手动 script 未加载 DOM、旧 DOM 缺少该方法时保留原生回退，晚加载后自动复用。requires 保持原值；状态、事件和更新方法保持原契约。",
    "target 为选择器字符串或元素；未命中/falsy/非元素节点返回 null，非法选择器抛 SyntaxError，无 id/根回退。重复 mount 返回原句柄；传参挂载的根节点不加 jq 自动增强属性。销毁释放自有监听和实例标记，保留已渲染内容；重挂得到新句柄。"
  ],
  "kind": "ui",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<aside jq-content-outline-panel id=\"demo-content-outline-panel\"></aside>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const outline = JquanUIComponents.contentOutlinePanelApi.mount('#demo-content-outline-panel', {\n  items\n});\n\noutline.activate('section-2');\noutline.state();",
      "preview": false
    },
    {
      "id": "import-lifecycle",
      "title": "按需导入、参数化挂载与卸载",
      "language": "html",
      "code": "<section id=\"content-root\"></section>\n<script src=\"./dist/core/JquanUI@Core.js\"></script>\n<script type=\"module\">\n  const component = await JquanUI.import('contentOutlinePanel');\n  const handle = component.mount('#content-root', { items: [{ id: 'intro', title: '简介', level: 2 }] });\n  window.addEventListener('pagehide', () => handle?.destroy(), { once: true });\n</script>",
      "preview": false
    }
  ]
};
