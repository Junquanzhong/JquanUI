// JquanUI component documentation: workspaceSwitcher
export default {
  "id": "workspaceSwitcher",
  "title": "WorkspaceSwitcher",
  "chinese": "工作区切换器",
  "category": "页面结构",
  "version": "1.1.0",
  "file": "dist/components/workspaceSwitcher.js",
  "api": "JquanUIComponents.workspaceSwitcherApi",
  "summary": "用于组织、项目、站点或工作区的快速切换。",
  "install": "const api = await JquanUI.import('workspaceSwitcher', {install:false}); // 参数化挂载",
  "declarative": "<section jq-workspace-switcher id=\"demo-workspace-switcher\"></section>",
  "imperative": "const switcher = JquanUIComponents.workspaceSwitcherApi.mount('#demo-workspace-switcher', { items });\nswitcher.activate('workspace-2');\nswitcher.state();",
  "attrs": [
    [
      "`jq-workspace-switcher`",
      "根节点"
    ],
    [
      "`items[].title / meta`",
      "工作区字段"
    ]
  ],
  "methods": [
    [
      "`mount(target, options?)`",
      "按宿主元素绑定。重复挂载返回原句柄。未命中返回 null。"
    ],
    [
      "`handle.activate(itemId)`",
      "选择已有 ID 并保留按钮焦点。空字符串清空选择。未知 ID 返回 null。"
    ],
    [
      "`handle.setItems(items)`",
      "重建自有列表。保留有效选择，否则选首项。空列表清空选择。"
    ],
    [
      "`handle.state()`",
      "读取 {id,active,current,items} 快照。current 可为 null。"
    ],
    [
      "`api.destroy(target) / handle.destroy()`",
      "释放监听、自有列表和组件管理的属性。首次成功返回 true，旧句柄或无实例返回 false。"
    ]
  ],
  "notes": [
    "按需导入会先加载 DOM。手动脚本沿用已有的原生选择器回退，非法选择器抛 SyntaxError。参数挂载用 install:false。声明式可用 jq-workspace-switcher 和默认安装，添加数据用稳定句柄的 setItems。",
    "items 可含 JSON 可序列化的业务字段。ID 归一为字符串，缺失或空 ID 按索引生成，去重保留首项。初始 active 未命中时选择首项。title 和 meta 按纯文本渲染，原生按钮用 aria-current 标记当前项。",
    "activate 与 setItems 成功时发出可冒泡的 jquan:workspace-switcher:change。detail 是包含 id、active、current、items 和 action 的快照。activate 额外携带 itemId。应用可用该事件切换数据源或路由。",
    "首次挂载接管宿主初始子节点。setItems 更换列表内的按钮，后续添加到宿主的业务兄弟节点会保留。销毁后 state、activate、setItems 返回 null。同步事件触发重入并取代当前操作时，当前操作也返回 null。"
  ],
  "kind": "ui",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<section jq-workspace-switcher id=\"demo-workspace-switcher\"></section>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const switcher = JquanUIComponents.workspaceSwitcherApi.mount('#demo-workspace-switcher', { items });\nswitcher.activate('workspace-2');\nswitcher.state();",
      "preview": false
    },
    {
      "id": "import-lifecycle",
      "title": "按需导入、参数化挂载与卸载",
      "language": "html",
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>工作区</title>\n<script src=\"./dist/core/JquanUI@Core.js\"></script></head>\n<body class=\"bg-slate-50 text-slate-800\">\n<main class=\"mx-auto grid max-w-lg gap-4 p-4 sm:p-8\">\n  <h1 class=\"text-2xl font-bold\">选择工作区</h1>\n  <section id=\"workspaces\" aria-label=\"工作区\"></section>\n  <p id=\"current\" role=\"status\" class=\"text-sm text-slate-600\"></p>\n</main>\n<script type=\"module\">\nconst api = await JquanUI.import('workspaceSwitcher', {install:false});\nconst root = document.getElementById('workspaces');\nconst status = document.getElementById('current');\nconst handle = api.mount(root, {\n  items: [{id:'design', title:'设计系统', meta:'产品团队'}, {id:'docs', title:'开发文档', meta:'工程团队'}],\n  classes: {item: 'flex w-full items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm', itemActive: 'border-blue-500 bg-blue-50 text-blue-900'}\n});\nconst renderStatus = state => { status.textContent = state.current?.title ?? ''; };\nconst onChange = event => { if (event.target === root) renderStatus(event.detail); };\nrenderStatus(handle.state());\nroot.addEventListener('jquan:workspace-switcher:change', onChange);\nwindow.addEventListener('pagehide', () => {\n  root.removeEventListener('jquan:workspace-switcher:change', onChange);\n  handle.destroy();\n}, {once:true});\nawait JquanUI.compile([...document.querySelectorAll('[class]')].map(node => node.className).join(' ') + ' border-blue-500 bg-blue-50 text-blue-900');\nwindow.workspaceDemo = {root, handle};\n</script></body></html>",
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
          "CSS 选择器或容器元素"
        ],
        [
          "items",
          "WorkspaceItem[]",
          "[]",
          "含 id、title、meta 和可序列化的业务字段"
        ],
        [
          "active",
          "string | number",
          "首项",
          "初始工作区 ID"
        ],
        [
          "classes",
          "object",
          "内置样式",
          "覆盖 root、list、item、itemActive、meta"
        ]
      ],
      "returns": "WorkspaceSwitcherHandle | null"
    }
  }
};
