// JquanUI component documentation: numberInput
export default {
  "id": "numberInput",
  "title": "Number Input",
  "chinese": "数字输入器",
  "category": "表单输入",
  "version": "1.1.0",
  "file": "dist/components/numberInput.js",
  "api": "JquanUIComponents.numberInputApi",
  "summary": "增强原生 number 输入框，提供主题化外观、加减按钮、按住连续步进和键盘大步进。",
  "install": "// Core 之后，在 module 或 async 函数中：\nconst component = await JquanUI.import('numberInput');\n// 手动脚本：加载后 JquanUI.use(JquanUIComponents.numberInput);",
  "declarative": "<input jq-number-input type=\"number\" min=\"1\" max=\"100\" step=\"1\" data-number-large-step=\"10\" value=\"20\">",
  "imperative": "const input = JquanUIComponents.numberInputApi.mount('#demo-number', {\n  largeStep: 10\n});\n\ninput.step(10);\ninput.setValue(50);",
  "attrs": [
    [
      "`jq-number-input` / `data-jq-number-input`",
      "声明式挂载数字输入器"
    ],
    [
      "`min` / `max` / `step`",
      "沿用原生数字输入约束"
    ],
    [
      "`data-number-large-step`",
      "PageUp/PageDown、Shift+方向键和快捷步进使用的大步长"
    ],
    [
      "`data-number-quick-steps`",
      "逗号分隔的快捷按钮，例如 `-10,10,50`"
    ],
    [
      "`data-number-precision`",
      "固定小数精度"
    ],
    [
      "`data-number-commit-on-input`",
      "输入过程中同步触发 change，默认只在提交动作触发"
    ]
  ],
  "methods": [
    [
      "`mount(target, options?)`",
      "mount/get重复命中同一source返回同一稳定句柄，保留首次配置；无效或无父节点输入抛错，回调已替换其他owner时可null。"
    ],
    [
      "`get(target)`",
      "获取实例句柄"
    ],
    [
      "`value()` / `number()`",
      "读取字符串值或数字值"
    ],
    [
      "`setValue(value, emit)`",
      "设置值并可选择是否触发事件"
    ],
    [
      "`step(amount)`",
      "按步长调整，尊重options及原生disabled/readOnly；无操作/退休/通知被替代返回null。"
    ],
    [
      "`update(options)`",
      "更新浅合并配置并取消当前按住任务，返回同一句柄；退休null，不重建类名或按钮标签。"
    ],
    [
      "`destroy(target) / handle.destroy()`",
      "首次true、退休false；解绑并在当前包装位置还原字段，保留最新值/id/type=number及业务移动，不把已移除节点放回页面。"
    ]
  ],
  "notes": [
    "组件自带的颜色或状态反馈过渡跟随系统减弱动效；聚焦与操作结果不等待动画。",
    "底层保留原生 input，表单提交、校验、disabled、readonly 与业务监听都能继续工作。",
    "组件会触发原生 input/change 事件，并额外派发 `jquan:number-input:change`。",
    "适合分页跳转、价格、库存、排序权重、阈值配置等需要快速调整数值的 B 端场景。",
    "在 Core 与组件加载前设置 componentPresets.ui='semantic'，并配置 surface、surface-muted、text、text-muted、border、accent、focus 七个 theme.semantic 角色；缺省 legacy 保留原配色。",
    "预设模式在组件脚本首次求值时确定；运行中使用 .dark/.light、系统主题或 JquanUI.setTheme() 更新角色，颜色变化不重建 DOM。需要支持 CSS color-mix() 的浏览器；阴影保持固定。",
    "原生 input、加减与相邻快捷按钮均消费语义角色；readonly/disabled 背景使用 surface-muted。classes 为挂载时类名，已有属性选择器优先级保持不变，颜色覆盖可用 !bg-* 等 important 原子类；update({classes}) 不重新应用 DOM 类名。",
    "1.0.1 的字符串目标优先使用现有 dom.query，再保留 document.getElementById 的裸 id 回退；query 缺失时原生回退，晚加载 DOM 后自动复用。非法 CSS 先抛 SyntaxError，不会继续 id 回退。直接元素参数只接受当前 realm 的 HTMLElement，之后还需通过组件自身类型检查；跨文档元素不支持，不等同于 dom.resolveElement。",
    "DOM 为 optional：单独 import numberInput 不下载 DOM，保持 Full 精选清单；需要共享查询可先 await JquanUI.import('dom')，或与其他使用 DOM 的组件组合。i18n 也为可选，缺失时用内置标签；requires 保持为空。",
    "options.step 默认 1、largeStep 默认 10（无效时回退 step×10）、min/max 默认 null、precision 默认 null、disabled/readonly/commitOnInput 默认 false、labels/classes 默认 {}、onChange 默认 null。初次挂载从原生 min/max/step 与 data-number-* 读取，options 覆盖；步长取绝对值，范围与精度在初次挂载规范化。",
    "1.0.1：每实例只保留一个按住步进任务，重复 pointerdown 先取消旧任务；pointerup/pointercancel/destroy 清定时器与文档监听，退休任务核对实例身份。键盘/指针/commitOnInput 从最新配置读取。输入提交只补发一次 change/自定义事件/回调，不递归 input；API 提交仍各发一次 input/change。",
    "jquan:number-input:change 的 detail={value,number,reason,instance}；onChange(number,handle,reason)。ArrowUp/Down、Shift、PageUp/Down、Home/End 使用当前步长/边界。事件为合成事件；表单业务仍需服务端校验。",
    "1.1：重复mount/get/update/setValue/step及通知使用同一原记录句柄；同id不同input挂载退休旧记录并解绑监听/按住任务，旧句柄不触碰新实例。退休value/number/state/setValue/step/update均null，destroy为false。配置请import(\"numberInput\",{install:false})→mount后再按需use；自动增强复用原句柄。生成id同时避开存活记录和当前document已有id。DOM重复id不保证CSS/裸id解析结果，推荐原句柄或原节点。",
    "通知顺序保留input→change→jquan:number-input:change→onChange(number,handle,reason)，先提交值和按钮状态；commitOnInput不再补input，只补后续三处。每个通知边界核原实例/操作序号/值；监听器或回调destroy/重挂/update/新setValue，或直接改source.value，抑制旧尾部，原setValue/step返回null，已写值不回滚。自定义事件detail仍{value,number,reason,instance}且instance稳定；同值提交仍可通知。",
    "setValue仍Number转换、范围钳制和既有精度格式化，emit=false静默，程序写值不受disabled/readonly阻止。step及增强键盘/按住操作同时尊重options和源input.disabled/readOnly；业务直接改原生状态后用update({})同步按钮外观。update仍浅合并，不重新规范化范围/步长/精度，不应用DOM类或重建标签，调用方应传有效配置。",
    "destroy先退休、取消任务并解绑；只有class仍等于组件应用值时才还原原class，三个增强标记也仅在仍等于组件写值时还原原属性，否则保业务改动。字段仍在包装内时在包装当前位置解包；包装/输入被移动后沿用新位置，整个视图或字段已移除则保持脱离，不追加回旧父节点。保最新值/生成id/type=number，不还原初次type或完整HTML快照；移除组件自建包装与快捷按钮。",
    "焦点输入卸载会先在已退休/解绑状态触发blur，业务blur回调若同步重挂，保留新owner及其包装/快捷按钮。挂载前的标签函数/i18n读取和焦点blur若已挂目标实例，则返回那一新句柄并保其配置；若同id已归其他新owner则外层mount为null。标签函数宜保持纯；未挂载的孤立input在源属性修改前抛parent错误，带父节点的离屏视图可手动挂载。",
    "每实例一个按住任务；update/销毁/松开/取消停止任务，通知中被新操作替代也停止旧按住循环，到范围端点停止重复。Core移除子树清理绑定原句柄，不复活离屏节点；旧Core cleanup不清理手动替换实例。动态插入后enhance；保持原字段在页面但永久卸载时先移jq-number-input/data-jq-number-input声明，防排队增强再挂。",
    "本切片不重写科学计数法/超大精度/非法配置处理，也不新增按钮Enter/Space激活或实时原生属性观察；输入框Arrow/Page/Home/End保原契约，完整配置/schema/稳定生命周期例与npm run check:number-input-lifecycle为准。Data/分页复用原API，视图卸载显式销毁原句柄。",
    "共享样式首次注入后保留供后续实例复用；destroy只释放本实例。options.disabled/readonly当前控制增强步进与外观，原生字段编辑/表单提交仍以source.disabled/readOnly为准；需要整体禁用时同时设置原生属性。"
  ],
  "kind": "ui",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<input jq-number-input type=\"number\" min=\"1\" max=\"100\" step=\"1\" data-number-large-step=\"10\" value=\"20\">",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const input = JquanUIComponents.numberInputApi.mount('#demo-number', {\n  largeStep: 10\n});\n\ninput.step(10);\ninput.setValue(50);",
      "preview": false
    },
    {
      "id": "import-lifecycle",
      "title": "按需导入、参数化挂载与卸载",
      "language": "html",
      "code": "<input id=\"input-root\" type=\"number\" value=\"2\" class=\"text-md\">\n<script src=\"./dist/core/JquanUI@Core.js\"></script>\n<script type=\"module\">\n  const component = await JquanUI.import('numberInput');\n  const handle = component.mount('#input-root', { min: 0, max: 20, step: 0.5, largeStep: 5, commitOnInput: true });\n  handle.update({ step: 1 });\n  handle.setValue(5);\n  window.addEventListener('pagehide', () => handle.destroy(), { once: true });\n</script>",
      "preview": false
    },
    {
      "id": "semantic-minimum",
      "title": "语义主题 + Select / NumberInput 最小完整组合",
      "language": "html",
      "code": "<!doctype html>\n<html class=\"light\" lang=\"zh-CN\">\n<head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n<script>\nwindow.JQUAN_CONFIG = {\n  componentPresets: { ui: 'semantic' },\n  theme: { semantic: {\n  \"surface\": {\n    \"light\": \"white\",\n    \"dark\": \"slate-900\"\n  },\n  \"surface-muted\": {\n    \"light\": \"slate-50\",\n    \"dark\": \"slate-800\"\n  },\n  \"text\": {\n    \"light\": \"slate-700\",\n    \"dark\": \"slate-100\"\n  },\n  \"text-muted\": {\n    \"light\": \"slate-500\",\n    \"dark\": \"slate-400\"\n  },\n  \"border\": {\n    \"light\": \"slate-200\",\n    \"dark\": \"slate-700\"\n  },\n  \"accent\": {\n    \"light\": \"blue-600\",\n    \"dark\": \"blue-400\"\n  },\n  \"focus\": {\n    \"light\": \"blue-200\",\n    \"dark\": \"blue-500\"\n  }\n} }\n};\n</script>\n<script src=\"./dist/core/JquanUI@Core.js\"></script>\n</head>\n<body>\n<button id=\"mode\" type=\"button\">切换明暗</button>\n<section id=\"scope\">\n  <label for=\"flavor\">口味</label>\n  <select id=\"flavor\" multiple><option value=\"milk\" selected>牛奶</option><option value=\"tea\">茶</option><option value=\"coffee\" disabled>咖啡</option></select>\n  <label for=\"quantity\">数量</label>\n  <input id=\"quantity\" type=\"number\" min=\"0\" max=\"20\" step=\"1\" value=\"2\" data-number-quick-steps=\"-5,5\">\n</section>\n<script>\nwindow.inputsReady = (async () => {\n  // 命令式挂载使用 install:false，避免再安装声明式 behavior。\n  const [selectApi, numberInputApi] = await JquanUI.import(['select', 'numberInput'], { install: false });\n  const select = selectApi.mount('#flavor', { multiple: true, closeOnSelect: false, helperText: '支持多选' });\n  const number = numberInputApi.mount('#quantity', { largeStep: 5 });\n  const button = document.querySelector('#mode');\n  const toggle = () => {\n    const dark = document.documentElement.classList.toggle('dark');\n    document.documentElement.classList.toggle('light', !dark);\n  };\n  button.addEventListener('click', toggle);\n  window.inputDemo = { select, number };\n  // 视图卸载时调用；原生字段和值保留，Select 的 body 面板会移除。\n  window.disposeInputs = () => { button.removeEventListener('click', toggle); select.destroy(); number.destroy(); };\n  return true;\n})();\n</script>\n</body></html>",
      "preview": false
    },
    {
      "id": "stable-lifecycle",
      "title": "完整示例：稳定句柄、键盘步进与卸载",
      "language": "html",
      "preview": false,
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><script src=\"./dist/core/JquanUI@Core.js\"></script></head><body class=\"p-6\">\n<main class=\"mx-auto max-w-sm grid gap-4\"><h1 class=\"text-xl font-bold\">数量设置</h1><section id=\"number-view\" class=\"grid gap-2\"><label for=\"quantity\">数量</label><input id=\"quantity\" type=\"number\" value=\"2\" data-number-quick-steps=\"-5,5\" class=\"text-md\"></section><button id=\"recreate\" type=\"button\" class=\"px-4 py-2 border border-slate-300 rounded-lg\">重新挂载</button><output id=\"status\" aria-live=\"polite\"></output></main>\n<script type=\"module\">\nconst api=await JquanUI.import('numberInput',{install:false}),source=document.querySelector('#quantity'),view=document.querySelector('#number-view'),button=document.querySelector('#recreate'),status=document.querySelector('#status');\nconst options={min:0,max:20,step:1,largeStep:5,labels:{decrease:'减少数量',increase:'增加数量'},onChange:(number,instance,reason)=>{status.textContent='数量：'+number+'，原因：'+reason;}};\nlet handle=api.mount(source,options);if(!handle)throw Error('输入器初始化已被回调替换');\nconst recreate=()=>{const old=handle;old.destroy();const next=api.mount(source,options);if(!next)return;handle=next;const isolated=old.setValue(99)===null&&old.destroy()===false&&api.get(source)===handle;window.numberExample.isolated=isolated;status.textContent='旧句柄隔离：'+isolated;};\nbutton.addEventListener('click',recreate);window.numberExample={source,view,get handle(){return handle;}};\naddEventListener('pagehide',()=>{button.removeEventListener('click',recreate);view.remove();handle.destroy();},{once:true});\n</script></body></html>"
    }
  ],
  "schema": {
    "configuration": {
      "signature": "JQUAN_CONFIG (before Core and components)",
      "options": [
        [
          "componentPresets.ui",
          "'legacy'|'semantic'",
          "legacy",
          "首次加载组件时选定外观预设"
        ],
        [
          "theme.semantic",
          "Record<string, string | {light:string;dark:string}>",
          "{}",
          "语义模式需完整配置七个角色；缺失变量时使用内置 CSS 回退"
        ]
      ]
    },
    "mount": {
      "signature": "JquanUIComponents.numberInputApi.mount(target, options?)",
      "returns": "NumberInputHandle或null；重复mount/get稳定，首次配置保留。退休读/写null，destroy:false；通知被新操作替代返回null但不回滚值。目标/父节点不合法抛错。",
      "options": [
        [
          "step",
          "number",
          "原生 step 或 1",
          "普通步长"
        ],
        [
          "largeStep",
          "number",
          "10",
          "PageUp/PageDown 或 Shift+方向键步长"
        ],
        [
          "min / max",
          "number|null",
          "原生 min / max 或 null",
          "数值上下界"
        ],
        [
          "classes",
          "object",
          "内置类名",
          "挂载时 root/decrement/increment/input/quick 类名"
        ],
        [
          "precision",
          "number | null",
          "null",
          "初次挂载规范化，后续update浅合并；由调用方保证有效精度。"
        ],
        [
          "disabled / readonly / commitOnInput",
          "boolean",
          "false",
          "步进禁用/只读、输入时补发提交；原生disabled/readOnly也阻止步进。"
        ],
        [
          "labels",
          "{decrease?,increase?}",
          "{}",
          "文本或纯函数；首次挂载读取，不在update重绘。"
        ],
        [
          "onChange",
          "(number,handle,reason)=>void | null",
          "null",
          "原生及专属通知之后，原实例身份有效才调用。"
        ]
      ]
    }
  }
};
