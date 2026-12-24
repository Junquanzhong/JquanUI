// JquanUI component documentation: table
export default {
  "id": "table",
  "title": "Table",
  "chinese": "表格",
  "category": "数据展示",
  "version": "2.14.1",
  "file": "dist/components/table.js",
  "api": "JquanUIComponents.tableApi",
  "summary": "支持排序、筛选、勾选、分页、远程加载、固定行高窗口化、多类型列就地编辑、列宽调整和左右固定列。效果预览包含可编辑任务台，并可切换到 2500 行窗口化视图。",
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
    "布尔开关是 Table 内置的受控编辑器。onCellEdit 中保存成功后调用 handle.update({ data }) 回写新值，滑块和底色随之过渡 210ms；等待或失败时保留原值。系统减少动效时立即切换。普通表单可复制 admin-blocks.html#switch，无需导入 Table。",
    "4.75.0 Table 2.14：全局 resizable 开启列宽拖动，单列可禁用；固定列设 pinned: left 或 right，宽度限制 48–800px。文档预览提供任务/负责人/阶段/进度/布尔开关类型列、可拖动列宽、左固定列、筛选、选择与 2500 行窗口化切换。",
    "clipboard 默认关闭。内置类型列设 editable: true，提供唯一 rowKey 和 onCellEdit，再启用 clipboard: true。用 Tab 或方向键（keyboardNavigation: true）聚焦编辑按钮或布尔开关，Ctrl/Cmd+C 复制单格原值，不复制货币格式、人员名称等显示文本。已选中的页面文字、编辑框内的复制粘贴仍由浏览器处理。",
    "提供 onPaste 后才接管 Ctrl/Cmd+V。只读取此次事件的 text/plain；可从 Excel 复制无表头的矩形数据，制表符分列、换行分行，双引号包裹含换行或制表符的值，内部双引号写两次。支持 CRLF，忽略末尾一个换行。单次最多 1000 格、262144 个 UTF-16 代码单元。不会解析工作簿文件或计算公式。",
    "从焦点格向右、向下填入，按当前页排序筛选后的行和可见数据列定位。跳过隐藏列，可跨出虚拟窗口，不跨分页或追加行。遇到只读或自定义 render、非唯一行列标识、正在保存、越界、行长不齐或无效值，整批拒绝。先关闭未完成的编辑器再粘贴。",
    "数字用无分组的十进制，布尔用 true/false 或 1/0。日期用 YYYY-MM-DD，日期时间用 YYYY-MM-DDTHH:mm；评分只收整数，进度和评分遵守列上限。单选和人员用选项 ID；多选和标签用逗号分隔 ID 或 JSON 字符串数组，复制时用 JSON。不可写入新的未知 ID。空白格通常清为 null，多选和标签清为 []，布尔不可清空。其余列遵守对应编辑规则。",
    "粘贴单格和多格都只调用一次 onPaste(edits, handle, signal)，不逐格调用 onCellEdit；只传变化的格子，无变化不调用。宿主整批保存成功后一次 update({ data })；组件不写原始数据，也不负责服务器事务。等待时锁定变化格，destroy() 取消信号。失败可在 onPasteError(error, handle) 读取 code，row 和 column 为从 1 开始的粘贴块内位置（如有），key 为目标列名。示例见 examples/table-typed.html。",
    "4.75.0 Table 2.12 新增 person、tags、attachment。沿用 editable、唯一 rowKey 和 onCellEdit；保存成功后宿主调用 handle.update({ data })。不额外加载人员目录、上传或预览组件。完整任务台见 examples/table-typed.html。",
    "person 存一位人员的字符串 ID。options 中的 value 是 ID，label 是名字，avatar 可选，地址规则同 image。无头像或加载失败时显示名字首字。选择空项清为 null。人员和标签都按 ID 精确筛选，例如 table.setFilter('owner', 'lin')，未知 ID 按原值展示。",
    "tags 存字符串 ID 数组。点击标签后可直接勾选多个选项，不用按 Ctrl；Enter 或 ✓ 保存、Esc 取消。展示和提交去重，保留原顺序及仍被勾选的未知 ID，新项按选项顺序追加，全不选返回 []。需要新增标签时由宿主更新 options。",
    "attachment 存单个文件地址，接受 HTTP(S) 或页面相对路径（含 / 开头），不接受 // 开头、反斜杠、data URI 或其他协议。显示文件名，点击在新标签页打开，另有独立编辑按钮。清空提交 null；校验格式不检查文件是否存在。排序、文本筛选按原地址。需要上传时由宿主接入 upload，拿到文件地址后回填。",
    "4.75.0 Table 2.11：image 显示圆角缩略图，avatar 显示圆形头像。使用浏览器原生懒加载，imageAlt 默认取列标题，装饰图可设为空字符串。空值、地址格式不支持或加载失败时显示列的 emptyText（默认 —），不改写数据。",
    "可填 HTTP(S) 绝对地址、相对路径（按页面基准 URL 解析，含 / 开头的站内路径）或 PNG/JPEG/GIF/WebP 的 Base64 data URI。地址内部的空格请写成 %20。不支持 // 开头、反斜杠或 SVG data URI。校验的是格式，不保证图片可访问。排序和筛选按地址，不按替代文本。",
    "为列设置 editable: true 后，onCellEdit 收到 type 为 image 或 avatar 的事件；value 是去掉首尾空白的地址，清空为 null。宿主保存成功后调用 handle.update({ data })，失败时保留原值。上传请另接 upload 或业务媒体库。见 examples/table-typed.html。",
    "4.75.0 Table 2.10 增加 progress 和 color。progress 默认按 0–100 显示，可用 progressMax 和 progressLabel 配置；显示值会限制在范围内，编辑只接受范围内数字。color 接受 #RGB、#RGBA、#RRGGBB 或 #RRGGBBAA，普通颜色用原生选择器编辑，带透明度的颜色用十六进制文本框保留 alpha；无效值显示 emptyText。两者都支持受控编辑和窗口化表格。",
    "4.75.0 Table 2.9 增加 email、phone、rating。邮箱和电话仅对校验通过的值渲染 mailto/tel 链接，其他值保留文本；rating 默认 5 星，可用 ratingMax 限制为 1–10、ratingSymbol 和 ratingLabel（{value}/{max}）自定义显示。三者都支持筛选和受控编辑，rating 只接受范围内整数。",
    "4.75.0 Table 2.8 可用 keyboardNavigation: true 开启编辑按钮间的方向键导航（默认关闭）。左右跳过同一行的只读单元格并适配 RTL，上下在同列移动；窗口化时可滚动到还未渲染的目标行。不改变 Tab 顺序、表格语义或输入控件的原生按键。Enter/Space 激活按钮，Esc 关闭编辑器并恢复焦点。表格重绘会丢弃未提交草稿；同一单元格仍可见时焦点回到编辑按钮。见 examples/table-typed.html。",
    "4.75.0 Table 2.7 补充 text、longText、link。三类都按原文本排序、匹配筛选，可用 editable 和 onCellEdit 编辑；清空或只输入空白时回传 null。text 和 longText 保留非空文本的首尾空格。longText 保留换行：Enter 换行、Ctrl/Cmd+Enter 或保存按钮提交；窗口化时单行预览，并以紧凑输入框编辑。",
    "link 仅将绝对 HTTP(S) 地址渲染成新标签页链接，其他已有字符串只显示文本，编辑时也不接受相对地址或其他协议；打开和编辑是独立操作。可用 cellEditorLabels.editLink 和 invalidLink 本地化。完整任务台见 examples/table-typed.html。",
    "4.75.0 Table 2.6 支持 number、date、datetime、select、multiSelect。number 存有限数字，locale 和 numberFormat 只影响显示；date 用 YYYY-MM-DD，datetime 用 YYYY-MM-DDTHH:mm 本地时间，不解析时区。select 存字符串选项值，multiSelect 存字符串数组；options 定义 value 和 label，未知值显示原 ID。示例见 examples/table-typed.html。",
    "filterable=true 为数字和日期类显示区间输入，日期时间按本地日期筛选；选项列按原始值精确匹配，多选列按成员匹配。setFilter(key, '10..50') 支持包含端点的区间；'10..'、'..50' 为单边，空串清除。远程加载的 filters 保留字符串契约；自定义 filter 优先。",
    "editable=true 配合唯一 rowKey 和 onCellEdit 后可点击单元格编辑。使用原生控件，Enter 保存、Esc 取消（也可用按钮）。新增类型的 edit.type 用于区分回调，数字、日期、日期时间或单选清空时回传 null，多选回传数组。窗口化滚动回收该行时，尚未保存的编辑会丢弃。编辑器标签可用 cellEditorLabels.save/cancel 设置。",
    "4.75.0 Table 2.5 支持 columns[].type: 'boolean'。默认只读；true/false 分别显示 On/Off（可用 booleanLabels.true/false 改写），null、undefined 及非布尔值显示 emptyText 或 —。自定义 render 优先；排序、筛选仍基于原始值。",
    "editable: true 配合 onCellEdit(edit, table, signal) 显示可用键盘操作的开关。需要非空且唯一的 rowKey（默认 id），缺失或重复的行保持只读。edit 提供 rowId、key、row、previousValue、value；组件不修改原数据，宿主保存成功后调用 table.update({ data }) 回填。Promise 未完成时同一单元格不重复提交。保存拒绝可用 onCellEditError(error, edit, table) 提示。",
    "卸载调用 table.destroy()，编辑信号会被中止；异步保存应传递 signal，并在回填前检查 signal.aborted。布尔类型列不用额外导入组件，和窗口化、勾选共用。同目录 examples/table-boolean.html 提供可运行的成功和失败示例。",
    "组件自带的颜色或状态反馈过渡跟随系统减弱动效；聚焦与操作结果不等待动画。",
    "Table 2.4.0 用 virtual: true 开启固定行高窗口化。对象选项 height 默认 360px，rowHeight 默认 48px，overscan 默认 4 行，label 默认 Table rows。height、rowHeight 和 overscan 分别限制在 96–4000px、24–400px 和 0–50 行。",
    "窗口化沿用原生表格和同一列网格。可配置 columns[].width 以预留横向空间。正文按固定高度裁切，请为自定义单元格控件预留高度。视口可聚焦并使用方向键、PageUp、PageDown、Home 和 End 滚动。",
    "本地排序、筛选或切页回到顶部。普通 update 与 reload 保留滚动位置并按新范围限制。窗口只覆盖当前数据或当前页，远程加载仍由 load 决定，汇总与全选仍基于当前页。",
    "滚动时保留窗口交集中的 DOM 节点。获得焦点的行离开窗口时，焦点回到滚动区域。视图卸载调用 destroy()。未开启 virtual 时照常渲染所有当前页行。",
    "TypeScript 可从 jquanui/components/table 导入 TableApi。JquanUI.import(组件名) 会推断该类型。",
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
      "id": "visual-typed-task",
      "title": "多类型任务表：人员、进度、评分与开关",
      "language": "html",
      "preview": false,
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n<script src=\"./dist/core/JquanUI@Core.js\"></script>\n<body class=\"p-4\"><div id=\"tasks\"></div>\n<script type=\"module\">\nconst api = await JquanUI.import('table', {install:false});\nlet data = [\n  {id:'T1', name:'产品首页', owner:'lin', progress:82, rating:4, enabled:true},\n  {id:'T2', name:'使用文档', owner:'wu', progress:38, rating:3, enabled:false}\n];\nconst handle = await api.mount('#tasks', {\n  rowKey:'id', resizable:true, selectable:true, keyboardNavigation:true,\n  columns:[\n    {key:'name',title:'任务',width:168,pinned:'left',sortable:true},\n    {key:'owner',title:'负责人',type:'person',width:156,editable:true,\n      options:[{value:'lin',label:'林晓'},{value:'wu',label:'吴越'}]},\n    {key:'progress',title:'进度',type:'progress',width:176,editable:true},\n    {key:'rating',title:'优先级',type:'rating',width:158,editable:true},\n    {key:'enabled',title:'启用',type:'boolean',width:112,editable:true,\n      booleanLabels:{true:'是',false:'否'}}\n  ],\n  data,\n  onCellEdit(edit, table) {\n    // 此例仅保存在内存中。接入服务端时先保存，再回填 data。\n    data = data.map(row => String(row.id) === edit.rowId\n      ? {...row,[edit.key]:edit.value} : row);\n    table.update({data});\n  }\n});\naddEventListener('pagehide', () => handle.destroy(), {once:true});\n</script></body></html>"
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
      "id": "clipboard-columns",
      "title": "从 Excel 粘贴两列：校验整块、一次回填",
      "language": "javascript",
      "preview": false,
      "code": "// 先加载 Core，放置 <div id=\"demo-table\"></div> 和 <output id=\"result\"></output>。\n// 复制两行两列（金额、截止日），Tab 聚焦第一个金额按钮，再粘贴。\nconst api = await JquanUI.import('table', { install: false });\nconst result = document.querySelector('#result');\nlet data = [{ id: 'a', amount: 10, due: null }, { id: 'b', amount: 20, due: null }];\nfunction apply(edits, handle) {\n  // 演示仅含平铺字段，真实项目应在持久化成功后回填。\n  const next = data.map(row => ({ ...row }));\n  for (const edit of edits) next.find(row => row.id === edit.rowId)[edit.key] = edit.value;\n  data = next;\n  handle.update({ data });\n  result.textContent = '已写入 ' + edits.length + ' 格';\n}\nconst table = await api.mount('#demo-table', {\n  data, clipboard: true, keyboardNavigation: true,\n  columns: [\n    { key: 'amount', title: '金额', type: 'number', editable: true },\n    { key: 'due', title: '截止日', type: 'date', editable: true }\n  ],\n  onCellEdit(edit, handle) { apply([edit], handle); },\n  onPaste(edits, handle, signal) { if (!signal.aborted) apply(edits, handle); },\n  onPasteError({ code, row, column }) {\n    result.textContent = row ? '第 ' + row + ' 行第 ' + column + ' 列：' + code : code;\n  }\n});\naddEventListener('pagehide', () => table?.destroy(), { once: true });"
    },
    {
      "id": "task-columns",
      "title": "负责人、标签和附件：按 ID 筛选与受控保存",
      "language": "javascript",
      "preview": false,
      "code": "// 页面先加载 Core 并放置 <div id=\"demo-table\"></div>\nconst api = await JquanUI.import('table', { install: false });\nlet data = [{ id: 'T1', owner: 'lin', tags: ['docs'], file: './examples/trail-notes.md' }];\nconst table = await api.mount('#demo-table', {\n  data, rowKey: 'id',\n  columns: [\n    { key: 'owner', title: '负责人', type: 'person', editable: true, filterable: true,\n      options: [{ value: 'lin', label: '林晓' }, { value: 'chen', label: '陈雨' }] },\n    { key: 'tags', title: '标签', type: 'tags', editable: true, filterable: true,\n      options: [{ value: 'docs', label: '文档' }, { value: 'ui', label: '界面' }] },\n    { key: 'file', title: '附件', type: 'attachment', editable: true }\n  ],\n  cellEditorLabels: { editAttachment: '改地址', invalidAttachment: '请检查文件地址' },\n  onCellEdit({ rowId, key, value }, handle) {\n    data = data.map(row => row.id === rowId ? { ...row, [key]: value } : row);\n    handle.update({ data });\n  }\n});\n// table.setFilter('tags', 'docs'); // 清除时传空字符串\naddEventListener('pagehide', () => table?.destroy(), { once: true });"
    },
    {
      "id": "media-columns",
      "title": "封面与头像：本地预览、编辑地址和清空",
      "language": "html",
      "preview": false,
      "code": "<!doctype html>\n<html lang=\"zh-CN\">\n<meta charset=\"utf-8\">\n<script src=\"./dist/core/JquanUI@Core.js\"></script>\n<div id=\"media-table\"></div>\n<script type=\"module\">\n  const api = await JquanUI.import('table', { install: false });\n  let data = [{ id: 'T1', cover: './examples/video-bg-lake.webp', team: './images/info.svg' }];\n  const table = await api.mount('#media-table', {\n    rowKey: 'id', data,\n    columns: [\n      { key: 'cover', title: '封面', type: 'image', imageAlt: '湖景', editable: true },\n      { key: 'team', title: '团队', type: 'avatar', imageAlt: '团队头像', editable: true }\n    ],\n    cellEditorLabels: { invalidMedia: '请检查图片地址' },\n    onCellEdit({ rowId, key, value }, handle) {\n      data = data.map(row => row.id === rowId ? { ...row, [key]: value } : row);\n      handle.update({ data });\n    }\n  });\n  addEventListener('pagehide', () => table?.destroy(), { once: true });\n</script>\n</html>"
    },
    {
      "id": "boolean-columns",
      "title": "布尔列：宿主确认后回填",
      "language": "javascript",
      "preview": false,
      "code": "const api = await JquanUI.import('table', { install: false });\nlet rows = [{ id: 1, enabled: false, reviewed: true }];\nconst table = await api.mount('#demo-table', {\n  columns: [\n    { key: 'enabled', title: '启用', type: 'boolean', editable: true },\n    { key: 'reviewed', title: '已审核', type: 'boolean' }\n  ],\n  data: rows,\n  async onCellEdit({ rowId, key, value }, handle, signal) {\n    const response = await fetch('/settings/' + encodeURIComponent(rowId), {\n      method: 'PATCH', signal,\n      headers: { 'Content-Type': 'application/json' },\n      body: JSON.stringify({ [key]: value })\n    });\n    if (!response.ok) throw new Error('保存失败');\n    if (signal.aborted) return;\n    rows = rows.map(row => String(row.id) === rowId ? { ...row, [key]: value } : row);\n    handle.update({ data: rows });\n  },\n  onCellEditError(error) { console.error(error); }\n});\naddEventListener('pagehide', () => table?.destroy(), { once: true });"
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
          "columns[].type",
          "string",
          "未设置",
          "person 单人、tags 标签组、attachment 单附件、image 图片、avatar 头像等；自定义 render 优先。"
        ],
        [
          "columns[].options",
          "Array<{ value: string; label?: string; avatar?: string }>",
          "[]",
          "为 person、tags、select、multiSelect 提供候选项；label 默认取 value，只有 person 使用 avatar。"
        ],
        [
          "columns[].width / resizable / pinned",
          "number|string / boolean / 'left'|'right'|false",
          "自动 / false / false",
          "列宽限制在 48–800px；固定列默认 160px。表格 resizable 开启后可拖动或聚焦列宽手柄用方向键调整，Home/End 跳到宽度边界；单列可用 resizable:false 退出；pinned 固定列在横向滚动时保持可见。"
        ],
        [
          "resizable",
          "boolean",
          "false",
          "启用数据列的列宽手柄；单列 resizable:true 可单独启用，resizable:false 可从全局设置中排除。"
        ],
        [
          "columns[].imageAlt / emptyText",
          "string / string",
          "列标题 / —",
          "图片替代文本 / 加载失败、地址无效或值为空的占位文本。"
        ],
        [
          "columns[].editable / onCellEdit",
          "boolean / function",
          "false / 未设置",
          "需唯一 rowKey。回调 (edit, handle, signal) 可返回 Promise；图片、人员、附件的 edit.value 为 string 或 null，标签为 string[]。"
        ],
        [
          "cellEditorLabels",
          "object",
          "内置英文",
          "save、cancel、editLink、editAttachment 及 invalidLink、invalidContact、invalidMedia、invalidColor、invalidAttachment 分别配置按钮和校验提示。"
        ],
        [
          "clipboard",
          "boolean",
          "false",
          "可编辑控件复制原值；配合 onPaste 启用文本粘贴。"
        ],
        [
          "onPaste",
          "(edits: TableCellEdit[], handle, signal) => void | Promise<void>",
          "未设置",
          "一次提交整个已验证的变更列表。失败可抛出错误。"
        ],
        [
          "onPasteError",
          "(error: TablePasteError, handle) => void",
          "未设置",
          "code：format 格式、limit 上限、bounds 越界、readonly 不可写、busy 忙碌、value 值错误、save 保存失败（含 cause）。"
        ],
        [
          "keyboardNavigation",
          "boolean",
          "false",
          "开启可编辑单元格间的方向键导航。"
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
