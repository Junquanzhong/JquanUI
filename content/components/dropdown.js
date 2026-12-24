// JquanUI component documentation: dropdown
export default {
  "id": "dropdown",
  "title": "Dropdown",
  "chinese": "下拉菜单",
  "category": "基础交互",
  "version": "1.6.2",
  "file": "dist/components/dropdown.js",
  "api": null,
  "summary": "声明式下拉菜单，支持 click / hover / contextmenu 触发、上下左右对齐、过渡动画以及 open / close / select 事件抛出。",
  "install": "await JquanUI.import('dropdown'); // 安装声明式行为",
  "declarative": "<div id=\"demo-dropdown\" jq-dropdown data-dropdown-align=\"end\" data-dropdown-pos=\"bottom\">\n  <button jq-dropdown-trigger jq-button>更多操作</button>\n  <div jq-dropdown-menu>\n    <button jq-dropdown-item>编辑</button>\n    <button jq-dropdown-item>复制</button>\n    <button jq-dropdown-item>删除</button>\n  </div>\n</div>\n\n<div id=\"demo-dropdown-context\" jq-dropdown data-dropdown-trigger=\"contextmenu\">\n  右键打开上下文菜单\n  <div jq-dropdown-menu>\n    <button jq-dropdown-item data-action=\"new-file\">新建文件</button>\n  </div>\n</div>",
  "imperative": "const root = document.querySelector('#demo-dropdown');\nconst contextMenu = document.querySelector('#demo-dropdown-context');\n\nroot.addEventListener('jquan:dropdown:open', () => console.log('open'));\nroot.addEventListener('jquan:dropdown:close', () => console.log('close'));\nroot.addEventListener('jquan:dropdown:select', event => {\n  console.log(event.detail.action);\n});\n\ncontextMenu.addEventListener('jquan:dropdown:open', event => {\n  console.log(event.detail.x, event.detail.y);\n});",
  "attrs": [
    [
      "`jq-dropdown`",
      "根容器"
    ],
    [
      "`jq-dropdown-trigger`",
      "触发按钮"
    ],
    [
      "`jq-dropdown-menu`",
      "菜单容器"
    ],
    [
      "`jq-dropdown-item`",
      "菜单项"
    ],
    [
      "`data-dropdown-trigger`",
      "`click` / `hover` / `contextmenu`"
    ],
    [
      "`data-dropdown-align`",
      "`start` / `end`"
    ],
    [
      "`data-dropdown-pos`",
      "`bottom` / `top`"
    ]
  ],
  "methods": [],
  "notes": [
    "组件自带的颜色或状态反馈过渡跟随系统减弱动效；聚焦与操作结果不等待动画。",
    "默认面板过渡在 prefers-reduced-motion: reduce 时关闭。运行时切换系统偏好即生效，开关状态与焦点行为保持一致。",
    "data-dropdown-pos 指定首选方向，data-dropdown-align 指定起始或结束对齐。空间不足时菜单折返到空间更大的一侧，并限制在视口边缘。右键菜单继续以指针位置为基准。",
    "打开时使用 fixed 定位，并跟踪滚动、视口和尺寸变化。关闭或卸载时释放跟踪并还原定位样式。带 transform 的祖先会影响 fixed 的定位范围。",
    "TypeScript 从 jquanui/components/dropdown 导入 DropdownPlugin。按需导入返回声明式插件，使用元素事件读取已声明类型的 detail。",
    "适合表格行操作、用户菜单、工具菜单，也可用作右键上下文菜单；文档预览现已直接运行真实组件逻辑。",
    "1.5仍为声明式组件，没有dropdownApi/mount句柄；Core后await JquanUI.import(\"dropdown\")，手动script按依赖目录加载后use。新增节点JquanUI.enhance(root)，移除子树由Core清理；局部卸载不销毁Core。样式覆盖用组件安装前的window.JquanUIComponents.dropdownClasses，字段root/menu/menuClosed/menuOpen/item/itemHighlight/itemFocus。",
    "入口ArrowDown打开并聚焦首个启用项，ArrowUp聚焦末项，Enter/Space打开/关闭；菜单上下循环、Home/End首尾，Enter/Space激活原项click（普通div菜单项也适用）。禁用触发器不打开/移焦；disabled、:disabled、aria-disabled=true、hidden/inert祖先及自身display:none菜单项不参与导航或select。菜单项限定在自身根及自身menu中，嵌套菜单不会被父菜单导航或选择。",
    "关闭menu设置inert和aria-hidden=true、入口aria-expanded=false，保留CSS淡出类；打开反向同步。Escape可关闭空菜单，阻止冒泡并回入口；Tab/Shift+Tab自然离开，无焦点陷阱，焦点仍在根内可保持打开，离根取消关闭且不抢外部焦点。close事件处理器已改变焦点时尊重其选择。鼠标选择关闭保当前焦点，键盘/脚本click(detail=0)选择关闭回入口。",
    "hover模式离开延迟150ms，入口或菜单内仍聚焦时保持；键盘打开/重新进入取消旧计时器。contextmenu支持右键、ContextMenu、Shift+F10，提供open.detail的trigger/x/y，坐标钳视口；菜单子项按键不再冒泡回根触发重复打开。位置仍为内部测量style，打开前复用Core.compile({sync:true})准备菜单类，可能同步处理共享队列。",
    "实例按根节点身份登记，重复setup先退休旧记录；已断开节点不初始化。open/close/select通知和延迟focusout/hover后检查实例身份与操作序号；回调销毁/重挂/关闭再打开使旧尾部失效，不再误关新会话或移动其焦点。select事件仍非取消型；想保留打开可由业务显式再次交互，未新增命令式API。",
    "清理幂等：退休登记、解绑事件、取消延迟任务，再恢复本实例修改过的属性（class、state、aria、role、tabindex、生成id、type、hidden/inert、context样式等）。只有当前值仍等于组件最后写入才恢复原值，业务后续覆盖保留；class/style按整个属性比较，不对外部追加类做逐token合并。清理不发close/select、不调用业务回调；旧cleanup不影响同根新实例。",
    "本切片不注册OverlayManager共享栈，不锁滚动、不做嵌套菜单左右键导航、typeahead、打开期间resize/scroll重定位或运行时配置更新。组件菜单不能替代含表单的Popover；普通项自身隐藏/禁用状态导航时重新读取，CSS visibility:hidden或复杂嵌套遮挡未做完整可见性算法。完整lifecycle-minimum示例与npm run check:dropdown-lifecycle；无新公开类型/依赖，Core保持CSS引擎。",
    "菜单button未显式type时补为button，避免选择动作意外提交外层form，卸载按条件还原。已取消、IME以及Alt/Ctrl/Meta组合键保留原行为，Shift+F10仅在contextmenu入口处理。运行时移动仍打开的菜单到新父容器会涉及浏览器焦点/过渡状态，视图结构替换优先移除旧根并重新增强新根。",
    "默认展开 240ms、收起 200ms，始终从上边缘展开或向上收起；仅过渡裁剪与透明度，不过渡定位。关闭时立即禁用交互，动画结束后恢复定位样式；减弱动效时立即收起。"
  ],
  "events": [
    [
      "`jquan:dropdown:open` / `jquan:dropdown:close`",
      "菜单打开或关闭时触发"
    ],
    [
      "`jquan:dropdown:select`",
      "菜单项被选中时触发，`event.detail.action` 为动作值"
    ]
  ],
  "kind": "ui",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<div id=\"demo-dropdown\" jq-dropdown data-dropdown-align=\"end\" data-dropdown-pos=\"bottom\">\n  <button jq-dropdown-trigger jq-button>更多操作</button>\n  <div jq-dropdown-menu>\n    <button jq-dropdown-item>编辑</button>\n    <button jq-dropdown-item>复制</button>\n    <button jq-dropdown-item>删除</button>\n  </div>\n</div>\n\n<div id=\"demo-dropdown-context\" jq-dropdown data-dropdown-trigger=\"contextmenu\">\n  右键打开上下文菜单\n  <div jq-dropdown-menu>\n    <button jq-dropdown-item data-action=\"new-file\">新建文件</button>\n  </div>\n</div>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const root = document.querySelector('#demo-dropdown');\nconst contextMenu = document.querySelector('#demo-dropdown-context');\n\nroot.addEventListener('jquan:dropdown:open', () => console.log('open'));\nroot.addEventListener('jquan:dropdown:close', () => console.log('close'));\nroot.addEventListener('jquan:dropdown:select', event => {\n  console.log(event.detail.action);\n});\n\ncontextMenu.addEventListener('jquan:dropdown:open', event => {\n  console.log(event.detail.x, event.detail.y);\n});",
      "preview": false
    },
    {
      "id": "lifecycle-minimum",
      "title": "最小完整示例：键盘菜单、禁用项与卸载",
      "language": "html",
      "preview": false,
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><script src=\"./dist/core/JquanUI@Core.js\"></script></head><body class=\"p-6\">\n<main class=\"mx-auto max-w-lg grid gap-4\"><h1 class=\"text-xl font-bold\">动作菜单</h1><p class=\"text-sm text-slate-600\">上下键打开并浏览，Enter/空格选择，Escape关闭，Tab离开。</p><div id=\"menu-slot\" class=\"py-6\"><div jq-dropdown id=\"action-menu\"><button type=\"button\" jq-dropdown-trigger class=\"px-4 py-2 rounded-lg bg-blue-600 text-white\">更多操作</button><div jq-dropdown-menu hidden><button type=\"button\" jq-dropdown-item data-action=\"edit\">编辑</button><button type=\"button\" jq-dropdown-item aria-disabled=\"true\" data-action=\"delete\">删除（暂不可用）</button><div jq-dropdown-item data-action=\"copy\">复制</div></div></div></div><button id=\"next-action\" type=\"button\" class=\"px-4 py-2 rounded-lg border border-slate-300\">下一个字段</button><output id=\"menu-status\" aria-live=\"polite\"></output></main>\n<script type=\"module\">\nawait JquanUI.import('dropdown');\nconst root=document.querySelector('#action-menu'),slot=document.querySelector('#menu-slot'),status=document.querySelector('#menu-status');let selected=0;\nconst onSelect=event=>{selected++;status.textContent='已选择：'+event.detail.action;};\nroot.addEventListener('jquan:dropdown:select',onSelect);window.dropdownExample={root,slot,get selected(){return selected;}};\naddEventListener('pagehide',()=>{root.removeEventListener('jquan:dropdown:select',onSelect);slot.replaceChildren();},{once:true});\n</script></body></html>"
    }
  ],
  "schema": {
    "behavior": {
      "signature": "[jq-dropdown] + JquanUI.import(\"dropdown\")",
      "options": [
        [
          "data-dropdown-trigger",
          "click | hover | contextmenu",
          "click",
          "在setup读取；hover离开延迟150ms，context支持键盘菜单键。"
        ],
        [
          "data-dropdown-pos / data-dropdown-align",
          "top | bottom / start | end",
          "bottom / start",
          "click/hover定位；context使用固定坐标。"
        ],
        [
          "data-state",
          "open | closed",
          "closed",
          "初始状态；运行时由组件维护，勿直接写属性模拟API。"
        ],
        [
          "jq-dropdown-item + data-action",
          "attribute + string",
          "项目文本",
          "纯动作菜单，disabled/aria-disabled/hidden候选被跳过。"
        ]
      ],
      "returns": "无公开句柄；open/close自定义事件detail为空或context触发信息，select.detail={item,action}。节点移除自动清理、按条件恢复原属性。"
    }
  }
};
