// JquanUI component documentation: siteLocaleSwitcher
export default {
  "id": "siteLocaleSwitcher",
  "title": "SiteLocaleSwitcher",
  "chinese": "站点语言切换器",
  "category": "网络与集成",
  "version": "1.1.0",
  "file": "dist/components/siteLocaleSwitcher.js",
  "api": "JquanUIComponents.siteLocaleSwitcherApi",
  "summary": "用于多语言站点、多地区内容后台的语言版本切换与状态展示。",
  "install": "// Core 之后，在 module 或 async 函数中（自动加载 DOM）：\nconst api = await JquanUI.import('siteLocaleSwitcher');\n// 既有手动 script + use 接法保留兼容。",
  "declarative": "<section jq-site-locale-switcher id=\"demo-site-locale-switcher\"></section>",
  "imperative": "const locale = JquanUIComponents.siteLocaleSwitcherApi.mount('#demo-site-locale-switcher', { items, active: 'zh-CN' });\nlocale.activate('en-US');\nlocale.state();",
  "attrs": [
    [
      "`jq-site-locale-switcher`",
      "根节点"
    ],
    [
      "`items[].title / meta / status`",
      "语言项字段"
    ]
  ],
  "methods": [
    [
      "`mount(target, options?)`",
      "按元素绑定实例，重复挂载返回原句柄。未找到目标返回 null。"
    ],
    [
      "`handle.activate(itemId)`",
      "选择列表中的语言，保留按钮和焦点。返回状态快照。未知 ID、已销毁或已被同步事件中的新操作取代时返回 null。"
    ],
    [
      "`handle.setItems(items)`",
      "更新列表并重建组件按钮。原选中项存在则保留，否则选第一项。空列表的 active 为 \"\"。返回状态快照或 null。"
    ],
    [
      "`handle.state()`",
      "返回 {id,active,items} 的独立快照。销毁后返回 null。"
    ],
    [
      "`handle.destroy() / api.destroy(target)`",
      "释放本实例的监听及生成的按钮。首次成功返回 true，此后返回 false。"
    ]
  ],
  "notes": [
    "适合 PocketBase / Directus / Strapi 这类多语言内容后台。",
    "目标解析优先复用 DOM 1.3 resolveElement。import 自动先加载 DOM；手动 script 或旧 DOM 缺此方法时沿用原输入/异常语义。选择器在当前 document 查询，nodeType=1 节点原样使用；销毁仍调用 handle.destroy()。",
    "items 支持 JSON 可序列化的业务字段，快照和事件会复制这些字段。id 归一成字符串，空 ID 按原列表索引生成，重复 ID 保留第一项。初始 active 不在列表中时选第一项。",
    "title、meta、status 以纯文本呈现，默认 Locale、空串、draft。按钮使用原生键盘交互，当前项标记 aria-current=\"true\"。activate 保留节点，setItems 会重建按钮。",
    "成功 activate 或 setItems 触发可冒泡的 jquan:site-locale-switcher:change。detail 包含 id/active/items/action，activate 还包含 itemId。内容语言选择后，应用可按需读取数据或显式调用 i18n.setLocale。可以同时保留独立的后台界面语言。",
    "首次挂载接管容器初始内容。setItems 与 destroy 保留业务随后加入的兄弟节点。句柄 id 可取自宿主 id，同名宿主应使用各自的元素引用或句柄。"
  ],
  "kind": "service",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<section jq-site-locale-switcher id=\"demo-site-locale-switcher\"></section>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const locale = JquanUIComponents.siteLocaleSwitcherApi.mount('#demo-site-locale-switcher', { items, active: 'zh-CN' });\nlocale.activate('en-US');\nlocale.state();",
      "preview": false
    },
    {
      "id": "i18n-content-locale",
      "title": "按需导入和显式联动 i18n",
      "language": "html",
      "preview": false,
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>站点语言</title>\n<script src=\"./dist/core/JquanUI@Core.js\"></script></head>\n<body class=\"bg-slate-50 text-slate-800\">\n<main class=\"mx-auto grid max-w-xl gap-4 p-4 sm:p-8\">\n  <h1 class=\"text-2xl font-bold\" data-i18n=\"intro\">内容语言</h1>\n  <section id=\"locales\" aria-label=\"内容语言\"></section>\n  <p id=\"current\" class=\"text-sm text-slate-600\" role=\"status\"></p>\n</main>\n<script type=\"module\">\nconst api = await JquanUI.import('siteLocaleSwitcher', {install:false});\nconst i18n = await JquanUI.import('i18n', {install:false});\ni18n.registerMessages({'zh-CN':{intro:'内容语言'},'en-US':{intro:'Content language'}});\nawait i18n.init({locale:'zh-CN',fallbackLocale:'zh-CN',availableLocales:['zh-CN','en-US'],detectOrder:['default'],persist:false,autoObserve:false});\nconst root = document.getElementById('locales');\nconst current = document.getElementById('current');\nconst handle = api.mount(root, {active:'zh-CN',items:[\n  {id:'zh-CN',title:'简体中文',meta:'zh-CN',status:'已发布'},\n  {id:'en-US',title:'English',meta:'en-US',status:'Draft'}\n]});\ncurrent.textContent = handle.state().active;\nconst change = event => {\n  if (event.target !== root || event.detail.action !== 'activate') return;\n  current.textContent = event.detail.itemId;\n  i18n.setLocale(event.detail.itemId).catch(console.error);\n};\nroot.addEventListener('jquan:site-locale-switcher:change', change);\nwindow.addEventListener('pagehide', () => {\n  root.removeEventListener('jquan:site-locale-switcher:change', change);\n  handle.destroy();\n}, {once:true});\nawait JquanUI.compile([...document.querySelectorAll('[class]')].map(node => node.className).join(' '));\nwindow.localeDemo = {root, handle, i18n};\n</script></body></html>"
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
          "CSS 选择器或目标元素"
        ],
        [
          "items",
          "SiteLocaleItem[]",
          "[]",
          "每项可传 id、title、meta、status 及 JSON 业务字段"
        ],
        [
          "active",
          "string | number",
          "第一项",
          "初始语言 ID"
        ],
        [
          "classes",
          "object",
          "内置样式",
          "部分覆盖 root、item、itemActive、title、meta、status"
        ]
      ],
      "returns": "SiteLocaleSwitcherHandle | null"
    }
  }
};
