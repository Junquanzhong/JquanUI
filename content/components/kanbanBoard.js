// JquanUI component documentation: kanbanBoard
export default {
  "id": "kanbanBoard",
  "title": "KanbanBoard",
  "chinese": "看板",
  "category": "数据展示",
  "version": "1.0.1",
  "file": "dist/components/kanbanBoard.js",
  "api": "JquanUIComponents.kanbanBoardApi",
  "summary": "用于任务流转、内容编排和工单协作的轻量看板组件，支持列分组和卡片跨列移动。",
  "install": "// Core 之后，在 module 或 async 函数中：\nconst component = await JquanUI.import('kanbanBoard');\n// 手动 script：加载组件脚本后 JquanUI.use(JquanUIComponents.kanbanBoard);",
  "declarative": "<section jq-kanban-board id=\"demo-kanban-board\"></section>",
  "imperative": "const board = JquanUIComponents.kanbanBoardApi.mount('#demo-kanban-board', {\n  columns\n});\n\nboard.appendCard('todo', { title: 'Write docs' });\nboard.moveCard('card-1', 'next');",
  "attrs": [
    [
      "`jq-kanban-board`",
      "根节点"
    ],
    [
      "`columns[].key / title / cards`",
      "看板列定义"
    ],
    [
      "`cards[].title / meta / description`",
      "卡片字段"
    ]
  ],
  "methods": [
    [
      "`mount(target, options)`",
      "挂载看板"
    ],
    [
      "`setColumns(columns)`",
      "整体替换列"
    ],
    [
      "`appendCard(columnKey, card)`",
      "向列中追加卡片"
    ],
    [
      "`moveCard(cardId, direction)`",
      "跨列移动卡片"
    ],
    [
      "`state()`",
      "读取当前看板结构"
    ],
    [
      "`destroy(target) / handle.destroy()`",
      "API 返回成功销毁的 boolean；handle.destroy() 释放实例。页面卸载时主动调用。"
    ]
  ],
  "notes": [
    "适合内容排期、审批池、客服工单、产品任务看板。",
    "1.0.1 优先复用 DOM 1.3 resolveElement；import 自动先加载/安装 DOM。手动 script 未加载 DOM、旧 DOM 缺少该方法时保留原生回退，晚加载后自动复用。requires 保持原值；状态、事件和更新方法保持原契约。",
    "target 为选择器字符串或元素；未命中/falsy/非元素节点返回 null，非法选择器抛 SyntaxError，无 id/根回退。重复 mount 返回原句柄；传参挂载的根节点不加 jq 自动增强属性。销毁释放自有监听和实例标记，保留已渲染内容；重挂得到新句柄。",
    "当前 Prev/Next 按钮或 moveCard 在相邻列移动；首末列越界保持原状态且不发送移动事件，不提供拖拽排序。"
  ],
  "kind": "ui",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<section jq-kanban-board id=\"demo-kanban-board\"></section>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const board = JquanUIComponents.kanbanBoardApi.mount('#demo-kanban-board', {\n  columns\n});\n\nboard.appendCard('todo', { title: 'Write docs' });\nboard.moveCard('card-1', 'next');",
      "preview": false
    },
    {
      "id": "import-lifecycle",
      "title": "按需导入、参数化挂载与卸载",
      "language": "html",
      "code": "<section id=\"content-root\"></section>\n<script src=\"./dist/core/JquanUI@Core.js\"></script>\n<script type=\"module\">\n  const component = await JquanUI.import('kanbanBoard');\n  const handle = component.mount('#content-root', { columns: [{ key: 'todo', title: '待办', cards: [{ id: 'one', title: '审核页面' }] }, { key: 'done', title: '完成' }] });\n  window.addEventListener('pagehide', () => handle?.destroy(), { once: true });\n</script>",
      "preview": false
    }
  ]
};
