// JquanUI component documentation: batchActions
export default {
  "id": "batchActions",
  "title": "BatchActions",
  "chinese": "批量操作栏",
  "category": "数据与状态",
  "version": "1.0.1",
  "file": "dist/components/batchActions.js",
  "api": "JquanUIComponents.batchActionsApi",
  "summary": "面向表格和列表的批量操作栏，支持选中数量联动、危险动作、禁用态和执行事件 payload。",
  "install": "// Core 之后，在 module 或 async 函数中：\nconst component = await JquanUI.import('batchActions');\n// 手动 script：加载组件脚本后 JquanUI.use(JquanUIComponents.batchActions);",
  "declarative": "<section jq-batch-actions id=\"demo-batch-actions\"></section>",
  "imperative": "const batch = JquanUIComponents.batchActionsApi.mount('#demo-batch-actions', {\n  selected: ['post-1', 'post-2'],\n  actions\n});\n\nbatch.setSelected(['post-3']);\nbatch.trigger('publish');",
  "attrs": [
    [
      "`jq-batch-actions`",
      "根节点"
    ],
    [
      "`jq-batch-actions-trigger`",
      "单个操作按钮"
    ],
    [
      "`selected`",
      "当前选中项 id 列表"
    ],
    [
      "`actions[].minSelected`",
      "最少选中数量要求"
    ],
    [
      "`actions[].tone`",
      "默认或危险动作样式"
    ]
  ],
  "methods": [
    [
      "`mount(target, options)`",
      "挂载批量操作栏"
    ],
    [
      "`setSelected(ids)`",
      "同步表格/列表当前选中项"
    ],
    [
      "`setActions(actions)`",
      "替换动作列表"
    ],
    [
      "`trigger(key)`",
      "命令式触发某个操作"
    ],
    [
      "`selected() / clear() / state()`",
      "读取选中项、清空、读取状态"
    ],
    [
      "`destroy(target) / handle.destroy()`",
      "成功销毁返回 true，API 找不到实例返回 false；卸载时主动调用，保留已渲染内容。"
    ]
  ],
  "notes": [
    "适合 CMS 内容列表、订单列表、素材列表、用户列表的批量发布、删除、移动分类、导出。",
    "1.0.1 优先复用 DOM 1.3 resolveElement；import 自动先加载/安装 DOM。手动 script 未加载 DOM、旧 DOM 缺少方法时保留原生回退；晚加载后复用。requires 不变，状态/事件保持原契约。",
    "target 为选择器或元素；未命中/falsy/非元素节点返回 null，非法选择器抛 SyntaxError，无 id/root 回退。重复 mount 返回原句柄；传参挂载根节点不加 jq 自动增强属性。destroy 释放监听和实例标记并保留渲染内容，重挂返回新句柄。",
    "options.selected/actions 为数组，默认 []；action 接受 key/label/tone/minSelected/confirm。selected()/state() 返回快照；trigger(key) 未命中或数量不足时不发 execute。",
    "只发 execute/change 事件，不执行批量请求。minSelected 默认 1（0 也按 1 处理），selected 转为字符串数组且不去重。confirm 默认 false；事件 confirmed 只是配置元数据，不代表弹出确认框或用户已确认，业务必须自行确认后提交。",
    "事件在根节点冒泡：jquan:batch-actions:change、jquan:batch-actions:execute；detail 含当前状态和动作信息。组件不持有网络或 Data 资源。"
  ],
  "kind": "service",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<section jq-batch-actions id=\"demo-batch-actions\"></section>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const batch = JquanUIComponents.batchActionsApi.mount('#demo-batch-actions', {\n  selected: ['post-1', 'post-2'],\n  actions\n});\n\nbatch.setSelected(['post-3']);\nbatch.trigger('publish');",
      "preview": false
    },
    {
      "id": "import-lifecycle",
      "title": "按需导入、参数化挂载与卸载",
      "language": "html",
      "code": "<section id=\"admin-root\"></section>\n<script src=\"./dist/core/JquanUI@Core.js\"></script>\n<script type=\"module\">\n  const component = await JquanUI.import('batchActions');\n  const handle = component.mount('#admin-root', { selected: ['page-1'], actions: [{ key: 'archive', label: '归档', minSelected: 1, confirm: true }] });\n  // confirm 仅为元数据：业务监听 execute 后自行确认，再提交。\n  window.addEventListener('pagehide', () => handle?.destroy(), { once: true });\n</script>",
      "preview": false
    }
  ]
};
