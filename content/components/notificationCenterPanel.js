// JquanUI component documentation: notificationCenterPanel
export default {
  "id": "notificationCenterPanel",
  "title": "NotificationCenterPanel",
  "chinese": "通知中心面板",
  "category": "反馈与浮层",
  "version": "1.1.0",
  "file": "dist/components/notificationCenterPanel.js",
  "api": "JquanUIComponents.notificationCenterPanelApi",
  "summary": "只需展开通知列表可复制 admin-blocks.html#notificationCenterPanel。需要追加消息、标记已读、统计未读数时使用本组件。",
  "install": "const api = await JquanUI.import('notificationCenterPanel', {install:false});",
  "declarative": "<section jq-notification-center-panel id=\"demo-notification-center-panel\"></section>",
  "imperative": "const center = JquanUIComponents.notificationCenterPanelApi.mount('#demo-notification-center-panel', { items });\ncenter.markRead('notice-1');\ncenter.prepend({ title: 'New notice' });",
  "attrs": [
    [
      "`jq-notification-center-panel`",
      "根节点"
    ],
    [
      "`items[].title / meta / body / unread`",
      "通知字段"
    ]
  ],
  "methods": [
    [
      "`mount(target, options?)`",
      "按宿主元素绑定。同一宿主重复挂载返回现有句柄。"
    ],
    [
      "`handle.setItems(items)`",
      "替换通知卡片，保留后续加入宿主的业务节点。"
    ],
    [
      "`handle.markRead(id)`",
      "更新对应卡片及未读计数，保留焦点。重复标记或未知 ID 返回当前状态。"
    ],
    [
      "`handle.prepend(item)`",
      "在列表顶部插入通知。已有 ID 返回当前状态。"
    ],
    [
      "`handle.state()`",
      "返回含 id、unreadCount、items 的快照。"
    ],
    [
      "`api.destroy(target) / handle.destroy()`",
      "释放监听及实例标记，保留静态卡片。首次销毁返回 true。"
    ]
  ],
  "notes": [
    "组件自带的颜色或状态反馈过渡跟随系统减弱动效；聚焦与操作结果不等待动画。",
    "按需导入自动加载 DOM。手动 script 保留原生选择器回退，非法选择器抛 SyntaxError。声明式用 jq-notification-center-panel，参数化挂载用 install:false。",
    "条目支持 JSON 可序列化的业务字段。ID 归一为字符串，缺失 ID 自动补齐，setItems 中重复 ID 保留第一项。title、meta 和 body 用纯文本展示。",
    "实际更新会发出可冒泡的 jquan:notification-center-panel:change。detail 包含状态快照和 action，markRead 另带 noticeId。可在应用中联动未读计数或持久化标记。",
    "首次挂载接管宿主内容。旧句柄的读写返回 null。同步事件取代当前操作时，旧操作也返回 null。已读按钮保持焦点并带 aria-disabled=\"true\"。"
  ],
  "kind": "ui",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<section jq-notification-center-panel id=\"demo-notification-center-panel\"></section>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const center = JquanUIComponents.notificationCenterPanelApi.mount('#demo-notification-center-panel', { items });\ncenter.markRead('notice-1');\ncenter.prepend({ title: 'New notice' });",
      "preview": false
    },
    {
      "id": "import-lifecycle",
      "title": "按需导入、参数化挂载与卸载",
      "language": "html",
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>通知中心</title>\n<script src=\"./dist/core/JquanUI@Core.js\"></script></head>\n<body class=\"bg-slate-50 text-slate-800\">\n<main class=\"mx-auto grid max-w-lg gap-4 p-4 sm:p-8\">\n  <div class=\"flex flex-wrap items-baseline justify-between gap-2\">\n    <h1 class=\"text-2xl font-bold\">通知中心</h1>\n    <p id=\"current\" role=\"status\" class=\"text-sm font-medium\"></p>\n  </div>\n  <section id=\"notices\" aria-label=\"通知列表\"></section>\n</main>\n<script type=\"module\">\nconst api = await JquanUI.import('notificationCenterPanel', {install:false});\nconst root = document.getElementById('notices');\nconst status = document.getElementById('current');\nconst handle = api.mount(root,{\n  items:[\n    {id:'review',title:'组件文档待审核',meta:'10:40',body:'分页和工作区示例已更新。'},\n    {id:'release',title:'前端发布完成',meta:'09:20',body:'新版本已部署至预览环境。'}\n  ],\n  labels:{markRead:'标为已读',read:'已读'}\n});\nconst render = state => { status.textContent = state.unreadCount + ' 条未读'; };\nconst change = event => { if (event.target === root) render(event.detail); };\nroot.addEventListener('jquan:notification-center-panel:change', change);\nrender(handle.state());\nwindow.addEventListener('pagehide',()=>{\n  root.removeEventListener('jquan:notification-center-panel:change',change);\n  handle.destroy();\n},{once:true});\nawait JquanUI.compile([...document.querySelectorAll('[class]')].map(node=>node.className).join(' '));\nwindow.noticeDemo = {root,handle};\n</script></body></html>",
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
          "选择器或宿主。未匹配返回 null。"
        ],
        [
          "items",
          "NotificationItem[]",
          "[]",
          "通知条目。unread 默认为 true。"
        ],
        [
          "labels",
          "{ markRead?: string; read?: string }",
          "Mark read / Read",
          "未读操作与已读按钮文案。"
        ],
        [
          "classes",
          "object",
          "内置样式",
          "覆盖 root、item、itemUnread、head、title、meta、body、actions、action。"
        ]
      ],
      "returns": "NotificationCenterPanelHandle | null"
    }
  }
};
