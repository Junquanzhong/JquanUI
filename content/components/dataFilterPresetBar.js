// JquanUI component documentation: dataFilterPresetBar
export default {
  "id": "dataFilterPresetBar",
  "title": "DataFilterPresetBar",
  "chinese": "筛选预设条",
  "category": "数据与状态",
  "version": "1.1.0",
  "file": "dist/components/dataFilterPresetBar.js",
  "api": "JquanUIComponents.dataFilterPresetBarApi",
  "summary": "用于列表页快速切换预设筛选条件，如“全部 / 待审核 / 已发布 / 高优先级”。",
  "install": "const api = await JquanUI.import('dataFilterPresetBar', {install:false});",
  "declarative": "<section jq-data-filter-preset-bar id=\"demo-filter-preset-bar\"></section>",
  "imperative": "const bar = JquanUIComponents.dataFilterPresetBarApi.mount('#demo-filter-preset-bar', {\n  presets\n});\n\nbar.activate('published');\nbar.state();",
  "attrs": [
    [
      "`jq-data-filter-preset-bar`",
      "根节点"
    ],
    [
      "`presets[].key / label / filters`",
      "预设项字段"
    ]
  ],
  "methods": [
    [
      "`mount(target, options?)`",
      "按宿主绑定。重复挂载返回原句柄。未匹配返回 null。"
    ],
    [
      "`handle.activate(key)`",
      "选择有效 key 并保留按钮焦点。空串清空选择，未知 key 返回 null。"
    ],
    [
      "`handle.setPresets(presets)`",
      "替换自有按钮，保留有效选择。活动项消失时清空。"
    ],
    [
      "`handle.state()`",
      "返回 {id,active,preset,presets} 快照。未选时 preset 为 null。"
    ],
    [
      "`api.destroy(target) / handle.destroy()`",
      "卸载监听和实例标记。保留当前渲染内容。首次成功返回 true。"
    ]
  ],
  "notes": [
    "按需导入先加载 DOM。手动 script 保留选择器回退，非法选择器抛出 SyntaxError。声明式用 jq-data-filter-preset-bar。参数化挂载推荐 install:false。",
    "预设和筛选条件采用 JSON 可序列化数据。key 统一转成字符串，缺失或空 key 按索引生成，重复 key 保留第一项。无匹配的初始 active 会清空。",
    "activate 和 setPresets 成功时发出可冒泡的 jquan:data-filter-preset-bar:change。detail 包含状态快照及 action，activate 另有 key。应用可读取 detail.preset?.filters 来更新 QueryToolbar、FilterBuilder 或自己的列表。",
    "首次挂载接管宿主内容。setPresets 只替换组件按钮，保留随后加入的业务兄弟节点。销毁后 state、activate、setPresets 返回 null。同步事件触发重入并取代当前操作时，旧操作返回 null。原生按钮使用 aria-pressed 表示选中状态。"
  ],
  "kind": "service",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<section jq-data-filter-preset-bar id=\"demo-filter-preset-bar\"></section>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const bar = JquanUIComponents.dataFilterPresetBarApi.mount('#demo-filter-preset-bar', {\n  presets\n});\n\nbar.activate('published');\nbar.state();",
      "preview": false
    },
    {
      "id": "import-lifecycle",
      "title": "按需导入、参数化挂载与卸载",
      "language": "html",
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>筛选预设</title>\n<script src=\"./dist/core/JquanUI@Core.js\"></script></head>\n<body class=\"bg-slate-50 text-slate-800\">\n<main class=\"mx-auto grid max-w-lg gap-4 p-4 sm:p-8\">\n  <h1 class=\"text-2xl font-bold\">内容列表</h1>\n  <section id=\"presets\" aria-label=\"筛选预设\"></section>\n  <p id=\"current\" role=\"status\" class=\"text-sm font-medium\"></p>\n  <ul id=\"entries\" class=\"grid gap-2\"></ul>\n</main>\n<script type=\"module\">\nconst api = await JquanUI.import('dataFilterPresetBar', {install:false});\nconst root = document.getElementById('presets');\nconst status = document.getElementById('current');\nconst list = document.getElementById('entries');\nconst records = [{title:'布局教程',state:'draft'},{title:'组件索引',state:'review'}];\nconst handle = api.mount(root,{\n  active:'all',\n  presets:[{key:'all',label:'全部'},{key:'review',label:'待审核',filters:{state:'review'}}],\n  classes:{item:'rounded-lg border border-slate-300 px-3 py-2 text-sm',itemActive:'bg-blue-700 text-white'}\n});\nconst render = ({preset}) => {\n  status.textContent = preset?.label || '全部';\n  list.replaceChildren(...records.filter(record => !preset?.filters.state || record.state === preset.filters.state).map(record => {\n    const entry = document.createElement('li');\n    entry.className = 'rounded-lg border border-slate-200 bg-white p-3';\n    entry.textContent = record.title;\n    return entry;\n  }));\n};\nconst change = event => { if (event.target === root) render(event.detail); };\nroot.addEventListener('jquan:data-filter-preset-bar:change', change);\nrender(handle.state());\nwindow.addEventListener('pagehide',()=>{\n  root.removeEventListener('jquan:data-filter-preset-bar:change',change);\n  handle.destroy();\n},{once:true});\nawait JquanUI.compile([...document.querySelectorAll('[class]')].map(node => node.className).join(' '));\nwindow.presetDemo = {root,handle};\n</script></body></html>",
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
          "CSS 选择器或宿主元素"
        ],
        [
          "presets",
          "FilterPreset[]",
          "[]",
          "包含 key、label、filters 和可序列化的业务字段"
        ],
        [
          "active",
          "string | number",
          "空串",
          "初始选中 key"
        ],
        [
          "classes",
          "object",
          "内置样式",
          "覆盖 root、item、itemActive"
        ]
      ],
      "returns": "FilterPresetBarHandle | null"
    }
  }
};
