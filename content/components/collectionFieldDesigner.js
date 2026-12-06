// JquanUI component documentation: collectionFieldDesigner
export default {
  "id": "collectionFieldDesigner",
  "title": "CollectionFieldDesigner",
  "chinese": "字段建模器",
  "category": "数据与状态",
  "version": "1.0.1",
  "file": "dist/components/collectionFieldDesigner.js",
  "api": "JquanUIComponents.collectionFieldDesignerApi",
  "summary": "集合字段建模器，用于配置内容模型字段，支持字段名、类型、必填、默认值、排序和 schema 输出。",
  "install": "// Core 之后，在 module 或 async 函数中：\nconst component = await JquanUI.import('collectionFieldDesigner');\n// 手动 script：加载组件脚本后 JquanUI.use(JquanUIComponents.collectionFieldDesigner);",
  "declarative": "<section jq-collection-field-designer id=\"demo-field-designer\"></section>",
  "imperative": "const designer = JquanUIComponents.collectionFieldDesignerApi.mount('#demo-field-designer', {\n  fields\n});\n\ndesigner.appendField({ name: 'author', type: 'relation' });\ndesigner.schema();",
  "attrs": [
    [
      "`jq-collection-field-designer`",
      "根节点"
    ],
    [
      "`jq-collection-field-name / type / required / default`",
      "字段配置控件"
    ],
    [
      "`jq-collection-field-up / down`",
      "字段排序"
    ],
    [
      "`jq-collection-field-remove`",
      "删除字段"
    ],
    [
      "`jq-collection-field-designer-add`",
      "追加字段"
    ]
  ],
  "methods": [
    [
      "`mount(target, options)`",
      "挂载字段建模器"
    ],
    [
      "`appendField(field?)`",
      "追加字段"
    ],
    [
      "`removeField(id)`",
      "删除字段"
    ],
    [
      "`setFields(fields)`",
      "整体替换字段列表"
    ],
    [
      "`schema() / state()`",
      "读取标准化 schema 和当前状态"
    ],
    [
      "`destroy(target) / handle.destroy()`",
      "成功销毁返回 true，API 找不到实例返回 false；卸载时主动调用，保留已渲染内容。"
    ]
  ],
  "notes": [
    "适合 PocketBase collection 字段、Directus schema、Strapi content type 和 PbootCMS 自定义模型配置。",
    "1.0.1 优先复用 DOM 1.3 resolveElement；import 自动先加载/安装 DOM。手动 script 未加载 DOM、旧 DOM 缺少方法时保留原生回退；晚加载后复用。requires 不变，状态/事件保持原契约。",
    "target 为选择器或元素；未命中/falsy/非元素节点返回 null，非法选择器抛 SyntaxError，无 id/root 回退。重复 mount 返回原句柄；传参挂载根节点不加 jq 自动增强属性。destroy 释放监听和实例标记并保留渲染内容，重挂返回新句柄。",
    "options.fields 为数组，默认 []；字段 name/type/required/defaultValue 缺省为 field_N/text/false/空串。schema() 返回有序字段快照。",
    "只维护平铺字段描述和从 1 开始的 order，不生成数据库或执行迁移；Up/Down 越界不发移动事件。默认值由输入控件读为字符串，不按 type 转换或校验。",
    "事件在根节点冒泡：jquan:collection-field-designer:change；detail 含当前状态和动作信息。组件不持有网络或 Data 资源。"
  ],
  "kind": "service",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<section jq-collection-field-designer id=\"demo-field-designer\"></section>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const designer = JquanUIComponents.collectionFieldDesignerApi.mount('#demo-field-designer', {\n  fields\n});\n\ndesigner.appendField({ name: 'author', type: 'relation' });\ndesigner.schema();",
      "preview": false
    },
    {
      "id": "import-lifecycle",
      "title": "按需导入、参数化挂载与卸载",
      "language": "html",
      "code": "<section id=\"admin-root\"></section>\n<script src=\"./dist/core/JquanUI@Core.js\"></script>\n<script type=\"module\">\n  const component = await JquanUI.import('collectionFieldDesigner');\n  const handle = component.mount('#admin-root', { fields: [{ id: 'title', name: 'title', type: 'text', required: true }] });\n  window.addEventListener('pagehide', () => handle?.destroy(), { once: true });\n</script>",
      "preview": false
    }
  ]
};
