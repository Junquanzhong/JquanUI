// JquanUI component documentation: table
export default {
  "id": "table",
  "title": "Table",
  "chinese": "表格",
  "category": "数据展示",
  "version": "2.4.0",
  "file": "dist/components/table.js",
  "api": "JquanUIComponents.tableApi",
  "summary": "支持排序、筛选、勾选、分页、远程加载与固定行高窗口化的数据表格。",
  "install": "JquanUI.use(JquanUIComponents.pagination);\nJquanUI.use(JquanUIComponents.table);",
  "declarative": "<div id=\"demo-table\"></div>",
  "imperative": "const table = await JquanUIComponents.tableApi.mount('#demo-table', {\n  columns: [\n    { key: 'name', title: '组件名', sortable: true },\n    { key: 'type', title: '类型' }\n  ],\n  data: [\n    { name: 'Modal', type: 'overlay' },\n    { name: 'Tabs', type: 'navigation' }\n  ]\n});\n\ntable.reload();\ntable.clearSelection();\ntable.state();",
  "attrs": [],
  "methods": [
    [
      "`mount(target, options)`",
      "挂载表格"
    ],
    [
      "`update(target, patch)`",
      "更新列、数据、分页"
    ],
    [
      "`reload()`",
      "重新加载本地/远程数据"
    ],
    [
      "`state()`",
      "读取排序、筛选、分页、勾选状态"
    ],
    [
      "`destroy()`",
      "取消远程任务并销毁当前实例"
    ]
  ],
  "notes": [
    "Table 2.4.0 用 virtual: true 开启固定行高窗口化。对象选项 height 默认 360px，rowHeight 默认 48px，overscan 默认 4 行，label 默认 Table rows。height、rowHeight 和 overscan 分别限制在 96–4000px、24–400px 和 0–50 行。",
    "窗口化沿用原生表格和同一列网格。可配置 columns[].width 以预留横向空间。正文按固定高度裁切，请为自定义单元格控件预留高度。视口可聚焦并使用方向键、PageUp、PageDown、Home 和 End 滚动。",
    "本地排序、筛选或切页回到顶部。普通 update 与 reload 保留滚动位置并按新范围限制。窗口只覆盖当前数据或当前页，远程加载仍由 load 决定，汇总与全选仍基于当前页。",
    "滚动时保留窗口交集中的 DOM 节点。获得焦点的行离开窗口时，焦点回到滚动区域。视图卸载调用 destroy()。未开启 virtual 时照常渲染所有当前页行。",
    "TypeScript 可从 jquanui/components/table 导入 TableApi。JquanUI.import(组件名) 会推断该类型。",
    "如果你的组件文档后续做“组件索引表”，table 可以直接复用，预览里也应该把排序、筛选、刷新这些高频动作展示清楚。",
    "在 Core 和组件之前配置 componentPresets.ui = 'semantic' 与七个 theme.semantic 角色；Table 复用 内置样式 的 tableText/tableTitle/tableMuted/tableFocus，legacy 缺省保持旧色值。运行中通过 html.dark/html.light 或 setTheme() 切换颜色，无需重新 mount；classes.table/headCell/empty/loading/button 仍可覆盖。",
    "命令式挂载可用 const api = await JquanUI.import('table', { install: false }); const table = await api.mount('#demo-table', options)。import 会装载依赖文件；视图卸载调用 table.destroy()，业务按钮事件自行解绑。",
    "排序控件当前为 span，本轮只迁移颜色和刷新按钮焦点环；键盘排序仍属后续迭代。远程 load(payload, handle, signal) 的第三参数是 AbortSignal；销毁、重挂、reload 或 update 会取消旧任务，旧结果不会写回。",
    "目标字符串先做 CSS 查询，未命中再按裸 id 查找；直接节点仅接受当前 realm HTMLElement。DOM 为 optional：只导入本组件不下载 dom，显式 await JquanUI.import('dom') 后复用 dom.query，旧 DOM 缺少 query 时保留原生回退；Full 精选清单不变。",
    "非法或空CSS会抛SyntaxError；缺失容器/非元素抛组件Error。mount 同 ID 会先退休旧实例；旧句柄的 state()/update()/reload() 返回 null（destroy() 返回 false），不会影响新实例。",
    "mount返回Promise<handle>；get返回当前稳定句柄或null，state为包含浅副本的状态；reload返回Promise<handle|null>，update返回当前句柄或null。update 默认只合并配置并重新渲染，不自动发起远程 reload；需要请求时显式调用 reload()。destroy 取消远程任务、清理分页子组件与容器。"
  ],
  "kind": "ui",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<div id=\"demo-table\"></div>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const table = await JquanUIComponents.tableApi.mount('#demo-table', {\n  columns: [\n    { key: 'name', title: '组件名', sortable: true },\n    { key: 'type', title: '类型' }\n  ],\n  data: [\n    { name: 'Modal', type: 'overlay' },\n    { name: 'Tabs', type: 'navigation' }\n  ]\n});\n\ntable.reload();\ntable.clearSelection();\ntable.state();",
      "preview": false
    },
    {
      "id": "semantic-minimum",
      "title": "最小完整示例：明暗主题与销毁",
      "language": "html",
      "code": "<!doctype html>\n<html class=\"light\" lang=\"zh-CN\">\n<head><meta charset=\"utf-8\">\n<script>\nwindow.JQUAN_CONFIG = {\n  componentPresets: { ui: 'semantic' },\n  theme: { semantic: {\n      surface: { light: 'white', dark: 'slate-900' },\n      'surface-muted': { light: 'slate-50', dark: 'slate-800' },\n      text: { light: 'slate-700', dark: 'slate-100' },\n      'text-muted': { light: 'slate-500', dark: 'slate-400' },\n      border: { light: 'slate-200', dark: 'slate-700' },\n      accent: { light: 'blue-600', dark: 'blue-400' },\n      focus: { light: 'blue-200', dark: 'blue-500' }\n  } }\n};\n</script>\n<script src=\"./dist/core/JquanUI@Core.js\"></script>\n</head>\n<body>\n<button id=\"mode\" type=\"button\">切换明暗</button>\n<div id=\"table\"></div>\n<script>\n(async () => {\n  const api = await JquanUI.import('table'); // 自动加载 pagination\n  const table = await api.mount('#table', {\n    columns: [{ key: 'name', title: '名称', sortable: true }],\n    data: [{ id: 1, name: 'Alpha' }, { id: 2, name: 'Beta' }],\n    toolbar: { refresh: true }\n  });\n  const button = document.querySelector('#mode');\n  const toggle = () => {\n    const html = document.documentElement;\n    const dark = html.classList.toggle('dark');\n    html.classList.toggle('light', !dark);\n  };\n  button.addEventListener('click', toggle);\n  // 视图卸载时调用 dispose()，解绑业务事件并销毁 Table。\n  window.dispose = () => { button.removeEventListener('click', toggle); table?.destroy(); };\n  window.themeTable = table;\n  JquanUI.scan();\n  window.themeReady = { ok: true };\n})().catch(error => { window.themeReady = { ok: false, error: error.stack }; });\n</script>\n</body></html>",
      "preview": false
    },
    {
      "id": "resolver-lifecycle",
      "title": "最小完整示例：按需导入与卸载",
      "language": "html",
      "preview": false,
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n<script src=\"./dist/core/JquanUI@Core.js\"></script></head>\n<body class=\"p-4\"><main class=\"mx-auto max-w-2xl grid gap-4\"><div id=\"sample\"></div><output id=\"sample-status\"></output></main>\n<script type=\"module\">\nconst api = await JquanUI.import('table', {install:false});\nconst handle = await api.mount('sample', {columns:[{key:'name',title:'名称',sortable:true}],data:[{id:1,name:'Alpha'},{id:2,name:'Beta'}],selectable:true});\ndocument.querySelector('#sample-status').textContent = '已挂载';\nwindow.resolverExample = {name:'table',handle};\nwindow.addEventListener('pagehide',()=>{handle.destroy();document.querySelector('#sample-status').textContent='已销毁';},{once:true});\n</script></body></html>"
    },
    {
      "id": "stable-lifecycle",
      "title": "稳定句柄、远程取消与重挂隔离",
      "language": "html",
      "code": "<!doctype html><script src=\"./dist/core/JquanUI@Core.js\"></script><div id=\"preview\"></div><output id=\"lifecycle-status\"></output><script type=\"module\">const api=await JquanUI.import(\"table\",{install:false}),q=[];const old=await api.mount(\"#preview\",{columns:[{key:\"name\",title:\"名称\"}],data:[{id:1,name:\"Seed\"}]});old.update({remote:{enabled:true,load:(_p,_h,signal)=>new Promise(resolve=>q.push({resolve,signal}))}});const pending=old.reload();const live=await api.mount(\"#preview\",{columns:[{key:\"name\",title:\"名称\"}],data:[{id:2,name:\"Latest\"}]});q[0]?.resolve({data:[{id:3,name:\"Late\"}],total:1});await pending;const status=old.state()===null&&live.state()&&preview.textContent.includes(\"Latest\");document.querySelector(\"#lifecycle-status\").textContent=String(status);window.tableLifecycleExample={old,live,status};addEventListener(\"pagehide\",()=>live.destroy(),{once:true});</script>"
    },
    {
      "id": "virtual",
      "title": "2500 行窗口化与粘性表头",
      "language": "html",
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<script src=\"./dist/core/JquanUI@Core.js\"></script>\n<main class=\"mx-auto max-w-4xl p-4\"><div id=\"records\"></div></main>\n<script type=\"module\">\nconst api = await JquanUI.import('table', { install: false });\nconst handle = await api.mount('#records', {\n  columns: [\n    { key: 'id', title: '编号', width: 90 },\n    { key: 'name', title: '记录', width: 300, filterable: true }\n  ],\n  data: Array.from({ length: 2500 }, (_, i) => ({ id: i + 1, name: '记录 ' + (i + 1) })),\n  selectable: true,\n  virtual: { height: 360, rowHeight: 48, overscan: 4, label: '记录列表' }\n});\naddEventListener('pagehide', () => handle?.destroy(), { once: true });\n</script></html>",
      "preview": false
    },
    {
      "id": "semantic-minimum",
      "title": "最小可运行：语义预设 + Table + 明暗切换",
      "language": "html",
      "code": "<!doctype html>\n<html class=\"light\" lang=\"zh-CN\">\n<head><meta charset=\"utf-8\">\n<script>\nwindow.JQUAN_CONFIG = {\n  componentPresets: { ui: 'semantic' },\n  theme: { semantic: {\n      surface: { light: 'white', dark: 'slate-900' },\n      'surface-muted': { light: 'slate-50', dark: 'slate-800' },\n      text: { light: 'slate-700', dark: 'slate-100' },\n      'text-muted': { light: 'slate-500', dark: 'slate-400' },\n      border: { light: 'slate-200', dark: 'slate-700' },\n      accent: { light: 'blue-600', dark: 'blue-400' },\n      focus: { light: 'blue-200', dark: 'blue-500' }\n  } }\n};\n</script>\n<script src=\"./dist/core/JquanUI@Core.js\"></script>\n</head>\n<body>\n<button id=\"mode\" type=\"button\">切换明暗</button>\n<div id=\"table\"></div>\n<script>\n(async () => {\n  const api = await JquanUI.import('table'); // 自动加载 pagination\n  const table = await api.mount('#table', {\n    columns: [{ key: 'name', title: '名称', sortable: true }],\n    data: [{ id: 1, name: 'Alpha' }, { id: 2, name: 'Beta' }],\n    toolbar: { refresh: true }\n  });\n  const button = document.querySelector('#mode');\n  const toggle = () => {\n    const html = document.documentElement;\n    const dark = html.classList.toggle('dark');\n    html.classList.toggle('light', !dark);\n  };\n  button.addEventListener('click', toggle);\n  // 视图卸载时调用 dispose()，解绑业务事件并销毁 Table。\n  window.dispose = () => { button.removeEventListener('click', toggle); table?.destroy(); };\n  window.themeTable = table;\n  JquanUI.scan();\n  window.themeReady = { ok: true };\n})().catch(error => { window.themeReady = { ok: false, error: error.stack }; });\n</script>\n</body></html>",
      "preview": false
    }
  ],
  "schema": {
    "mount": {
      "signature": "api.mount(target, options)",
      "options": [
        [
          "target",
          "string | HTMLElement",
          "必填",
          "当前realmHTMLElement；CSS/裸id，非法/空串保留SyntaxError。"
        ],
        [
          "columns / data",
          "Column[] / object[]",
          "[] / []",
          "列 key/title 与本地记录；排序、过滤、选择复用原 Table。"
        ],
        [
          "pagination",
          "object | null",
          "null",
          "配置 page/pageSize；按需导入自动加载 Pagination。"
        ],
        [
          "remote",
          "object | null",
          "null",
          "enabled:true 时 load(payload, handle, signal) 返回数组或 { data, total }；signal 在 reload/update/destroy/重挂时终止旧请求。"
        ],
        [
          "selectable / sortable / filterable",
          "boolean",
          "false / true / true",
          "交互开关；列可单独配置。"
        ],
        [
          "classes / onChange",
          "object / function | null",
          "{} / null",
          "原子类覆盖与状态变化通知。"
        ]
      ],
      "returns": "Promise<handle>；远程初始加载错误会 reject。get 返回当前稳定句柄或 null；退休句柄的 state()/update()/reload() 返回 null，destroy() 返回 false。"
    }
  }
};
