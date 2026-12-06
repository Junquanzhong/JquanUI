// JquanUI component documentation: revisionCompare
export default {
  "id": "revisionCompare",
  "title": "RevisionCompare",
  "chinese": "版本对比",
  "category": "内容与媒体",
  "version": "1.0.1",
  "file": "dist/components/revisionCompare.js",
  "api": "JquanUIComponents.revisionCompareApi",
  "summary": "用于内容修订前后差异展示，适合版本历史和审核比较。",
  "install": "// Core 之后，在 module 或 async 函数中：\nconst component = await JquanUI.import('revisionCompare');\n// 手动 script：加载组件脚本后 JquanUI.use(JquanUIComponents.revisionCompare);",
  "declarative": "<section jq-revision-compare id=\"demo-revision-compare\"></section>",
  "imperative": "const compare = JquanUIComponents.revisionCompareApi.mount('#demo-revision-compare', {\n  left,\n  right\n});\n\ncompare.setValues(prevText, nextText);",
  "attrs": [
    [
      "`jq-revision-compare`",
      "根节点"
    ],
    [
      "`left / right`",
      "左右两侧文本"
    ]
  ],
  "methods": [
    [
      "`mount(target, options)`",
      "挂载版本对比"
    ],
    [
      "`setValues(left, right)`",
      "更新左右文本"
    ],
    [
      "`state()`",
      "读取当前 diff 数据"
    ],
    [
      "`destroy(target) / handle.destroy()`",
      "API 返回成功销毁的 boolean；handle.destroy() 释放实例。页面卸载时主动调用。"
    ]
  ],
  "notes": [
    "适合修订对比、审核差异、版本快照比较。",
    "1.0.1 优先复用 DOM 1.3 resolveElement；import 自动先加载/安装 DOM。手动 script 未加载 DOM、旧 DOM 缺少该方法时保留原生回退，晚加载后自动复用。requires 保持原值；状态、事件和更新方法保持原契约。",
    "target 为选择器字符串或元素；未命中/falsy/非元素节点返回 null，非法选择器抛 SyntaxError，无 id/根回退。重复 mount 返回原句柄；传参挂载的根节点不加 jq 自动增强属性。销毁释放自有监听和实例标记，保留已渲染内容；重挂得到新句柄。"
  ],
  "kind": "ui",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<section jq-revision-compare id=\"demo-revision-compare\"></section>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const compare = JquanUIComponents.revisionCompareApi.mount('#demo-revision-compare', {\n  left,\n  right\n});\n\ncompare.setValues(prevText, nextText);",
      "preview": false
    },
    {
      "id": "import-lifecycle",
      "title": "按需导入、参数化挂载与卸载",
      "language": "html",
      "code": "<section id=\"content-root\"></section>\n<script src=\"./dist/core/JquanUI@Core.js\"></script>\n<script type=\"module\">\n  const component = await JquanUI.import('revisionCompare');\n  const handle = component.mount('#content-root', { left: '旧内容', right: '新内容' });\n  window.addEventListener('pagehide', () => handle?.destroy(), { once: true });\n</script>",
      "preview": false
    }
  ]
};
