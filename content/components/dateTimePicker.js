// JquanUI component documentation: dateTimePicker
export default {
  "id": "dateTimePicker",
  "title": "DateTimePicker",
  "chinese": "日期时间选择器",
  "category": "表单输入",
  "kind": "ui",
  "version": "1.5.0",
  "file": "dist/components/dateTimePicker.js",
  "api": "JquanUIComponents.dateTimePickerApi",
  "summary": "将原生 input 增强为日期、时间或日期时间选择器，保留源字段用于表单提交。",
  "install": "const api = await JquanUI.import('dateTimePicker'); // 自动安装声明式行为，DOM可选",
  "declarative": "<label for=\"delivery\">交付日期</label>\n<input id=\"delivery\" name=\"delivery\" type=\"date\" jq-date-time-picker value=\"2026-11-19\">",
  "imperative": "const api = await JquanUI.import('dateTimePicker', {install:false});\nconst picker = api.mount('#delivery', {locale:'zh-CN'});\npicker.setValue('2026-11-20');\npicker.open();\n// 页面卸载：picker.destroy();",
  "attrs": [
    [
      "`jq-date-time-picker` / `data-jq-date-time-picker` / `data-jq-datetime`",
      "原生input声明式入口"
    ],
    [
      "`data-date-time-mode` / `data-dtp-mode`",
      "date/time/datetime模式"
    ],
    [
      "`data-minute-step` / `data-locale` / `data-placeholder`",
      "分钟步长、日期区域、占位符"
    ],
    [
      "`min` / `max` / `data-clearable` / `disabled`",
      "边界、清空及禁用"
    ]
  ],
  "methods": [
    [
      "`mount(target, options)` / `get(target)`",
      "返回句柄；get无实例为null"
    ],
    [
      "`open()` / `close()` / `clear()`",
      "返回boolean；clear提交空字符串"
    ],
    [
      "`setValue(value, emit=true)`",
      "Date或格式化字符串；返回boolean"
    ],
    [
      "`setLocale(locale, labels?)`",
      "更新语言/文案，保留值、草稿、浏览月份与焦点；返回boolean。"
    ],
    [
      "`value()` / `state()`",
      "源input值；状态含open/mode/value/draftValue"
    ],
    [
      "`destroy()` / `api.destroy(target)`",
      "释放监听、包装并恢复原hidden状态"
    ]
  ],
  "notes": [
    "效果预览可打开日期日历、切换简体中文与英文、清空日期并查看格式化后的原生值；语言在当前句柄上即时切换。",
    "日期面板在支持 @starting-style 的浏览器中原地轻微淡入 150ms，焦点立即到位；关闭和减弱动效下均直接切换。",
    "日期区间可组合两个 type=date 输入。示例使用相互包含的 min / max，允许同日，清空一端解除对应限制。组件在挂载时读取边界，因此变化时只重挂另一端。表单 reset 默认动作完成后同步两端，SPA 卸载调用示例中的 destroy()。请从项目根目录通过 HTTP 运行。",
    "TypeScript 可从 jquanui/components/dateTimePicker 导入 DateTimePickerApi。JquanUI.import(组件名) 会推断该类型。",
    "目标字符串先做 CSS 查询，未命中再按裸 id 查找；直接节点仅接受当前 realm HTMLElement。DOM 为 optional：只导入本组件不下载 dom，显式 await JquanUI.import('dom') 后复用 dom.query，旧 DOM 缺少 query 时保留原生回退；Full 精选清单不变。",
    "仅支持当前realm原生HTMLInputElement；空串提前按未找到处理，其余非法CSS抛SyntaxError。mount/get返回同一存活句柄，重复mount同source不合并新配置；同id不同source先退休旧实例并恢复原source。",
    "setValue默认同步源input，并发出input、change和jquan:date-time-picker:change；专属事件detail为{value,date,mode,instance}。选择date会立即提交；time/datetime使用Apply。表单提交读取原input.value。",
    "setValue(value,false)同步内部值、草稿、显示及source.value，抑制input/change/专属事件与onChange。1.2 严格校验格式、日历日期和小时/分钟范围，无效非空输入返回 false 且不修改值/草稿/显示，不发事件。旧句柄已隔离；1.3补齐键盘和焦点，1.4增加本地化与动态切换。",
    "destroy返回首次true/无实例false，state退休为null、value为空串；退休句柄state为null、value为空串，其余操作false；不会访问同id替代实例。卸载保留原input，不删除业务事件；应用自己的事件自行解绑。",
    "1.1.0先提交源字段、内部值、草稿和界面，再依次通知input→change→jquan:date-time-picker:change→onChange。每个通知/回调后检查实例身份与操作序号；回调销毁、重挂或发起新值/开关操作时停止旧操作余下通知。返回false表示被新操作取代或未执行，已发生的值/事件不会事务回滚。",
    "open仅在关闭→打开时执行onOpen，已打开/禁用/退休返回false；close已关闭/退休为false。关闭其他picker的onClose若打开了第三个实例，以回调的新打开为准，旧open返回false。回调中close再open不会被旧提交尾部关闭。",
    "destroy先退休登记/打开状态，再解绑本实例监听、移除包装，恢复源input原hidden与原data-jq-date-time-picker-source属性值；不触发onClose，不删除源字段或业务事件。自动enhance复用手动挂载句柄与配置，旧行为清理不会删除新实例。",
    "1.2 字符串按 mode 完整匹配：date=YYYY-MM-DD，time=HH:mm，datetime=YYYY-MM-DDTHH:mm（兼容一个空格代替T）；忽略首尾空白。仅接受公历0001–9999年，月/日需真实存在，小时00–23、分钟00–59；拒绝秒、时区后缀、日期溢出和局部格式。datetime 不再接受只有日期的字符串。业务先把旧宽松输入转换为规范字符串。",
    "setValue 接受有效 Date（按本地字段复制，不修改传入对象）、规范字符串、空串/null/undefined；空白字符串按清空处理。Date 在date模式归零时分秒，time使用其本地时分，datetime保留本地时分；秒/毫秒不参与提交。非法Date/数字/其他类型返回false，已有值保持。local datetime 无时区转换，夏令时不存在的本地时刻因字段不能往返而拒绝；重复时刻采用浏览器Date的本地消歧规则。",
    "挂载前验证mode、min/max、原input非空值：非法格式/日期、min>max、初值越界和原生date/time/datetime-local与mode不匹配均同步抛RangeError，保留源input和既有实例，不插入包装或隐藏字段。空输入允许挂载。min/max使用同mode格式并归一空格为T，比较规范输出值。初始text input合法但非规范空格值在首次setValue提交前仍保留源字符串。",
    "datetime日历按日期判断边界当天是否可选，选中后将继承时间钳制到当天min/max，再经提交边界校验。切月先落到月首，避免1月31日点击下月跳到3月；超出0001–9999的月份导航不执行。minuteStep只控制分钟候选，仍不要求API值为步长倍数。本地化见1.4说明。",
    "1.3 使用非模态dialog，无焦点陷阱/滚动锁：点击或原生Enter/Space、入口ArrowUp/ArrowDown打开，焦点进入当前日历日期或小时项。空值时将今天/当前时分钳制至min/max作为草稿。触发器有aria-expanded/controls与源aria-label、aria-labelledby或label文本组成的名称（含当前显示值），面板独立命名；清空按钮为兄弟节点，消除嵌套button。",
    "日历采用周一开头的六行grid，合法日期仅一个tabindex=0，日期有完整名称、aria-selected和今日aria-current=date。左右±1天、上下±7天；Home/End到本周一/日；PageUp/PageDown上/下月，Shift加一年，月末/闰日夹到目标月末。箭头只移动焦点不提交，越min/max夹边界，越0001–9999不执行。Enter/Space激活日期；date立即提交并回到入口，datetime只改草稿（沿用边界时间钳制），Apply才提交。",
    "时间为两个命名listbox，每列仅一个Tab入口。上下按小时/分钟候选步进，Home/End首尾，不循环；左右切小时/分钟列。方向键更新草稿不提交，Enter/Space激活候选；Apply提交。API分钟不必为步长倍数，分钟Tab入口取向下最近候选但不自动舍入原值，aria-selected只标真正相等项。minuteStep先向下取整并钳制1–60，NaN/0回退5。1.5候选按边界与本地时刻有效性禁用，键盘跳过；空/无效草稿的Apply禁用且不关闭。",
    "重绘保留日历/时间列焦点并滚动当前时间项到列内可见位置；Escape/Cancel取消草稿并回入口，成功Apply/日期选择和清空也回入口。Tab/Shift+Tab使用自然顺序，离开整个包装时取消关闭且不抢焦点；外部pointerdown同样关闭不抢焦点。onOpen在初始焦点设置后执行，onClose可自行设置最终焦点；焦点事件触发新写入/销毁时停止旧操作尾部。destroy若焦点在自身包装内则回到仍连接且原来可见/可用的源input，不触发onClose。",
    "本轮不增加公开API，不承诺屏幕阅读器端到端兼容已验收；依赖无，DOM仍可选按需。1.4本地化见下方说明。键盘完整示例keyboard-navigation；回归npm run check:date-keyboard。",
    "1.4 locale同时控制日期显示、完整日期辅助名称、星期缩写和界面文案：zh-*内置简体中文，en-*内置英文，其他语言的操作文案回退英文，可通过labels补齐。星期由Intl生成，日历固定公历与周一开头，格式化显式calendar:gregory，避免fa-IR等默认历法与实际日历格不一致。locale不改变时区、周首或键盘方向，不自动跟随html lang或浏览器语言。",
    "labels为部分文案对象，键为date/time/datetime/hour/minute/today/now/cancel/apply/clear/previousMonth/nextMonth；每项须非空白字符串，不允许未知键、数组或null，挂载前抛RangeError。date/time/datetime作为各模式默认占位，time也用于纯时间标题；显式placeholder/data-placeholder仍是业务字面量，切语言不会翻译它。文案只写textContent/辅助属性，HTML样式字符串按文本显示，调用方对象会复制。",
    "setLocale(locale,labels?)使用Intl规范化BCP47标签，如zh-cn→zh-CN；非法locale或labels返回false并保留现有配置/界面/值。省略labels保留自定义覆盖，传{}清除覆盖并回内置文案；传新对象替换旧覆盖，不是累积合并。返回true表示当前切换完成，退休或focus回调重入替代当前操作返回false；已发生的变化不事务回滚。",
    "语言切换只重绘，不提交原input.value，不发input/change/专属事件或onChange/Open/Close；保留打开状态、已选值、草稿、正在浏览的月份及日历/时间列焦点。每次重绘重新读取源aria-label/aria-labelledby/label文本，业务i18n更新源标签后即可同步辅助名称。包装lang为规范locale，面板aria-controls和ID保持。",
    "组件不下载/订阅i18n。应用显式导入现有i18n服务，init后以getLocale挂载；i18n.on(\"change\",({locale})=>picker.setLocale(locale,{apply:i18n.t(\"booking.apply\")}))接入，返回的取消函数须在卸载时调用，再destroy原句柄。第三方语言把所需labels从语言包传入，勿对组件内部DOM追加data-i18n。完整例locale-composition；回归npm run check:date-locale。",
    "1.5 time候选按同mode min/max过滤；datetime按草稿所在日期的完整边界过滤，换日自动重算。小时只有存在至少一个合法分钟时才可用，分钟须在当前小时内合法。原生disabled与aria-disabled同步，禁用项无Tab入口；上下/Home/End只访问启用项，不循环，左右切列后仍聚焦启用项。合成click也不会绕过候选验证。",
    "分钟列表保留0开始的minuteStep规则候选；当某小时合法分钟不足60个时，补入该小时合法区间的首尾分钟、去重并排序。例如min=09:13/max=09:14，即使minuteStep=60也可选择13与14，00仍显示但禁用。无边界的普通小时不补59，非步长API值继续精确保留，分钟Tab入口取不大于当前分钟的最近启用候选，没有时取首个启用候选。",
    "选择小时保留合法的原分钟；原分钟越界或本地时刻不存在时，改为该小时最近合法分钟（等距取较小值），只更新草稿。time以2000-01-01为内部日期，与当前日期夏令时无关；datetime本地不存在的夏令时时分会禁用，整小时不存在时上下键跳过。重复时刻仍沿用浏览器Date消歧，不提供时区选择。",
    "Today/Now及空值打开均将目标草稿钳制到min/max，再归一至分钟；Today在datetime保留现有草稿时分，Now使用当前时分。操作不直接提交。clear()在打开时保留面板、清空草稿并禁用Apply，之后选择启用时间项可重新建立草稿；取消仍还原最后已提交值。Apply仅对有效且在界内的草稿提交一次，空/非法草稿不会关闭。",
    "候选共用渲染逻辑，重绘保留两列滚动位置并保持当前焦点项可见；API签名/依赖不变，仍按需导入。跨午夜的time min>max继续抛RangeError，跨日窗口使用datetime。完整示例bounded-minutes，回归npm run check:date-time-bounds；本切片没有修改Core扫描/解析或承诺性能提升。"
  ],
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<label for=\"delivery\">交付日期</label>\n<input id=\"delivery\" name=\"delivery\" type=\"date\" jq-date-time-picker value=\"2026-11-19\">",
      "preview": false
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const api = await JquanUI.import('dateTimePicker', {install:false});\nconst picker = api.mount('#delivery', {locale:'zh-CN'});\npicker.setValue('2026-11-20');\npicker.open();\n// 页面卸载：picker.destroy();",
      "preview": false
    },
    {
      "id": "date-range",
      "title": "日期区间筛选、清空与表单重置",
      "language": "html",
      "code": "<!doctype html>\n<html lang=\"zh-CN\">\n<head>\n  <meta charset=\"utf-8\">\n  <meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n  <title>日期区间筛选</title>\n  <script src=\"./dist/core/JquanUI@Core.min.js\"></script>\n</head>\n<body class=\"bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100\">\n  <form id=\"period\" class=\"mx-auto mt-8 max-w-3xl rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900\">\n    <h1 class=\"text-xl font-bold\">审计日志</h1>\n    <p class=\"mt-2 text-sm text-slate-500 dark:text-slate-300\">含起止当天。清空任一端即可取消该端限制。</p>\n    <div class=\"my-5 grid gap-4 md:grid-cols-2\">\n      <div class=\"min-w-0 space-y-2\">\n        <label for=\"from\">开始日期</label>\n        <input id=\"from\" name=\"from\" type=\"date\" value=\"2026-01-31\">\n      </div>\n      <div class=\"min-w-0 space-y-2\">\n        <label for=\"to\">结束日期</label>\n        <input id=\"to\" name=\"to\" type=\"date\" value=\"2026-02-02\">\n      </div>\n    </div>\n    <div class=\"flex flex-wrap items-center gap-3\">\n      <button class=\"rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700\">筛选</button>\n      <button type=\"reset\" class=\"rounded-lg border border-slate-300 px-4 py-2\">重置</button>\n      <output class=\"text-sm\" aria-live=\"polite\"></output>\n    </div>\n  </form>\n  <script type=\"module\">\n    const api = await JquanUI.import('dateTimePicker', { install: false });\n    const form = document.querySelector('#period');\n    const { from, to } = form.elements;\n    const result = form.querySelector('output');\n    const controller = new AbortController();\n    const { signal } = controller;\n    function bind(input) {\n      api.get(input)?.destroy();\n      if (input === from) from.max = to.value;\n      else to.min = from.value;\n      api.mount(input, { locale: 'zh-CN', onChange() {\n        result.value = '';\n        bind(input === from ? to : from);\n      } });\n    }\n    function sync() {\n      bind(from);\n      bind(to);\n      result.value = '';\n    }\n    sync();\n    form.addEventListener('submit', event => {\n      event.preventDefault();\n      const data = new FormData(form);\n      result.value = (data.get('from') || '不限') + ' 至 ' + (data.get('to') || '不限');\n    }, { signal });\n    form.addEventListener('reset', event => {\n      setTimeout(() => {\n        if (!event.defaultPrevented && !signal.aborted) sync();\n      }, 0);\n    }, { signal });\n    function destroy() {\n      controller.abort();\n      api.destroy(from);\n      api.destroy(to);\n      from.removeAttribute('max');\n      to.removeAttribute('min');\n    }\n    window.addEventListener('pagehide', event => {\n      if (!event.persisted) destroy();\n    }, { signal });\n  </script>\n</body>\n</html>",
      "preview": false
    },
    {
      "id": "resolver-lifecycle",
      "title": "最小完整示例：按需导入与卸载",
      "language": "html",
      "preview": false,
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n<script src=\"./dist/core/JquanUI@Core.js\"></script></head>\n<body class=\"p-4\"><main class=\"mx-auto max-w-2xl grid gap-4\"><label for=\"sample\">交付日期</label><input id=\"sample\" type=\"date\" name=\"delivery\" value=\"2026-11-19\"><output id=\"sample-status\"></output></main>\n<script type=\"module\">\nconst api = await JquanUI.import('dateTimePicker', {install:false});\nconst handle = api.mount('sample', {locale:'zh-CN',min:'2026-11-01',max:'2026-11-30'});\nhandle.setValue('2026-11-20');\ndocument.querySelector('#sample-status').textContent = '已挂载';\nwindow.resolverExample = {name:'dateTimePicker',handle};\nwindow.addEventListener('pagehide',()=>{handle.destroy();document.querySelector('#sample-status').textContent='已销毁';},{once:true});\n</script></body></html>"
    },
    {
      "id": "stable-lifecycle",
      "title": "最小完整示例：静默表单值与旧句柄隔离",
      "language": "html",
      "preview": false,
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n<script src=\"./dist/core/JquanUI@Core.js\"></script></head><body class=\"p-4\">\n<form id=\"delivery-form\" class=\"mx-auto max-w-lg grid gap-4\"><label for=\"delivery\">交付日期</label><input id=\"delivery\" name=\"delivery\" type=\"date\" value=\"2026-11-19\"><output id=\"lifecycle-status\"></output></form>\n<script type=\"module\">\nconst api = await JquanUI.import('dateTimePicker', {install:false});\nconst input = document.querySelector('#delivery');\nconst old = api.mount(input, {locale:'zh-CN'});\nold.setValue('2026-11-20', false); // 更新表单值，抑制通知\nconst posted = new FormData(document.querySelector('#delivery-form')).get('delivery');\nold.destroy();\nconst live = api.mount(input, {locale:'zh-CN'});\nconst retired = old.setValue('2026-11-24'); // false，不影响新实例\nlive.setValue('2026-11-21', false);\ndocument.querySelector('#lifecycle-status').textContent = '静默表单值：' + posted + '；旧句柄写入：' + retired + '；当前值：' + live.value();\nwindow.dateLifecycleExample = {old,live,posted,retired};\nwindow.addEventListener('pagehide',()=>live.destroy(),{once:true});\n</script></body></html>"
    },
    {
      "id": "strict-validation",
      "title": "最小完整示例：无效输入保留值与静默表单提交",
      "language": "html",
      "preview": false,
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><script src=\"./dist/core/JquanUI@Core.js\"></script></head><body class=\"p-4\">\n<form id=\"delivery-form\" class=\"mx-auto max-w-lg grid gap-4\"><label for=\"delivery\">交付日期</label><input id=\"delivery\" name=\"delivery\" type=\"date\" value=\"2026-11-24\"><output id=\"status\"></output></form>\n<script type=\"module\">\nconst api=await JquanUI.import('dateTimePicker',{install:false});const source=document.querySelector('#delivery');\nconst handle=api.mount(source,{locale:'zh-CN',min:'2026-01-01',max:'2026-12-31'});let events=0;\nconst count=()=>events++;source.addEventListener('input',count);source.addEventListener('change',count);\nconst rejected=handle.setValue('2026-02-30')===false&&handle.value()==='2026-11-24';\nconst accepted=handle.setValue('2026-11-25',false);const posted=new FormData(document.querySelector('#delivery-form')).get('delivery');\ndocument.querySelector('#status').textContent=JSON.stringify({rejected,accepted,posted,events});window.strictDateExample={handle,rejected,accepted,posted,events};\naddEventListener('pagehide',()=>{source.removeEventListener('input',count);source.removeEventListener('change',count);handle.destroy();},{once:true});\n</script></body></html>"
    },
    {
      "id": "keyboard-navigation",
      "title": "最小完整示例：键盘浏览、草稿与卸载",
      "language": "html",
      "preview": false,
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><script src=\"./dist/core/JquanUI@Core.js\"></script></head><body class=\"p-4\">\n<form id=\"booking\" class=\"mx-auto max-w-lg grid gap-4\"><label for=\"appointment\">预约时间</label><input id=\"appointment\" name=\"appointment\" type=\"datetime-local\" value=\"2026-11-24T09:15\"><p class=\"text-sm text-slate-600\">入口按 Enter、空格或方向下键打开。日历方向键浏览，PageUp/Down 翻月，Enter 选择。Tab 切换时间列；上下调整草稿，Apply 提交，Escape 取消。</p><button id=\"next-field\" type=\"button\">下一个字段</button><output id=\"keyboard-status\" aria-live=\"polite\"></output></form>\n<script type=\"module\">\nconst api=await JquanUI.import('dateTimePicker',{install:false});\nconst source=document.querySelector('#appointment'),status=document.querySelector('#keyboard-status');\nconst handle=api.mount(source,{locale:'zh-CN',minuteStep:5,min:'2026-11-01T00:00',max:'2026-12-31T23:59',onChange:value=>{status.textContent='已提交：'+value;}});\nwindow.dateKeyboardExample={handle,source};\naddEventListener('pagehide',()=>handle.destroy(),{once:true});\n</script></body></html>"
    },
    {
      "id": "locale-composition",
      "title": "最小完整示例：i18n动态切换与资源清理",
      "language": "html",
      "preview": false,
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><script src=\"./dist/core/JquanUI@Core.js\"></script></head><body class=\"p-4\">\n<form id=\"booking\" class=\"mx-auto max-w-lg grid gap-4\"><nav class=\"flex gap-3\" aria-label=\"语言\"><button type=\"button\" data-locale-button=\"zh-CN\">中文</button><button type=\"button\" data-locale-button=\"en-US\">English</button></nav><label for=\"appointment\" data-i18n=\"booking.label\">预约时间</label><input id=\"appointment\" name=\"appointment\" type=\"datetime-local\" value=\"2026-11-24T09:15\"><output id=\"locale-status\" aria-live=\"polite\"></output></form>\n<script type=\"module\">\nconst i18n=await JquanUI.import('i18n',{install:false});\ni18n.registerMessages({'zh-CN':{booking:{label:'预约时间',apply:'提交预约'}},'en-US':{booking:{label:'Appointment',apply:'Book appointment'}}});\nawait i18n.init({locale:'zh-CN',persist:false,autoLoad:false});\nconst api=await JquanUI.import('dateTimePicker',{install:false});\nconst source=document.querySelector('#appointment'),status=document.querySelector('#locale-status');\nconst handle=api.mount(source,{locale:i18n.getLocale(),labels:{apply:i18n.t('booking.apply')},onChange:value=>{status.textContent=value;}});\nconst stop=i18n.on('change',({locale})=>handle.setLocale(locale,{apply:i18n.t('booking.apply')}));\nconst buttons=Array.from(document.querySelectorAll('[data-locale-button]'));\nconst switchLocale=event=>i18n.setLocale(event.currentTarget.dataset.localeButton).catch(error=>{status.textContent=error.message;});\nbuttons.forEach(button=>button.addEventListener('click',switchLocale));\nwindow.dateLocaleExample={handle,i18n,source};\naddEventListener('pagehide',()=>{stop();buttons.forEach(button=>button.removeEventListener('click',switchLocale));handle.destroy();},{once:true});\n</script></body></html>"
    },
    {
      "id": "bounded-minutes",
      "title": "最小完整示例：非步长边界与草稿提交",
      "language": "html",
      "preview": false,
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><script src=\"./dist/core/JquanUI@Core.js\"></script></head><body class=\"p-4\">\n<form id=\"window-form\" class=\"mx-auto max-w-lg grid gap-4\"><label for=\"window-time\">可预约时段：09:13–09:14</label><input id=\"window-time\" name=\"windowTime\" type=\"time\" value=\"09:13\"><p class=\"text-sm text-slate-600\">仅开放两分钟。方向键跳过禁用项，左右切换小时和分钟；按确定后才写入表单，Escape取消草稿。</p><output id=\"bound-status\" aria-live=\"polite\"></output></form>\n<script type=\"module\">\nconst api=await JquanUI.import('dateTimePicker',{install:false});\nconst source=document.querySelector('#window-time'),status=document.querySelector('#bound-status');let changes=0;\nconst handle=api.mount(source,{locale:'zh-CN',minuteStep:60,min:'09:13',max:'09:14',onChange:value=>{changes++;status.textContent='已提交：'+value;}});\nwindow.dateBoundExample={handle,source,get changes(){return changes;}};\naddEventListener('pagehide',()=>handle.destroy(),{once:true});\n</script></body></html>"
    }
  ],
  "schema": {
    "mount": {
      "signature": "api.mount(target, options)",
      "options": [
        [
          "target",
          "string | HTMLElement",
          "必填",
          "当前realm原生input；CSS/裸id，空串提前拒绝。"
        ],
        [
          "mode",
          "'date' | 'time' | 'datetime'",
          "由 input.type 推断，否则date",
          "datetime-local 对应datetime；显式选项优先。"
        ],
        [
          "placeholder / locale",
          "string",
          "按mode/locale自动占位 / en-US",
          "显式placeholder保持字面量；locale覆盖日期、星期与内置中英文文案，非法值挂载前RangeError。"
        ],
        [
          "minuteStep",
          "number",
          "5",
          "Number后向下取整并钳制1–60，NaN/0回退5；规则候选加受限小时合法区间端点，不要求API值为步长倍数。"
        ],
        [
          "clearable / disabled",
          "boolean",
          "true / source.disabled",
          "清空按钮与打开入口状态。"
        ],
        [
          "min / max",
          "string",
          "input属性，否则''",
          "同mode严格格式并归一；非法/倒置边界或初始值越界同步RangeError。datetime边界当天可选，选择时钳制继承时间。 1.5小时/分钟逐项禁用并补齐非步长边界候选，键盘跳过禁用项。"
        ],
        [
          "onChange / onOpen / onClose",
          "function | null",
          "null",
          "onChange(value,handle)；其余回调接收handle。"
        ],
        [
          "labels",
          "Partial<DateTimePickerLabels>",
          "{}",
          "12项可选非空白字符串覆盖，复制输入；未知键/非法值挂载前RangeError。"
        ]
      ],
      "returns": "handle；错误同步throw。mount/get返回同一存活句柄；get未找到null。同source重复mount保留原配置，同id不同source退休旧实例。 1.2无效mode/原生类型冲突/边界/非空初值抛RangeError，验证发生在源input隐藏和旧实例退休之前。"
    },
    "lifecycle": {
      "signature": "handle.setValue(value, emit?) / state() / destroy()",
      "options": [
        [
          "value",
          "Date | string | null | undefined",
          "必填",
          "有效Date或完整规范字符串；空/null/undefined清空。无效非空返回false，不写入或通知。"
        ],
        [
          "emit",
          "boolean",
          "true",
          "false仍同步源字段/草稿/显示，但不通知input/change/专属事件/onChange。"
        ]
      ],
      "returns": "state为{open,mode,value,draftValue}或null；value为源input字符串。setValue/clear成功true，退休/越界/回调重入使旧操作失效false；open/close只在实际状态切换成功时true，destroy首次true/退休false。false不表示已发生的写入或通知被回滚。 1.3 open先聚焦当前日期/小时项，close默认恢复入口；Tab离开/外部pointer关闭保留外部焦点。"
    },
    "locale": {
      "signature": "handle.setLocale(locale, labels?)",
      "options": [
        [
          "locale",
          "string",
          "必填",
          "Intl规范BCP47标签；不更改公历/周首/时区。"
        ],
        [
          "labels",
          "Partial<DateTimePickerLabels>",
          "保留现有覆盖",
          "新对象替换，{}重置；操作文案zh-*简体、其他非英语回英文。"
        ]
      ],
      "returns": "boolean；非法/退休false，成功true；回调重入可能false但不回滚已发生变化。保留值/草稿/浏览/焦点，不提交表单或通知。"
    }
  }
};
