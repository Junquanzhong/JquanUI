// JquanUI component documentation: auditTimeline
export default {
  "id": "auditTimeline",
  "title": "AuditTimeline",
  "chinese": "审计时间线",
  "category": "数据展示",
  "version": "1.1.0",
  "file": "dist/components/auditTimeline.js",
  "api": "JquanUIComponents.auditTimelineApi",
  "summary": "展示应用传入的操作记录。头部插入保留已渲染的卡片和焦点。",
  "install": "const api = await JquanUI.import('auditTimeline', { install: false });",
  "declarative": "<section jq-audit-timeline id=\"audit\" aria-label=\"操作记录\"></section>\n<script type=\"module\">\n  const api = await JquanUI.import('auditTimeline');\n  api.mount('#audit')?.setItems([{ title: '更新页面', actor: 'Ada' }]);\n</script>",
  "imperative": "const api = await JquanUI.import('auditTimeline', { install: false });\nconst audit = api.mount('#audit', { items: [{ id: 'update', title: '更新页面', actor: 'Ada' }] });\naudit?.prepend({ title: '发布完成', actor: 'Ada' });\n// 卸载时调用 audit?.destroy()。",
  "attrs": [
    [
      "`jq-audit-timeline`",
      "根节点"
    ],
    [
      "`items[].title / actor / time / target`",
      "审计记录字段"
    ],
    [
      "`description`",
      "行为详情"
    ]
  ],
  "methods": [
    [
      "api.mount(target, options?)",
      "按宿主绑定实例。重复挂载复用句柄。未命中返回 null。"
    ],
    [
      "handle.setItems(items)",
      "按输入顺序替换组件卡片，保留宿主的业务节点。"
    ],
    [
      "handle.prepend(item)",
      "插入一张新卡片，已有卡片及焦点保留。"
    ],
    [
      "handle.state()",
      "读取独立的 { id, items } 快照。"
    ],
    [
      "api.destroy(target) / handle.destroy()",
      "退役句柄、移除实例标记并保留当前记录。再次调用返回 false。重挂会替换旧卡片。"
    ]
  ],
  "notes": [
    "按需导入自动加载 DOM。手动 script 保留原生选择器和元素回退。声明式使用 jq-audit-timeline，动态添加后可调用 JquanUI.enhance(root)。",
    "标题、操作者、目标、时间和说明按纯文本展示。记录及扩展字段应可 JSON 序列化。空 ID 会生成 audit-N，避开当前列表或同批显式 ID。显式 ID 保留类型和重复项。",
    "jquan:audit-timeline:change 冒泡，detail 含独立状态快照及 action（setItems 或 prepend）。同步监听器更新或销毁当前实例时，外层操作返回 null。",
    "声明式宿主移除时自动销毁。命令式卸载时由应用清理业务监听并调用 destroy。旧句柄的状态和修改操作返回 null。审计采集、权限和持久化由应用负责。"
  ],
  "kind": "ui",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<section jq-audit-timeline id=\"audit\" aria-label=\"操作记录\"></section>\n<script type=\"module\">\n  const api = await JquanUI.import('auditTimeline');\n  api.mount('#audit')?.setItems([{ title: '更新页面', actor: 'Ada' }]);\n</script>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const api = await JquanUI.import('auditTimeline', { install: false });\nconst audit = api.mount('#audit', { items: [{ id: 'update', title: '更新页面', actor: 'Ada' }] });\naudit?.prepend({ title: '发布完成', actor: 'Ada' });\n// 卸载时调用 audit?.destroy()。",
      "preview": false
    },
    {
      "id": "import-lifecycle",
      "title": "按需加载、插入与卸载",
      "language": "html",
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>操作记录</title>\n<script src=\"./dist/core/JquanUI@Core.js\"></script></head>\n<body class=\"bg-slate-50 text-slate-800\">\n<main class=\"mx-auto grid max-w-xl gap-4 p-4 sm:p-8\">\n  <h1 class=\"text-2xl font-bold\">操作记录</h1>\n  <button id=\"add\" type=\"button\" class=\"justify-self-start rounded-lg bg-slate-800 px-3 py-2 text-sm text-white\">添加记录</button>\n  <p id=\"count\" role=\"status\" class=\"text-sm\">1 条记录</p>\n  <section id=\"audit\" aria-label=\"记录列表\"></section>\n</main>\n<script type=\"module\">\nconst api = await JquanUI.import('auditTimeline', { install: false });\nconst root = document.getElementById('audit');\nconst count = document.getElementById('count');\nconst handle = api.mount(root, { items: [\n  { id: 'draft', title: '更新草稿', actor: 'Ada', time: '09:20', target: '首页', description: '提交了首页文案。' }\n] });\nconst listeners = new AbortController();\nconst options = { signal: listeners.signal };\nroot.addEventListener('jquan:audit-timeline:change', ({ detail }) => {\n  count.textContent = detail.items.length + ' 条记录';\n}, options);\ndocument.getElementById('add').addEventListener('click', () => {\n  handle.prepend({ title: '发布完成', actor: 'Ada', time: '09:40', target: '首页', description: '新版已发布。' });\n}, options);\nwindow.addEventListener('pagehide', event => {\n  if (event.persisted) return;\n  listeners.abort();\n  handle.destroy();\n});\nawait JquanUI.compile([...document.querySelectorAll('[class]')].map(node => node.className).join(' '));\nwindow.auditDemo = { root, handle };\n</script></body></html>",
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
          "AuditTimelineItem[]",
          "[]",
          "按输入顺序展示。默认标题 Action，默认操作者 system。"
        ],
        [
          "classes",
          "object",
          "内置样式",
          "覆盖 root、item、head、title、time、meta、desc。"
        ]
      ],
      "returns": "AuditTimelineHandle | null"
    }
  }
};
