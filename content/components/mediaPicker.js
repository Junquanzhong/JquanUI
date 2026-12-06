// JquanUI component documentation: mediaPicker
export default {
  "id": "mediaPicker",
  "title": "MediaPicker",
  "chinese": "素材选择器",
  "category": "内容与媒体",
  "version": "1.0.1",
  "file": "dist/components/mediaPicker.js",
  "api": "JquanUIComponents.mediaPickerApi",
  "summary": "素材库选择器，支持网格/列表视图、类型筛选、搜索、单选/多选和选中结果回显。",
  "install": "// Core 之后，在 module 或 async 函数中：\nconst component = await JquanUI.import('mediaPicker');\n// 手动 script：加载组件脚本后 JquanUI.use(JquanUIComponents.mediaPicker);",
  "declarative": "<section jq-media-picker id=\"demo-media\"></section>",
  "imperative": "const picker = JquanUIComponents.mediaPickerApi.mount('#demo-media', {\n  items,\n  multiple: true\n});\n\npicker.select('cover-1');\npicker.values();",
  "attrs": [
    [
      "`jq-media-picker`",
      "根节点"
    ],
    [
      "`jq-media-picker-filter`",
      "类型筛选按钮"
    ],
    [
      "`jq-media-picker-view`",
      "网格/列表切换按钮"
    ],
    [
      "`jq-media-picker-search`",
      "搜索输入"
    ],
    [
      "`jq-media-picker-item`",
      "单个素材项"
    ]
  ],
  "methods": [
    [
      "`mount(target, options)`",
      "挂载素材选择器"
    ],
    [
      "`open / close`",
      "打开/关闭状态钩子"
    ],
    [
      "`setItems(items)`",
      "更新素材列表"
    ],
    [
      "`select / deselect / clear`",
      "控制选择状态"
    ],
    [
      "`value() / values() / state()`",
      "读取当前选中结果"
    ],
    [
      "`destroy(target) / handle.destroy()`",
      "成功销毁返回 true，API 找不到实例返回 false；卸载时主动调用，释放监听，保留渲染内容。"
    ]
  ],
  "notes": [
    "适合 Strapi 封面图选择、Directus 素材库、PocketBase 文件关联和 PbootCMS 上传资源面板。",
    "1.0.1 优先复用 DOM 1.3 resolveElement；import 自动先加载/安装 DOM。手动 script 未加载 DOM、旧 DOM 缺少方法时保留原生回退；晚加载后复用。requires 不变。",
    "target 为选择器或元素；未命中/falsy/非元素节点返回 null，非法选择器抛 SyntaxError，无 id/root 回退。重复 mount 返回原句柄；传参挂载根节点不加 jq 自动增强属性。destroy 释放自有监听和实例标记并保留渲染内容，重挂返回新句柄。",
    "options.items/selected 默认 []、multiple 默认 false、view 默认 grid、filter 默认 all、emptyText 默认 No media items。selected 转为字符串 Set；multiple 点击可切换，单选点击替换；search 匹配 title/description/type。",
    "仅本地筛选/选择，不上传、读取文件或自动请求。open/close 只发事件，不创建弹窗或改变可见性，state 不含 open。select 接受未命中 id；setItems 保留 selected，values 只返回当前 items 中命中的对象引用，value 为首个匹配项或 null，非深拷贝。",
    "根节点冒泡事件：jquan:media-picker:select、jquan:media-picker:search、jquan:media-picker:filter、jquan:media-picker:view、jquan:media-picker:open、jquan:media-picker:close；detail 以当前状态为基础，SchemaForm 的 submit 包含校验结果和 values。静态布局继续使用原子类，业务请求与 Data 由调用方组合。"
  ],
  "kind": "ui",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<section jq-media-picker id=\"demo-media\"></section>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const picker = JquanUIComponents.mediaPickerApi.mount('#demo-media', {\n  items,\n  multiple: true\n});\n\npicker.select('cover-1');\npicker.values();",
      "preview": false
    },
    {
      "id": "import-lifecycle",
      "title": "按需导入、参数化挂载与卸载",
      "language": "html",
      "code": "<section id=\"selection-root\"></section>\n<script src=\"./dist/core/JquanUI@Core.js\"></script>\n<script type=\"module\">\n  const component = await JquanUI.import('mediaPicker');\n  const handle = component.mount('#selection-root', { items: [{ id: 'cover', title: '封面', type: 'image' }, { id: 'document', title: '文档', type: 'file' }], multiple: true });\n  window.addEventListener('pagehide', () => handle?.destroy(), { once: true });\n</script>",
      "preview": false
    }
  ]
};
