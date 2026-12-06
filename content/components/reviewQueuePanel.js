// JquanUI component documentation: reviewQueuePanel
export default {
  "id": "reviewQueuePanel",
  "title": "ReviewQueuePanel",
  "chinese": "审核队列面板",
  "category": "数据与状态",
  "version": "1.1.0",
  "file": "dist/components/reviewQueuePanel.js",
  "api": "JquanUIComponents.reviewQueuePanelApi",
  "summary": "展示待审内容、审核动作和当前结果。通过和驳回时更新原卡片的状态文案。",
  "install": "const api = await JquanUI.import('reviewQueuePanel', { install: false });",
  "declarative": "<section jq-review-queue-panel id=\"review-queue\" aria-label=\"审核队列\"></section>\n<script type=\"module\">\n  const api = await JquanUI.import('reviewQueuePanel');\n  api.mount('#review-queue')?.setItems([{ id: 'draft', title: '首页发布说明' }]);\n</script>",
  "imperative": "const api = await JquanUI.import('reviewQueuePanel', { install: false });\nconst queue = api.mount('#review-queue', {\n  items: [{ id: 0, title: '首页发布说明' }],\n  labels: { approve: '通过', reject: '驳回', status: { pending: '待审核' } }\n});\nqueue?.approve(0);\n// 页面卸载时调用 queue?.destroy()。",
  "attrs": [
    [
      "`jq-review-queue-panel`",
      "声明式宿主。动态插入后可调用 JquanUI.enhance(root)。"
    ],
    [
      "`items[].id / title / meta / body / status`",
      "条目字段。ID 支持数字和字符串。status 存储业务状态值，labels.status 控制显示。"
    ]
  ],
  "methods": [
    [
      "api.mount(target, options?)",
      "按宿主元素挂载。重复挂载复用句柄，未找到时返回 null。"
    ],
    [
      "handle.approve(reviewId) / handle.reject(reviewId)",
      "更新首个匹配条目的状态与逻辑选中项，保留按钮节点和键盘焦点。未知 ID 或状态及选中项均未变化时返回当前快照，事件保持静默。"
    ],
    [
      "handle.focus(reviewId)",
      "更新 focused 和 change 事件。允许记录尚未加载的 ID，传空字符串清除逻辑选中项。浏览器焦点由调用方管理。"
    ],
    [
      "handle.setItems(items) / handle.state()",
      "替换组件卡片或读取独立的 { id, focused, items } 快照。列表替换保留业务兄弟节点。"
    ],
    [
      "handle.destroy() / api.destroy(target)",
      "移除组件卡片、挂载时添加的样式类和点击监听。首次返回 true，重复销毁返回 false，退役句柄的其他方法返回 null。"
    ]
  ],
  "notes": [
    "按需导入自动加载 DOM。既有手动 script 保留原生选择器和元素回退。命令式使用 install:false，声明式使用默认导入。",
    "条目需可 JSON 序列化，内容与文案按纯文本显示。建议提供稳定唯一的 ID。空 ID 自动生成 review-N 并避开同批现有 ID。显式 ID 保留原类型，按其字符串值匹配。",
    "jquan:review-queue-panel:change 冒泡，detail 包含状态快照、action 和可选 reviewId。同步监听执行更新或销毁时，外层调用返回 null。",
    "审批状态仅更新本地队列。业务端通过 change 监听动作，可结合 Dialog 确认和 Data 持久化。命令式调用方负责移除业务监听并 destroy，声明式宿主移除时自动清理。"
  ],
  "kind": "service",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<section jq-review-queue-panel id=\"review-queue\" aria-label=\"审核队列\"></section>\n<script type=\"module\">\n  const api = await JquanUI.import('reviewQueuePanel');\n  api.mount('#review-queue')?.setItems([{ id: 'draft', title: '首页发布说明' }]);\n</script>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式用法",
      "language": "javascript",
      "code": "const api = await JquanUI.import('reviewQueuePanel', { install: false });\nconst queue = api.mount('#review-queue', {\n  items: [{ id: 0, title: '首页发布说明' }],\n  labels: { approve: '通过', reject: '驳回', status: { pending: '待审核' } }\n});\nqueue?.approve(0);\n// 页面卸载时调用 queue?.destroy()。",
      "preview": false
    },
    {
      "id": "import-lifecycle",
      "title": "按需加载、审核与卸载",
      "language": "html",
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>内容审核</title>\n<script src=\"./dist/core/JquanUI@Core.js\"></script></head>\n<body class=\"bg-slate-50 text-slate-800\">\n<main class=\"mx-auto grid max-w-xl gap-4 p-4 sm:p-8\">\n  <h1 class=\"text-2xl font-bold\">内容审核</h1>\n  <section id=\"queue\" aria-label=\"审核队列\"></section>\n  <p id=\"outcome\" role=\"status\" class=\"text-sm\">待审核</p>\n</main>\n<script type=\"module\">\nconst api = await JquanUI.import('reviewQueuePanel', { install: false });\nconst root = document.getElementById('queue');\nconst outcome = document.getElementById('outcome');\nconst status = { pending: '待审核', approved: '已通过', rejected: '已驳回' };\nconst handle = api.mount(root, {\n  items: [{ id: 0, title: '首页发布说明', meta: '内容更新', body: '核对本次上线范围与日期。' }],\n  labels: { approve: '通过', reject: '驳回', status }\n});\nconst listeners = new AbortController();\nroot.addEventListener('jquan:review-queue-panel:change', ({ detail }) => {\n  if (detail.action === 'approve' || detail.action === 'reject') {\n    const item = detail.items.find(item => item.id === detail.reviewId);\n    outcome.textContent = status[item?.status] ?? '';\n  }\n}, { signal: listeners.signal });\nwindow.addEventListener('pagehide', event => {\n  if (event.persisted) return;\n  listeners.abort();\n  handle.destroy();\n});\nawait JquanUI.compile([...document.querySelectorAll('[class]')].map(node => node.className).join(' '));\nwindow.queueDemo = { root, handle };\n</script></body></html>",
      "preview": false
    }
  ],
  "schema": {
    "mount": {
      "signature": "mount(target, options?)",
      "options": [
        [
          "target",
          "string | Element",
          "必填",
          "CSS 选择器或宿主元素。"
        ],
        [
          "items",
          "ReviewQueueItem[]",
          "[]",
          "默认标题 Review Item，默认状态 pending。"
        ],
        [
          "labels",
          "{ approve?, reject?, status? }",
          "approve / reject / 原状态值",
          "status 按状态值映射文案。"
        ],
        [
          "classes",
          "object",
          "内置样式",
          "root、item、head、title、meta、body、actions、action。"
        ]
      ],
      "returns": "ReviewQueueHandle | null"
    }
  }
};
