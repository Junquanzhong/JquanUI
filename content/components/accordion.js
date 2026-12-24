// JquanUI component documentation: accordion
export default {
  "id": "accordion",
  "title": "Accordion",
  "chinese": "折叠面板",
  "category": "基础交互",
  "version": "2.1.4",
  "file": "dist/components/accordion.js",
  "api": "JquanUIComponents.accordionApi",
  "summary": "支持单开、多开、批量展开/收起和状态读取，适合 FAQ、设置分组、侧栏区块。",
  "install": "const api=await JquanUI.import('accordion'); // 自动增强声明节点",
  "declarative": "<section jq-accordion id=\"demo-accordion\">\n  <article jq-accordion-item>\n    <button jq-accordion-trigger>基础配置</button>\n    <div jq-accordion-panel>这里放组件说明或表单。</div>\n  </article>\n</section>",
  "imperative": "const handle = JquanUIComponents.accordionApi.mount('#demo-accordion', {\n  multiple: true,\n  defaultOpen: [0]\n});\n\nhandle.open(1);\nhandle.closeAll();",
  "attrs": [
    [
      "`jq-accordion`",
      "根节点"
    ],
    [
      "`jq-accordion-item`",
      "单个条目"
    ],
    [
      "`jq-accordion-trigger`",
      "触发器"
    ],
    [
      "`jq-accordion-panel`",
      "内容面板"
    ],
    [
      "`data-multiple` / `data-collapsible`",
      "是否允许多开、是否允许全部收起"
    ],
    [
      "`data-default-open`",
      "默认展开的索引或条目标识，多个值用逗号分隔"
    ],
    [
      "`data-duration` / `data-keyboard`",
      "动画时长（毫秒）与是否启用键盘导航"
    ]
  ],
  "methods": [
    [
      "`mount(target, options)`",
      "挂载实例"
    ],
    [
      "`open / close / toggle`",
      "控制单项"
    ],
    [
      "`openAll / closeAll`",
      "批量控制"
    ],
    [
      "`getState(target)`",
      "读取当前展开状态"
    ],
    [
      "`update(target, options)`",
      "更新实例配置"
    ],
    [
      "`destroy(target)`",
      "销毁实例并解绑事件"
    ]
  ],
  "events": [
    [
      "`jquan:accordion:change`",
      "展开状态变化时触发，`event.detail` 包含当前状态"
    ]
  ],
  "notes": [
    "适合文档目录、参数分组、后台配置面板。",
    "2.1命令式配置使用await JquanUI.import(\"accordion\",{install:false})→api.mount(root,options)，再按需JquanUI.use(JquanUIComponents.accordion)。同一root重复mount返回同一存活句柄且不合并新配置，update返回同一句柄；自动增强复用手动实例。根节点只接受当前realm HTMLElement，字符串mount为document.querySelector；未找到或无有效条目返回null，非法CSS仍抛SyntaxError。",
    "句柄绑定原实例记录，不再按id访问后来的记录。destroy首次true、退休false；退休state/element/update为null，其余操作false。同id不同root有效挂载退休旧记录并解绑监听，旧句柄/旧行为清理不会影响新实例；无效新结构不退休原owner。全局API的字符串先按实例id查，再按CSS/子节点匹配；嵌套节点归最近的jq-accordion根。",
    "open/close/toggle/openAll/closeAll返回boolean，找不到、禁用或约束不允许为false；请求状态本已满足可返回true且不通知。提交先更新面板、ARIA和inert，再调用onChange(state,handle)，最后派发jquan:accordion:change，detail={state,instance}；两处使用同一存活句柄。回调或事件中销毁/重挂/update/发起新操作会淘汰旧尾部，旧操作返回false，已提交变化不会事务回滚。状态openIndexes为独立新数组。",
    "打开禁用项先拒绝，不会关闭当前项。禁用由data-disabled=true、原生disabled/:disabled或aria-disabled=true读取；结构初始化会同步原生disabled及data-disabled标记，重新启用需同时清掉两处。单开切换可关闭后来被业务禁用的已开旧项，保证新操作后仍单开；closeAll在可折叠时也会收起这些旧项。openAll在单开模式选第一个启用项，多开模式打开所有启用项；全禁用openAll为false。",
    "保留原初始策略：defaultOpen、data-open=true、已有aria-expanded=true共同候选，单开仅首个；没有合法候选时默认展开第一个启用项，即使collapsible=true也如此。全部禁用则不展开。collapsible=false禁止关闭最后一个已开项和closeAll。update合并选项、重新收集当前结构/初始候选并重绑监听，无有效条目则退休实例返回null；不是无损保状态的局部patch。",
    "只收集属于当前jq-accordion根的有效item/trigger/panel，嵌套Accordion可独立mount且事件不误触父项；无效条目不占最终索引。键盘上下循环及Home/End只选启用触发器，Enter/Space切换一次；keyboard=false取消增强键盘监听，原生button行为保留。已取消/IME/Alt/Ctrl/Meta组合键不接管。非button触发器补tabindex=0；推荐button自带名称。关闭面板增加inert，隐藏链接不进入Tab顺序。",
    "destroy只退休实例和解绑监听，保留最终DOM/生成id/ARIA/inert/样式，不还原首次快照、不删根、不发onChange；局部卸载移除根后销毁原句柄，Core自动清理也绑定原句柄。",
    "无新依赖，Core保持CSS职责。精确消费者类型已补AccordionOptions/State/Handle/Api；完整stable-lifecycle示例及npm run check:accordion-lifecycle验证稳定句柄、通知重入、禁用与嵌套键盘。",
    "全局api.destroy(target)的字符串沿用裸实例id查找（不是CSS选择器）；CSS定位先取得root再传节点，或直接调用保存的handle.destroy()。其他全局状态/操作解析支持实例id、根CSS及最近根后代。defaultOpen只接受索引/id，不按HTMLElement或CSS解析；单项操作item才支持节点/CSS。",
    "面板默认展开 260ms、收起 330ms；可用 duration / data-duration 同时覆盖两向时间，0 表示即时切换；不支持 Web Animations API 时直接切换。折叠时立即更新 ARIA 并禁用内容交互，内容随面板的单一高度动画从下往上裁切，不另外淡出；动画结束后加上 hidden，退出布局但保留 DOM；减弱动效或时长为 0 时立即隐藏。"
  ],
  "kind": "ui",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<section jq-accordion id=\"demo-accordion\">\n  <article jq-accordion-item>\n    <button jq-accordion-trigger>基础配置</button>\n    <div jq-accordion-panel>这里放组件说明或表单。</div>\n  </article>\n</section>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const handle = JquanUIComponents.accordionApi.mount('#demo-accordion', {\n  multiple: true,\n  defaultOpen: [0]\n});\n\nhandle.open(1);\nhandle.closeAll();",
      "preview": false
    },
    {
      "id": "stable-lifecycle",
      "title": "最小完整示例：稳定句柄、禁用项导航与退休隔离",
      "language": "html",
      "preview": false,
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><script src=\"./dist/core/JquanUI@Core.js\"></script></head><body class=\"p-6\">\n<main class=\"mx-auto max-w-lg grid gap-4\"><h1 class=\"text-xl font-bold\">常见问题</h1><section id=\"faq\" jq-accordion><article jq-accordion-item><button jq-accordion-trigger>如何按需加载？</button><div jq-accordion-panel><p>使用 JquanUI.import()。</p><a href=\"#next\">查看后续说明</a></div></article><article jq-accordion-item data-disabled=\"true\"><button jq-accordion-trigger disabled>暂不可用</button><div jq-accordion-panel>等待开放。</div></article><article jq-accordion-item><button jq-accordion-trigger>如何清理？</button><div jq-accordion-panel>移除根后销毁原句柄。</div></article></section><button id=\"recreate\" type=\"button\" class=\"px-4 py-2 rounded-lg border border-slate-300\">重建实例</button><output id=\"status\" aria-live=\"polite\"></output></main>\n<script type=\"module\">\nconst api=await JquanUI.import('accordion',{install:false});const root=document.querySelector('#faq'),status=document.querySelector('#status'),button=document.querySelector('#recreate');\nlet handle=api.mount(root,{onChange:state=>{status.textContent='已展开：'+state.openIndexes.join(',');}});\nJquanUI.use(JquanUIComponents.accordion);\nconst recreate=()=>{const old=handle;old.destroy();handle=api.mount(root);const isolated=old.open(2)===false&&old.state()===null;status.textContent='旧句柄隔离：'+isolated;window.accordionExample.old=old;window.accordionExample.isolated=isolated;};\nbutton.addEventListener('click',recreate);window.accordionExample={root,get handle(){return handle;}};\naddEventListener('pagehide',()=>{button.removeEventListener('click',recreate);root.remove();handle.destroy();},{once:true});\n</script></body></html>"
    }
  ],
  "schema": {
    "mount": {
      "signature": "api.mount(target,options)",
      "options": [
        [
          "target",
          "string | HTMLElement",
          "必填",
          "CSS目标/当前realm根，未找到或无有效条目null。"
        ],
        [
          "multiple / collapsible / keyboard",
          "boolean",
          "false / true / true",
          "多开、允许全部收起、增强键盘。"
        ],
        [
          "defaultOpen",
          "(number | string)[] | number | string | null",
          "[]",
          "索引/trigger或panel id，与data-open/既有ARIA合并候选；空候选回首个启用项。"
        ],
        [
          "duration",
          "number",
          "展开 260ms / 收起 330ms",
          "两方向统一覆盖（毫秒）；0 禁用面板过渡，减弱动效优先。"
        ],
        [
          "onChange",
          "(state,handle)=>void | null",
          "null",
          "视图提交后、专属change事件前调用。"
        ]
      ],
      "returns": "稳定handle或null；重复mount保初始配置，update合并重绑；退休state/element/update为null，其余false。"
    },
    "item": {
      "signature": "handle.open/close/toggle(item); handle.openAll/closeAll()",
      "options": [
        [
          "item",
          "number | string | HTMLElement",
          "必填",
          "最终有效条目索引、item/trigger/panel id或CSS、节点/后代。"
        ]
      ],
      "returns": "boolean；无效/禁用/约束/旧操作被取代false，已提交状态不回滚。"
    }
  }
};
