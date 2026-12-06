// JquanUI component documentation: appShell
export default {
  "id": "appShell",
  "title": "AppShell",
  "chinese": "应用壳层",
  "category": "页面结构",
  "version": "1.4.0",
  "file": "dist/components/appShell.js",
  "api": "JquanUIComponents.appShellApi",
  "summary": "组合侧栏、顶部栏、面包屑、Tab 和 Router 的应用骨架，适合快速拼出后台壳层。",
  "install": "const appShell = await JquanUI.import('appShell');\n// Router/Permission 为可选；需要路由时显式 import('router')。",
  "declarative": "<div id=\"demo-shell\"></div>",
  "imperative": "const shell = JquanUIComponents.appShellApi.mount('#demo-shell', {\n  title: 'JquanUI Admin', brand: 'JquanUI',\n  menu: [{ label: '首页', path: '/' }, { label: '关于', path: '/about' }],\n  router: { routes: [{ path: '/', component: '<p>首页</p>' }, { path: '/about', component: '<p>关于</p>' }] }\n});\n// Router API 需先加载；shell.open 不返回导航 Promise。\nawait shell.router().replace('/about');\nshell.closeTab('/about');",
  "attrs": [],
  "methods": [
    [
      "`mount(target, options) / get(id)`",
      "mount创建新实例；get按运行时id返回同一稳定句柄，缺失null。"
    ],
    [
      "`router() / tabs()`",
      "读取可选Router/标签对象副本；退休router为null、tabs为空数组。"
    ],
    [
      "`open(path)`",
      "启动导航并处理后台拒绝，存活返回同一句柄、同步退休返回null；需要结果/错误请await router().push/replace。"
    ],
    [
      "`closeTab(path)`",
      "移除标签并切换当前路由；返回是否找到可关闭标签"
    ],
    [
      "`update(patch)`",
      "合并配置同步UI，不重建Router；存活返回同一句柄，退休返回null。"
    ],
    [
      "`destroy()`",
      "先退休解绑/移除自有骨架，再销毁自建Router；首次true、退休false，Router清理异常仍向上传播。"
    ]
  ],
  "notes": [
    "非常适合给组件后台、设计系统后台做演示壳，预览里应该把菜单切换、标签变化和当前路由一起展示出来。",
    "字符串容器优先复用已加载 dom.query，方法缺失时用原生 querySelector，未匹配再按裸 id 查找；非法/空 CSS 抛 SyntaxError。直接节点限当前 realm HTMLElement。DOM 为 optional，不自动下载、不扩大 Full；需要共享查询时显式 import dom。",
    "1.3.1 关闭当前标签会先确定剩余末尾标签（无则 homePath）再导航，不提前同步当前标签；导航被拒绝或失败时恢复仍活跃的标签。closeTab 的 true 表示接受关闭请求，不是导航完成；菜单/标签关闭按钮共用同一路径。",
    "子节点排序使用当前 DOM 索引，面包屑增减节点、菜单重排保留复用节点的正确次序。菜单/Tab 按 path/key 复用；请保持同层 key 唯一。",
    "Router、Permission 为 optional。未加载 Router 时仍渲染壳层但无路由；先 import router 再 mount。Permission 只过滤带 permission 的菜单，不是业务鉴权。uiPreset 在脚本加载时读取。",
    "1.4：get、headerActions回调及mount/update/open使用同一稳定句柄。每次mount仍创建新实例，不是重复mount复用配置；同容器或同运行时id的存活owner先退休并释放Router，两个冲突owner都会处理。自动id避开存活记录；id是创建标识，update不更改registry id。容器缺失仍抛错，非法CSS仍抛SyntaxError。",
    "所有方法绑定原实例。退休router()为null、tabs()为[]、open/update为null、closeTab/destroy为false。tabs返回数组及各标签对象的新副本；Router current本身仍是Router契约，不是深快照。active且未加载Router时router()保留undefined；没有新自动依赖。",
    "destroy先从registry退休、解绑点击并移除自己创建的骨架，然后才释放Router视图/缓存/任务。外部追加在骨架外的兄弟内容保留，不恢复首次HTML。Router destroy回调重挂的新壳层不会被旧destroy清空；旧句柄不会删新registry。嵌套壳层只处理最近jq-app-shell的链接/动作；父壳层卸载前业务仍须销毁独立子壳层。AppShell没有声明式自动增强/自动移除清理，请保存句柄并在视图卸载显式destroy。",
    "mount登记稳定句柄后才创建Router，初始beforeEach等同步回调可get(id)读取或销毁它。创建过程中被销毁/替换时mount返回null，并销毁晚返回的原Router；初始化抛错清理自有骨架和registry再抛原异常。旧owner销毁回调若已挂上匹配id或容器的新实例，外层mount返回那个新句柄并放弃外层配置；应检查返回值，不把传入配置视为必然生效。Router资源清理异常传播，但壳层已退休；外层新mount此时中止，回调新实例保留。",
    "open和菜单/标签链接属于后台导航，处理Promise拒绝且不发新的错误事件；open返回句柄不代表成功。需可观察结果时await shell.router().push/replace，错误仍reject，拒绝/取消保持Router契约。closeTab true仅接受请求，若启动导航时同步退休则false，已提交变化不回滚；异步恢复只核原实例身份。",
    "update只更新布局/标题/菜单/标签开关/动作/classes，不重建Router或首次品牌；router选项及其afterEach以首次创建为准，sidebarWidth/loadingText未消费。用户回调退休后update/open返回null；初始/后续组合afterEach只通知存活原实例。配置对象及菜单应使用普通数据，同层key/path唯一。完整参数/schema与stable-lifecycle示例、npm run check:app-shell-lifecycle为准。",
    "与Router1.2.1组合时，即使初始化回调在重挂中复用固定Router id，旧create返回原退休句柄，AppShell清理晚返回资源不会销毁新实例。手动旧Router1.2.0不含此修复；同一时刻独立壳层不要共用Router id，Router本身按id替换owner。",
    "Router的teardown优先分支可能返回已被新壳层接管的句柄。旧壳层创建流程退休后，晚返回句柄若已由其他存活壳层持有则保留，不将新owner资源当作旧资源销毁；原记录返回的无新owner句柄仍释放。"
  ],
  "kind": "ui",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<div id=\"demo-shell\"></div>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const shell = JquanUIComponents.appShellApi.mount('#demo-shell', {\n  title: 'JquanUI Admin', brand: 'JquanUI',\n  menu: [{ label: '首页', path: '/' }, { label: '关于', path: '/about' }],\n  router: { routes: [{ path: '/', component: '<p>首页</p>' }, { path: '/about', component: '<p>关于</p>' }] }\n});\n// Router API 需先加载；shell.open 不返回导航 Promise。\nawait shell.router().replace('/about');\nshell.closeTab('/about');",
      "preview": false
    },
    {
      "id": "resolver-lifecycle",
      "title": "按需导入、导航与卸载最小闭环",
      "language": "html",
      "preview": false,
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n<script src=\"./dist/core/JquanUI@Core.js\"></script></head><body><div id=\"shell\"></div>\n<script type=\"module\">\nconst [appShell] = await JquanUI.import(['appShell', 'router']);\nconst shell = appShell.mount('#shell', { title: '项目预览', homePath: '/',\n  menu: [{ path: '/', label: '首页' }, { path: '/about', label: '关于' }],\n  router: { mode: 'hash', routes: [{ path: '/', component: '<p>首页</p>' }, { path: '/about', component: '<p>关于</p>' }] }\n});\nawait shell.router().replace('/about'); // 需要完成信号时用 Router Promise\n// 点击标签关闭按钮，或 shell.closeTab('/about') 返回首页。\nwindow.addEventListener('pagehide', () => shell.destroy(), { once: true });\n</script></body></html>"
    },
    {
      "id": "stable-lifecycle",
      "title": "完整示例：导航、稳定句柄与重建隔离",
      "language": "html",
      "preview": false,
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><script src=\"./dist/core/JquanUI@Core.js\"></script></head><body>\n<div id=\"shell\"></div><div class=\"flex flex-wrap items-center gap-3 p-4\"><button id=\"recreate\" type=\"button\" class=\"px-4 py-2 rounded-lg border border-slate-300\">重建壳层</button><output id=\"status\" aria-live=\"polite\"></output></div>\n<script type=\"module\">\nconst [api]=await JquanUI.import(['appShell','router']);const root=document.querySelector('#shell'),status=document.querySelector('#status'),button=document.querySelector('#recreate');\nconst options={id:'preview-shell',title:'项目预览',brand:'JquanUI',menu:[{path:'/',label:'首页'},{path:'/about',label:'关于'}],router:{mode:'hash',routes:[{path:'/',component:'<h1 class=\"text-xl font-bold\">首页</h1>'},{path:'/about',component:'<h1 class=\"text-xl font-bold\">关于项目</h1>'}],afterEach:to=>{status.textContent='当前：'+to.path;}}};\nlet handle=api.mount(root,options);if(!handle)throw Error('壳层初始化已被回调替换');\nconst recreate=()=>{const old=handle;const next=api.mount(root,options);if(!next)return;handle=next;const isolated=old.update({title:'旧标题'})===null&&old.destroy()===false&&api.get(handle.id)===handle;window.shellExample.isolated=isolated;};\nbutton.addEventListener('click',recreate);window.shellExample={root,get handle(){return handle;}};\naddEventListener('pagehide',()=>{button.removeEventListener('click',recreate);root.remove();handle.destroy();},{once:true});\n</script></body></html>"
    }
  ],
  "schema": {
    "options": {
      "signature": "appShellApi.mount(target, options)",
      "options": [
        [
          "target",
          "string | HTMLElement",
          "必填",
          "CSS/裸 id/当前 realm 容器；缺失抛错。"
        ],
        [
          "id",
          "string",
          "自动生成",
          "创建时运行时id，与容器id分开；get只接它，update不改标识。"
        ],
        [
          "title / brand",
          "string",
          "JquanUI App / JquanUI",
          "标题/首次品牌文本。"
        ],
        [
          "layout",
          "'sidebar' | 'topbar' | 'mixed'",
          "sidebar",
          "外观布局。"
        ],
        [
          "menu",
          "MenuItem[]",
          "[]",
          "label/path/children/permission；子 path 用完整路径。"
        ],
        [
          "router",
          "object | null",
          "null",
          "透传给 Router create；root 与 afterEach 由壳层接管，仍调用原 afterEach。"
        ],
        [
          "headerActions",
          "Action[]",
          "[]",
          "key/label/className/onClick({event,button,router,shell})。"
        ],
        [
          "homePath",
          "string",
          "/",
          "固定保留的首页标签。"
        ],
        [
          "tabs / cacheableTabsOnly",
          "boolean",
          "true / false",
          "显示标签；后者仅跟踪 keepAlive 路由（首页仍保留）。"
        ],
        [
          "classes",
          "Record<string,string>",
          "内置类",
          "按字段覆盖。"
        ],
        [
          "sidebarWidth / loadingText",
          "number / string",
          "248 / Loading...",
          "兼容字段，当前不消费。"
        ]
      ],
      "returns": "mount返回稳定AppShellHandle或null；每次mount重建，get(id)取同一句柄。退休router:null、tabs:[]、open/update:null、closeTab/destroy:false；初次destroy:true。Router清理异常传播但壳层已退休。"
    }
  }
};
