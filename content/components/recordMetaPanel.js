// JquanUI component documentation: recordMetaPanel
export default {
  "id": "recordMetaPanel",
  "title": "RecordMetaPanel",
  "chinese": "记录信息面板",
  "category": "数据与状态",
  "version": "1.0.1",
  "file": "dist/components/recordMetaPanel.js",
  "api": "JquanUIComponents.recordMetaPanelApi",
  "summary": "内容详情页右侧信息面板，适合展示状态、作者、发布时间、SEO、统计信息和快捷动作。",
  "install": "// Core 之后，在 module 或 async 函数中：\nconst component = await JquanUI.import('recordMetaPanel');\n// 手动 script：加载组件脚本后 JquanUI.use(JquanUIComponents.recordMetaPanel);",
  "declarative": "<aside jq-record-meta-panel id=\"demo-record-meta\"></aside>",
  "imperative": "const panel = JquanUIComponents.recordMetaPanelApi.mount('#demo-record-meta', {\n  title: 'Article Meta',\n  status,\n  meta,\n  stats,\n  seo\n});\n\npanel.setStatus({ label: 'Published', tone: 'success' });\npanel.setStats(stats);",
  "attrs": [
    [
      "`jq-record-meta-panel`",
      "根节点"
    ],
    [
      "`jq-record-meta-panel-action`",
      "快速操作按钮"
    ],
    [
      "`status.label / status.tone`",
      "状态文本与视觉等级"
    ],
    [
      "`meta / seo`",
      "键值信息区"
    ],
    [
      "`stats`",
      "统计卡片区"
    ]
  ],
  "methods": [
    [
      "`mount(target, options)`",
      "挂载信息面板"
    ],
    [
      "`setTitle(title) / setStatus(status)`",
      "更新标题和状态"
    ],
    [
      "`setMeta(meta) / setSeo(seo)`",
      "更新基础信息与 SEO 信息"
    ],
    [
      "`setStats(stats) / setActions(actions)`",
      "更新统计和动作区"
    ],
    [
      "`state()`",
      "读取当前面板状态"
    ],
    [
      "`destroy(target) / handle.destroy()`",
      "成功销毁返回 true，API 找不到实例返回 false；卸载时主动调用，保留已渲染内容。"
    ]
  ],
  "notes": [
    "适合 Strapi / Directus / PocketBase 后台详情页右侧边栏，也适合 PbootCMS 文章编辑页的发布信息卡。",
    "1.0.1 优先复用 DOM 1.3 resolveElement；import 自动先加载/安装 DOM。手动 script 未加载 DOM、旧 DOM 缺少方法时保留原生回退；晚加载后复用。requires 不变，状态/事件保持原契约。",
    "target 为选择器或元素；未命中/falsy/非元素节点返回 null，非法选择器抛 SyntaxError，无 id/root 回退。重复 mount 返回原句柄；传参挂载根节点不加 jq 自动增强属性。destroy 释放监听和实例标记并保留渲染内容，重挂返回新句柄。",
    "options.title 默认 Meta；status 默认 { label: Draft, tone: default }；meta/stats/seo/actions 为数组，默认 []。tone 支持 success/warning，其余用默认样式。state() 返回快照。",
    "只展示传入的元信息、统计、SEO 和状态；动作按钮只发 action 事件，不执行发布或请求。setMeta/setStats/setSeo/setActions 替换对应列表；不自动读取编辑器状态。",
    "事件在根节点冒泡：jquan:record-meta-panel:change、jquan:record-meta-panel:action；detail 含当前状态和动作信息。组件不持有网络或 Data 资源。"
  ],
  "kind": "service",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<aside jq-record-meta-panel id=\"demo-record-meta\"></aside>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const panel = JquanUIComponents.recordMetaPanelApi.mount('#demo-record-meta', {\n  title: 'Article Meta',\n  status,\n  meta,\n  stats,\n  seo\n});\n\npanel.setStatus({ label: 'Published', tone: 'success' });\npanel.setStats(stats);",
      "preview": false
    },
    {
      "id": "import-lifecycle",
      "title": "按需导入、参数化挂载与卸载",
      "language": "html",
      "code": "<section id=\"admin-root\"></section>\n<script src=\"./dist/core/JquanUI@Core.js\"></script>\n<script type=\"module\">\n  const component = await JquanUI.import('recordMetaPanel');\n  const handle = component.mount('#admin-root', { title: '页面信息', status: { label: '草稿', tone: 'warning' }, meta: [{ label: '作者', value: 'Ada' }] });\n  window.addEventListener('pagehide', () => handle?.destroy(), { once: true });\n</script>",
      "preview": false
    }
  ]
};
