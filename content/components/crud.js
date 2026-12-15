// JquanUI component documentation: crud
export default {
  "id": "crud",
  "title": "Crud",
  "chinese": "增删改查工作台",
  "category": "数据与状态",
  "version": "1.1.0",
  "file": "dist/components/crud.js",
  "api": "JquanUIComponents.crudApi",
  "summary": "组合式高级组件，整合 table、modal、formValidator、http，适合把增删改查工作台一次搭起来。",
  "install": "JquanUI.use(JquanUIComponents.modal);\nJquanUI.use(JquanUIComponents.formValidator);\nJquanUI.use(JquanUIComponents.table);\nJquanUI.use(JquanUIComponents.crud);",
  "declarative": "<div id=\"demo-crud\"></div>",
  "imperative": "const api = await JquanUI.import('crud', {install:false});\nconst rows = [{id:1, name:'Alpha'}];\nconst crud = await api.mount('#demo-crud', {\n  table: {columns:[{key:'name', title:'名称'}], pagination:null},\n  request: {list: async () => rows},\n  forms: {create:{schema:[{name:'name',label:'名称',required:true}]} }\n});\nawait crud.reload();\n// 配置 request.create/update/remove 后再开放相应操作。\n// 视图卸载时调用原句柄：crud.destroy();",
  "attrs": [],
  "methods": [
    [
      "`mount(target, options)`",
      "挂载 CRUD 工作台"
    ],
    [
      "`reload(target)`",
      "刷新数据"
    ],
    [
      "`create / edit / remove`",
      "打开内置流程"
    ],
    [
      "`destroy(target)`",
      "销毁"
    ]
  ],
  "notes": [
    "TypeScript 可从 jquanui/components/crud 导入 CrudApi。JquanUI.import(组件名) 会推断该类型。",
    "按需 await JquanUI.import('crud', {install:false}) 自动装载 Modal、FormValidator、Table、HTTP 和它们的依赖；DOM/i18n 可选。静态脚本需先加载这些依赖及 OverlayManager/Pagination，再加载 crud.js。Core 只承担 CSS 引擎职责。",
    "目标字符串先查 CSS 再按裸 id 查找；只接收当前 realm HTMLElement，非法/空 CSS 抛 SyntaxError，缺失容器抛 Error。显式加载 DOM 后复用 dom.query，否则使用原生回退。",
    "mount/reload 返回 Promise<稳定句柄|null>；初始化/刷新中销毁或被重挂取代时返回 null，当前错误 reject。get 只查询不挂载；同 ID 重挂退休旧实例。旧句柄 table/reload/create/edit/remove 返回 null（异步方法为 Promise<null>），selectedRows 返回 []，destroy 返回 false。remove 在存活实例中返回 Promise，退休后直接返回 null。",
    "request.list(payload,crud,signal)、create(values,crud,signal)、remove(row,crud,signal) 和 update(row,values,crud,signal) 新增尾部 AbortSignal；URL GET/POST/PUT/DELETE 复用 HTTP 并传递 signal。list 返回数组或 {data,total}。后端路径、响应和鉴权仍由业务实现。",
    "hooks 接收对象上下文及 signal：beforeCreate({crud,signal})、beforeEdit({row,crud,signal})、beforeSave/afterSave({mode,values,row,crud,signal,result?})、beforeRemove/afterRemove({row,crud,signal,result?})。beforeCreate/Edit/Remove 返回 false 可阻止后续；beforeEdit 返回对象替换 row；beforeSave 沿用返回真值替换 payload 的契约，不用 false 取消保存。",
    "销毁立即退休并取消请求/等待中的钩子，清理本实例 Table、表单、确认窗及 Modal 持有的校验器，不关闭无关弹窗；表单关闭取消该表单保存任务。忽略 signal 的业务 Promise 不会继续触发 after 钩子/刷新/关闭新窗，已发出的服务端写入不自动回滚。reload 只取最新列表，不取消互不相关的写入。",
    "表单 schema、validator、values 和 attributes 在 forms.create/edit 中配置；Modal 统一挂载校验并管理 submit，CRUD 不重复挂载校验器、不触发原生提交。保存成功经 afterSave、reload 后关闭该表单；当前错误仍抛出，Modal 清除 busy。modal/formConfig.modal 的 onOpen/onClose 保留。调用者持有的 Modal 句柄允许业务控制，但重建其内容需重新核对校验与表单配置。",
    "permissions 只用于 Table 动作可见性，不替代鉴权；table 配置放在 options.table 中，顶层 columns 不是此组件 API。没有 request 写入回调时应隐藏对应入口。完整示例使用内存数组，不持久化；页面卸载调用 crud.destroy()，业务事件自行解绑。"
  ],
  "kind": "service",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<div id=\"demo-crud\"></div>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const api = await JquanUI.import('crud', {install:false});\nconst rows = [{id:1, name:'Alpha'}];\nconst crud = await api.mount('#demo-crud', {\n  table: {columns:[{key:'name', title:'名称'}], pagination:null},\n  request: {list: async () => rows},\n  forms: {create:{schema:[{name:'name',label:'名称',required:true}]} }\n});\nawait crud.reload();\n// 配置 request.create/update/remove 后再开放相应操作。\n// 视图卸载时调用原句柄：crud.destroy();",
      "preview": false
    },
    {
      "id": "resolver-lifecycle",
      "title": "最小完整示例：按需导入与卸载",
      "language": "html",
      "preview": false,
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n<script src=\"./dist/core/JquanUI@Core.js\"></script></head>\n<body class=\"p-4\"><main class=\"mx-auto max-w-2xl grid gap-4\"><div id=\"sample\"></div><output id=\"sample-status\"></output></main>\n<script type=\"module\">\nconst api = await JquanUI.import('crud', {install:false});\nconst handle = await api.mount('sample', {table:{columns:[{key:'name',title:'名称'}],pagination:null},request:{list:async()=>[{id:1,name:'本地记录'}]}});\n// 自定义 list 返回本地数据；创建、编辑、删除需另配 forms/request。\ndocument.querySelector('#sample-status').textContent = '已挂载';\nwindow.resolverExample = {name:'crud',handle};\nwindow.addEventListener('pagehide',()=>{handle.destroy();document.querySelector('#sample-status').textContent='已销毁';},{once:true});\n</script></body></html>"
    },
    {
      "id": "stable-lifecycle",
      "title": "最小完整示例：本地增删改查、重挂隔离与卸载",
      "language": "html",
      "preview": false,
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n<script src=\"./dist/core/JquanUI@Core.js\"></script></head>\n<body class=\"p-4\"><main class=\"mx-auto max-w-2xl grid gap-4\"><button id=\"create\" type=\"button\">新建记录</button><div id=\"preview\"></div><output id=\"lifecycle-status\"></output></main>\n<script type=\"module\">\nconst api = await JquanUI.import('crud', {install:false});\nlet rows = [{id:1,name:'Alpha'}], seed = 1;\nconst options = {\n table:{columns:[{key:'name',title:'名称'}],pagination:null},\n forms:{create:{schema:[{name:'name',label:'名称',required:true}]},edit:{schema:[{name:'name',label:'名称',required:true}]}},\n request:{list:async()=>rows,create:async(values,_crud,signal)=>{if(!signal.aborted)rows.push({...values,id:++seed});},update:async(row,values,_crud,signal)=>{if(!signal.aborted)rows=rows.map(r=>r.id===row.id?{...r,...values}:r);},remove:async(row,_crud,signal)=>{if(!signal.aborted)rows=rows.filter(r=>r.id!==row.id);}}\n};\nconst old = await api.mount('#preview',options);\nconst live = await api.mount('#preview',options);\nconst ok = old.table() === null && old.destroy() === false && api.get('#preview') === live;\ndocument.querySelector('#lifecycle-status').textContent = String(ok);\nconst button = document.querySelector('#create'), create = () => live.create();\nbutton.addEventListener('click',create);\nwindow.crudLifecycleExample = {old,live,ok};\naddEventListener('pagehide',()=>{button.removeEventListener('click',create);live.destroy();},{once:true});\n</script></body></html>"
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
          "table",
          "object",
          "组件默认表格配置",
          "传给 Table，复用排序、筛选、选择、分页。"
        ],
        [
          "request.list",
          "function | string | null",
          "null",
          "list(payload,crud,signal) 返回数组或 {data,total}；URL GET 通过 HTTP，signal 随取消终止。"
        ],
        [
          "forms.create / forms.edit",
          "object | null",
          "null",
          "Schema 表单配置；搭配 Modal/FormValidator。"
        ],
        [
          "request.create / update / remove",
          "function | string | null",
          "null",
          "create(values,crud,signal)；update(row,values,crud,signal)；remove(row,crud,signal)；URL 复用 HTTP POST/PUT/DELETE。"
        ],
        [
          "permissions / hooks",
          "object",
          "默认各项null",
          "复用 Permission/生命周期回调；不替代服务端鉴权。"
        ]
      ],
      "returns": "Promise<稳定句柄|null>，当前错误 reject；初始化期间退休返回 null。get 返回相同存活句柄或 null。table() 为 Table 句柄或 null，selectedRows() 为记录数组，destroy() 为 boolean。"
    }
  }
};
