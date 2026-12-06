// JquanUI component documentation: approvalFlow
export default {
  "id": "approvalFlow",
  "title": "ApprovalFlow",
  "chinese": "审批流",
  "category": "数据与状态",
  "version": "1.1.0",
  "file": "dist/components/approvalFlow.js",
  "api": "JquanUIComponents.approvalFlowApi",
  "summary": "展示审批步骤，支持通过、驳回和状态文案本地化。",
  "install": "const api = await JquanUI.import('approvalFlow', { install: false });",
  "declarative": "<section jq-approval-flow id=\"flow\" aria-label=\"审批步骤\"></section>\n<script type=\"module\">\n  const api = await JquanUI.import('approvalFlow');\n  api.mount('#flow')?.setSteps([{ id: 'review', title: '内容审核' }]);\n</script>",
  "imperative": "const api = await JquanUI.import('approvalFlow', { install: false });\nconst flow = api.mount('#flow', { steps: [{ id: 0, title: '核对首页' }, { id: 'publish', title: '确认发布' }] });\nflow?.approve(0);\n// 卸载时调用 flow?.destroy()。",
  "attrs": [
    [
      "jq-approval-flow",
      "声明式宿主。动态插入后可调用 JquanUI.enhance(root)。"
    ],
    [
      "steps[].id / title / actor / time / description / status",
      "步骤字段。状态默认首项 current，其余 pending。"
    ]
  ],
  "methods": [
    [
      "api.mount(target, options?)",
      "按宿主元素绑定实例。重复挂载复用句柄。未匹配时返回 null。"
    ],
    [
      "handle.approve(id)",
      "就地标记 completed。若紧邻的下一步处于 pending，则切换为 current。"
    ],
    [
      "handle.reject(id)",
      "就地标记 rejected。"
    ],
    [
      "handle.setSteps(steps)",
      "替换组件的步骤列表，保留宿主中的业务节点。"
    ],
    [
      "handle.state()",
      "读取独立的 { id, steps } 快照。"
    ],
    [
      "api.destroy(target) / handle.destroy()",
      "释放监听并使旧句柄失效，保留当前步骤。重挂替换旧视图。首次返回 true，重复返回 false，退役句柄的读写方法返回 null。"
    ]
  ],
  "notes": [
    "按需导入自动加载 DOM 和 uiPreset。手动 script 保留原生选择器和元素回退。命令式使用 install:false。声明式宿主移除时自动销毁。",
    "步骤及扩展字段需可 JSON 序列化。数字 ID 保留原类型。匹配使用字符串值，重复 ID 匹配首项。空 ID 自动生成 step-N，避开同批数据的显式 ID。",
    "通过或驳回保留操作按钮及焦点。current 步骤带 aria-current=step。labels.status 只改变显示文案。未知 ID 返回当前快照并保持事件静默。",
    "jquan:approval-flow:change 冒泡，detail 含独立快照和 action。approve、reject 另带字符串 stepId。同步监听器更新或销毁实例时，外层写入返回 null。",
    "服务端负责审批授权、流程校验与持久化。应用可监听 change 同步业务，并使用 setSteps 回填服务端状态。命令式卸载由应用清理业务监听并销毁句柄。"
  ],
  "kind": "service",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<section jq-approval-flow id=\"flow\" aria-label=\"审批步骤\"></section>\n<script type=\"module\">\n  const api = await JquanUI.import('approvalFlow');\n  api.mount('#flow')?.setSteps([{ id: 'review', title: '内容审核' }]);\n</script>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const api = await JquanUI.import('approvalFlow', { install: false });\nconst flow = api.mount('#flow', { steps: [{ id: 0, title: '核对首页' }, { id: 'publish', title: '确认发布' }] });\nflow?.approve(0);\n// 卸载时调用 flow?.destroy()。",
      "preview": false
    },
    {
      "id": "import-lifecycle",
      "title": "按需导入、键盘审批与卸载",
      "language": "html",
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>发布审批</title>\n<script src=\"./dist/core/JquanUI@Core.js\"></script></head>\n<body class=\"bg-slate-50 text-slate-800\">\n<main class=\"mx-auto grid max-w-xl gap-4 p-4 sm:p-8\">\n  <h1 class=\"text-2xl font-bold\">发布审批</h1>\n  <section id=\"flow\" aria-label=\"审批步骤\"></section>\n  <p id=\"outcome\" role=\"status\" class=\"text-sm\"></p>\n</main>\n<script type=\"module\">\nconst api = await JquanUI.import('approvalFlow', { install: false });\nconst root = document.getElementById('flow');\nconst handle = api.mount(root, {\n  steps: [{ id: 0, title: '核对首页', actor: '编辑' }, { id: 'publish', title: '确认发布', actor: '负责人' }],\n  labels: { approve: '通过', reject: '驳回', status: {\n    current: '审核中', pending: '待处理', completed: '已通过', rejected: '已驳回'\n  } }\n});\nconst listeners = new AbortController();\nroot.addEventListener('jquan:approval-flow:change', ({ detail }) => {\n  const next = detail.steps.find(step => step.status === 'current');\n  document.getElementById('outcome').textContent = next ? '下一步：' + next.title : '当前没有待审步骤';\n}, { signal: listeners.signal });\nwindow.addEventListener('pagehide', event => {\n  if (event.persisted) return;\n  listeners.abort();\n  handle.destroy();\n});\nawait JquanUI.compile([...document.querySelectorAll('[class]')].map(node => node.className).join(' '));\nwindow.flowDemo = { root, handle };\n</script></body></html>",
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
          "steps",
          "ApprovalFlowStep[]",
          "[]",
          "按顺序展示的步骤。"
        ],
        [
          "labels",
          "object",
          "Approve / Reject / 原状态值",
          "approve、reject 配置按钮，status 按状态值映射文案。"
        ],
        [
          "classes",
          "object",
          "内置样式",
          "可覆盖 root、surface、list、step、head、title、badge、badgeDone、badgeWarn、badgeDanger、meta、desc、actions、action。"
        ]
      ],
      "returns": "ApprovalFlowHandle | null"
    }
  }
};
