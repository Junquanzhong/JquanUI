// JquanUI component documentation: dom
export default {
  "id": "dom",
  "title": "DOM",
  "chinese": "DOM 工具集",
  "category": "浏览器工具",
  "version": "1.3.0",
  "file": "dist/components/dom.js",
  "api": "JquanUIComponents.domApi / window.JquanDOM",
  "summary": "44 项 DOM 助手：查询、创建、插入、事件、观察器与节点操作；按需加载，Core 保持独立。",
  "install": "// Core 之后，在 module 或 async 函数中：\nconst dom = await JquanUI.import('dom');\n// 手动 script 则调用 JquanUI.use(JquanUIComponents.dom);",
  "declarative": "JquanDOM.ready(() => {\n  const el = JquanDOM.create('div', {\n    className: 'rounded-lg border border-slate-200 p-4 text-sm',\n    text: 'Hello JquanUI',\n    attrs: { 'data-source': 'JquanDOM' }\n  });\n  JquanDOM.append('#root', el);\n});",
  "imperative": "const card = JquanDOM.query('[data-card]');\nconst handler = () => JquanDOM.toggleClass(card, 'bg-primary/10');\nJquanDOM.on(card, 'click', handler);\n\nJquanDOM.attr(card, 'aria-live', 'polite');\nJquanDOM.text(card, '已绑定 click 事件');\n// 页面销毁时：\nJquanDOM.off(card, 'click', handler);",
  "attrs": [],
  "methods": [
    [
      "`resolveElement(target)`",
      "target 必填，无默认值；选择器字符串、元素或任意输入。falsy→null，字符串只在当前 document 查询，nodeType===1 原样返回（含跨 realm）；其他返回 null。非法选择器抛 SyntaxError；无根/id 回退，不创建资源"
    ],
    [
      "`query(selector, root?) / queryAll(selector, root?)`",
      "root 默认 document；query 返回节点/null，queryAll 返回 Array。字符串 root 未命中回退 document；非法选择器抛出原生异常"
    ],
    [
      "`resolveRoot(root?) / resolveTargets(target, root?)`",
      "root 支持当前 realm 的 Element、DocumentFragment、document 或选择器；targets 返回 Node 数组，Window/其他 EventTarget 不在目标域"
    ],
    [
      "`create(tagName, options?) / build(html)`",
      "创建节点；build 返回片段的首个根元素"
    ],
    [
      "`append / prepend / before / after / remove / empty`",
      "插入、移动、删除和清空内容"
    ],
    [
      "`html / text / val`",
      "读写 HTML、文本和值"
    ],
    [
      "`attr / removeAttr / data / css`",
      "读写属性、dataset 和运行时样式"
    ],
    [
      "`addClass / removeClass / toggleClass / hasClass`",
      "读写原子类和状态类"
    ],
    [
      "`show / hide / toggle`",
      "保留原显示值的显隐控制"
    ],
    [
      "`parent / children / closest / next / prev`",
      "节点关系查询"
    ],
    [
      "`on(target, events, handler, options?) / off(...)`",
      "events 为空白分隔字符串；options 传给原生监听器。返回原 handler/null；解绑保留节点快照、handler 和 capture"
    ],
    [
      "`once(target, events, handler, options?)`",
      "返回 wrapped/null；整个目标与事件集合中首次触发后解绑全部，用 off(target, events, wrapped, options) 提前清理"
    ],
    [
      "`delegate(target, selector, events, handler, options?) / trigger(target, eventName, detail?)`",
      "delegate 只绑定首个目标，返回 wrapped/null，handler 的 this 为匹配节点；trigger 返回 dispatchEvent 布尔值"
    ],
    [
      "`ready(callback)`",
      "在 DOM 可用时执行一次"
    ],
    [
      "`serializeForm(form)`",
      "将表单控件转成普通对象，重复字段转为数组"
    ],
    [
      "`observeMutation / observeResize / observeIntersection`",
      "创建对应原生观察器，返回 observer 句柄"
    ],
    [
      "`debounce(fn, wait, immediate) / throttle(fn, wait)`",
      "返回函数；debounce immediate 默认假，throttle 使用前沿与一次尾随调用。当前函数没有 cancel/flush，拥有销毁期计时器的组件保留原清理策略"
    ]
  ],
  "notes": [
    "目标可以是当前 realm 的选择器、Element、NodeList 或数组；写入方法通常返回目标，查询方法返回节点或数组。静态布局优先原子类；观察器与事件卸载时分别调用 disconnect() 与 off()。",
    "window、AbortSignal、MediaQueryList 等事件保留原生监听；原生 once:true 按每个 EventTarget 生效，与此处集合 once 不同。qs/qsa/frag/cls/raf 不属于当前 API。完整边界、复用候选和检查命令见 docs/architecture/dom-boundary.md。",
    "DOM 1.3 新增 resolveElement。RecentActivityFeed / QuickActionLauncher / SiteLocaleSwitcher / ReviewQueuePanel / AssetFolderTree 的 import 自动先加载 DOM，手动 script 和旧 DOM 版本保留原解析回退。示例 examples/dom-resolver.html，回归 npm run check:dom-resolver。"
  ],
  "kind": "service",
  "examples": [
    {
      "id": "ready-create",
      "title": "初始化与创建节点",
      "language": "javascript",
      "code": "JquanDOM.ready(() => {\n  const el = JquanDOM.create('div', {\n    className: 'rounded-lg border border-slate-200 p-4 text-sm',\n    text: 'Hello JquanUI',\n    attrs: { 'data-source': 'JquanDOM' }\n  });\n  JquanDOM.append('#root', el);\n});",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const card = JquanDOM.query('[data-card]');\nconst handler = () => JquanDOM.toggleClass(card, 'bg-primary/10');\nJquanDOM.on(card, 'click', handler);\n\nJquanDOM.attr(card, 'aria-live', 'polite');\nJquanDOM.text(card, '已绑定 click 事件');\n// 页面销毁时：\nJquanDOM.off(card, 'click', handler);",
      "preview": false
    },
    {
      "id": "resolve-element",
      "title": "严格解析单个目标",
      "language": "javascript",
      "code": "const dom = await JquanUI.import('dom');\nconst root = dom.resolveElement('#root'); // 未命中为 null\nif (root) dom.text(root, '共享 DOM 解析');\n// 传入现有元素时原样返回；不提供 root 参数或 id 回退\n// 非法选择器会抛 SyntaxError，按业务输入来源处理",
      "preview": false
    }
  ]
};
