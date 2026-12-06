// JquanUI component documentation: router
export default {
  "id": "router",
  "title": "Router",
  "chinese": "路由",
  "category": "网络与集成",
  "version": "1.2.1",
  "file": "dist/components/router.js",
  "api": "JquanUIComponents.routerApi",
  "summary": "轻量前端路由，支持 hash/history、守卫、缓存视图和程序化跳转，适合小型后台和文档应用。",
  "install": "JquanUI.use(JquanUIComponents.router);",
  "declarative": "const router = JquanUIComponents.routerApi.create({\n  root: '#router-view',\n  mode: 'hash',\n  routes: [\n    { path: '/', title: '首页', component: '<div>Home</div>' },\n    { path: '/about', title: '关于', component: '<div>About</div>' }\n  ]\n});",
  "imperative": "const result = await router.push('/about?from=docs');\nif (result === null) console.log('导航已被更新的请求或销毁取消');\nelse if (result === false) console.log('守卫拒绝');\nelse console.log(result, router.current());\n// 页面卸载时释放监听、缓存和非缓存视图：\nrouter.destroy();",
  "attrs": [],
  "methods": [
    [
      "`routerApi.create(options) / routerApi.get(id)`",
      "创建或读取路由实例"
    ],
    [
      "`push(location) / replace(location)`",
      "跳转并返回 Promise；location 可带 query"
    ],
    [
      "`current() / routes() / resolve(location)`",
      "读取当前记录、扁平路由列表和目标解析结果"
    ],
    [
      "`clearCache(path?) / destroy()`",
      "清理 keepAlive 缓存，或销毁实例"
    ]
  ],
  "notes": [
    "支持 hash/history、动态 component(target, router)、beforeEach/afterEach、loading、redirect、meta.permission/meta.role、keepAlive 与 cacheLimit。history 模式需要服务器把未知路径回退到入口 HTML；路由组件返回 HTML 字符串、Node，或 { content, destroy }。",
    "字符串容器优先复用已加载 dom.query，方法缺失时用原生 querySelector，未匹配再按裸 id 查找；非法/空 CSS 抛 SyntaxError。直接节点限当前 realm HTMLElement。DOM 为 optional，不自动下载、不扩大 Full；需要共享查询时显式 import dom。",
    "1.1.1 修正路径转义与动态段匹配：/users/:id、/teams/:team/users/:id 按段解码，静态正则字符仍按字面匹配；不支持通配符或可选段。无效百分号编码可抛 URIError。子路由 path 为完整路径，不自动拼接父路径。",
    "1.2.0 的 create/get 返回同一存活句柄。同 id create 先退休旧实例、解绑监听并清理视图；若清理回调已同步创建替代实例，外层 create 返回该替代句柄。旧句柄 current/resolve 为 null、routes 为 []、push/replace 的 Promise 为 null、clearCache/destroy 为 false，不写 URL/DOM 或删除替代实例。每个视图根通常由一个 Router 管理。",
    "导航只提交本实例最新有效请求。更新导航、销毁和匹配的 clearCache 会使旧 Promise 尽快解析 null；过期 guard 不调用 component，晚到 view 不写 DOM/title/current/afterEach，返回对象的 destroy 仍执行一次。组件函数签名保持 (target,handle)，不自动终止 fetch；业务可自行使用 AbortController。过期请求后续 reject 被消费，不产生旧导航错误。",
    "component 返回 {content,destroy} 时，无论缓存与否都登记资源。非缓存视图离开、缓存淘汰/清空、实例销毁和过期结果丢弃均只清理一次；先移除 Router 自建包装节点再调用 destroy。保留根节点与无关 DOM。清理回调可再次导航/创建；抛错时仍清理其余视图、退休实例，再抛出清理异常。clearCache 的回调重新建立的缓存不会被旧清理删除。",
    "loading(true,to,from) 仅在通过守卫后开始，成功/异常/取消/销毁均对应一次 false；false 使用本请求原始 to/from。取消时 false 回调异常被隔离；正常阶段的回调异常可使导航 reject。afterEach 仅在有效提交并结束 loading 后执行。beforeEach 和路由 redirect 共用当前任务，最多32轮，循环抛 RangeError。",
    "create 仍立即返回句柄并在后台开始首次导航，无初始 ready Promise；初次错误被捕获。需要完成/错误时 await push/replace。导航仍先写 URL 再执行守卫，拒绝不回滚 URL。程序化 hash push 的配套 hashchange 不重复渲染；外部 hashchange/popstate 仍可导航，监听入口捕获非法 URI。",
    "keepAlive key 优先 route.name，其次 fullPath（含 query）；cacheLimit 转为有限整数，最少1，非有限值回退12。clearCache(path) 取消匹配待建缓存任务，无参数取消当前任务并清空全部缓存。移除缓存前退休条目；current 仍表示最后提交记录，直到后续导航/销毁。无 notFound 时渲染自建404视图并提交 route:null 的当前记录。Permission 未加载时不判断权限。",
    "1.2.1：create正常登记新记录后，若初始beforeEach/loading/组件函数同步重入并替换同id，外层create仍返回其原记录句柄（已退休），不再按id拿到后来的新句柄。旧handle.current()为null、destroy()为false，因此AppShell的晚返回资源清理不误销毁新Router；查询最新实例用get(id)。原先旧owner的destroy回调创建新实例时，该teardown分支仍优先返回新实例句柄，不采纳外层配置。固定Router id的AppShell初始化重入由check:app-shell-lifecycle覆盖；其他导航/资源契约不变。"
  ],
  "kind": "service",
  "examples": [
    {
      "id": "create-router",
      "title": "创建路由实例",
      "language": "javascript",
      "code": "const router = JquanUIComponents.routerApi.create({\n  root: '#router-view',\n  mode: 'hash',\n  routes: [\n    { path: '/', title: '首页', component: '<div>Home</div>' },\n    { path: '/about', title: '关于', component: '<div>About</div>' }\n  ]\n});",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const result = await router.push('/about?from=docs');\nif (result === null) console.log('导航已被更新的请求或销毁取消');\nelse if (result === false) console.log('守卫拒绝');\nelse console.log(result, router.current());\n// 页面卸载时释放监听、缓存和非缓存视图：\nrouter.destroy();",
      "preview": false
    },
    {
      "id": "resolver-lifecycle",
      "title": "按需导入、导航与卸载最小闭环",
      "language": "html",
      "preview": false,
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n<script src=\"./dist/core/JquanUI@Core.js\"></script></head><body><main id=\"router-view\"></main>\n<script type=\"module\">\nconst routerApi = await JquanUI.import('router'); // DOM/Permission 均可选\nconst router = routerApi.create({ root: '#router-view', mode: 'hash', routes: [\n  { path: '/', component: '<p>首页</p>' },\n  { path: '/users/:id', component(target) { const p = document.createElement('p'); p.textContent = 'User ' + target.params.id; return p; } }\n] });\nawait router.replace('/users/A%20B?tag=docs&tag=ui');\nconsole.log(router.current().params.id, router.current().query.tag);\nwindow.addEventListener('pagehide', () => router.destroy(), { once: true });\n</script></body></html>"
    },
    {
      "id": "async-lifecycle",
      "title": "最小完整示例：新导航胜出与晚到资源清理",
      "language": "html",
      "preview": false,
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n<script src=\"./dist/core/JquanUI@Core.js\"></script></head><body class=\"p-6\"><main id=\"async-view\"></main><output id=\"lifecycle-status\"></output>\n<script type=\"module\">\nconst api = await JquanUI.import('router');\nlet release, cleanupDone, disposed = 0;\nconst delayed = new Promise(resolve => { release = resolve; });\nconst cleaned = new Promise(resolve => { cleanupDone = resolve; });\nconst router = api.create({root:'#async-view', mode:'hash', routes:[\n  {path:'/',component:'首页'}, {path:'/slow',component:()=>delayed}, {path:'/fast',component:'最新页面'}\n]});\nconst previous = router.replace('/slow');\nawait router.replace('/fast');\nconst cancelled = await previous; // null；无需等待旧数据完成\nrelease({content:'晚到页面',destroy(){ disposed += 1; cleanupDone(); }});\nawait cleaned; // 明确等待旧输出的资源清理\ndocument.querySelector('#lifecycle-status').textContent = '旧导航取消：' + (cancelled === null) + '，晚到资源清理：' + disposed;\nwindow.routerLifecycleDemo = {router, cancelled, disposed};\nwindow.addEventListener('pagehide', () => router.destroy(), {once:true});\n</script></body></html>"
    }
  ],
  "schema": {
    "options": {
      "signature": "routerApi.create(options)",
      "options": [
        [
          "id",
          "string",
          "自动生成",
          "get 使用此运行时 id；重复 create 会退休旧实例。"
        ],
        [
          "root",
          "string | HTMLElement",
          "null",
          "当前文档容器，支持 CSS/裸 id；错误在导航 Promise 暴露。"
        ],
        [
          "mode",
          "'hash' | 'history'",
          "hash",
          "history 需服务端回退到入口。"
        ],
        [
          "routes",
          "Route[]",
          "[]",
          "path/name/title/component/redirect/children/meta。component 接收 (target, handle)，可返回 HTML、Node、{content,destroy} 或其 Promise。"
        ],
        [
          "notFound",
          "Route | null",
          "null",
          "无匹配时使用此路由；未配置渲染404并提交 route:null 记录。"
        ],
        [
          "beforeEach",
          "function(to,from,handle) | null",
          "null",
          "可异步；返回 false 拒绝，字符串重定向。"
        ],
        [
          "afterEach / loading",
          "function | null",
          "null",
          "afterEach(to,from,handle)；loading(boolean,to,from)。"
        ],
        [
          "cacheLimit",
          "number",
          "12",
          "转有限整数，至少1；非有限值回退12。"
        ]
      ],
      "returns": "create返回本次登记记录的稳定句柄，即使初始回调同步退休它；get(id)查当前存活实例，缺失null。旧owner的teardown回调新建实例优先分支可返回新句柄。current是记录引用，routes数组浅副本；初次导航后台，无初始ready Promise。"
    },
    "navigation": {
      "signature": "push(location) / replace(location) / resolve(location) / clearCache(path?) / destroy()",
      "options": [
        [
          "location",
          "string | {path,query}",
          "必填",
          "push/replace 接收对象；resolve 接收路径字符串。query 数组保留重复 key，null/undefined 省略。"
        ],
        [
          "path",
          "string",
          "省略",
          "clearCache 不传清空全部缓存，传路径定位缓存 key。"
        ]
      ],
      "returns": "push/replace 成功为当前记录，守卫拒绝 false，取消/退休 null，当前请求异常 reject。resolve 同步返回目标记录，退休 null；current 退休 null、routes 退休 []。clearCache 全清 true，按路径返回是否移除已有缓存；取消待建任务本身不算已有缓存；退休 false。destroy 首次 true、退休 false，清理异常会在完成其余清理后抛出。"
    },
    "lifecycle": {
      "signature": "component(target, handle) -> content | {content, destroy} | Promise",
      "options": [
        [
          "destroy",
          "() => void",
          "可选",
          "保存一次资源清理回调；自建视图包装先移除，再回调；未引入自动网络取消参数。"
        ]
      ],
      "returns": "过期导航尽快解析 null；晚到输出的清理可能稍后发生。缓存/非缓存/晚到输出均执行一次清理，业务可在 destroy 中释放组件句柄、监听、定时器和请求资源。"
    }
  }
};
