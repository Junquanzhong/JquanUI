// JquanUI component documentation: quickActionLauncher
export default {
  "id": "quickActionLauncher",
  "title": "QuickActionLauncher",
  "chinese": "快捷动作启动器",
  "category": "基础交互",
  "version": "1.1.0",
  "file": "dist/components/quickActionLauncher.js",
  "api": "JquanUIComponents.quickActionLauncherApi",
  "summary": "用于聚合后台常用操作，支持搜索与程序化触发。",
  "install": "const api = await JquanUI.import('quickActionLauncher', {install:false});",
  "declarative": "<section jq-quick-action-launcher id=\"demo-quick-action-launcher\"></section>",
  "imperative": "const launcher = JquanUIComponents.quickActionLauncherApi.mount('#demo-quick-action-launcher', { items });\nlauncher.search('publish');\nlauncher.execute('create-post');",
  "attrs": [
    [
      "`jq-quick-action-launcher`",
      "根节点"
    ],
    [
      "`items[].id / title / meta / description`",
      "动作项字段"
    ]
  ],
  "methods": [
    [
      "mount(target, options?)",
      "按宿主元素挂载。重复挂载返回现有句柄。"
    ],
    [
      "handle.search(keyword)",
      "按 ID、标题、备注与描述匹配。保留输入框并更新结果。"
    ],
    [
      "handle.execute(actionId)",
      "发出 execute 事件。可传入已配置但被搜索隐藏的动作 ID。未知 ID 返回 null。"
    ],
    [
      "handle.setItems(items) / handle.state()",
      "替换动作列表或读取 {id, keyword, lastAction, visible, items} 快照。"
    ],
    [
      "api.destroy(target) / handle.destroy()",
      "移除监听和实例标记，保留静态内容。旧句柄返回 null，重复销毁返回 false。"
    ]
  ],
  "notes": [
    "组件自带的颜色或状态反馈过渡跟随系统减弱动效；聚焦与操作结果不等待动画。",
    "按需导入自动加载 DOM。手动 script 保留原生选择器回退，非法选择器抛 SyntaxError。声明式使用 jq-quick-action-launcher，参数化挂载使用 install:false。",
    "条目采用 JSON 可序列化数据。ID 转为字符串，空 ID 自动补齐，重复 ID 保留第一项。标题、备注和描述用纯文本渲染。搜索忽略首尾空白和大小写，空查询展示全部。",
    "search、execute 与 change 事件以 jquan:quick-action-launcher: 为前缀，均冒泡并携带独立状态快照。execute 另带 actionId，setItems 的 change 另带 action。应用监听 execute 后执行导航或其他业务操作。",
    "首次挂载接管宿主初始内容。搜索与列表更新只替换结果区内部，保留业务兄弟节点。同步事件取代当前操作时，旧操作返回 null。"
  ],
  "kind": "ui",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<section jq-quick-action-launcher id=\"demo-quick-action-launcher\"></section>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const launcher = JquanUIComponents.quickActionLauncherApi.mount('#demo-quick-action-launcher', { items });\nlauncher.search('publish');\nlauncher.execute('create-post');",
      "preview": false
    },
    {
      "id": "import-lifecycle",
      "title": "按需导入、搜索与卸载",
      "language": "html",
      "preview": false,
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>快捷操作</title>\n<script src=\"./dist/core/JquanUI@Core.js\"></script></head>\n<body class=\"bg-slate-50 text-slate-800\">\n<main class=\"mx-auto grid max-w-xl gap-4 p-4 sm:p-8\">\n  <h1 class=\"text-2xl font-bold\">快捷操作</h1>\n  <section id=\"launcher\" aria-label=\"快捷动作\"></section>\n  <p id=\"current\" role=\"status\" class=\"text-sm\"></p>\n</main>\n<script type=\"module\">\nconst api = await JquanUI.import('quickActionLauncher', {install:false});\nconst root = document.getElementById('launcher');\nconst summary = document.getElementById('current');\nconst handle = api.mount(root, {\n  items: [\n    {id:'docs',title:'组件文档',description:'查阅组件选项和示例。'},\n    {id:'preview',title:'页面预览',description:'检查窄屏布局。'}\n  ],\n  labels: {search:'搜索快捷动作',empty:'没有匹配的动作'}\n});\nconst onExecute = ({detail}) => { summary.textContent = detail.items.find(item => item.id === detail.actionId)?.title || ''; };\nroot.addEventListener('jquan:quick-action-launcher:execute',onExecute);\nwindow.addEventListener('pagehide',()=>{\n  root.removeEventListener('jquan:quick-action-launcher:execute',onExecute);\n  handle.destroy();\n},{once:true});\nawait JquanUI.compile([...document.querySelectorAll('[class]')].map(node=>node.className).join(' '));\nwindow.launcherDemo = {root,handle};\n</script></body></html>"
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
          "CSS 选择器或宿主，未匹配返回 null。"
        ],
        [
          "items",
          "QuickActionItem[]",
          "[]",
          "含 id、title、meta、description 和可序列化业务字段。"
        ],
        [
          "keyword",
          "string",
          "空串",
          "初始搜索词。"
        ],
        [
          "labels",
          "{ search?, empty? }",
          "Search actions / No matched actions",
          "搜索框占位与无障碍名称，以及无结果文案。"
        ],
        [
          "classes",
          "object",
          "内置样式",
          "覆盖 root、search、grid、item、title、meta、body、empty。"
        ]
      ],
      "returns": "QuickActionLauncherHandle | null"
    }
  }
};
