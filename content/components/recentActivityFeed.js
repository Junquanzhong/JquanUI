// JquanUI component documentation: recentActivityFeed
export default {
  "id": "recentActivityFeed",
  "title": "RecentActivityFeed",
  "chinese": "最近动态流",
  "category": "数据展示",
  "version": "1.1.0",
  "file": "dist/components/recentActivityFeed.js",
  "api": "JquanUIComponents.recentActivityFeedApi",
  "summary": "展示项目动态、操作记录和协作事件。支持增量插入与列表替换。",
  "install": "const api = await JquanUI.import('recentActivityFeed', { install: false });",
  "declarative": "<section jq-recent-activity-feed id=\"demo-recent-activity-feed\" aria-label=\"最近动态\"></section>\n<script type=\"module\">\n  const api = await JquanUI.import('recentActivityFeed');\n  const feed = api.mount('#demo-recent-activity-feed');\n  feed.setItems([{ title: '发布完成', type: '发布' }]);\n</script>",
  "imperative": "const api = await JquanUI.import('recentActivityFeed', { install: false });\nconst feed = api.mount('#demo-recent-activity-feed', {\n  items: [{ id: 0, title: '发布完成', type: '发布' }]\n});\nfeed?.prepend({ title: '新动态' });\n// 页面或组件卸载时调用 feed?.destroy()。",
  "attrs": [
    [
      "`jq-recent-activity-feed`",
      "声明式宿主。动态添加后可调用 JquanUI.enhance(root)。"
    ],
    [
      "`items[].id / title / meta / body / type`",
      "id 可传字符串或数字；其余字段用于纯文本展示，type 是可本地化的徽标文字。"
    ]
  ],
  "methods": [
    [
      "api.mount(target, options?)",
      "按宿主元素绑定。重复挂载返回现有句柄，未找到宿主返回 null。"
    ],
    [
      "handle.prepend(item) / handle.append(item)",
      "分别在动态流头部和尾部插入卡片，保留已有卡片节点及焦点。"
    ],
    [
      "handle.setItems(items) / handle.clear()",
      "替换组件的卡片或将其清空，保留宿主中的业务节点。"
    ],
    [
      "handle.state()",
      "读取独立的 { id, items } 快照。"
    ],
    [
      "handle.destroy() / api.destroy(target)",
      "销毁实例，移除组件卡片及挂载时添加的样式类。首次返回 true，重复销毁返回 false，旧句柄的操作和 state() 返回 null。"
    ]
  ],
  "notes": [
    "Core 后按需导入会自动加载 DOM。命令式挂载使用 install:false，声明式使用默认导入和 jq-recent-activity-feed。手动 script 保留选择器与元素回退。",
    "条目使用 JSON 可序列化数据。省略或传入空 ID 时自动生成 activity-N，避开当前列表及同批显式 ID。显式 ID 保留原类型和重复条目。",
    "修改操作返回状态快照并同步冒泡 jquan:recent-activity-feed:change。detail 是独立快照，action 为 prepend、append、setItems 或 clear。若监听器同步更新或销毁实例，外层操作返回 null。可订阅事件更新计数等页面状态。",
    "声明式宿主移除时自动销毁。命令式卸载时移除业务监听并调用 handle.destroy()。同名宿主可共存，状态的 id 仍是展示标识。"
  ],
  "kind": "ui",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<section jq-recent-activity-feed id=\"demo-recent-activity-feed\" aria-label=\"最近动态\"></section>\n<script type=\"module\">\n  const api = await JquanUI.import('recentActivityFeed');\n  const feed = api.mount('#demo-recent-activity-feed');\n  feed.setItems([{ title: '发布完成', type: '发布' }]);\n</script>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式挂载与插入",
      "language": "javascript",
      "code": "const api = await JquanUI.import('recentActivityFeed', { install: false });\nconst feed = api.mount('#demo-recent-activity-feed', {\n  items: [{ id: 0, title: '发布完成', type: '发布' }]\n});\nfeed?.prepend({ title: '新动态' });\n// 页面或组件卸载时调用 feed?.destroy()。",
      "preview": false
    },
    {
      "id": "import-lifecycle",
      "title": "按需加载、追加动态与卸载",
      "language": "html",
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>最近动态</title>\n<script src=\"./dist/core/JquanUI@Core.js\"></script></head>\n<body class=\"bg-slate-50 text-slate-800\">\n<main class=\"mx-auto grid max-w-xl gap-4 p-4 sm:p-8\">\n  <h1 class=\"text-2xl font-bold\">最近动态</h1>\n  <div class=\"flex flex-wrap gap-2\">\n    <button id=\"add\" type=\"button\" class=\"rounded-lg bg-slate-800 px-3 py-2 text-sm text-white\">添加动态</button>\n    <button id=\"clear\" type=\"button\" class=\"rounded-lg border border-slate-300 px-3 py-2 text-sm\">清空动态</button>\n  </div>\n  <section id=\"feed\" aria-label=\"最近动态\">\n    <p data-feed-note class=\"text-sm text-slate-500\">显示当前项目的更新记录</p>\n  </section>\n  <p id=\"count\" role=\"status\" class=\"text-sm\">1 条动态</p>\n</main>\n<script type=\"module\">\nconst api = await JquanUI.import('recentActivityFeed', { install: false });\nconst root = document.getElementById('feed');\nconst count = document.getElementById('count');\nconst handle = api.mount(root, { items: [{ id: 'deploy', title: '发布完成', type: '发布', meta: '14:30', body: '新版本已部署至预览环境。' }] });\nconst listeners = new AbortController();\nconst options = { signal: listeners.signal };\ndocument.getElementById('add').addEventListener('click', () => handle.prepend({ title: '新动态', type: '通知', body: '审查意见已更新。' }), options);\ndocument.getElementById('clear').addEventListener('click', () => handle.clear(), options);\nroot.addEventListener('jquan:recent-activity-feed:change', ({ detail }) => {\n  count.textContent = detail.items.length + ' 条动态';\n}, options);\nwindow.addEventListener('pagehide', event => {\n  if (event.persisted) return;\n  listeners.abort();\n  handle.destroy();\n});\nawait JquanUI.compile([...document.querySelectorAll('[class]')].map(node => node.className).join(' '));\nwindow.feedDemo = { root, handle };\n</script></body></html>",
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
          "RecentActivityItem[]",
          "[]",
          "支持业务字段。默认标题为 Activity，类型为 update。"
        ],
        [
          "classes",
          "Partial<Record<… , string>>",
          "内置类",
          "覆盖 root、item、head、title、meta、body、badge。"
        ]
      ],
      "returns": "RecentActivityFeedHandle | null"
    }
  }
};
