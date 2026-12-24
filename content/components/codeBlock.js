// JquanUI component documentation: codeBlock
export default {
  "id": "codeBlock",
  "title": "CodeBlock",
  "chinese": "代码高亮块",
  "category": "浏览器工具",
  "version": "1.1.0",
  "file": "dist/components/codeBlock.js",
  "api": "JquanUIComponents.codeBlockApi",
  "summary": "自动格式化与高亮代码块，可带语言标签、复制按钮、行号。",
  "install": "JquanUI.use(JquanUIComponents.codeBlock);",
  "declarative": "<pre><code class=\"language-js\">\nconst app = new App();\n</code></pre>",
  "imperative": "const blocks = await JquanUIComponents.codeBlockApi.mount('#demo-code', {\n  lineNumbers: true, copyButton: true, langLabel: true\n});\n// selector 返回句柄数组；直接 pre/code 节点返回单句柄或 null。\nblocks.forEach(handle => handle.destroy());",
  "attrs": [
    [
      "`data-language`",
      "显式指定语言"
    ],
    [
      "`data-jq-code`",
      "作为代码块入口"
    ],
    [
      "`class=\"language-xxx\"`",
      "语言推断"
    ]
  ],
  "methods": [
    [
      "`mount(target, options)`",
      "挂载高亮"
    ],
    [
      "`refresh(target, options)`",
      "重新渲染"
    ],
    [
      "`destroy(target)`",
      "销毁实例"
    ],
    [
      "`getState(target)`",
      "读取实例状态"
    ]
  ],
  "notes": [
    "组件自带的颜色或状态反馈过渡跟随系统减弱动效；聚焦与操作结果不等待动画。",
    "按需 await JquanUI.import(\"codeBlock\",{install:false})；命令式 mount 无需 use 自动增强。mount(string,options) 返回 Promise<handle[]>，mount(HTMLElement,options) 返回 Promise<handle|null>。支持 pre 或其 code 后代，建议组合组件以 pre 为来源，保持其节点身份。空内容、已有 jq-code-rendered 的宿主或内部生成 code 返回 null。",
    "1.1 同一宿主并发 mount 共用在途任务，避免重复壳与登记；同 ID 新登记退休旧记录，旧句柄 state/element 返回 null、destroy 返回 false、refresh 返回 Promise<null>。onRender 内退休时原 mount 返回 null。getState 查询不自动挂载。",
    "destroy 删除登记、解绑本实例复制按钮并取消反馈复位计时器，晚到 clipboard Promise 不更新退休按钮；保留已渲染 HTML，业务负责决定移除或重建节点。不取消共享 highlight.js 模块或卸载其他代码块。",
    "高亮核心/语言包失败按明文降级；下次新 mount 重新尝试，共享在途加载，失败重试为固定版本 URL 附加 jq-retry 查询串。已有成功渲染的节点不会自动重高亮；外部重建内容后再 mount，旧内容先 destroy。",
    "refresh 保留既有接口，但当前已渲染宿主会被 jq-code-rendered 守卫跳过并返回 null；勿把它当作重新配置能力。配置采用 lineNumbers/copyButton/langLabel，showLineNumbers/copyable 不是有效字段。maxHeight 归一为至少160、tabSize至少2。MdViewer1.2 会保存并清理返回的句柄。",
    "同一宿主并发挂载采用首个调用的选项，后续调用共用其结果；不执行配置热更新。失败重试针对高亮入口/语言入口，不管理第三方传递依赖缓存。",
    "声明式增强以持久 pre 宿主跟踪生命周期，内部 code 替换不会提前销毁自身；宿主移除后自动清理。语言可从 pre 或内部 code 推断。默认声明式 selector 使用原生 :has()，依赖支持该选择器的浏览器；需要兼容旧浏览器时使用命令式 mount(pre)。"
  ],
  "kind": "service",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<pre><code class=\"language-js\">\nconst app = new App();\n</code></pre>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const blocks = await JquanUIComponents.codeBlockApi.mount('#demo-code', {\n  lineNumbers: true, copyButton: true, langLabel: true\n});\n// selector 返回句柄数组；直接 pre/code 节点返回单句柄或 null。\nblocks.forEach(handle => handle.destroy());",
      "preview": false
    },
    {
      "id": "resource-lifecycle",
      "title": "最小完整示例：挂载、读取与卸载",
      "language": "html",
      "preview": false,
      "code": "<!doctype html><html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><script src=\"./dist/core/JquanUI@Core.js\"></script></head><body class=\"p-4\"><main class=\"mx-auto max-w-2xl grid gap-4\"><pre id=\"sample\" data-language=\"javascript\">const value = 1;</pre><output id=\"status\"></output></main><script type=\"module\">\nconst api=await JquanUI.import('codeBlock',{install:false});const handle=await api.mount(document.querySelector('#sample'),{lineNumbers:true,copyButton:true});\ndocument.querySelector('#status').textContent=handle?.state()?.language||'未挂载';window.resourceExample={handle};addEventListener('pagehide',()=>handle?.destroy(),{once:true});\n</script></body></html>"
    }
  ],
  "schema": {
    "mount": {
      "signature": "api.mount(target,options)",
      "options": [
        [
          "target",
          "string | HTMLElement",
          "必填",
          "字符串为 CSS 查询并返回数组；节点返回单句柄。"
        ],
        [
          "lineNumbers / copyButton / langLabel",
          "boolean",
          "true / true / true",
          "行号、复制按钮与语言标签。"
        ],
        [
          "autoDetect / smartIndent / wrapLines",
          "boolean",
          "true / true / false",
          "自动识别、去公共缩进与换行。"
        ],
        [
          "tabSize / maxHeight",
          "number",
          "4 / 500",
          "至少2/160；maxHeight单位px。"
        ]
      ],
      "returns": "Promise<handle[]> 或 Promise<handle|null>。handle.state() 为 {code,language,options}|null；element() 为宿主|null；destroy() 为 boolean。"
    }
  }
};
