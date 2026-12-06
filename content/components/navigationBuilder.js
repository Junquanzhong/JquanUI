// JquanUI component documentation: navigationBuilder
export default {
  "id": "navigationBuilder",
  "title": "NavigationBuilder",
  "chinese": "导航构建器",
  "category": "页面结构",
  "version": "1.1.0",
  "file": "dist/components/navigationBuilder.js",
  "api": "JquanUIComponents.navigationBuilderApi",
  "summary": "编辑站点菜单的平铺列表，按条目 ID 复用输入框和排序控件。",
  "install": "const api = await JquanUI.import('navigationBuilder', { install: false });",
  "declarative": "<section jq-navigation-builder id=\"menu\" aria-label=\"菜单编辑器\"></section>\n<script type=\"module\">\n  const api = await JquanUI.import('navigationBuilder');\n  api.mount('#menu')?.setItems([{ id: 'home', label: '首页', path: '/' }]);\n</script>",
  "imperative": "const api = await JquanUI.import('navigationBuilder', { install: false });\nconst nav = api.mount('#menu', { items: [{ id: 'home', label: '首页', path: '/' }] });\nnav?.appendItem({ id: 'reports', label: '报表', path: '/reports' });\nconst menu = nav?.items();\n// 卸载时调用 nav?.destroy()。",
  "attrs": [
    [
      "`jq-navigation-builder`",
      "根节点"
    ],
    [
      "`jq-navigation-builder-label / path / icon`",
      "菜单项编辑控件"
    ],
    [
      "`jq-navigation-builder-up / down`",
      "排序控制"
    ],
    [
      "`jq-navigation-builder-remove`",
      "删除项"
    ],
    [
      "`jq-navigation-builder-add`",
      "追加菜单项"
    ]
  ],
  "methods": [
    [
      "api.mount(target, options?)",
      "按宿主元素绑定实例并复用现有句柄。未匹配时返回 null。"
    ],
    [
      "handle.appendItem(item?) / handle.removeItem(id)",
      "新增一项，或移除匹配 ID 的项。若删除了焦点所在行，焦点移动到相邻行的删除按钮，列表清空时回到添加按钮。"
    ],
    [
      "handle.setItems(items)",
      "替换数据并按输入顺序重排。匹配的行复用原输入框，未变化的字段保留光标。替换移除了焦点所在行时，焦点移到相邻行的名称框。"
    ],
    [
      "handle.items() / handle.state()",
      "返回独立的平铺列表，或包含 id、items、tree 的独立快照。tree 也是平铺列表。"
    ],
    [
      "api.destroy(target) / handle.destroy()",
      "释放监听及实例标记，保留已渲染的编辑器。重挂替换旧编辑器。首次销毁返回 true，重复调用返回 false，退役句柄的读写方法返回 null。"
    ]
  ],
  "notes": [
    "Core 按需导入自动加载 DOM 和 uiPreset，手动 script 可沿用原生选择器和元素回退。命令式用 install:false，声明式用 jq-navigation-builder，动态插入后可调用 JquanUI.enhance(root)。",
    "推荐使用稳定且唯一的 ID。数字 ID 保留原类型，匹配按字符串值比较。重复 ID 的行按出现顺序复用，removeItem 会移除所有匹配行。空 ID 生成 nav-N，避开当前列表和同批 ID。条目需可 JSON 序列化。",
    "jquan:navigation-builder:change 冒泡，detail 含状态快照和 action。edit、removeItem 另含字符串 itemId。同步监听器更新或销毁实例时，外层写入方法返回 null。",
    "上移、下移只交换相邻项。边界按钮可聚焦且带 aria-disabled，触发时保持静默。菜单字段和 labels 为纯文本。应用可把 items() 用于 AppShell 菜单或自行保存。声明式宿主移除时自动销毁，命令式由调用方释放业务监听并销毁。"
  ],
  "kind": "ui",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<section jq-navigation-builder id=\"menu\" aria-label=\"菜单编辑器\"></section>\n<script type=\"module\">\n  const api = await JquanUI.import('navigationBuilder');\n  api.mount('#menu')?.setItems([{ id: 'home', label: '首页', path: '/' }]);\n</script>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const api = await JquanUI.import('navigationBuilder', { install: false });\nconst nav = api.mount('#menu', { items: [{ id: 'home', label: '首页', path: '/' }] });\nnav?.appendItem({ id: 'reports', label: '报表', path: '/reports' });\nconst menu = nav?.items();\n// 卸载时调用 nav?.destroy()。",
      "preview": false
    },
    {
      "id": "import-lifecycle",
      "title": "按需导入、编辑、排序与卸载",
      "language": "html",
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>站点菜单</title>\n<script src=\"./dist/core/JquanUI@Core.js\"></script></head>\n<body class=\"bg-slate-50 text-slate-800\">\n<main class=\"mx-auto grid max-w-6xl gap-4 p-4 sm:p-8\">\n  <h1 class=\"text-2xl font-bold\">站点菜单</h1>\n  <section id=\"menu\" aria-label=\"菜单编辑器\"></section>\n  <p id=\"status\" role=\"status\" aria-label=\"当前菜单顺序\" class=\"text-sm\"></p>\n</main>\n<script type=\"module\">\nconst api = await JquanUI.import('navigationBuilder', { install: false });\nconst root = document.getElementById('menu');\nconst handle = api.mount(root, {\n  items: [{ id: 'home', label: '首页', path: '/', icon: 'home' }, { id: 'help', label: '帮助', path: '/help', icon: 'book' }],\n  labels: { add: '添加菜单项', label: '名称', path: '路径', icon: '图标', up: '上移', down: '下移', remove: '删除', help: '' }\n});\nconst listeners = new AbortController();\nconst showOrder = items => { document.getElementById('status').textContent = items.map(item => item.label).join('、'); };\nshowOrder(handle.items());\nroot.addEventListener('jquan:navigation-builder:change', ({ detail }) => showOrder(detail.items), { signal: listeners.signal });\nwindow.addEventListener('pagehide', event => {\n  if (event.persisted) return;\n  listeners.abort();\n  handle.destroy();\n});\nawait JquanUI.compile([...document.querySelectorAll('[class]')].map(node => node.className).join(' '));\nwindow.navDemo = { root, handle };\n</script></body></html>",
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
          "CSS 选择器或宿主。"
        ],
        [
          "items",
          "NavigationBuilderItem[]",
          "[]",
          "条目字段包括 id、label、path、icon。缺省名称 Menu N、路径 /、图标 folder。"
        ],
        [
          "labels",
          "object",
          "内置英文",
          "提供 add、label、path、icon、up、down、remove、help。字段文案也用于无障碍名称。"
        ],
        [
          "classes",
          "object",
          "内置样式",
          "可覆盖 root、surface、toolbar、list、row、control、action、danger、help。"
        ]
      ],
      "returns": "NavigationBuilderHandle | null"
    }
  }
};
