// JquanUI component documentation: dashboardStats
export default {
  "id": "dashboardStats",
  "title": "DashboardStats",
  "chinese": "仪表盘统计卡",
  "category": "数据展示",
  "version": "1.1.0",
  "file": "dist/components/dashboardStats.js",
  "api": "JquanUIComponents.dashboardStatsApi",
  "summary": "展示内容数、访问量、转化率等指标。更新时按 key 复用卡片。",
  "install": "const api = await JquanUI.import('dashboardStats', { install: false });",
  "declarative": "<section jq-dashboard-stats id=\"stats\" aria-label=\"运营指标\"></section>\n<script type=\"module\">\n  const api = await JquanUI.import('dashboardStats');\n  api.mount('#stats')?.setItems([{ key: 'pages', label: '页面数', value: 12 }]);\n</script>",
  "imperative": "const api = await JquanUI.import('dashboardStats', { install: false });\nconst stats = api.mount('#stats', { items: [{ key: 'pages', label: '页面数', value: 12 }] });\nstats?.setItems([{ key: 'pages', label: '页面数', value: 15, delta: '+3' }]);\n// 卸载时调用 stats?.destroy()。",
  "attrs": [
    [
      "jq-dashboard-stats",
      "声明式宿主。动态插入后可调用 JquanUI.enhance(root)。"
    ],
    [
      "items[].key / label / value / delta / trend / description",
      "指标识别、文案、数值、变化量、趋势与说明。value 和 delta 支持数字 0。"
    ]
  ],
  "methods": [
    [
      "api.mount(target, options?)",
      "按宿主元素绑定实例。重复挂载复用句柄。未匹配时返回 null。"
    ],
    [
      "handle.setItems(items)",
      "按 key 更新卡片并按输入顺序排列。同 key 的卡片保留原节点，重排会保留仍存在的卡片内焦点。"
    ],
    [
      "handle.state()",
      "返回独立的 { id, items } 快照。"
    ],
    [
      "handle.destroy() / api.destroy(target)",
      "退役句柄并保留已显示的卡片。首次销毁返回 true，重复销毁返回 false。旧句柄的读写方法返回 null。"
    ]
  ],
  "notes": [
    "按需导入自动加载 DOM。手动 script 保留原生选择器和元素回退。命令式使用 install:false，声明式使用默认导入。声明式宿主移除时自动销毁。",
    "条目需可 JSON 序列化，字段按纯文本显示。建议使用稳定唯一的 key。省略 key 时默认按位置生成 stat-N。重复 key 按出现顺序匹配，数字与字符串保持各自类型。",
    "jquan:dashboard-stats:change 冒泡。detail 含独立快照及 action: setItems。同步监听器更新或销毁实例时，外层操作返回 null。",
    "setItems 保留宿主上的业务节点。销毁会保留静态卡片，重挂会替换旧卡片。取数和指标计算由应用负责，可在 Data 查询或 HTTP 返回后调用 setItems。卸载时移除业务监听并调用 destroy。"
  ],
  "kind": "ui",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<section jq-dashboard-stats id=\"stats\" aria-label=\"运营指标\"></section>\n<script type=\"module\">\n  const api = await JquanUI.import('dashboardStats');\n  api.mount('#stats')?.setItems([{ key: 'pages', label: '页面数', value: 12 }]);\n</script>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const api = await JquanUI.import('dashboardStats', { install: false });\nconst stats = api.mount('#stats', { items: [{ key: 'pages', label: '页面数', value: 12 }] });\nstats?.setItems([{ key: 'pages', label: '页面数', value: 15, delta: '+3' }]);\n// 卸载时调用 stats?.destroy()。",
      "preview": false
    },
    {
      "id": "import-lifecycle",
      "title": "按需导入、更新指标与卸载",
      "language": "html",
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>运营指标</title>\n<script src=\"./dist/core/JquanUI@Core.js\"></script></head>\n<body class=\"bg-slate-50 text-slate-800\">\n<main class=\"mx-auto grid max-w-4xl gap-4 p-4 sm:p-8\">\n  <h1 class=\"text-2xl font-bold\">运营指标</h1>\n  <button id=\"refresh\" type=\"button\" class=\"justify-self-start rounded-lg bg-slate-800 px-3 py-2 text-sm text-white\">更新指标</button>\n  <section id=\"stats\" aria-label=\"指标卡列表\"></section>\n  <p id=\"status\" role=\"status\" class=\"text-sm\"></p>\n</main>\n<script type=\"module\">\nconst api = await JquanUI.import('dashboardStats', { install: false });\nconst root = document.getElementById('stats');\nconst initial = [\n  { key: 'views', label: '访问量', value: 120, delta: '+8', description: '过去 24 小时' },\n  { key: 'orders', label: '订单数', value: 12, delta: 0, description: '过去 24 小时' }\n];\nconst handle = api.mount(root, { items: initial });\nconst listeners = new AbortController();\nconst options = { signal: listeners.signal };\nroot.addEventListener('jquan:dashboard-stats:change', () => {\n  document.getElementById('status').textContent = '指标已更新';\n}, options);\ndocument.getElementById('refresh').addEventListener('click', () => {\n  handle.setItems([{ ...initial[0], value: 126, delta: '+6' }, { ...initial[1], value: 14, delta: '+2' }]);\n}, options);\nwindow.addEventListener('pagehide', event => {\n  if (event.persisted) return;\n  listeners.abort();\n  handle.destroy();\n});\nawait JquanUI.compile([...document.querySelectorAll('[class]')].map(node => node.className).join(' '));\nwindow.statsDemo = { root, handle };\n</script></body></html>",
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
          "选择器或宿主元素。"
        ],
        [
          "items",
          "DashboardStatItem[]",
          "[]",
          "指标列表。trend 默认 up，down 使用 deltaDown 样式。"
        ],
        [
          "classes",
          "object",
          "内置样式",
          "覆盖 root、card、label、value、deltaUp、deltaDown、desc。"
        ]
      ],
      "returns": "DashboardStatsHandle | null"
    }
  }
};
