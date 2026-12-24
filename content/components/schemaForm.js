// JquanUI component documentation: schemaForm
export default {
  "id": "schemaForm",
  "title": "SchemaForm",
  "chinese": "Schema 表单",
  "category": "表单输入",
  "version": "1.1.0",
  "file": "dist/components/schemaForm.js",
  "api": "JquanUIComponents.schemaFormApi",
  "summary": "通过 schema 渲染后台表单，支持 setValue / setValues / validate / reset / patchSchema，适合动态内容录入和模型配置。",
  "install": "// Core 之后，在 module 或 async 函数中：\nconst component = await JquanUI.import('schemaForm');\n// 手动 script：先加载并安装 formValidator，再 JquanUI.use(JquanUIComponents.schemaForm);",
  "declarative": "<section jq-schema-form>\n  <script type=\"application/json\" jq-schema-form-data>\n    [{\"name\":\"title\",\"label\":\"标题\",\"type\":\"text\",\"required\":true}]\n  </script>\n</section>",
  "imperative": "const form = JquanUIComponents.schemaFormApi.mount('#demo-schema-form', {\n  schema,\n  values: { title: 'Hello JquanUI' }\n});\n\nform.setValue('title', 'Updated');\nawait form.validate();",
  "attrs": [
    [
      "`jq-schema-form`",
      "根节点"
    ],
    [
      "`jq-schema-form-data`",
      "声明式 schema JSON"
    ],
    [
      "`type`",
      "`text` / `textarea` / `select` / `switch` / `checkbox` / `radio-group` / `checkbox-group` / `number` / `date` / `email`"
    ],
    [
      "`required / min / max / minLength / maxLength`",
      "校验规则"
    ]
  ],
  "methods": [
    [
      "`mount(target, options)`",
      "挂载 SchemaForm"
    ],
    [
      "`setValue / setValues / getValue / values`",
      "值读写"
    ],
    [
      "`validate()`",
      "执行校验"
    ],
    [
      "`reset(values?)`",
      "重置表单"
    ],
    [
      "`patchSchema(schema)`",
      "替换 schema 重新渲染"
    ],
    [
      "`destroy(target) / handle.destroy()`",
      "成功销毁返回 true，API 找不到实例返回 false；卸载时主动调用，释放监听和校验器，保留渲染内容。"
    ]
  ],
  "notes": [
    "组件自带的颜色或状态反馈过渡跟随系统减弱动效；聚焦与操作结果不等待动画。",
    "TypeScript 从 jquanui/components/schemaForm 导入 SchemaFormOptions 和 SchemaFormHandle。values() 返回记录，validate() 返回校验结果。",
    "适合 PocketBase collection 配置、Directus 内容模型、Strapi 内容录入、PbootCMS 配置页。",
    "1.0.1 优先复用 DOM 1.3 resolveElement；import 自动先加载/安装 DOM。手动 script 未加载 DOM、旧 DOM 缺少方法时保留原生回退；晚加载后复用。requires 不变，保留必需的 formValidator。",
    "target 为选择器或元素；未命中/falsy/非元素节点返回 null，非法选择器抛 SyntaxError，无 id/root 回退。重复 mount 返回原句柄；传参挂载根节点不加 jq 自动增强属性。destroy 释放自有监听和实例标记并保留渲染内容，重挂返回新句柄。",
    "options.schema 默认 []、values 默认 {}、validator 默认 null、submitText 默认 Submit；表单值按类型读取：number 为数字或空串，checkbox/switch 为布尔值，多选为数组。setValues 合并，reset(values?) 替换为传值/初始值与 schema 默认值；patchSchema 替换结构并保留仍存在字段的值。validate() 返回 Promise<{valid,...}>。",
    "在 select、number、date 字段上设 enhance: true，分别复用已加载的 Select、NumberInput、DateTimePicker。默认使用原生控件，未加载提供方时也保留原生控件。先按需导入提供方，再挂载表单。",
    "子控件以原生字段保留表单名称、提交值和校验规则。数字仍为 number 或空串，日期仍为 YYYY-MM-DD 或空串，多选仍为字符串数组。数字 step: 'any'、日期非单日步进或超出 Picker 支持范围的初值使用原生输入。",
    "setValue、setValues、reset、patchSchema 会销毁旧子实例再挂载新实例。destroy 释放子实例并恢复原生字段。生成的日期边界规则读取原生范围状态，提交校验的首个错误为增强选择或日期字段时，将焦点移到可见触发器。",
    "1.0.1 重建表单前解绑旧 input/change/submit，重建后重新绑定；显式挂载生成规则后再 enhance，避免空规则抢先挂载。提交复用 FormValidator 的单次校验结果，保留 onValidate/onSuccess/onError 回调；默认不调用原生 form.submit，只发 schema-form:submit，由业务请求。validator.schema 可覆盖生成规则；validate() 手动校验不发 submit。替换/销毁会退休旧校验器并忽略其过期提交；销毁后旧表单控件不再上报。",
    "根节点冒泡事件：jquan:schema-form:change、jquan:schema-form:submit；detail 以当前状态为基础，SchemaForm 的 submit 包含校验结果和 values。静态布局继续使用原子类，业务请求与 Data 由调用方组合。"
  ],
  "kind": "ui",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<section jq-schema-form>\n  <script type=\"application/json\" jq-schema-form-data>\n    [{\"name\":\"title\",\"label\":\"标题\",\"type\":\"text\",\"required\":true}]\n  </script>\n</section>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const form = JquanUIComponents.schemaFormApi.mount('#demo-schema-form', {\n  schema,\n  values: { title: 'Hello JquanUI' }\n});\n\nform.setValue('title', 'Updated');\nawait form.validate();",
      "preview": false
    },
    {
      "id": "import-lifecycle",
      "title": "按需导入、参数化挂载与卸载",
      "language": "html",
      "code": "<section id=\"selection-root\"></section>\n<script src=\"./dist/core/JquanUI@Core.js\"></script>\n<script type=\"module\">\n  const component = await JquanUI.import('schemaForm');\n  const handle = component.mount('#selection-root', { schema: [{ name: 'title', label: '标题', required: true }, { name: 'count', label: '数量', type: 'number' }], values: { title: '首页', count: 0 } });\n  window.addEventListener('pagehide', () => handle?.destroy(), { once: true });\n</script>",
      "preview": false
    },
    {
      "id": "enhanced-controls",
      "title": "按需增强选择、数字与日期字段",
      "language": "html",
      "code": "<section id=\"editor-form\"></section>\n<script src=\"./dist/core/JquanUI@Core.js\"></script>\n<script type=\"module\">\n  const form = await JquanUI.import('schemaForm');\n  await JquanUI.import(['select', 'numberInput', 'dateTimePicker'], { install: false });\n  const handle = form.mount('#editor-form', {\n    schema: [\n      { name: 'tags', label: '分类', type: 'select', options: ['news', 'notes'], multiple: true, enhance: true },\n      { name: 'count', label: '数量', type: 'number', min: 0, step: 1, enhance: true },\n      { name: 'date', label: '日期', type: 'date', enhance: true }\n    ],\n    values: { tags: ['news'], count: '', date: '2026-12-13' }\n  });\n  window.addEventListener('pagehide', () => handle?.destroy(), { once: true });\n</script>",
      "preview": false
    }
  ]
};
