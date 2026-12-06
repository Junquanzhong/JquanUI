// JquanUI component documentation: relationPicker
export default {
  "id": "relationPicker",
  "title": "RelationPicker",
  "chinese": "关联选择器",
  "category": "数据与状态",
  "version": "1.0.1",
  "file": "dist/components/relationPicker.js",
  "api": "JquanUIComponents.relationPickerApi",
  "summary": "用于选择作者、标签、相关文章、关联产品等记录，支持搜索、单选/多选、已选回显和 payload 输出。",
  "install": "// Core 之后，在 module 或 async 函数中：\nconst component = await JquanUI.import('relationPicker');\n// 手动 script：加载组件脚本后 JquanUI.use(JquanUIComponents.relationPicker);",
  "declarative": "<section jq-relation-picker id=\"demo-relation\"></section>",
  "imperative": "const relation = JquanUIComponents.relationPickerApi.mount('#demo-relation', {\n  items,\n  multiple: true\n});\n\nrelation.select('post-1');\nrelation.values();",
  "attrs": [
    [
      "`jq-relation-picker`",
      "根节点"
    ],
    [
      "`jq-relation-picker-search`",
      "搜索输入"
    ],
    [
      "`jq-relation-picker-item`",
      "单个记录项"
    ],
    [
      "`labelKey / valueKey`",
      "指定显示字段和主键字段"
    ],
    [
      "`searchKeys`",
      "指定参与搜索的字段"
    ]
  ],
  "methods": [
    [
      "`mount(target, options)`",
      "挂载关联选择器"
    ],
    [
      "`open / close`",
      "打开/关闭状态钩子"
    ],
    [
      "`setItems(items)`",
      "更新数据源"
    ],
    [
      "`select / deselect / clear`",
      "控制选中状态"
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
    "适合 PocketBase relation 字段、Directus 关联内容、Strapi 作者/标签选择和 PbootCMS 推荐内容关联。",
    "1.0.1 优先复用 DOM 1.3 resolveElement；import 自动先加载/安装 DOM。手动 script 未加载 DOM、旧 DOM 缺少方法时保留原生回退；晚加载后复用。requires 不变。",
    "target 为选择器或元素；未命中/falsy/非元素节点返回 null，非法选择器抛 SyntaxError，无 id/root 回退。重复 mount 返回原句柄；传参挂载根节点不加 jq 自动增强属性。destroy 释放自有监听和实例标记并保留渲染内容，重挂返回新句柄。",
    "options.items/selected 默认 []、multiple 默认 false、labelKey 默认 title、valueKey 默认 id、searchKeys 默认 [title,id]，placeholder 默认 Search relation、emptyText 默认 No related records。selected 转为字符串 Set；单选替换、多选点击切换。",
    "仅本地记录选择，不加载/保存关联。open/close 只发事件，不创建弹窗或改变可见性，state 不含 open。select 接受未命中键；setItems 保留 selected，values 按 items 顺序返回匹配对象引用，value 为首项或 null，非深拷贝。",
    "根节点冒泡事件：jquan:relation-picker:select、jquan:relation-picker:search、jquan:relation-picker:open、jquan:relation-picker:close；detail 以当前状态为基础，SchemaForm 的 submit 包含校验结果和 values。静态布局继续使用原子类，业务请求与 Data 由调用方组合。"
  ],
  "kind": "service",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<section jq-relation-picker id=\"demo-relation\"></section>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const relation = JquanUIComponents.relationPickerApi.mount('#demo-relation', {\n  items,\n  multiple: true\n});\n\nrelation.select('post-1');\nrelation.values();",
      "preview": false
    },
    {
      "id": "import-lifecycle",
      "title": "按需导入、参数化挂载与卸载",
      "language": "html",
      "code": "<section id=\"selection-root\"></section>\n<script src=\"./dist/core/JquanUI@Core.js\"></script>\n<script type=\"module\">\n  const component = await JquanUI.import('relationPicker');\n  const handle = component.mount('#selection-root', { items: [{ id: 'home', title: '首页' }, { id: 'about', title: '关于' }], multiple: false });\n  window.addEventListener('pagehide', () => handle?.destroy(), { once: true });\n</script>",
      "preview": false
    }
  ]
};
