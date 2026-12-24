// JquanUI component documentation: tagInput
export default {
  "id": "tagInput",
  "title": "TagInput",
  "chinese": "标签输入",
  "category": "表单输入",
  "version": "1.6.0",
  "file": "dist/components/tagInput.js",
  "api": "JquanUIComponents.tagInputApi",
  "summary": "面向标签、关键词、邮箱白名单、技能选择等场景的输入组件，支持最大数量控制、建议项、粘贴拆分、重复值处理。 可选 semantic 深浅主题和可更新的文本 labels，显式组合 i18n。",
  "install": "// Core 之后，在 module 或 async 函数中：\nconst component = await JquanUI.import('tagInput');\n// 手动脚本：加载后 JquanUI.use(JquanUIComponents.tagInput);",
  "declarative": "<input jq-tag-input\n  data-tag-max=\"5\"\n  data-tag-suggestions='[\"Vue\",\"React\",\"Svelte\",\"Dashboard\",\"Docs\"]'\n  data-tag-duplicates=\"false\"\n  placeholder=\"输入标签后按回车\">",
  "imperative": "const tagInput = JquanUIComponents.tagInputApi.mount('#demo-tags', {\n  maxTags: 5,\n  suggestions: ['Vue', 'React', 'Docs'],\n  maxTagsText: '最多保留 5 个标签',\n  duplicateText: '该标签已存在'\n});\n\ntagInput.add('Vue');\ntagInput.setTags(['Docs', 'Dashboard']);\ntagInput.remove('Docs');",
  "attrs": [
    [
      "`jq-tag-input`",
      "启用 TagInput"
    ],
    [
      "`data-tag-max`",
      "最大标签数量"
    ],
    [
      "`data-tag-suggestions`",
      "建议项 JSON 数组"
    ],
    [
      "`data-tag-duplicates`",
      "是否允许重复标签"
    ],
    [
      "`data-tag-suggest`",
      "是否显示建议面板"
    ],
    [
      "`data-tag-max-text`",
      "超出数量上限时的提示文案"
    ],
    [
      "`data-tag-duplicate-text`",
      "重复标签提示文案"
    ],
    [
      "`data-tag-invalid-text`",
      "校验失败提示文案"
    ]
  ],
  "methods": [
    [
      "`mount(target, options)`",
      "挂载返回稳定句柄或null，同source重复mount保首次配置；目标或父节点非法抛错。"
    ],
    [
      "`add / remove / clear`",
      "增删清空标签"
    ],
    [
      "`setTags(tags)`",
      "批量设置标签"
    ],
    [
      "`tags()`",
      "读取当前标签数组"
    ],
    [
      "`focus()`",
      "聚焦输入框"
    ],
    [
      "`get(target) / update(patch)`",
      "get返回同一存活句柄或null；update规范化合并、静默同步，返回同一句柄，退休/被回调替代null。"
    ],
    [
      "`setTags(tags, emit=true) / state()`",
      "setTags 返回 boolean；state 独立快照 {tags,maxTags,remaining,focused,expanded,activeSuggestion}，无上限 remaining=null、无高亮 activeSuggestion=null。"
    ],
    [
      "`destroy(target) / handle.destroy()`",
      "首次true、退休false；先退休解绑再移自有包装，条件恢复原hidden，保源值/data-count/id及业务位置。"
    ],
    [
      "`control()`",
      "返回存活代理 HTMLInputElement，退休 null；不要缓存代理跨销毁复用。"
    ],
    [
      "`refresh()`",
      "从当前源值静默重建标签并重绑祖先观察；boolean，退休/重入淘汰 false。清草稿/反馈/候选，不逐项validate。"
    ]
  ],
  "notes": [
    "建议面板仅在从隐藏变为可见时轻微淡入；输入更新、关闭、方向键和减弱动效均不等待动画。",
    "TypeScript 可从 jquanui/components/tagInput 导入 TagInputApi。JquanUI.import(组件名) 会推断该类型。",
    "很适合做搜索关键词、系统标签、邮件白名单、技能项、筛选条件 chips 等高频输入场景。",
    "1.0.1 的字符串目标优先使用现有 dom.query，再保留 document.getElementById 的裸 id 回退；query 缺失时原生回退，晚加载 DOM 后自动复用。非法 CSS 先抛 SyntaxError，不会继续 id 回退。直接元素参数只接受当前 realm 的 HTMLElement，之后还需通过组件自身类型检查；跨文档元素不支持，不等同于 dom.resolveElement。",
    "JquanUI.import 自动前置 DOM；手动脚本/旧 DOM 缺少 query 时维持原解析，requires 仍为空。依赖与状态不放入 Core。",
    "options：delimiter 默认逗号、maxTags 默认 0（不限）、allowDuplicates 默认 false、trim/suggest 默认 true、placeholder 默认 Add tag、suggestions 默认 []，可来自 data-tag-suggestions JSON 或 datalist。validate(tag,tags) 可返回 false/错误文本；onChange(tags,handle)、onMax(value,handle)、onInvalid(value,message,handle) 为可选回调。",
    "Enter 优先提交高亮候选，否则有值时 Enter/逗号提交当前文本；空输入 Backspace 删除末项。粘贴逗号/分号/换行批量加入；候选点击选择。源值以 delimiter 拼接，emit=true 派发 input/change 与 jquan:tag-input:change，detail 为 tags/instance。",
    "1.1：mount/get/update/回调使用同一原记录句柄；同source重复mount保配置，同id不同source退休旧实例并移其包装。句柄不再按id操作后来的记录。退休tags=[]、state/update=null，add/remove/clear/setTags/focus/destroy=false。get只按真实源节点或最近已挂载包装归属，不凭任意元素的同名id识别。DOM重复id的字符串解析仍可能歧义，推荐原节点/句柄。",
    "标签状态/源值先提交，然后input→change→jquan:tag-input:change→onChange(tags,handle)；detail.tags/state.tags/tags()均为独立数组，detail.instance稳定。每个通知边界核实例、操作序号及源值；监听器/回调destroy、重挂、update、新写或直接改source.value会抑制旧尾部，原布尔操作false，但已提交状态不回滚。一次正常粘贴仅聚合通知一次。",
    "validate必须同步，false或错误字符串拒绝；Promise不等待，不用于远程校验。validate/onMax/onInvalid同步重入后重新核身份/序号/源值，旧操作不提交标签、不覆盖新反馈；onChange重入也使原操作false。批量粘贴遇普通空值/重复/上限/校验拒绝可继续下一项，遇退休/新操作则立即停止剩余项且不发旧聚合通知，已添加项不事务回滚。",
    "add执行trim/空值/重复/上限/validate；remove删除所有同字符串项，未找到false。setTags只字符串转换、去重/截断，不逐项validate或trim；初始源值按delimiter拆分后始终trim。clear/setTags/静默update保原草稿输入行为，update规范化选项并静默同步源值；1.4 的 placeholder 和代理名称可随 update 刷新，见 labels 契约。maxTags建议非负整数，严格配置校验另排。",
    "挂载先核input/textarea及父节点，孤立无父节点在源修改前抛parent错误，带父节点的离屏视图可手动挂载；自动增强跳过已断开节点。源 aria-label 用作默认代理名称，1.4 可通过 labels.input/update 刷新；data-tag-max-text/data-tag-duplicate-text/data-tag-invalid-text现在实际参与初始选项读取，options优先，空属性回默认。1.3 初次与动态源 disabled/readOnly 状态同步见下文，代理自身禁用/只读不处理候选键盘。",
    "destroy先退休/清打开记录/解绑包装、代理及document pointerdown；若hidden仍等于组件写入的空属性才还原初始hidden属性，业务改写保留。随后blur包装内焦点、移自建包装；blur回调重挂的新记录不会被旧尾部删除。源元素一直留原位置，已移动/移除的源不追加回旧父，保最新源值/data-count/生成id；共享样式保留供复用，不恢复整页快照。",
    "Core移除子树清理绑定原句柄，旧cleanup不退休手动替代实例；手动视图须显式销毁原句柄。保持源节点在页面但永久卸载时先移jq-tag-input/data-jq-tag-input，防排队增强再挂。配置请import(\"tagInput\",{install:false})→mount，再按需use自动增强；DOM自动前置、requires及Core边界不变。完整schema/stable-lifecycle例、消费者类型与check:tag-input-lifecycle覆盖这些契约。",
    "1.2 候选交互：打开不自动高亮；无修饰 ArrowDown/ArrowUp 打开并循环，首次选首/末项。Enter 有高亮时选候选，否则有草稿提交原文；空草稿且无高亮的 Enter 保持原生默认。成功添加后清草稿并关闭，普通校验拒绝保留草稿和高亮。输入过滤清高亮；update 按值保留仍存在的候选，移除则清除。",
    "Escape 仅在候选打开时阻止默认和冒泡，关闭并保留草稿/输入焦点；关闭后的 Escape 可继续交父级。Tab/Shift+Tab 关闭而不阻止原生移动；Home/End、文本编辑、Alt/Ctrl/Meta/Shift 组合及已取消事件不拦截。未接 OverlayManager，父浮层捕获阶段的处理顺序不在此契约内。",
    "compositionstart 关闭候选；组合会话、isComposing 或 keyCode 229 期间不提交标签，也不拦截粘贴。compositionend 仅刷新过滤，后续明确 Enter 才提交。此处回归使用 CDP 键盘与合成 composition 事件，未认证所有操作系统输入法。",
    "代理 role=combobox、aria-autocomplete=list/haspopup=listbox、controls 关联唯一 listbox；expanded/activedescendant 随逻辑开关/高亮同步，option 使用唯一 id、aria-selected、tabindex=-1。关闭面板 hidden+inert，焦点始终在代理；主指针按下保持焦点、点击选择，高亮滚入最高 240px 的滚动候选面板。state.expanded/activeSuggestion 是逻辑快照，不是屏幕阅读器读出或布局可见性认证。",
    "control() 提供代理供聚焦/测试与业务组合，退休 null；不要删除内部节点或改写组件持有的 ARIA。标签键盘见 1.5 契约；共享浮层栈另排，主题/文案见 1.4 契约。最小闭环见 keyboard-candidates，回归 check:tag-input-keyboard；原 1.1 生命周期契约继续生效。",
    "1.3 原生状态以源 input/textarea 的原生有效 disabled 状态及自身 readOnly 为真源，没有新增 disabled/readonly options。初次挂载立即同步；修改属性或对应布尔特性后，由原生状态 MutationObserver 在微任务后同步；update({}) 立即同步。readonly=\"false\" 仍为原生 true，需 removeAttribute 或设置 readOnly=false。1.6 同时观察已绑定祖先 fieldset 的 disabled，表单/源值规则见下文；结构变化后显式 refresh 或 update 重绑。",
    "源 disabled 禁用代理和删除按钮；readOnly 保代理可聚焦/选中文本，禁止编辑/标签删除/候选/批量粘贴。两者均关闭候选、清高亮、同步代理原生属性及 aria-disabled/aria-readonly、控制容器 data-disabled/data-readonly。达到 maxTags 只禁用输入，删除按钮仍可用；解除源禁用不会绕过数量上限。状态同步保留草稿，不写源值、不发标签通知、不抢焦点；focus 仍是尝试返回，不承诺禁用时成功聚焦。",
    "用户 Enter/逗号/Backspace、粘贴、删除和候选点击立即核源状态，不等待观察器；同步 validate 回调把源改为禁用/只读时，本次用户新增及剩余粘贴立即停止且保草稿。程序 add/remove/clear/setTags 仍可用于填充只读/禁用字段，继续原校验/通知契约；这与原生脚本可设置 value 一致。源 name/value 负责 FormData，代理无 name；disabled 源不提交，readOnly 源仍提交。",
    "属性观察器在原实例 destroy/Core 清理时 disconnect，排队旧回调不会操作新 owner；禁用产生 blur 回调重挂时保留新实例。销毁保当前源 disabled/readOnly（组件从不回写这两项），并继续原 hidden/源位置/值恢复契约。完整 native-state 示例及 check:tag-input-native-state 覆盖原生字段、四入口、重入和卸载。",
    "1.4 语义主题：在任何 Core/Full/Components/TagInput 求值之前设置 componentPresets:{ui:\"semantic\"}，并配置 theme.semantic 的 surface/surface-muted/text/text-muted/border/accent/focus 七角色 light/dark 值；复用现有 CSS 变量，不新建主题服务。默认及 ui:\"legacy\" 继续旧颜色。预设只在组件脚本求值时读取，不支持运行时切换模式；已选 semantic 后，html 或局部容器 .dark/.light、系统主题、JquanUI.setTheme 的角色更新无需重挂。面板在原包装内，继承局部主题；color-mix 需浏览器支持，阴影保持固定，数量上限强调色在 semantic 下用 accent。",
    "labels 只接收 input/suggestions/remove/count/countLimited 五个字符串字段。默认 input=\"\"（回退当前源 aria-label，再回退 placeholder）、suggestions=\"{{label}} suggestions\"、remove=\"Remove {{tag}}\"、count=\"{{count}} tag(s)\"、countLimited=\"{{count}} / {{max}}\"。label/tag/count/max 分别只在候选名/删除名/计数上下文替换；未知占位符原样保留，所有文本通过 textContent 或属性赋值，不执行 HTML。源 aria-labelledby/关联 label 不在此名称解析内，建议显式 aria-label 或 labels.input。",
    "mount 复制 labels，update({labels:{...}}) 按字段合并原 labels；input 可用空字符串恢复回退，其他字段须非空白字符串。未知字段、非对象/数组/null、非字符串或非法空值抛 RangeError；初始非法 labels 在源修改前拒绝，更新非法项不提交 UI/选项。运行时 update 同时刷新 placeholder、代理/候选名称、已有标签删除名称及计数，并保草稿、选区、焦点和候选高亮值；不会发标签通知。无需 setLocale 新方法。",
    "i18n 由应用显式 import、注册并 init；on(\"change\", syncLabels) 中用 i18n.t 的结果调用 handle.update({placeholder,labels,maxTagsText,duplicateText,invalidText})，卸载先解除订阅再销毁原句柄。不自动导入或监听 i18n，不修改 tags/suggestions 的业务值；i18n.t 未传参数会保留 {{tag}} 等模板，交 TagInput 最后插值。已有反馈字符串不追溯重译（包括 validate 自定义错误）；下次拒绝使用新三项提示选项。完整 theme-i18n HTML、类型和 check:tag-input-theme-labels 覆盖这些组合。",
    "1.5 标签键盘：代理光标位于起点且无选区时，无修饰 ArrowLeft 进入末个标签的删除按钮，草稿保留；其他文本位置/选区仍走原生编辑。标签按钮上 ArrowLeft/Right 按 DOM 顺序移动，Home/End 到首/末标签，末项 ArrowRight 或 Escape 返回可用代理；这些移动关闭候选且不清草稿。若数量已满导致代理禁用，末项 ArrowRight/Escape 保持焦点且不消费按键。Tab/Shift+Tab 保原生顺序，全部标签删除按钮仍为原生 Tab 目标，没有新增 roving tabindex 或 listbox 标签选择状态。",
    "标签按钮的 Delete/Backspace 删除该值并通知一次，Enter/Space 仍由原生 button click 激活；沿用 remove(value) 删除全部同字符串重复项的语义。删除后优先新位置的下一项，否则上一项，全部删除回代理且候选关闭。输入框空草稿 Backspace 继续删除末项并保留输入焦点，现在阻止这次已处理按键的默认行为。被处理的标签 Escape 阻止默认及冒泡；随后关闭代理上的 Escape 可到父级，父浮层捕获阶段仍不在此契约内。",
    "render/update/add/setTags/clear 重绘若移除了本组件正在聚焦的标签按钮，只在焦点落到 body、实例和源值仍有效、包装已连接且源可编辑时恢复：仍存在的值按原重复出现序号匹配（超过剩余数量则取该值末项），值已移除时按原索引就近，再回代理。不会抢业务回调已移到外部的焦点；源禁用/只读或离屏不恢复。聚焦回调重挂/新操作使旧尾部失效，沿用旧布尔 false/null 契约；恢复触发的 focusin 内再次 update 不会嵌套恢复，避免递归触发，新操作提交后焦点可留在 body。focusin 若直接重写源 value（包括恢复删除前的旧值），也会抑制旧通知并保留业务写入，内部已提交标签不回滚。focused 表示包装内输入或标签按钮的聚焦状态。",
    "标签键盘同样忽略已取消事件、Alt/Ctrl/Meta/Shift 组合、IME 会话/isComposing/229；源原生有效 disabled/readOnly 即时阻断删除/导航，达到 maxTags 仍允许删除已有标签。按钮 focus-visible 使用 accent 轮廓，保留纯文本删除名称。导航按 DOM 顺序，不按换行视觉行计算；未新增完整屏幕阅读器或 RTL 视觉导航认证。完整 chip-keyboard 与 check:tag-input-chips 覆盖原生点击/按键、焦点、回调重入及 Core 卸载。",
    "1.6 handle.refresh(): boolean 从 source.value 重新读取，按 delimiter 拆分并始终 trim，再按 allowDuplicates 去重/maxTags 截断，静默规范化写回当前值及 data-count；不改变 defaultValue、不逐项 validate、不派 input/change/专属事件/onChange。普通显式 refresh 清草稿/反馈/组合状态/高亮并关候选，返回原实例同步成功 true；退休或聚焦回调等新操作淘汰 false，已提交状态不事务回滚。disabled/readOnly 下仍允许程序刷新。",
    "源 input/change 事件在值不同于当前标签序列化结果时自动走同一静默采纳；组件自身派发的同值事件不会回环或重复通知，同值业务事件不清草稿。业务嵌套改 source.value 再派 input/change 会采纳新值并淘汰旧通知尾部。仅 source.value= 不自动轮询，须 refresh() 或显式派上述事件；不自动监听 value/defaultValue 属性或 textarea 文本变化。刷新采用初始解析规则（即便 trim:false 也 trim），与 setTags 不逐项 trim/validate 的历史语义不同。",
    "连接页面的原生 form reset 在 document 捕获阶段按当时 source.form 匹配（支持 form=\"id\" 与动态换表单）；每次 reset 在下一轮定时任务读取默认动作后的实际 source.value，待同步取消监听结束。同步 preventDefault 的 reset 不改变标签/草稿，不派标签通知；原生 disabled 字段也参与 reset 但仍不进 FormData。后续一致的组件写入优先于旧 reset，reset 回调内较早 API 写入若被原生默认动作覆盖则采纳真实源值；reset 之后收到代理 input 的新草稿保留。后续取消的 reset 不取消前一次已生效任务。",
    "有效禁用通过源 matches(\":disabled\") 判断，保原生 fieldset/嵌套禁用/首 legend 豁免；初次与 refresh/update 绑定源自身 disabled/readonly 及当前祖先 fieldset disabled，微任务更新代理/按钮/ARIA，用户按键和点击即时查有效状态。fieldset/legend 结构或源父层变化不全局观察，须 refresh/update 重绑；不自动搬动包装，业务移动源时同时管理视图位置。仅改变 fieldset 禁用不清草稿/写源值/发标签通知。",
    "destroy/Core 清理解除源事件、document reset 及原状态/指针监听，取消所有待执行 reset 任务并断观察器；旧任务不刷新退休或后来同 id 实例。若在 reset 事件监听中销毁/重挂，建议在原生默认动作之后挂载，或由新句柄在动作后 refresh；原实例任务不会代替新实例同步。离屏 form 的 reset 不经过 document，需显式 refresh。组件不截获原生 reset()、不建立源 value 轮询或新的约束校验代理。完整 native-form、类型和 check:tag-input-form 覆盖这些边界。"
  ],
  "kind": "ui",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<input jq-tag-input\n  data-tag-max=\"5\"\n  data-tag-suggestions='[\"Vue\",\"React\",\"Svelte\",\"Dashboard\",\"Docs\"]'\n  data-tag-duplicates=\"false\"\n  placeholder=\"输入标签后按回车\">",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const tagInput = JquanUIComponents.tagInputApi.mount('#demo-tags', {\n  maxTags: 5,\n  suggestions: ['Vue', 'React', 'Docs'],\n  maxTagsText: '最多保留 5 个标签',\n  duplicateText: '该标签已存在'\n});\n\ntagInput.add('Vue');\ntagInput.setTags(['Docs', 'Dashboard']);\ntagInput.remove('Docs');",
      "preview": false
    },
    {
      "id": "import-lifecycle",
      "title": "按需导入、参数化挂载与卸载",
      "language": "html",
      "code": "<input id=\"input-root\" value=\"Docs\" class=\"text-md\">\n<script src=\"./dist/core/JquanUI@Core.js\"></script>\n<script type=\"module\">\n  const component = await JquanUI.import('tagInput');\n  const handle = component.mount('#input-root', { maxTags: 5, suggestions: ['Docs', 'Review'], validate: tag => tag.length <= 20 });\n  handle.add('Review');\n  window.addEventListener('pagehide', () => handle.destroy(), { once: true });\n</script>",
      "preview": false
    },
    {
      "id": "stable-lifecycle",
      "title": "完整示例：标签提交、稳定句柄与重挂隔离",
      "language": "html",
      "preview": false,
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><script src=\"./dist/core/JquanUI@Core.js\"></script></head><body class=\"p-6\">\n<main class=\"mx-auto max-w-lg grid gap-4\"><h1 class=\"text-xl font-bold\">项目标签</h1><section id=\"tag-view\"><input id=\"tags\" value=\"Docs\" aria-label=\"项目标签\" data-tag-max-text=\"最多五项\" data-tag-duplicate-text=\"标签已存在\" data-tag-invalid-text=\"标签过长\"></section><button id=\"recreate\" type=\"button\" class=\"px-4 py-2 border border-slate-300 rounded-lg\">重新挂载</button><output id=\"status\" aria-live=\"polite\"></output></main>\n<script type=\"module\">\nconst api=await JquanUI.import('tagInput',{install:false}),source=document.querySelector('#tags'),view=document.querySelector('#tag-view'),button=document.querySelector('#recreate'),status=document.querySelector('#status');\nconst options={maxTags:5,placeholder:'输入标签后按回车',suggestions:['Docs','Review','Design'],validate:tag=>tag.length<=20,onChange:tags=>{status.textContent='标签：'+tags.join('、');}};\nlet handle=api.mount(source,options);if(!handle)throw Error('标签输入器已被回调替换');\nconst recreate=()=>{const old=handle;old.destroy();const next=api.mount(source,options);if(!next)return;handle=next;const isolated=!old.add('Old')&&!old.destroy()&&api.get(source)===handle;window.tagExample.isolated=isolated;status.textContent='旧句柄隔离：'+isolated;};\nbutton.addEventListener('click',recreate);window.tagExample={source,view,get handle(){return handle;}};\naddEventListener('pagehide',()=>{button.removeEventListener('click',recreate);view.remove();handle.destroy();},{once:true});\n</script></body></html>"
    },
    {
      "id": "keyboard-candidates",
      "title": "完整示例：键盘候选、输入法与原生 Tab",
      "language": "html",
      "preview": false,
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><script src=\"./dist/core/JquanUI@Core.js\"></script></head><body class=\"p-6\">\n<main class=\"mx-auto max-w-lg grid gap-4\"><h1 class=\"text-xl font-bold\">选择项目标签</h1><p id=\"hint\" class=\"text-sm text-slate-600\">输入 Re，按方向键选择，再按 Enter；Escape 保留草稿，Tab 移到下一项。</p><section id=\"tag-view\"><input id=\"tags\" value=\"Docs\" aria-label=\"项目标签\"></section><button id=\"next\" type=\"button\" class=\"px-4 py-2 border border-slate-300 rounded-lg\">下一步</button><output id=\"status\" aria-live=\"polite\">标签：Docs</output></main>\n<script type=\"module\">\nconst api=await JquanUI.import('tagInput',{install:false}),source=document.querySelector('#tags'),view=document.querySelector('#tag-view'),status=document.querySelector('#status');\nconst handle=api.mount(source,{maxTags:5,placeholder:'输入标签或选择候选',suggestions:['Docs','Review','Remote'],onChange:tags=>{status.textContent='标签：'+tags.join('、');}});\nif(!handle)throw Error('标签输入器已被替换');\nhandle.control().setAttribute('aria-describedby','hint');\nwindow.tagKeyboard={source,view,handle};\naddEventListener('pagehide',()=>{handle.destroy();view.remove();},{once:true});\n</script></body></html>"
    },
    {
      "id": "native-state",
      "title": "完整示例：原生禁用、只读与表单值",
      "language": "html",
      "preview": false,
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><script src=\"./dist/core/JquanUI@Core.js\"></script></head><body class=\"p-6\">\n<main class=\"mx-auto max-w-lg grid gap-4\"><h1 class=\"text-xl font-bold\">项目标签状态</h1><p class=\"text-sm text-slate-600\">只读时可选中文本；禁用时跳过输入。状态切换保留草稿，源字段负责表单值。</p><form id=\"tag-form\"><input id=\"tags\" name=\"tags\" value=\"Docs\" aria-label=\"项目标签\"></form><div class=\"flex flex-wrap gap-2\"><button id=\"toggle-disabled\" type=\"button\" class=\"px-4 py-2 border border-slate-300 rounded-lg\">切换禁用</button><button id=\"toggle-readonly\" type=\"button\" class=\"px-4 py-2 border border-slate-300 rounded-lg\">切换只读</button></div><output id=\"status\" aria-live=\"polite\">已就绪</output></main>\n<script type=\"module\">\nconst api=await JquanUI.import('tagInput',{install:false}),source=document.querySelector('#tags'),form=document.querySelector('#tag-form'),status=document.querySelector('#status'),disabledButton=document.querySelector('#toggle-disabled'),readonlyButton=document.querySelector('#toggle-readonly');\nconst handle=api.mount(source,{maxTags:5,suggestions:['Review','Remote'],onChange:tags=>{status.textContent='标签：'+tags.join('、');}});if(!handle)throw Error('标签输入器已被替换');\nconst toggleDisabled=()=>{source.disabled=!source.disabled;status.textContent='禁用：'+source.disabled;},toggleReadonly=()=>{source.readOnly=!source.readOnly;status.textContent='只读：'+source.readOnly;};\ndisabledButton.addEventListener('click',toggleDisabled);readonlyButton.addEventListener('click',toggleReadonly);\nwindow.tagNative={source,form,handle};\naddEventListener('pagehide',()=>{disabledButton.removeEventListener('click',toggleDisabled);readonlyButton.removeEventListener('click',toggleReadonly);handle.destroy();form.remove();},{once:true});\n</script></body></html>"
    },
    {
      "id": "theme-i18n",
      "title": "完整示例：语义深浅主题与 i18n 文案闭环",
      "language": "html",
      "preview": false,
      "code": "<!doctype html>\n<html class=\"light\" lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n<script>window.JQUAN_CONFIG={componentPresets:{ui:'semantic'},theme:{semantic:{\"surface\":{\"light\":\"white\",\"dark\":\"slate-900\"},\"surface-muted\":{\"light\":\"slate-50\",\"dark\":\"slate-800\"},\"text\":{\"light\":\"slate-700\",\"dark\":\"slate-100\"},\"text-muted\":{\"light\":\"slate-500\",\"dark\":\"slate-400\"},\"border\":{\"light\":\"slate-200\",\"dark\":\"slate-700\"},\"accent\":{\"light\":\"blue-600\",\"dark\":\"blue-400\"},\"focus\":{\"light\":\"blue-200\",\"dark\":\"blue-500\"}}}};</script>\n<script src=\"./dist/core/JquanUI@Core.js\"></script></head><body class=\"p-6 bg-surface text-text\">\n<main class=\"mx-auto max-w-lg grid gap-4\"><h1 class=\"text-xl font-bold\" data-i18n=\"tag.title\">项目技能</h1><p class=\"text-sm text-text-muted\" data-i18n=\"tag.hint\">切换语言不会翻译标签值；切换主题保留草稿。</p><section id=\"tag-view\"><input id=\"tags\" value=\"Docs\"></section><div class=\"flex flex-wrap gap-2\"><button id=\"theme\" type=\"button\" class=\"px-4 py-2 border border-border rounded-lg\" data-i18n=\"tag.theme\">切换明暗</button><button id=\"locale\" type=\"button\" class=\"px-4 py-2 border border-border rounded-lg\" data-i18n=\"tag.language\">Switch language</button></div><output id=\"status\" aria-live=\"polite\">Docs</output></main>\n<script type=\"module\">\nconst [api,i18n]=await JquanUI.import(['tagInput','i18n'],{install:false});\ni18n.registerMessages({'zh-CN':{tag:{title:'项目技能',hint:'切换语言不会翻译标签值；切换主题保留草稿。',theme:'切换明暗',language:'English',input:'项目技能',placeholder:'输入技能',suggestions:'{{label}}候选',remove:'删除 {{tag}}',count:'已选 {{count}} 项',limited:'{{count}} / {{max}} 项',max:'标签已满',duplicate:'标签已存在',invalid:'标签无效'}},'en-US':{tag:{title:'Project skills',hint:'Language changes labels; your tag values stay intact.',theme:'Toggle theme',language:'中文',input:'Project skills',placeholder:'Enter skills',suggestions:'{{label}} choices',remove:'Remove {{tag}}',count:'{{count}} tags',limited:'{{count}} of {{max}}',max:'Maximum tags reached.',duplicate:'Duplicate tag.',invalid:'Invalid tag.'}}});\nawait i18n.init({locale:'zh-CN',fallbackLocale:'en-US',availableLocales:['zh-CN','en-US'],detectOrder:['default'],persist:false,autoObserve:false});\nconst source=document.querySelector('#tags'),view=document.querySelector('#tag-view'),status=document.querySelector('#status'),themeButton=document.querySelector('#theme'),localeButton=document.querySelector('#locale');\nconst options=()=>({placeholder:i18n.t('tag.placeholder'),labels:{input:i18n.t('tag.input'),suggestions:i18n.t('tag.suggestions'),remove:i18n.t('tag.remove'),count:i18n.t('tag.count'),countLimited:i18n.t('tag.limited')},maxTagsText:i18n.t('tag.max'),duplicateText:i18n.t('tag.duplicate'),invalidText:i18n.t('tag.invalid')});\nconst handle=api.mount(source,{...options(),maxTags:5,suggestions:['Review','Remote'],onChange:tags=>{status.textContent=tags.join('、');}});if(!handle)throw Error('TagInput replaced');\nconst off=i18n.on('change',()=>handle.update(options()));\nconst toggleTheme=()=>{const dark=document.documentElement.classList.toggle('dark');document.documentElement.classList.toggle('light',!dark);};\nconst toggleLocale=()=>i18n.setLocale(i18n.getLocale()==='zh-CN'?'en-US':'zh-CN').catch(console.error);\nthemeButton.addEventListener('click',toggleTheme);localeButton.addEventListener('click',toggleLocale);\nwindow.tagTheme={source,view,handle,i18n};\naddEventListener('pagehide',()=>{off();themeButton.removeEventListener('click',toggleTheme);localeButton.removeEventListener('click',toggleLocale);handle.destroy();view.remove();},{once:true});\n</script></body></html>"
    },
    {
      "id": "chip-keyboard",
      "title": "完整示例：标签键盘、删除焦点与重绘",
      "language": "html",
      "preview": false,
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><script src=\"./dist/core/JquanUI@Core.js\"></script></head><body class=\"p-6\">\n<main class=\"mx-auto max-w-lg grid gap-4\"><h1 class=\"text-xl font-bold\">项目标签键盘</h1><p id=\"chip-help\" class=\"text-sm text-slate-600\">输入框起点按 ← 进入标签；← / →、Home / End 移动，Delete 删除，Escape 返回。Tab 保持原生顺序。</p><section id=\"tag-view\"><input id=\"tags\" value=\"Docs,Review,Design\" aria-label=\"项目标签\"></section><button id=\"reset\" type=\"button\" class=\"px-4 py-2 border border-slate-300 rounded-lg\">恢复示例标签</button><output id=\"status\" aria-live=\"polite\">Docs、Review、Design</output></main>\n<script type=\"module\">\nconst api=await JquanUI.import('tagInput',{install:false}),source=document.querySelector('#tags'),view=document.querySelector('#tag-view'),resetButton=document.querySelector('#reset'),status=document.querySelector('#status');\nconst handle=api.mount(source,{maxTags:4,suggestions:['Draft'],labels:{remove:'删除 {{tag}}',countLimited:'{{count}} / {{max}} 项'},onChange:tags=>{status.textContent=tags.join('、')||'暂无标签';}});if(!handle)throw Error('TagInput replaced');\nhandle.control().setAttribute('aria-describedby','chip-help');\nconst reset=()=>handle.setTags(['Docs','Review','Design']);resetButton.addEventListener('click',reset);\nwindow.tagChips={source,view,handle};\naddEventListener('pagehide',()=>{resetButton.removeEventListener('click',reset);handle.destroy();view.remove();},{once:true});\n</script></body></html>"
    },
    {
      "id": "native-form",
      "title": "完整示例：源值采纳、原生重置与 fieldset",
      "language": "html",
      "preview": false,
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><script src=\"./dist/core/JquanUI@Core.js\"></script></head><body class=\"p-6\">\n<main class=\"mx-auto max-w-lg grid gap-4\"><h1 class=\"text-xl font-bold\">标签与原生表单</h1><p class=\"text-sm text-slate-600\">外部赋值后刷新；原生重置还原默认标签。禁用分组时字段不提交。</p><form id=\"tag-form\" class=\"grid gap-4\"><fieldset id=\"group\" class=\"p-4 border border-slate-300 rounded-lg disabled:opacity-50\"><legend>项目标签</legend><div id=\"tag-view\"><input id=\"tags\" name=\"tags\" value=\"Docs\" aria-label=\"项目标签\"></div></fieldset><div class=\"flex flex-wrap gap-2\"><button id=\"load\" type=\"button\" class=\"px-4 py-2 border border-slate-300 rounded-lg\">外部赋值</button><button id=\"native-reset\" type=\"reset\" class=\"px-4 py-2 border border-slate-300 rounded-lg\">原生重置</button><button id=\"disable\" type=\"button\" class=\"px-4 py-2 border border-slate-300 rounded-lg\">切换禁用分组</button></div></form><output id=\"status\" aria-live=\"polite\"></output></main>\n<script type=\"module\">\nconst api=await JquanUI.import('tagInput',{install:false}),source=document.querySelector('#tags'),form=document.querySelector('#tag-form'),group=document.querySelector('#group'),status=document.querySelector('#status'),loadButton=document.querySelector('#load'),disableButton=document.querySelector('#disable');\nconst show=tags=>{status.textContent='标签：'+tags.join('、')+'；表单：'+(new FormData(form).get('tags')??'不提交');};\nconst handle=api.mount(source,{maxTags:4,suggestions:['Review','Design'],labels:{remove:'删除 {{tag}}'},onChange:show});if(!handle)throw Error('TagInput replaced');show(handle.tags());\nconst load=()=>{source.value='Review,Design';if(handle.refresh())show(handle.tags());},toggleDisabled=()=>{group.disabled=!group.disabled;show(handle.tags());};\nlet statusTimer;const afterReset=()=>{clearTimeout(statusTimer);statusTimer=setTimeout(()=>show(handle.tags()),0);};\nloadButton.addEventListener('click',load);disableButton.addEventListener('click',toggleDisabled);form.addEventListener('reset',afterReset);\nwindow.tagForm={source,form,group,handle};\naddEventListener('pagehide',()=>{clearTimeout(statusTimer);loadButton.removeEventListener('click',load);disableButton.removeEventListener('click',toggleDisabled);form.removeEventListener('reset',afterReset);handle.destroy();form.remove();},{once:true});\n</script></body></html>"
    }
  ],
  "schema": {
    "mount": {
      "signature": "tagInputApi.mount(target, options?)",
      "options": [
        [
          "target",
          "string | HTMLInputElement | HTMLTextAreaElement",
          "必填",
          "CSS/裸id/当前realm源，有父节点；非法CSS抛SyntaxError、无效源/父节点抛Error。"
        ],
        [
          "delimiter",
          "string",
          ",",
          "初始拆分及源值序列化；代理提交/粘贴分隔规则不随之变化。"
        ],
        [
          "maxTags / allowDuplicates",
          "number / boolean",
          "0 / false",
          "数量上限（0不限）/允许重复。"
        ],
        [
          "trim / suggest",
          "boolean",
          "true / true",
          "add/粘贴去空白、显示本地候选。"
        ],
        [
          "placeholder / suggestions",
          "string / (string | number)[]",
          "Add tag / []",
          "候选可来自JSON/datalist；纯本地，不自动请求。"
        ],
        [
          "maxTagsText / duplicateText / invalidText",
          "string",
          "Maximum tags reached. / Duplicate tag ignored. / Invalid tag.",
          "提示文本，初始可从对应data-tag-*属性读。"
        ],
        [
          "validate",
          "(tag,tags)=>boolean|string|void | null",
          "null",
          "同步校验；false/字符串拒绝。"
        ],
        [
          "onChange / onMax / onInvalid",
          "function | null",
          "null",
          "签名见notes；回调/事件均使用稳定原实例句柄。"
        ],
        [
          "labels",
          "TagInputLabels",
          "见 notes 五字段默认值",
          "纯字符串模板；input 允许空，其余非空，非法 RangeError。"
        ]
      ],
      "returns": "稳定TagInputHandle或null；同source复用，同id新source替换旧owner。创建时回调退休/替换可null；校验/通知被取代的布尔操作false。"
    },
    "lifecycle": {
      "signature": "handle.add/remove/clear/setTags/focus; handle.control/tags/state/update/destroy",
      "options": [
        [
          "setTags emit",
          "boolean",
          "true",
          "false静默，仍同步源值；不逐项validate/trim。"
        ],
        [
          "patch",
          "TagInputOptions",
          "{}",
          "update规范化/静默同步，labels按字段合并；刷新placeholder/代理及候选名称、删除名称和计数。"
        ]
      ],
      "returns": "变更/聚焦尝试boolean，focus true不保证禁用控件能聚焦；tags数组副本，state快照或null，update稳定句柄或null；destroy首次true。退休tags[]、state/update null、其他false。 control()为代理或null；state额外含expanded:boolean、activeSuggestion:string|null。"
    },
    "nativeState": {
      "signature": "source.disabled/readOnly / fieldset.disabled; handle.refresh() / update({})",
      "options": [
        [
          "disabled",
          "boolean",
          "原生 :disabled 有效值",
          "含祖先 fieldset 与首 legend 豁免；属性微任务同步，refresh/update重新绑定祖先。"
        ],
        [
          "readOnly",
          "boolean",
          "源自身当前值",
          "代理保可聚焦但不允许用户更改，删除/候选关闭。"
        ]
      ],
      "returns": "设置原生属性不返回句柄；update仍为同一句柄或null。程序标签API不被源禁用/只读阻断。"
    },
    "labels": {
      "signature": "handle.update({placeholder?, labels?, maxTagsText?, duplicateText?, invalidText?})",
      "options": [
        [
          "labels.input",
          "string",
          "空字符串",
          "优先于源 aria-label/placeholder；空字符串恢复回退。"
        ],
        [
          "labels.suggestions",
          "string",
          "{{label}} suggestions",
          "候选 listbox 名称；label 为代理名称。"
        ],
        [
          "labels.remove",
          "string",
          "Remove {{tag}}",
          "删除按钮可访问名称，tag 为原标签值。"
        ],
        [
          "labels.count / countLimited",
          "string",
          "{{count}} tag(s) / {{count}} / {{max}}",
          "无上限/有上限计数模板，count/max 是标签数/上限。"
        ]
      ],
      "returns": "沿用稳定句柄或null；非法labels抛RangeError且不更新UI。不是内置语言资源/翻译或HTML渲染接口。"
    },
    "chipKeyboard": {
      "signature": "代理 ArrowLeft（起点无选区）；标签 ArrowLeft/Right/Home/End/Delete/Backspace/Escape",
      "options": [
        [
          "输入边界",
          "collapsed selection at 0",
          "保原生文本编辑",
          "有标签且可聚焦时进末项，否则不拦。"
        ],
        [
          "标签导航",
          "DOM 顺序",
          "原生 Tab 顺序保持",
          "Home/End首末，末项Right/Escape回可用代理并关候选。"
        ],
        [
          "删除",
          "value-based",
          "删除全部同值项",
          "下一项→上一项→输入框，通知/重入契约不变。"
        ]
      ],
      "returns": "键盘没有新增公共返回/API；只有处理成功的导航/删除阻止默认，Escape返回代理时停止冒泡。重绘仅恢复自身丢失的焦点。"
    },
    "form": {
      "signature": "handle.refresh(); source.dispatchEvent(input/change); form.reset()",
      "options": [
        [
          "refresh",
          "() => boolean",
          "显式调用",
          "按初始拆分/trim/去重/截断采纳当前源值，不validate/不通知，清草稿/反馈/候选。"
        ],
        [
          "input/change",
          "源原生事件",
          "值不同才采纳",
          "组件自身同值事件忽略，无回环；直接value赋值须事件或refresh。"
        ],
        [
          "reset",
          "原生表单事件",
          "下一任务同步",
          "按source.form匹配，取消不采纳；保较新一致写入和input新草稿。"
        ]
      ],
      "returns": "refresh 同步boolean，退休false；reset为异步状态同步，无新Promise/专属通知。销毁释放监听/观察器/待执行任务。"
    }
  }
};
