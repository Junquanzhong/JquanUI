// JquanUI component documentation: copy
export default {
  "id": "copy",
  "title": "Copy",
  "chinese": "复制",
  "category": "浏览器工具",
  "version": "1.1.0",
  "file": "dist/components/copy.js",
  "api": "JquanUIComponents.copyApi",
  "summary": "既支持声明式复制按钮，也支持直接复制文本/元素内容的 API。",
  "install": "await JquanUI.import('copy'); // Core 之后启用声明式行为",
  "declarative": "<pre id=\"copy-source\">npm i jquanui</pre>\n<button jq-copy-trigger\n  data-copy-target=\"#copy-source\"\n  data-copy-success=\"已复制\"\n  jq-button>\n  复制命令\n</button>",
  "imperative": "await JquanUIComponents.copyApi.copyText('npm i jquanui');\nawait JquanUIComponents.copyApi.copyElement('#copy-source');",
  "attrs": [
    [
      "`jq-copy-trigger`",
      "复制触发器"
    ],
    [
      "`data-copy-text`",
      "直接复制文本"
    ],
    [
      "`data-copy-target`",
      "复制目标元素内容"
    ],
    [
      "`data-copy-success`",
      "成功提示"
    ],
    [
      "`data-copy-error / data-copy-empty`",
      "失败和空内容提示，支持本地化纯文本"
    ],
    [
      "`data-copy-reset`",
      "保留成功或失败状态的毫秒数，默认 1800"
    ],
    [
      "`data-copy-live-id`",
      "提示区域 ID，可引用已有 aria-live 区域"
    ],
    [
      "`data-copy-source=\"html\"`",
      "目标元素可选设置，复制其 HTML 字符串"
    ]
  ],
  "methods": [
    [
      "`copyText(text, options)`",
      "复制纯文本"
    ],
    [
      "`copyElement(target, options)`",
      "复制元素文本/值"
    ]
  ],
  "notes": [
    "无必需依赖。声明式用 import(\"copy\")，纯 API 用 import(\"copy\",{install:false})。Review Mode 复用同一复制服务。",
    "直接文本优先。元素按 value、显式 HTML 或文本读取。内容会去掉首尾空白。优先写入浏览器 Clipboard API，失败时尝试在目标所属文档内兼容复制并恢复原焦点。",
    "每次 API 调用返回独立结果。给同一 trigger 发起多次复制时，最新请求拥有 aria-busy、data-copy-state、提示和事件。浏览器剪贴板写入按调用发出，结束顺序由平台决定。",
    "成功和失败事件分别为 jquan:copy:success 和 jquan:copy:error，均会冒泡，detail 包含 ok、text、target，失败时带 reason。事件派发时状态已更新。",
    "由 Core 增强的声明式节点卸载时清理反馈与监听，保留原 aria-describedby 引用。组件创建的提示区域在最后一个使用者卸载时移除，应用提供的区域保留。重新插入动态节点后可用 JquanUI.enhance(root)。"
  ],
  "kind": "service",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<pre id=\"copy-source\">npm i jquanui</pre>\n<button jq-copy-trigger\n  data-copy-target=\"#copy-source\"\n  data-copy-success=\"已复制\"\n  jq-button>\n  复制命令\n</button>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "await JquanUIComponents.copyApi.copyText('npm i jquanui');\nawait JquanUIComponents.copyApi.copyElement('#copy-source');",
      "preview": false
    },
    {
      "id": "copy-feedback",
      "title": "按需加载与本地化反馈",
      "language": "html",
      "preview": false,
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>复制示例</title>\n<script src=\"./dist/core/JquanUI@Core.js\"></script></head>\n<body class=\"bg-slate-50 text-slate-800\">\n<main class=\"mx-auto grid max-w-lg gap-4 p-4 sm:p-8\">\n  <h1 class=\"text-2xl font-bold\">复制安装命令</h1>\n  <pre id=\"command\" class=\"rounded-lg bg-white p-4\">npm i jquanui</pre>\n  <button type=\"button\" class=\"rounded-lg bg-blue-700 px-4 py-2 text-white\" id=\"copy\" jq-copy-trigger\n    aria-describedby=\"hint\" data-copy-target=\"#command\" data-copy-live-id=\"feedback\"\n    data-copy-success=\"已复制\" data-copy-error=\"复制失败，请手动复制\" data-copy-empty=\"没有可复制的内容\">复制</button>\n  <p id=\"hint\" class=\"text-sm text-slate-600\">复制后在终端运行。</p>\n  <p id=\"feedback\" role=\"status\"></p>\n</main>\n<script type=\"module\">\nawait JquanUI.import('copy');\nJquanUI.enhance(document.querySelector('main'));\nawait JquanUI.compile([...document.querySelectorAll('[class]')].map(node=>node.className).join(' '));\nwindow.copyReady = true;\n</script></body></html>"
    }
  ],
  "schema": {
    "options": {
      "signature": "copyText(text, options?) / copyElement(target, options?)",
      "options": [
        [
          "text / target",
          "string / string | HTMLElement",
          "必填",
          "文本或目标节点与 CSS 选择器"
        ],
        [
          "trigger",
          "HTMLElement",
          "无",
          "接收状态和事件的节点"
        ],
        [
          "documentRef",
          "Document",
          "目标或触发器所属文档",
          "查询选择器和兼容复制的文档"
        ],
        [
          "successMessage / errorMessage / emptyMessage",
          "string",
          "Copied / Copy failed / Nothing to copy",
          "提示区域文案"
        ],
        [
          "resetDelay",
          "number",
          "1800",
          "状态复位延迟，单位毫秒"
        ]
      ],
      "returns": "Promise<{ok,text,target,reason}>，reason 为 null、empty 或 clipboard"
    }
  }
};
