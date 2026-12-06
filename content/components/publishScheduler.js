// JquanUI component documentation: publishScheduler
export default {
  "id": "publishScheduler",
  "title": "PublishScheduler",
  "chinese": "发布调度器",
  "category": "数据与状态",
  "version": "1.0.1",
  "file": "dist/components/publishScheduler.js",
  "api": "JquanUIComponents.publishSchedulerApi",
  "summary": "用于设置发布时间、时区和发布状态，适合内容定时上线场景。",
  "install": "// Core 之后，在 module 或 async 函数中：\nconst component = await JquanUI.import('publishScheduler');\n// 手动 script：加载组件脚本后 JquanUI.use(JquanUIComponents.publishScheduler);",
  "declarative": "<section jq-publish-scheduler id=\"demo-publish-scheduler\"></section>",
  "imperative": "const scheduler = JquanUIComponents.publishSchedulerApi.mount('#demo-publish-scheduler', {\n  value: '2026-05-22T09:00',\n  timezone: 'Asia/Shanghai',\n  status: 'scheduled'\n});\n\nscheduler.setValue({ value: '2026-05-23T10:00' });",
  "attrs": [
    [
      "`jq-publish-scheduler`",
      "根节点"
    ],
    [
      "`jq-publish-scheduler-date`",
      "发布时间输入"
    ],
    [
      "`jq-publish-scheduler-timezone`",
      "时区输入"
    ],
    [
      "`jq-publish-scheduler-status`",
      "状态选择"
    ]
  ],
  "methods": [
    [
      "`mount(target, options)`",
      "挂载发布调度器"
    ],
    [
      "`setValue(payload)`",
      "更新发布时间/时区/状态"
    ],
    [
      "`clear()`",
      "清空调度数据"
    ],
    [
      "`state()`",
      "读取当前调度 payload"
    ],
    [
      "`destroy(target) / handle.destroy()`",
      "API 返回成功销毁的 boolean；handle.destroy() 释放实例。页面卸载时主动调用。"
    ]
  ],
  "notes": [
    "适合文章、活动、商品的定时发布和发布前状态控制。",
    "1.0.1 优先复用 DOM 1.3 resolveElement；import 自动先加载/安装 DOM。手动 script 未加载 DOM、旧 DOM 缺少该方法时保留原生回退，晚加载后自动复用。requires 保持原值；状态、事件和更新方法保持原契约。",
    "target 为选择器字符串或元素；未命中/falsy/非元素节点返回 null，非法选择器抛 SyntaxError，无 id/根回退。重复 mount 返回原句柄；传参挂载的根节点不加 jq 自动增强属性。销毁释放自有监听和实例标记，保留已渲染内容；重挂得到新句柄。",
    "该组件只维护表单和发送 payload，不执行服务端定时任务、时区换算或自动发布；业务监听 change 后提交已有服务。"
  ],
  "kind": "service",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<section jq-publish-scheduler id=\"demo-publish-scheduler\"></section>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const scheduler = JquanUIComponents.publishSchedulerApi.mount('#demo-publish-scheduler', {\n  value: '2026-05-22T09:00',\n  timezone: 'Asia/Shanghai',\n  status: 'scheduled'\n});\n\nscheduler.setValue({ value: '2026-05-23T10:00' });",
      "preview": false
    },
    {
      "id": "import-lifecycle",
      "title": "按需导入、参数化挂载与卸载",
      "language": "html",
      "code": "<section id=\"content-root\"></section>\n<script src=\"./dist/core/JquanUI@Core.js\"></script>\n<script type=\"module\">\n  const component = await JquanUI.import('publishScheduler');\n  const handle = component.mount('#content-root', { value: '2026-11-19T09:00', timezone: 'Asia/Shanghai', status: 'scheduled' });\n  window.addEventListener('pagehide', () => handle?.destroy(), { once: true });\n</script>",
      "preview": false
    }
  ]
};
