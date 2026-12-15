// JquanUI component documentation: watermark
export default {
  "id": "watermark",
  "title": "Watermark",
  "chinese": "水印",
  "category": "内容与媒体",
  "version": "1.0.1",
  "file": "dist/components/watermark.js",
  "api": "JquanUIComponents.watermarkApi",
  "summary": "给任意区块追加重复文字水印，支持文本、副标题、角度、透明度、间距和运行时更新。",
  "install": "// Core 之后，在 module 或 async 函数中：\nconst component = await JquanUI.import('watermark');\n// 手动 script：加载组件脚本后 JquanUI.use(JquanUIComponents.watermark);",
  "declarative": "<section jq-watermark data-watermark-text=\"内部预览\" data-watermark-opacity=\"0.14\" data-watermark-angle=\"-22\" data-watermark-width=\"220\" data-watermark-height=\"120\" data-watermark-gap-x=\"28\" data-watermark-gap-y=\"28\" data-watermark-font-size=\"15\" data-watermark-zindex=\"8\" class=\"p-6\">内容区块</section>",
  "imperative": "const wm = JquanUIComponents.watermarkApi.mount('#demo-watermark', {\n  text: 'Design Review', opacity: 0.14, angle: -22,\n  width: 220, height: 120, gapX: 28, gapY: 28, fontSize: 15, zIndex: 8\n});\nwm?.update({ text: '已审阅', opacity: 0.2 });",
  "attrs": [
    [
      "`jq-watermark`",
      "声明式入口"
    ],
    [
      "`data-watermark-text`",
      "主水印文字"
    ],
    [
      "`data-watermark-subtext`",
      "副标题"
    ],
    [
      "`data-watermark-angle`",
      "旋转角度"
    ],
    [
      "`data-watermark-opacity`",
      "透明度"
    ],
    [
      "`data-watermark-gap-x / gap-y`",
      "平铺间距"
    ]
  ],
  "methods": [
    [
      "`mount(target, options?)`",
      "返回 handle 或 null；重复挂载共享实例，返回新句柄，不按句柄引用判断实例。"
    ],
    [
      "`update(target, patch) / handle.update(patch)`",
      "合并配置、重新生成背景并返回 state；API 不存在实例时会挂载。"
    ],
    [
      "`refresh(target) / handle.refresh()`",
      "补回被移除的水印层并重新应用配置，返回 state；API 会挂载。"
    ],
    [
      "`getState(target) / handle.state()`",
      "返回 { id, text, subtext, opacity, angle } 或 null；数值状态是配置值，不等于渲染钳制值。"
    ],
    [
      "`handle.element()`",
      "返回根元素或 null。"
    ],
    [
      "`destroy(target) / handle.destroy()`",
      "返回 boolean；API 额外接受运行时 id 字符串，优先按 id 查实例，再按选择器解析。移除层/标记，恢复本组件管理的原 inline position。"
    ]
  ],
  "notes": [
    "1.0.1 优先复用 DOM 1.3 resolveElement；JquanUI.import 自动加载/安装 DOM。手动 script 未加载 DOM、旧 DOM 无该方法时保留原生回退，晚加载后复用；requires 不变。",
    "target 为 CSS 选择器或元素；未命中/falsy/非元素节点返回 null（destroy 为 false），非法选择器抛 SyntaxError，无 id/root 回退。参数化挂载根节点不要同时添加 jq 自动增强入口，以免提前采用默认配置。卸载时主动 destroy；业务数据/权限由调用方提供。",
    "options 文本：text 默认 JquanUI、subtext 默认空；color 默认 #0f172a、fontFamily 默认 Inter, ui-sans-serif, system-ui, sans-serif、fontWeight 默认 600、pointerEvents 默认 none。样式背景由组件生成，业务布局用原子类。",
    "数值 options：width/height 渲染下限 120/72，gapX/gapY 下限 0，fontSize/subFontSize 下限 10/9，opacity 渲染范围 0.02–1，zIndex 下限 1；offsetX/offsetY 与 angle 可为负。options 覆盖 data-watermark-*，缺失数值属性会被 Number(null) 转为 0 再钳制，而非声明的 defaults；推荐显式给出示例中的数值。",
    "根节点冒泡 jquan:watermark:apply/update/destroy，detail 为 state。update 先 apply 再 update，refresh 仅 apply。静态根暂设 relative，已有定位保留；没有自有事件监听。",
    "SVG 水印中的颜色在生成时确定。若颜色取自命名主题，订阅 document 的 jquan:theme:change，在回调里读取计算色并调用 handle.update({ color })。视图卸载时取消订阅，再销毁句柄。",
    "仅提供可见水印，无防篡改或权限控制。保留原内容；旧句柄按运行时 id 查实例，重挂同 id 后不可用于旧实例隔离。与 print/export/media 组合时分别管理生命周期。"
  ],
  "kind": "ui",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<section jq-watermark data-watermark-text=\"内部预览\" data-watermark-opacity=\"0.14\" data-watermark-angle=\"-22\" data-watermark-width=\"220\" data-watermark-height=\"120\" data-watermark-gap-x=\"28\" data-watermark-gap-y=\"28\" data-watermark-font-size=\"15\" data-watermark-zindex=\"8\" class=\"p-6\">内容区块</section>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const wm = JquanUIComponents.watermarkApi.mount('#demo-watermark', {\n  text: 'Design Review', opacity: 0.14, angle: -22,\n  width: 220, height: 120, gapX: 28, gapY: 28, fontSize: 15, zIndex: 8\n});\nwm?.update({ text: '已审阅', opacity: 0.2 });",
      "preview": false
    },
    {
      "id": "theme-notification",
      "title": "切换命名主题时重绘水印",
      "language": "html",
      "code": "<section id=\"report\" class=\"text-accent p-6\">报告预览</section>\n<script>\n  window.JQUAN_CONFIG = { theme: { semantic: { accent: \"#334155\" } },\n    themes: { berry: { semantic: { accent: \"#be185d\" } } } };\n</script>\n<script src=\"./dist/core/JquanUI@Core.js\"></script>\n<script type=\"module\">\n  const watermark = await JquanUI.import(\"watermark\");\n  await JquanUI.compile(\"text-accent\");\n  const report = document.querySelector(\"#report\");\n  const color = () => getComputedStyle(report).color;\n  const handle = watermark.mount(report, { text: \"内部预览\", color: color(),\n    opacity: 0.14, angle: -22, width: 220, height: 120, gapX: 28, gapY: 28 });\n  const listener = new AbortController();\n  document.addEventListener(\"jquan:theme:change\", () => handle.update({ color: color() }),\n    { signal: listener.signal });\n  JquanUI.setTheme(\"berry\");\n  function unmount() { listener.abort(); handle.destroy(); }\n  window.addEventListener(\"pagehide\", unmount, { once: true });\n</script>",
      "preview": false
    },
    {
      "id": "import-lifecycle",
      "title": "按需导入、参数化挂载与卸载",
      "language": "html",
      "code": "<section id=\"output-root\" class=\"p-6\">内部报告预览</section>\n<script src=\"./dist/core/JquanUI@Core.js\"></script>\n<script type=\"module\">\n  const component = await JquanUI.import('watermark');\n  const handle = component.mount('#output-root', { text: '内部预览', opacity: 0.14, angle: -22, width: 220, height: 120, gapX: 28, gapY: 28, fontSize: 15, zIndex: 8 });\n  handle?.update({ text: '已审阅' });\n  window.addEventListener('pagehide', () => handle?.destroy(), { once: true });\n</script>",
      "preview": false
    }
  ]
};
