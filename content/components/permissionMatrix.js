// JquanUI component documentation: permissionMatrix
export default {
  "id": "permissionMatrix",
  "title": "PermissionMatrix",
  "chinese": "权限矩阵",
  "category": "数据与状态",
  "version": "1.0.1",
  "file": "dist/components/permissionMatrix.js",
  "api": "JquanUIComponents.permissionMatrixApi",
  "summary": "本地权限矩阵编辑器，支持整行/整列勾选、全选/清空和结构化布尔 payload；实际鉴权由业务服务执行。",
  "install": "// Core 之后，在 module 或 async 函数中：\nconst component = await JquanUI.import('permissionMatrix');\n// 手动 script：加载组件脚本后 JquanUI.use(JquanUIComponents.permissionMatrix);",
  "declarative": "<section jq-permission-matrix id=\"demo-permission-matrix\"></section>",
  "imperative": "const matrix = JquanUIComponents.permissionMatrixApi.mount('#demo-permission-matrix', {\n  rows,\n  columns,\n  values\n});\n\nmatrix.checkAll();\nmatrix.payload();",
  "attrs": [
    [
      "`jq-permission-matrix`",
      "根节点"
    ],
    [
      "`jq-permission-matrix-cell`",
      "单元格权限勾选"
    ],
    [
      "`jq-permission-matrix-row / column`",
      "整行/整列控制"
    ],
    [
      "`jq-permission-matrix-all`",
      "全选/清空控制"
    ],
    [
      "`values[rowKey][columnKey]`",
      "权限布尔值矩阵"
    ]
  ],
  "methods": [
    [
      "`mount(target, options)`",
      "挂载权限矩阵"
    ],
    [
      "`setValues(values)`",
      "整体替换权限值"
    ],
    [
      "`checkAll() / clearAll()`",
      "全选或清空"
    ],
    [
      "`payload()`",
      "读取结构化权限矩阵"
    ],
    [
      "`state()`",
      "读取当前完整状态"
    ],
    [
      "`destroy(target) / handle.destroy()`",
      "成功销毁返回 true，API 找不到实例返回 false；卸载时主动调用，保留已渲染内容。"
    ]
  ],
  "notes": [
    "适合 Strapi 角色权限、Directus role policy、PocketBase 管理端菜单授权和 CMS 后台动作控制。",
    "1.0.1 优先复用 DOM 1.3 resolveElement；import 自动先加载/安装 DOM。手动 script 未加载 DOM、旧 DOM 缺少方法时保留原生回退；晚加载后复用。requires 不变，状态/事件保持原契约。",
    "target 为选择器或元素；未命中/falsy/非元素节点返回 null，非法选择器抛 SyntaxError，无 id/root 回退。重复 mount 返回原句柄；传参挂载根节点不加 jq 自动增强属性。destroy 释放监听和实例标记并保留渲染内容，重挂返回新句柄。",
    "options.rows/columns 为数组，默认 []；values 为 rowKey→columnKey→值的对象，默认 {}，按布尔值规范化。payload/state 返回快照。",
    "只编辑页面内布尔矩阵；不是权限验证服务，不自动保存。values 只保留已声明 rows/columns 对应键；setValues 缺失单元格归 false。业务提交 payload 后由服务端校验权限。",
    "事件在根节点冒泡：jquan:permission-matrix:change；detail 含当前状态和动作信息。组件不持有网络或 Data 资源。"
  ],
  "kind": "service",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<section jq-permission-matrix id=\"demo-permission-matrix\"></section>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const matrix = JquanUIComponents.permissionMatrixApi.mount('#demo-permission-matrix', {\n  rows,\n  columns,\n  values\n});\n\nmatrix.checkAll();\nmatrix.payload();",
      "preview": false
    },
    {
      "id": "import-lifecycle",
      "title": "按需导入、参数化挂载与卸载",
      "language": "html",
      "code": "<section id=\"admin-root\"></section>\n<script src=\"./dist/core/JquanUI@Core.js\"></script>\n<script type=\"module\">\n  const component = await JquanUI.import('permissionMatrix');\n  const handle = component.mount('#admin-root', { rows: [{ key: 'pages', label: '页面' }], columns: [{ key: 'read', label: '读取' }], values: { pages: { read: true } } });\n  window.addEventListener('pagehide', () => handle?.destroy(), { once: true });\n</script>",
      "preview": false
    }
  ]
};
