// JquanUI component documentation: taskInbox
export default {
  "id": "taskInbox",
  "title": "TaskInbox",
  "chinese": "任务收件箱",
  "category": "数据展示",
  "version": "1.1.0",
  "file": "dist/components/taskInbox.js",
  "api": "JquanUIComponents.taskInboxApi",
  "summary": "用于展示待处理任务、提醒和跟进事项，适合后台工作台首页。",
  "install": "const api = await JquanUI.import('taskInbox', {install:false});",
  "declarative": "<section jq-task-inbox id=\"demo-task-inbox\"></section>",
  "imperative": "const inbox = JquanUIComponents.taskInboxApi.mount('#demo-task-inbox', { items });\ninbox.markDone('task-1');\ninbox.prepend({ title: 'Follow up' });",
  "attrs": [
    [
      "`jq-task-inbox`",
      "根节点"
    ],
    [
      "`items[].title / meta / description / status`",
      "任务字段"
    ]
  ],
  "methods": [
    [
      "mount(target, options?)",
      "按宿主元素挂载。同一宿主重复挂载返回现有句柄。"
    ],
    [
      "handle.setItems(items)",
      "替换自有卡片，保留随后加入宿主的业务节点。"
    ],
    [
      "handle.markDone(id)",
      "设为 done。就地更新状态并保留焦点。"
    ],
    [
      "handle.snooze(id)",
      "设为 snoozed。到期时间与提醒由应用负责。"
    ],
    [
      "handle.prepend(item)",
      "在顶部插入任务，保留现有卡片。"
    ],
    [
      "handle.state()",
      "返回 {id, items} 快照。"
    ],
    [
      "api.destroy(target) / handle.destroy()",
      "移除监听和实例标记。保留静态卡片，首次成功返回 true。"
    ]
  ],
  "notes": [
    "按需导入自动加载 DOM。手动 script 保留原生选择器回退，非法选择器抛 SyntaxError。声明式使用 jq-task-inbox，参数化挂载使用 install:false。",
    "条目支持 JSON 可序列化的业务字段。ID 归一为字符串，缺失或空 ID 自动生成，重复 ID 保留第一项。文本字段按纯文本渲染。状态默认 pending，可通过 labels.status 配置显示名称。",
    "实际更新发出可冒泡的 jquan:task-inbox:change。detail 包含状态快照和 action，markDone 与 snooze 另带 taskId。重复状态、未知 ID 或重复插入同一 ID 返回当前快照，保持静默。应用可在事件中保存任务状态。",
    "首次挂载接管宿主初始内容。销毁后旧句柄的读写返回 null。同步事件取代当前操作时，旧操作也返回 null。当前状态对应的按钮用 aria-disabled 标记并保留焦点。"
  ],
  "kind": "ui",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<section jq-task-inbox id=\"demo-task-inbox\"></section>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const inbox = JquanUIComponents.taskInboxApi.mount('#demo-task-inbox', { items });\ninbox.markDone('task-1');\ninbox.prepend({ title: 'Follow up' });",
      "preview": false
    },
    {
      "id": "import-lifecycle",
      "title": "按需导入、参数化挂载与卸载",
      "language": "html",
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>任务收件箱</title>\n<script src=\"./dist/core/JquanUI@Core.js\"></script></head>\n<body class=\"bg-slate-50 text-slate-800\">\n<main class=\"mx-auto grid max-w-lg gap-4 p-4 sm:p-8\">\n  <div class=\"flex flex-wrap items-baseline justify-between gap-2\">\n    <h1 class=\"text-2xl font-bold\">任务收件箱</h1>\n    <p id=\"current\" role=\"status\" class=\"text-sm font-medium\"></p>\n  </div>\n  <section id=\"tasks\" aria-label=\"任务列表\"></section>\n</main>\n<script type=\"module\">\nconst api = await JquanUI.import('taskInbox', {install:false});\nconst root = document.getElementById('tasks');\nconst summary = document.getElementById('current');\nconst handle = api.mount(root, {\n  items: [\n    {id:'review',title:'审核组件文档',meta:'设计团队',description:'检查筛选预设与分页的用法。'},\n    {id:'preview',title:'确认预览页面',meta:'前端团队',description:'检查窄屏布局与键盘操作。'}\n  ],\n  labels: {done:'标记完成',snooze:'稍后处理',status:{pending:'待处理',done:'已完成',snoozed:'稍后处理'}}\n});\nconst render = ({items}) => { summary.textContent = items.filter(item => item.status === 'done').length + ' 项已完成'; };\nconst change = event => { if (event.target === root) render(event.detail); };\nroot.addEventListener('jquan:task-inbox:change',change);\nrender(handle.state());\nwindow.addEventListener('pagehide',()=>{\n  root.removeEventListener('jquan:task-inbox:change',change);\n  handle.destroy();\n},{once:true});\nawait JquanUI.compile([...document.querySelectorAll('[class]')].map(node=>node.className).join(' '));\nwindow.taskDemo = {root,handle};\n</script></body></html>",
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
          "CSS 选择器或宿主。未匹配返回 null。"
        ],
        [
          "items",
          "TaskInboxItem[]",
          "[]",
          "包含 id、title、meta、description、status 和可序列化的业务字段。"
        ],
        [
          "labels",
          "{ done?, snooze?, status? }",
          "Done / Snooze / 原状态名",
          "done 和 snooze 为字符串，status 为状态键到文案的映射。"
        ],
        [
          "classes",
          "object",
          "内置样式",
          "覆盖 root、item、head、title、meta、desc、actions、action。"
        ]
      ],
      "returns": "TaskInboxHandle | null"
    }
  }
};
