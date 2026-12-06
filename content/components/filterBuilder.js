// JquanUI component documentation: filterBuilder
export default {
  "id": "filterBuilder",
  "title": "FilterBuilder",
  "chinese": "筛选构建器",
  "category": "数据与状态",
  "version": "1.0.1",
  "file": "dist/components/filterBuilder.js",
  "api": "JquanUIComponents.filterBuilderApi",
  "summary": "面向 CMS / Admin 列表页的条件构建器，支持字段、操作符、逻辑组、规则增删和标准化 payload 输出。",
  "install": "// Core 之后，在 module 或 async 函数中：\nconst component = await JquanUI.import('filterBuilder');\n// 手动 script：加载组件脚本后 JquanUI.use(JquanUIComponents.filterBuilder);",
  "declarative": "<section jq-filter-builder id=\"demo-filter-builder\"></section>",
  "imperative": "const filters = JquanUIComponents.filterBuilderApi.mount('#demo-filter-builder', {\n  logic: 'AND',\n  fields,\n  rules\n});\n\nfilters.appendRule();\nfilters.setLogic('OR');\nfilters.payload();",
  "attrs": [
    [
      "`jq-filter-builder`",
      "根节点"
    ],
    [
      "`jq-filter-builder-logic`",
      "AND / OR 切换按钮"
    ],
    [
      "`jq-filter-builder-field`",
      "字段选择"
    ],
    [
      "`jq-filter-builder-operator`",
      "操作符选择"
    ],
    [
      "`jq-filter-builder-value`",
      "值输入控件"
    ]
  ],
  "methods": [
    [
      "`mount(target, options)`",
      "挂载筛选构建器"
    ],
    [
      "`setLogic(logic)`",
      "切换顶层 AND / OR"
    ],
    [
      "`appendRule(rule?) / removeRule(id)`",
      "追加或删除规则"
    ],
    [
      "`setRules(rules) / clear()`",
      "整体替换或清空规则"
    ],
    [
      "`rules() / payload() / state()`",
      "读取规则、标准化 payload 和运行时状态"
    ],
    [
      "`destroy(target) / handle.destroy()`",
      "成功销毁返回 true，API 找不到实例返回 false；卸载时主动调用，释放监听，保留渲染内容。"
    ]
  ],
  "notes": [
    "适合 PocketBase collection 列表筛选、Directus 数据集过滤、Strapi 内容列表和 PbootCMS 条件检索。",
    "1.0.1 优先复用 DOM 1.3 resolveElement；import 自动先加载/安装 DOM。手动 script 未加载 DOM、旧 DOM 缺少方法时保留原生回退；晚加载后复用。requires 不变。",
    "target 为选择器或元素；未命中/falsy/非元素节点返回 null，非法选择器抛 SyntaxError，无 id/root 回退。重复 mount 返回原句柄；传参挂载根节点不加 jq 自动增强属性。destroy 释放自有监听和实例标记并保留渲染内容，重挂返回新句柄。",
    "options.logic 默认 AND，仅 OR 切换为或；fields/rules 默认 []。field.type 默认 text，另有 number/date/select，operators 缺省 equals/contains；payload()/rules()/state() 返回当前结果。",
    "只编辑 { logic, rules }，不请求数据。queryPreview 为展示字符串，未参数化或转义，不是可执行 SQL；业务查询适配器处理 payload。clear 清空，setRules([]) 在有 fields 时会生成一条默认规则；输入 value 为字符串，API 传值保留类型。",
    "根节点冒泡事件：jquan:filter-builder:change；detail 以当前状态为基础，SchemaForm 的 submit 包含校验结果和 values。静态布局继续使用原子类，业务请求与 Data 由调用方组合。"
  ],
  "kind": "service",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<section jq-filter-builder id=\"demo-filter-builder\"></section>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const filters = JquanUIComponents.filterBuilderApi.mount('#demo-filter-builder', {\n  logic: 'AND',\n  fields,\n  rules\n});\n\nfilters.appendRule();\nfilters.setLogic('OR');\nfilters.payload();",
      "preview": false
    },
    {
      "id": "import-lifecycle",
      "title": "按需导入、参数化挂载与卸载",
      "language": "html",
      "code": "<section id=\"selection-root\"></section>\n<script src=\"./dist/core/JquanUI@Core.js\"></script>\n<script type=\"module\">\n  const component = await JquanUI.import('filterBuilder');\n  const handle = component.mount('#selection-root', { fields: [{ key: 'title', label: '标题', operators: ['contains', 'equals'] }], rules: [{ id: 'title-rule', field: 'title', operator: 'contains', value: '新闻' }] });\n  window.addEventListener('pagehide', () => handle?.destroy(), { once: true });\n</script>",
      "preview": false
    }
  ]
};
