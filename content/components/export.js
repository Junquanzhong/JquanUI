// JquanUI component documentation: export
export default {
  "id": "export",
  "title": "Export",
  "chinese": "文件导出",
  "category": "浏览器工具",
  "version": "1.0.1",
  "file": "dist/components/export.js",
  "api": "JquanUIComponents.exportApi",
  "summary": "导出 JSON / CSV / TXT，支持数组数据与 HTML Table，适合报表、列表、运营台账。",
  "install": "// Core 之后，在 module 或 async 函数中：\nconst component = await JquanUI.import('export');\n// 手动 script：加载组件脚本后 JquanUI.use(JquanUIComponents.export);",
  "declarative": "<section jq-export>\n  <script type=\"application/json\" jq-export-data>[{\"name\":\"Tea\",\"qty\":2}]</script>\n  <button type=\"button\" jq-export-trigger data-export-format=\"csv\" data-export-filename=\"orders\">导出 CSV</button>\n</section>",
  "imperative": "const component = await JquanUI.import('export');\nconst text = component.serialize([{ name: 'Tea', qty: 2 }], { format: 'csv' });\n// download 会触发浏览器下载；在用户操作中调用：\ncomponent.download({ filename: 'orders', format: 'csv', data: [{ name: 'Tea', qty: 2 }] });",
  "attrs": [
    [
      "`jq-export`",
      "声明式入口"
    ],
    [
      "`jq-export-trigger`",
      "导出触发按钮"
    ],
    [
      "`data-export-format`",
      "`csv` / `json` / `txt`"
    ],
    [
      "`data-export-source`",
      "CSS 选择器，指向 table 或 application/json script；数组/对象仅用于 JS options.source/data。"
    ],
    [
      "`data-export-filename`",
      "导出文件名"
    ]
  ],
  "methods": [
    [
      "`mount(target, options?)`",
      "返回稳定 handle 或 null；重复挂载返回原句柄。"
    ],
    [
      "`serialize(data, options)`",
      "返回字符串；options 必传，可传 {}，默认 CSV；无下载、无 BOM。"
    ],
    [
      "`table(target)`",
      "读取 thead th / tbody tr 的 trim 文本，返回对象数组；非 table 或未命中返回 []。"
    ],
    [
      "`download(options?) / handle.export(input?)`",
      "触发下载，返回 { content, filename, format, columns, rows, size }，size 为 Blob 字节数，含可能的 BOM；错误可抛出。"
    ],
    [
      "`handle.refresh(nextOptions?) / handle.state()`",
      "refresh 合并配置并返回内部 options 引用；state 返回 { id, filename, source }。"
    ],
    [
      "`destroy(target) / handle.destroy()`",
      "解绑点击监听、移除实例标记，保留按钮/内容。API 无实例返回 false，成功 true。已安排的 URL 回收定时器继续执行。"
    ]
  ],
  "notes": [
    "1.0.1 优先复用 DOM 1.3 resolveElement；JquanUI.import 自动加载/安装 DOM。手动 script 未加载 DOM、旧 DOM 无该方法时保留原生回退，晚加载后复用；requires 不变。",
    "target 为 CSS 选择器或元素；未命中/falsy/非元素节点返回 null（destroy 为 false），非法选择器抛 SyntaxError，无 id/root 回退。参数化挂载根节点不要同时添加 jq 自动增强入口，以免提前采用默认配置。卸载时主动 destroy；业务数据/权限由调用方提供。",
    "options：format 默认 csv（支持 json/txt；其他值按 CSV 序列化/扩展名处理），filename 默认 export（不带扩展名），bom/pretty 默认 true，columns 默认从首个对象行推导。columns 接受字符串或 {key,label} 数组。JSON 支持对象，CSV/TXT 面向数组；CSV 会转义逗号、双引号和换行，用 CRLF 分行。",
    "data/source 为数组/对象时直接使用；选择器仅支持 table/JSON script。无 source 时读取根内 script[type=application/json][jq-export-data]，未命中/损坏 JSON 导出为空。CSV 下载默认加 UTF-8 BOM，可设 bom:false；serialize 始终不加 BOM。",
    "按钮读取自身 format/filename/source 属性，再用 mount options 的 format/filename/source/columns；按钮不转发 options.data/bom/pretty。参数化按钮请用 source，需精确 bom/pretty 时在自己的点击处理器中调用 handle.export。默认 options.filename=export 会优先于根 data-export-filename，建议文件名设在触发按钮或 mount options。",
    "根节点冒泡 jquan:export:before/success/error；click 捕获异常发 error，直接 API 保留抛错。download 使用脱离文档的 host，事件不冒泡到 document。创建 Blob URL 与临时 a，点击后移除，1200ms 后 revoke；浏览器是否完成保存由浏览器决定。与 table/crud/Data 联用时显式传行数据，不含服务端导出、Excel 格式或 CSV 公式中和。"
  ],
  "kind": "service",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<section jq-export>\n  <script type=\"application/json\" jq-export-data>[{\"name\":\"Tea\",\"qty\":2}]</script>\n  <button type=\"button\" jq-export-trigger data-export-format=\"csv\" data-export-filename=\"orders\">导出 CSV</button>\n</section>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const component = await JquanUI.import('export');\nconst text = component.serialize([{ name: 'Tea', qty: 2 }], { format: 'csv' });\n// download 会触发浏览器下载；在用户操作中调用：\ncomponent.download({ filename: 'orders', format: 'csv', data: [{ name: 'Tea', qty: 2 }] });",
      "preview": false
    },
    {
      "id": "import-lifecycle",
      "title": "按需导入、参数化挂载与卸载",
      "language": "html",
      "code": "<section id=\"output-root\"><button type=\"button\" jq-export-trigger>导出 CSV</button></section>\n<script src=\"./dist/core/JquanUI@Core.js\"></script>\n<script type=\"module\">\n  const component = await JquanUI.import('export');\n  const handle = component.mount('#output-root', { filename: 'orders', source: [{ name: 'Tea', qty: 2 }], columns: [{ key: 'name', label: '名称' }, { key: 'qty', label: '数量' }] });\n  window.addEventListener('pagehide', () => handle?.destroy(), { once: true });\n</script>",
      "preview": false
    }
  ]
};
