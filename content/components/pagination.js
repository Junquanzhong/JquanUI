// JquanUI component documentation: pagination
export default {
  "id": "pagination",
  "title": "Pagination",
  "chinese": "分页",
  "category": "数据展示",
  "version": "1.3.0",
  "file": "dist/components/pagination.js",
  "api": "JquanUIComponents.paginationApi",
  "summary": "按需分页：稳定实例句柄、子控件归属清理与可选语义主题；业务自行请求数据。",
  "install": "JquanUI.use(JquanUIComponents.pagination);",
  "declarative": "<div jq-pagination id=\"demo-pagination\"></div>",
  "imperative": "const pager = JquanUIComponents.paginationApi.mount('#demo-pagination', {\n  page: 1,\n  pageSize: 10,\n  total: 126\n});\n\npager.update({ page: 3 });",
  "attrs": [
    [
      "`jq-pagination`",
      "声明式挂载点"
    ]
  ],
  "methods": [
    [
      "`mount(target, options)`",
      "挂载或重置"
    ],
    [
      "`get(target)`",
      "读取同一存活实例的稳定句柄；缺失 null"
    ],
    [
      "`update(target, patch, reason = \"update\")`",
      "合并、钳制、重绘并调用 onChange；返回句柄或 null"
    ],
    [
      "`updatePage(target, result, reason = \"data\")`",
      "接收 page/pageSize/total；不请求数据"
    ],
    [
      "`handle.state()`",
      "复制状态及 pageSizes/labels/classes；失效 null"
    ],
    [
      "`handle.update(patch, reason)`",
      "更新所属存活实例；失效 null"
    ],
    [
      "`destroy(target) / handle.destroy()`",
      "清理子控件和实例；成功 true，缺失/失效 false"
    ]
  ],
  "notes": [
    "组件自带的颜色或状态反馈过渡跟随系统减弱动效；聚焦与操作结果不等待动画。",
    "TypeScript 可从 jquanui/components/pagination 导入 PaginationApi。JquanUI.import(组件名) 会推断该类型。",
    "table 组件内部也会联动使用它。",
    "在 Core/Full/Components 之前配置 componentPresets.ui = 'semantic'，并配置七个 theme.semantic 角色（见 modal 最小运行示例）；缺省 legacy 保持旧类名。分页直接读取同一配置。",
    "语义按钮用 bg-accent/10、border-accent/30、text-accent，避免自定义 accent 搭配固定白字。切换 html.dark/html.light 或 setTheme 不重建分页 DOM，不改变当前页和焦点。",
    "classes 为按字段替换的覆盖对象；update 保留已生效的 classes。预设模式仅在组件脚本加载时读取，运行中换肤应更新角色变量。",
    "原生页容量 select 和跳页 input 使用角色；若另装 Select/NumberInput，它们的增强外观由各自组件决定，本轮不保证增强外观全部主题化。",
    "mount 字符串支持 CSS/裸 id，get/destroy 另支持真实句柄；先用可选 DOM query，未匹配再按 id，非法 CSS 仍抛 SyntaxError。update/updatePage 字符串仅运行时 id（如 pager.id），也可传原容器或真实句柄；伪造同 id 对象和外来同 id 节点不代表原实例。节点限当前 realm HTMLElement。",
    "无必需组件依赖，dom/i18n/select/numberInput 均可选。参数挂载用 import(name,{install:false})；已加载 Select/NumberInput 自动增强自有输入，未加载保原生。显式重复 mount 按默认值、data 属性和新 options 重置，退休旧句柄；Core enhance 复用已有手动实例。",
    "get 和成功 update 返回原句柄。state 复制 pageSizes 数组、labels/classes 对象，函数引用仍共享。退休句柄 state/update 为 null、destroy 为 false；格式化/子控件清理/初始化/onChange 同步重入时旧操作退出，更新可能返回 null，mount 也可能返回 null 或清理回调建立的替代句柄。",
    "初次 mount 接管容器全部原内容；后续 update/destroy 仅替换/移除自有 data-jq-pagination-root，保业务兄弟节点与容器 onclick。卸载释放自有监听、保存的 Select/NumberInput 句柄及其资源；旧 Core 清理不操作替代实例。销毁保留容器 id/声明属性，永久卸载应先移除声明属性或视图再 destroy。",
    "onChange 同步接收单个 {page,pageSize,total,pageCount,reason}，mount 不触发，update（含程序调用）会触发。不派发专属 DOM 事件，不等待 Promise。格式化/回调/清理异常继续抛出，已提交的 options 不回滚。",
    "跳页 Enter 阻止表单默认提交。空值恢复当前页，不触发 onChange；IME/229、修饰键或已取消键保原生，禁用/只读控件不响应用户改页。",
    "update 重绘后，在旧焦点原属分页、页面未取得其他焦点时，尝试恢复同一可用控件，依次回退到当前页、可用的上一页或下一页。支持原生输入和 Select 触发按钮。Tab 顺序仍遵循原生行为。重挂、卸载、Select 浮层内焦点及输入选区由业务决定。",
    "自有根为 navigation，当前数字页用 aria-current=page，省略号对辅助技术隐藏。labels.navigation 可区分同页多个分页，例如「商品分页」和「搜索结果分页」。page/sizeControl/jumpControl 用纯文本无障碍名称。旧可见 labels/classes 仅接受可信 HTML/类值。i18n 在重绘时读取，切换语言后由业务显式 update({})。"
  ],
  "kind": "ui",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<div jq-pagination id=\"demo-pagination\"></div>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const pager = JquanUIComponents.paginationApi.mount('#demo-pagination', {\n  page: 1,\n  pageSize: 10,\n  total: 126\n});\n\npager.update({ page: 3 });",
      "preview": false
    },
    {
      "id": "resolver-lifecycle",
      "title": "按需导入、更新与卸载最小闭环",
      "language": "html",
      "preview": false,
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n<script src=\"./dist/core/JquanUI@Core.js\"></script></head><body><div id=\"pager\"></div><p id=\"page-status\"></p>\n<script type=\"module\">\nconst [pagination] = await JquanUI.import(['pagination', 'select', 'numberInput'], { install: false });\n// 三组件均为 API 挂载；不再安装 Pagination 声明式 behavior。\nconst pager = pagination.mount('#pager', { total: 126, pageSize: 10,\n  onChange: ({page, pageSize}) => { document.querySelector('#page-status').textContent = '第 ' + page + ' 页，每页 ' + pageSize + ' 条'; }\n});\npager.update({ page: 2 });\n// Data 查询结果可用 pagination.updatePage('pager', {page: 1, pageSize: 10, total: 42}) 应用。\nwindow.addEventListener('pagehide', () => pager.destroy(), { once: true }); // 同步清理两个子组件\n</script></body></html>"
    },
    {
      "id": "semantic-minimum",
      "title": "最小可运行：分页与消息共用角色",
      "language": "html",
      "code": "<!doctype html>\n<html class=\"light\" lang=\"zh-CN\">\n<head><meta charset=\"utf-8\">\n<script>\nwindow.JQUAN_CONFIG = {\n  componentPresets: { ui: 'semantic', overlay: 'semantic' },\n  theme: { semantic: {\n    surface: { light: 'white', dark: 'slate-900' },\n    'surface-muted': { light: 'slate-50', dark: 'slate-800' },\n    text: { light: 'slate-700', dark: 'slate-100' },\n    'text-muted': { light: 'slate-500', dark: 'slate-400' },\n    border: { light: 'slate-200', dark: 'slate-700' },\n    accent: { light: 'blue-600', dark: 'blue-400' },\n    focus: { light: 'blue-200', dark: 'blue-500' }\n  } }\n};\n</script>\n<script src=\"./dist/core/JquanUI@Core.js\"></script>\n<script src=\"./dist/components/msg.js\"></script>\n<script src=\"./dist/components/pagination.js\"></script>\n</head>\n<body>\n<button id=\"mode\" type=\"button\">切换明暗</button>\n<div id=\"pager\"></div>\n<script>\n(async () => {\n  const messageApi = JquanUIComponents.msgApi;\n  const paginationApi = JquanUIComponents.paginationApi; // 命令式挂载，不另装 behavior\n  const message = messageApi.show({ content: '保存成功', description: '主题切换保留当前节点', type: 'success', duration: 0, showClose: true });\n  const pager = paginationApi.mount('#pager', { total: 250, page: 2, showSizer: false, showJumper: false });\n  const button = document.querySelector('#mode');\n  const toggle = () => {\n    const dark = document.documentElement.classList.toggle('dark');\n    document.documentElement.classList.toggle('light', !dark);\n  };\n  button.addEventListener('click', toggle);\n  // 视图卸载时调用 dispose()；预设本身无监听需要销毁。\n  window.dispose = () => { button.removeEventListener('click', toggle); message.close(); pager.destroy(); };\n  window.semanticDemo = { message, pager };\n  JquanUI.scan();\n  window.semanticReady = { ok: true };\n})().catch(error => { window.semanticReady = { ok: false, error: error.stack }; });\n</script>\n</body></html>",
      "preview": false
    },
    {
      "id": "stable-lifecycle",
      "title": "完整示例：稳定句柄、数据结果、重置与卸载",
      "language": "html",
      "preview": false,
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n<script src=\"./dist/core/JquanUI@Core.js\"></script></head>\n<body class=\"m-0 p-4 bg-slate-50 text-slate-700\"><main class=\"max-w-3xl mx-auto p-4 bg-white rounded-xl space-y-4\">\n<h1 class=\"text-xl font-bold\">分页生命周期</h1><p>保留原句柄，数据请求由业务负责。</p>\n<div id=\"pager\"></div><p id=\"status\" role=\"status\"></p>\n<div class=\"flex flex-wrap gap-2\"><button id=\"data\" type=\"button\" class=\"px-3 py-2 bg-blue-500 text-white rounded-lg\">应用数据</button><button id=\"reset\" type=\"button\" class=\"px-3 py-2 border rounded-lg\">重新挂载</button><button id=\"unload\" type=\"button\" class=\"px-3 py-2 border rounded-lg\">卸载</button></div>\n<script type=\"module\">\nconst [api] = await JquanUI.import(['pagination','select','numberInput'], {install:false});\nconst source=document.querySelector('#pager'), status=document.querySelector('#status');\nconst labels={navigation:'商品分页',page:'第 {{page}} 页',sizeControl:'每页条数',jumpControl:'跳到指定页',prev:'上一页',next:'下一页',go:'跳页'};\nlet handle=api.mount(source,{total:142,labels,onChange:({page,pageCount})=>{status.textContent='第 '+page+' / '+pageCount+' 页';}});\nconst business=document.createElement('p');business.textContent='业务说明：更新后保留';source.append(business);\nconst load=()=>{if(handle) { const same=api.updatePage(handle,{page:2,pageSize:20,total:64});status.textContent=same===handle?'稳定句柄：第 '+handle.state().page+' 页':'操作已被替代'; }};\nconst reset=()=>{handle=api.mount(source,{total:42,labels,showSizer:false,showJumper:false});status.textContent='重新挂载：第 '+handle.state().page+' 页';};\nconst dispose=()=>{source.removeAttribute('jq-pagination');source.removeAttribute('data-jq-pagination');handle?.destroy();handle=null;status.textContent='已卸载';};\ndocument.querySelector('#data').addEventListener('click',load);\ndocument.querySelector('#reset').addEventListener('click',reset);\ndocument.querySelector('#unload').addEventListener('click',dispose);\nwindow.addEventListener('pagehide',()=>{dispose();document.querySelector('#data').removeEventListener('click',load);document.querySelector('#reset').removeEventListener('click',reset);document.querySelector('#unload').removeEventListener('click',dispose);},{once:true});\nwindow.paginationDemo={api,source,get handle(){return handle;},business};\nstatus.textContent='第 1 页';await JquanUI.compile(document.body.className+' '+[...document.querySelectorAll('[class]')].map(n=>n.className).join(' '));window.exampleReady=true;\n</script></main></body></html>"
    }
  ],
  "schema": {
    "theme": {
      "signature": "componentPresets.ui / options.classes",
      "options": [
        [
          "componentPresets.ui",
          "'legacy'|'semantic'",
          "legacy",
          "在组件脚本加载前配置，使用七个 theme.semantic 角色。"
        ],
        [
          "options.classes",
          "Record<string,string>",
          "内置预设",
          "按 root/total/button/buttonDefault/buttonHover/buttonActive/buttonDisabled/ellipsis/sizer/jumper/jumperInput/pages 覆盖。"
        ]
      ],
      "returns": "mount 返回句柄；state() 保留页码和 classes；update 重绘，切换角色变量不会重绘。"
    },
    "target": {
      "signature": "mount(target, options) / get(target) / destroy(target)",
      "options": [
        [
          "target",
          "string | HTMLElement | PaginationHandle",
          "必填",
          "mount 只收容器；get/destroy 支持 CSS/裸 id/真实句柄；update/updatePage 字符串仅运行时 id。"
        ]
      ],
      "returns": "mount 重置并返回新实例句柄或重入时 null/替代句柄；容器缺失抛错。get 缺失 null，destroy 缺失 false。"
    },
    "lifecycle": {
      "signature": "mount / update / updatePage / state / destroy",
      "options": [
        [
          "total / page / pageSize",
          "number",
          "0 / 1 / 10",
          "接受有限数值和兼容数字字符串。小数截到整数，再钳制于各字段下限和 MAX_SAFE_INTEGER。NaN/Infinity/空串回退默认，pageSize 为 0 也回退默认。当前页限于 1 到总页数；空数据保留第 1 页。"
        ],
        [
          "pageSizes / maxButtons",
          "number[] / number",
          "[10,20,50,100] / 7",
          "pageSizes 过滤无效值和小于 1 的项，截整、钳制并去重，全空回退默认。当前 pageSize 不在列表时追加到视图选项。maxButtons 限 5 到 100，只计数字按钮；0/无效值回退 7。"
        ],
        [
          "showJumper / showSizer / showTotal / showPrevNext",
          "boolean",
          "true",
          "显示跳页、容量、总数及前后页。"
        ],
        [
          "simple / disabled",
          "boolean",
          "false",
          "简单页码显示；禁用控件。"
        ],
        [
          "labels",
          "Record<string,string|function>",
          "{}",
          "可见 total/prev/next/pageSize/go；无障碍 navigation/page/sizeControl/jumpControl。支持 {{total}}、{{size}}、{{page}} 或对应格式化函数。显式配置优先，其次 i18n common.pagination.*，最后英文。"
        ],
        [
          "classes",
          "Record<string,string>",
          "内置预设",
          "各字段覆盖，update 保留已有覆盖。"
        ],
        [
          "onChange",
          "function(payload) | null",
          "null",
          "update 后同步回调 {page,pageSize,total,pageCount,reason}，包括程序化 update；mount 不调用。"
        ]
      ],
      "returns": "state 复制数组和映射。成功 update 返回同一句柄，退休/重入 null。destroy 成功 true，否则 false。reason 为 page/prev/next/pageSize/jump/update/data 或自定义字符串。updatePage 只更新提供的 page/pageSize/total，省略或 undefined 保留，非对象 null。"
    }
  }
};
