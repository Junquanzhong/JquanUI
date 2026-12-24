// JquanUI component documentation: tooltip
export default {
  "id": "tooltip",
  "title": "Tooltip",
  "chinese": "文字提示",
  "category": "基础交互",
  "version": "1.3.4",
  "file": "dist/components/tooltip.js",
  "api": null,
  "summary": "极轻量提示组件，通过 `data-tips` 直接启用，自动处理 hover/focus 与定位。用 data-tips-pos 指定气泡位置。箭头朝向触发器，四个方向的外露长度一致。接管后自动标记 jq-tooltip-ready，清理时撤销自有标记。",
  "install": "await JquanUI.import('tooltip'); // 加载并安装声明式行为",
  "declarative": "<button jq-button data-tips=\"复制当前组件示例\" data-tips-pos=\"top\">\n  Hover me\n</button>",
  "imperative": "// Tooltip 为声明式组件，无独立 API。",
  "attrs": [
    [
      "`data-tips`",
      "提示文本"
    ],
    [
      "`data-tips-pos`",
      "`top` / `bottom` / `left` / `right`"
    ],
    [
      "`data-tips-length`",
      "`small` / `medium` / `large`"
    ],
    [
      "`data-tips-align`",
      "文本对齐方式"
    ]
  ],
  "methods": [],
  "notes": [
    "适合图标按钮、状态标记、缩略解释。",
    "semantic 浮层预设下仍保持深底白字反色提示；共享 description 的 text-text-muted 会被替换为 text-white，保留其排版和其他自定义类。",
    "1.3仍为声明式组件，没有tooltipApi或mount句柄。推荐await JquanUI.import(\"tooltip\")；手动脚本Core→tooltip.js→JquanUI.use(JquanUIComponents.tooltip)，样式预设由既有依赖目录自动处理。动态节点可JquanUI.enhance(root)，移除子树后Core调用行为清理；整个引擎退出用JquanUI.destroy()统一清理，局部卸载勿为此销毁Core。",
    "提示使用role=tooltip和唯一id，打开时将该id追加到触发器aria-describedby，关闭/切换/销毁移除自己的token并保留业务token。不再用提示文本自动覆盖aria-label；按钮/链接须自带可访问名称，图标按钮显式aria-label。提示仅textContent、不支持交互内容；需要表单或链接的浮层使用Popover。",
    "hover和focus共同维持提示：鼠标离开但触发器仍聚焦、失焦但鼠标仍停留时保持。聚焦触发器按Escape立即关闭且保留焦点；只有鼠标和焦点都离开后才重置本轮关闭标记，下一次进入可重开。Escape只在触发器keydown处理且阻止继续冒泡，不为全局hover注册键盘监听；不新增OverlayManager栈项或焦点陷阱。",
    "共享提示只由当前实例持有。每次打开/隐藏取消旧requestAnimationFrame和待执行的隐藏任务，并核对实例身份/操作序号，避免同目标快速移出移入后被旧任务关闭、旧定位晚到覆盖新目标。待定位节点已断开则立即隐藏；已显示节点移除由Core行为清理立即释放。",
    "行为清理幂等：解绑事件、退休实例、取消自有任务并立即隐藏；旧实例清理不关新目标。最后一个实例退出移除共享提示和箭头。组件自动补的tabindex=0仅在仍为0时移除，业务后续改为其他值会保留；原有tabindex/aria-label/aria-labelledby不改。外部移除提示DOM时下一次打开重建成对节点，不遗留旧箭头。",
    "data-tips-pos默认top；兼容tips--bottom/left/right。data-tips-length的小/中/大对应80/150/260px，默认按内容且最大不超过视口减24px；data-tips-align写入文本对齐样式。定位/动画仍使用组件内部测量style，外层业务排版用原子类。提示内容变化下次交互读取，不自动监听属性、不跟踪已打开时的滚动/resize、不做翻转策略；不保证任意长单词不溢出。",
    "完整lifecycle-minimum示例包含可访问名称、动态移除/重建和页面卸载；npm run check:tooltip-lifecycle验证四入口生命周期/真实Escape，npm run check:semantic-overlays验证反色外观。无新公开类型或依赖；本轮不宣称渲染提速。",
    "1.3展开时移除默认hidden类，避免与block并存导致实际display:none；定位前调用现有Core.compile(classes,{sync:true})尝试同步准备动态表面样式，再在RAF测量，不用固定延时猜就绪。sync:true也会处理共享待编译队列，样式不可用时不保证视觉成功。setup忽略已断开节点，避免Core待处理扫描将刚卸载的节点重新登记；不修改Core管线。",
    "气泡和方向三角箭头同步淡入 260ms、淡出 240ms。箭头沿用气泡的 slate-950 色阶，使用 currentColor 绘制 border 三角形并跟随 top/bottom/left/right 改变方向，不再旋转方块制造菱形边缘。Escape 与销毁立即隐藏；系统减弱动效时普通离开也立即隐藏。"
  ],
  "kind": "ui",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<button jq-button data-tips=\"复制当前组件示例\" data-tips-pos=\"top\">\n  Hover me\n</button>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "// Tooltip 为声明式组件，无独立 API。",
      "preview": false
    },
    {
      "id": "lifecycle-minimum",
      "title": "最小完整示例：动态节点与资源释放",
      "language": "html",
      "preview": false,
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><script src=\"./dist/core/JquanUI@Core.js\"></script></head><body class=\"p-6\">\n<main class=\"mx-auto max-w-lg grid gap-4\"><h1 class=\"text-xl font-bold\">提示与键盘</h1><p class=\"text-sm text-slate-600\">聚焦查看说明，Escape关闭；移出并失焦后可重新打开。</p><div id=\"tip-slot\" class=\"py-12\"><button id=\"tip-target\" type=\"button\" class=\"px-4 py-2 rounded-lg bg-blue-600 text-white\" data-tips=\"只读说明，页面移除时自动释放\" data-tips-pos=\"bottom\" aria-describedby=\"tip-help\">查看说明</button></div><p id=\"tip-help\" class=\"text-sm\">按钮已有名称，提示提供补充描述。</p><button id=\"replace-tip\" type=\"button\" class=\"px-4 py-2 rounded-lg border border-slate-300\">替换提示按钮</button></main>\n<script type=\"module\">\nawait JquanUI.import('tooltip');\nconst slot=document.querySelector('#tip-slot'),replace=document.querySelector('#replace-tip');\nconst reset=()=>{const button=document.createElement('button');button.id='tip-target';button.type='button';button.className='px-4 py-2 rounded-lg bg-blue-600 text-white';button.textContent='新的说明按钮';button.dataset.tips='新节点的补充说明';button.dataset.tipsPos='bottom';slot.replaceChildren(button);JquanUI.enhance(button);};\nreplace.addEventListener('click',reset);window.tooltipExample={slot};\naddEventListener('pagehide',()=>{replace.removeEventListener('click',reset);slot.replaceChildren();},{once:true});\n</script></body></html>"
    }
  ],
  "schema": {
    "behavior": {
      "signature": "[data-tips] + JquanUI.import(\"tooltip\")",
      "options": [
        [
          "data-tips",
          "string",
          "必填",
          "纯文本；空值不显示，下一次交互读取。"
        ],
        [
          "data-tips-pos",
          "top | bottom | left | right",
          "top",
          "指定气泡相对触发器的位置，例如 right 在右侧，箭头朝左。靠近视口边缘时限制位置，不自动翻转。"
        ],
        [
          "data-tips-length",
          "small | medium | large",
          "按内容",
          "80 / 150 / 260px，最大宽度受视口限制。"
        ],
        [
          "data-tips-align",
          "CSS text-align",
          "浏览器默认",
          "左/中/右等有效CSS值。"
        ]
      ],
      "returns": "无公开句柄；hover/focus显示，全部离开后淡出240ms再隐藏，聚焦触发器Escape立即隐藏；节点移除由Core自动清理，最后实例释放共享节点。"
    }
  }
};
