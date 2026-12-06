// JquanUI component documentation: queryToolbar
export default {
  "id": "queryToolbar",
  "title": "QueryToolbar",
  "chinese": "查询工具栏",
  "category": "数据与状态",
  "version": "1.0.1",
  "file": "dist/components/queryToolbar.js",
  "api": "JquanUIComponents.queryToolbarApi",
  "summary": "后台列表页顶部查询工具栏，支持关键词搜索、筛选项、排序、apply/reset 和标准化 query 输出。",
  "install": "// Core 之后，在 module 或 async 函数中：\nconst component = await JquanUI.import('queryToolbar');\n// 手动 script：加载组件脚本后 JquanUI.use(JquanUIComponents.queryToolbar);",
  "declarative": "<section jq-query-toolbar id=\"demo-query-toolbar\"></section>",
  "imperative": "const toolbar = JquanUIComponents.queryToolbarApi.mount('#demo-query-toolbar', {\n  keyword: 'cms',\n  filterFields,\n  sortOptions\n});\n\ntoolbar.setKeyword('pocketbase');\ntoolbar.setFilter('status', 'published');\ntoolbar.apply();",
  "attrs": [
    [
      "`jq-query-toolbar`",
      "根节点"
    ],
    [
      "`jq-query-toolbar-search`",
      "关键词搜索输入"
    ],
    [
      "`jq-query-toolbar-filter`",
      "筛选项控件"
    ],
    [
      "`jq-query-toolbar-sort`",
      "排序选择"
    ],
    [
      "`jq-query-toolbar-apply / reset`",
      "查询与重置动作"
    ]
  ],
  "methods": [
    [
      "`mount(target, options)`",
      "挂载查询工具栏"
    ],
    [
      "`setKeyword(keyword)`",
      "设置关键词"
    ],
    [
      "`setFilter(key, value) / setFilters(filters)`",
      "设置筛选条件"
    ],
    [
      "`setSort(sort) / apply() / reset()`",
      "排序、查询和重置"
    ],
    [
      "`query() / state()`",
      "读取标准化 query 和运行时状态"
    ],
    [
      "`destroy(target) / handle.destroy()`",
      "成功销毁返回 true，API 找不到实例返回 false；卸载时主动调用，保留已渲染内容。"
    ]
  ],
  "notes": [
    "适合 Directus / Strapi / PocketBase / PbootCMS 的内容列表、用户列表、订单列表顶栏。",
    "1.0.1 优先复用 DOM 1.3 resolveElement；import 自动先加载/安装 DOM。手动 script 未加载 DOM、旧 DOM 缺少方法时保留原生回退；晚加载后复用。requires 不变，状态/事件保持原契约。",
    "target 为选择器或元素；未命中/falsy/非元素节点返回 null，非法选择器抛 SyntaxError，无 id/root 回退。重复 mount 返回原句柄；传参挂载根节点不加 jq 自动增强属性。destroy 释放监听和实例标记并保留渲染内容，重挂返回新句柄。",
    "options.keyword/sort 默认为空串，filters 为 {}，filterFields/sortOptions 为 []，searchPlaceholder 为 Search。field.type 默认 select，另支持 date/number/文本；query()/state() 返回快照。",
    "只维护 { keyword, filters, sort } 并发 change/apply/reset 事件，不自动请求或绑定 Table/Data。输入筛选值保留字符串；query 省略空串/null，保留 0。setFilters 只替换当前已有筛选键，缺失键清空。",
    "事件在根节点冒泡：jquan:query-toolbar:change、jquan:query-toolbar:apply、jquan:query-toolbar:reset；detail 含当前状态和动作信息。组件不持有网络或 Data 资源。"
  ],
  "kind": "service",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<section jq-query-toolbar id=\"demo-query-toolbar\"></section>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const toolbar = JquanUIComponents.queryToolbarApi.mount('#demo-query-toolbar', {\n  keyword: 'cms',\n  filterFields,\n  sortOptions\n});\n\ntoolbar.setKeyword('pocketbase');\ntoolbar.setFilter('status', 'published');\ntoolbar.apply();",
      "preview": false
    },
    {
      "id": "import-lifecycle",
      "title": "按需导入、参数化挂载与卸载",
      "language": "html",
      "code": "<section id=\"admin-root\"></section>\n<script src=\"./dist/core/JquanUI@Core.js\"></script>\n<script type=\"module\">\n  const component = await JquanUI.import('queryToolbar');\n  const handle = component.mount('#admin-root', { filterFields: [{ key: 'status', label: '状态', options: ['draft', 'published'] }], filters: { status: 'draft' }, sortOptions: ['title', '-title'] });\n  window.addEventListener('pagehide', () => handle?.destroy(), { once: true });\n</script>",
      "preview": false
    }
  ]
};
