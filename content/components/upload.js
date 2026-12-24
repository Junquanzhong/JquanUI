// JquanUI component documentation: upload
export default {
  "id": "upload",
  "title": "Upload",
  "chinese": "上传",
  "category": "表单输入",
  "version": "2.1.0",
  "file": "dist/components/upload.js",
  "api": "JquanUIComponents.uploadApi",
  "summary": "文件上传组件，支持拖拽、粘贴、预览、文件队列管理和自定义上传流程。声明式初始化读取 data-upload-multiple、data-upload-auto、data-upload-paste。直接 mount 请传 multiple、autoUpload、paste。",
  "install": "JquanUI.use(JquanUIComponents.upload);",
  "declarative": "<div jq-upload\n  data-upload-url=\"/api/upload\"\n  data-upload-auto=\"false\"\n  data-upload-accept=\"image/*\"></div>",
  "imperative": "const uploader = JquanUIComponents.uploadApi.mount('#demo-upload', {\n  url: '/api/upload',\n  autoUpload: false,\n  preview: true\n});\n\nuploader.upload();\nuploader.files();\nuploader.clear();",
  "attrs": [
    [
      "`data-upload-url`",
      "上传地址"
    ],
    [
      "`data-upload-auto`",
      "是否自动上传"
    ],
    [
      "`data-upload-accept`",
      "允许文件类型"
    ],
    [
      "`data-upload-chunked`",
      "是否分片上传"
    ]
  ],
  "methods": [
    [
      "`mount(target, options)`",
      "挂载上传器"
    ],
    [
      "`files()`",
      "读取文件列表"
    ],
    [
      "`upload / retry / preview / clear / remove`",
      "文件操作"
    ],
    [
      "`update(patch)`",
      "动态更新配置"
    ]
  ],
  "notes": [
    "文档演示仅使用本地模拟请求：添加 Markdown 与 CSV 后点击 upload()，CSV 首次失败，retry() 后成功。演示同时展示队列反馈和销毁，不发送文件。",
    "TypeScript 从 jquanui/components/upload 导入 UploadOptions 和 UploadHandle。自定义 request 接收 AbortSignal。upload() 结算队列调度并返回句柄，完成与错误通过回调读取。",
    "文档页示例一般建议关闭真实上传，只演示文件进入队列、读取状态、清空列表这些行为。",
    "目标字符串先做 CSS 查询，未命中再按裸 id 查找；直接节点仅接受当前 realm HTMLElement。DOM 为 optional：只导入本组件不下载 dom，显式 await JquanUI.import('dom') 后复用 dom.query，旧 DOM 缺少 query 时保留原生回退；Full 精选清单不变。",
    "非法或空CSS仍保留SyntaxError；缺失容器/非元素抛组件Error。mount同ID退休旧实例；get、操作和销毁核对当前element与实例身份。存活实例复用稳定句柄；退休句柄files为空、add/upload/retry/preview/update为null、clear/remove/destroy为false。",
    "每个上传项目拥有AbortController。destroy、remove、clear、同ID重挂会取消在途请求并清理重试计时器/预览URL；过期成功、错误、进度、onChange、onSuccess、onError和队列尾部不再写回。自定义request(item, record, signal)可使用第三个signal；HTTP/fetch和分片请求传递signal。已开始的业务Promise若不响应signal仍由实例身份守卫隔离。",
    "当前请求错误仍标记error并调用onError；取消/退休任务不视为业务错误。retry在销毁/替换后不再启动。disabled继续只控制工具栏/拖放入口，公开API写入锁另行处理。",
    "autoUpload:false示例只验证本地队列；真实服务器重试、断点续传协议和HTTP服务端语义仍需业务端验证。destroy清空容器；组件行为销毁回调捕获原实例句柄，避免后续同节点重挂被误销毁。"
  ],
  "kind": "ui",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<div jq-upload\n  data-upload-url=\"/api/upload\"\n  data-upload-auto=\"false\"\n  data-upload-accept=\"image/*\"></div>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const uploader = JquanUIComponents.uploadApi.mount('#demo-upload', {\n  url: '/api/upload',\n  autoUpload: false,\n  preview: true\n});\n\nuploader.upload();\nuploader.files();\nuploader.clear();",
      "preview": false
    },
    {
      "id": "resolver-lifecycle",
      "title": "最小完整示例：按需导入与卸载",
      "language": "html",
      "preview": false,
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n<script src=\"./dist/core/JquanUI@Core.js\"></script></head>\n<body class=\"p-4\"><main class=\"mx-auto max-w-2xl grid gap-4\"><div id=\"sample\"></div><output id=\"sample-status\"></output></main>\n<script type=\"module\">\nconst api = await JquanUI.import('upload', {install:false});\nconst handle = api.mount('sample', {autoUpload:false,preview:false});\nawait handle.add(new File(['本地队列示例'], 'sample.txt', {type:'text/plain'}));\n// 此例只展示本地队列。调用 upload() 前须配置 url 或 request。\ndocument.querySelector('#sample-status').textContent = '已挂载';\nwindow.resolverExample = {name:'upload',handle};\nwindow.addEventListener('pagehide',()=>{handle.destroy();document.querySelector('#sample-status').textContent='已销毁';},{once:true});\n</script></body></html>"
    },
    {
      "id": "stable-lifecycle",
      "title": "最小完整示例：旧句柄隔离与销毁",
      "language": "html",
      "preview": false,
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><script src=\"./dist/core/JquanUI@Core.js\"></script></head><body class=\"p-4\"><main class=\"mx-auto max-w-2xl grid gap-4\"><div id=\"upload-demo\"></div><output id=\"upload-status\"></output></main><script type=\"module\">\nconst api = await JquanUI.import('upload', {install:false});\nconst old = api.mount('#upload-demo', {autoUpload:false, preview:false});\nawait old.add(new File(['本地队列'], 'draft.txt', {type:'text/plain'}));\nold.destroy();\nconst live = api.mount('#upload-demo', {autoUpload:false, preview:false, request: async (item, record, signal) => { const response = await fetch('/upload', {method:'POST',body:item.file,signal}); return response; }});\nconst retired = await old.add(new File(['旧实例'], 'retired.txt'));\ndocument.querySelector('#upload-status').textContent = '旧句柄结果：' + retired + '；当前队列：' + live.files().length;\nwindow.uploadLifecycleExample = {old,live,retired};\nwindow.addEventListener('pagehide',()=>live.destroy(),{once:true});\n</script></body></html>"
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
          "url / request",
          "string / function | null",
          "'' / null",
          "原有 HTTP/自定义请求通道；本例不发送网络请求。"
        ],
        [
          "autoUpload / multiple",
          "boolean",
          "true / true",
          "入队自动启动、是否多选。"
        ],
        [
          "preview / disabled",
          "boolean",
          "true / false",
          "图片对象URL；disabled 控制工具栏和拖放入口，非全局API写入锁。"
        ],
        [
          "maxFiles / maxSize",
          "number",
          "0 / 0",
          "数量/字节限制，0表示不限制。"
        ],
        [
          "chunked / chunkSize / parallel",
          "boolean / number / number",
          "false / 2097152 / 2",
          "现有分块与并行任务参数；卸载前自行协调活动请求。"
        ]
      ],
      "returns": "handle；存活同节点重复mount返回新实例并退休旧句柄。退休句柄读为空、写入/上传/重试/更新返回null或false；真实请求通过request(item, record, signal)或内置HTTP/fetch接收AbortSignal。"
    },
    "lifecycle": {
      "signature": "handle.add(files) / upload() / retry(fileId) / remove(fileId) / destroy()",
      "options": [
        [
          "request",
          "function | null",
          "null",
          "可接收(item, record, signal)；在途任务由destroy/remove/clear/重挂取消，未响应signal的业务Promise仍被身份守卫隔离。"
        ],
        [
          "autoUpload / parallel",
          "boolean / number",
          "true / 2",
          "队列自动启动与并行上限；退休/取消任务不会继续启动后续项。"
        ]
      ],
      "returns": "add为Promise<handle|null>；upload/retry返回当前句柄或null；remove/clear/destroy为boolean；退休句柄不再操作新实例。成功/错误回调只属于当前存活任务，取消不触发onError。"
    }
  }
};
