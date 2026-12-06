// JquanUI component documentation: commentThread
export default {
  "id": "commentThread",
  "title": "CommentThread",
  "chinese": "评论线程",
  "category": "内容与媒体",
  "version": "1.1.0",
  "file": "dist/components/commentThread.js",
  "api": "JquanUIComponents.commentThreadApi",
  "summary": "展示嵌套评论和审核备注。追加评论或回复时保留原卡片及焦点。",
  "install": "const api = await JquanUI.import('commentThread', { install: false });",
  "declarative": "<section jq-comment-thread id=\"comments\" aria-label=\"评论\"></section>\n<script type=\"module\">\n  const api = await JquanUI.import('commentThread');\n  api.mount('#comments')?.setItems([{ id: 'note', content: '请核对标题。' }]);\n</script>",
  "imperative": "const api = await JquanUI.import('commentThread', { install: false });\nconst thread = api.mount('#comments', { items: [{ id: 'note', content: '请核对标题。' }], replyMode: 'request' });\nthread?.reply('note', { author: '编辑', content: '已更新。' });\n// 卸载时调用 thread?.destroy()。",
  "attrs": [
    [
      "`jq-comment-thread`",
      "根节点"
    ],
    [
      "`items[].author / time / content / replies`",
      "评论节点字段"
    ]
  ],
  "methods": [
    [
      "api.mount(target, options?)",
      "按宿主元素绑定实例。重复挂载复用句柄。未匹配时返回 null。"
    ],
    [
      "handle.setItems(items)",
      "替换整棵评论树并保留业务兄弟节点。"
    ],
    [
      "handle.appendComment(comment) / handle.reply(id, comment)",
      "增量添加顶层评论或指定评论的回复。未知 ID 返回当前快照。"
    ],
    [
      "handle.state()",
      "读取独立的 { id, items } 快照。"
    ],
    [
      "api.destroy(target) / handle.destroy()",
      "释放监听及实例标记，保留已显示的评论。重挂替换原卡片。首次销毁返回 true，重复销毁返回 false，退役句柄的读写方法返回 null。"
    ]
  ],
  "notes": [
    "Core 按需导入自动加载 DOM 和 uiPreset。既有手动 script 保留原生选择器和元素回退。命令式使用 install:false。声明式宿主移除时自动销毁。",
    "数字 ID 保留原类型，按字符串值匹配。空 ID 自动生成 comment-N，避开当前树和同批条目中的 ID。推荐提供树内唯一 ID。显式重复 ID 用 API 回复时匹配深度优先遍历的首项。条目及业务字段需可 JSON 序列化，文本字段按纯文本展示。",
    "replyMode 默认 demo，点击按钮会追加原有演示回复。使用 request 时，按钮发出冒泡的 jquan:comment-thread:reply-request，detail 为 { id, commentId }。应用处理表单、校验及持久化，然后调用 reply()。",
    "jquan:comment-thread:change 冒泡，detail 含独立快照和 action，回复时另有字符串 commentId。同一监听过程中若更新或销毁实例，外层写入返回 null。命令式卸载由应用移除业务监听并销毁句柄。"
  ],
  "kind": "ui",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<section jq-comment-thread id=\"comments\" aria-label=\"评论\"></section>\n<script type=\"module\">\n  const api = await JquanUI.import('commentThread');\n  api.mount('#comments')?.setItems([{ id: 'note', content: '请核对标题。' }]);\n</script>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const api = await JquanUI.import('commentThread', { install: false });\nconst thread = api.mount('#comments', { items: [{ id: 'note', content: '请核对标题。' }], replyMode: 'request' });\nthread?.reply('note', { author: '编辑', content: '已更新。' });\n// 卸载时调用 thread?.destroy()。",
      "preview": false
    },
    {
      "id": "import-lifecycle",
      "title": "按需导入、应用回复表单与卸载",
      "language": "html",
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>页面讨论</title>\n<script src=\"./dist/core/JquanUI@Core.js\"></script></head>\n<body class=\"bg-slate-50 text-slate-800\">\n<main class=\"mx-auto grid max-w-xl gap-4 p-4 sm:p-8\">\n  <h1 class=\"text-2xl font-bold\">页面讨论</h1>\n  <section id=\"comments\" aria-label=\"评论\"></section>\n  <form id=\"composer\" hidden>\n    <div class=\"grid gap-2 rounded-xl border border-slate-200 bg-white p-4\">\n      <label for=\"message\" class=\"text-sm font-medium\">回复内容</label>\n      <textarea id=\"message\" required class=\"w-full rounded-lg border border-slate-300 p-2\"></textarea>\n      <button id=\"send\" type=\"submit\" class=\"justify-self-start rounded-lg bg-slate-800 px-3 py-2 text-sm text-white\">发送回复</button>\n    </div>\n  </form>\n</main>\n<script type=\"module\">\nconst api = await JquanUI.import('commentThread', { install: false });\nconst root = document.getElementById('comments');\nconst form = document.getElementById('composer');\nconst message = document.getElementById('message');\nconst handle = api.mount(root, {\n  items: [{ id: 'title', author: 'Ada', content: '请更新页面标题。' }],\n  replyMode: 'request',\n  labels: { reply: '回复' }\n});\nconst listeners = new AbortController();\nconst options = { signal: listeners.signal };\nlet replyingTo, trigger;\nroot.addEventListener('jquan:comment-thread:reply-request', ({ detail }) => {\n  replyingTo = detail.commentId;\n  trigger = [...root.querySelectorAll('[jq-comment-reply]')].find(button => button.dataset.commentId === replyingTo);\n  form.hidden = false;\n  message.focus();\n}, options);\nform.addEventListener('submit', event => {\n  event.preventDefault();\n  const content = message.value.trim();\n  if (!content || replyingTo === undefined) return;\n  handle.reply(replyingTo, { author: '编辑', content });\n  form.reset();\n  form.hidden = true;\n  trigger?.focus();\n}, options);\nwindow.addEventListener('pagehide', event => {\n  if (event.persisted) return;\n  listeners.abort();\n  handle.destroy();\n});\nawait JquanUI.compile([...document.querySelectorAll('[class]')].map(node => node.className).join(' '));\nwindow.threadDemo = { root, handle };\n</script></body></html>",
      "preview": false
    }
  ],
  "schema": {
    "mount": {
      "signature": "mount(target, options?)",
      "options": [
        [
          "target",
          "string | Element",
          "必填",
          "选择器或宿主元素。"
        ],
        [
          "items",
          "CommentThreadItem[]",
          "[]",
          "嵌套评论，作者默认 User。"
        ],
        [
          "replyMode",
          "demo | request",
          "demo",
          "选择示例回复或交给应用处理。"
        ],
        [
          "labels",
          "{ reply?: string }",
          "Reply",
          "回复按钮文案。"
        ],
        [
          "classes",
          "object",
          "内置样式",
          "可覆盖 root、item、head、author、time、body、replies、actions、action。"
        ]
      ],
      "returns": "CommentThreadHandle | null"
    }
  }
};
