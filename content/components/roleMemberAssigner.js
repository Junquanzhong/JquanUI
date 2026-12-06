// JquanUI component documentation: roleMemberAssigner
export default {
  "id": "roleMemberAssigner",
  "title": "RoleMemberAssigner",
  "chinese": "角色成员分配器",
  "category": "数据与状态",
  "version": "1.1.0",
  "file": "dist/components/roleMemberAssigner.js",
  "api": "JquanUIComponents.roleMemberAssignerApi",
  "summary": "用于角色和成员的关系分配，适合后台权限分组和团队组织配置。",
  "install": "const api = await JquanUI.import('roleMemberAssigner', {install:false});",
  "declarative": "<section jq-role-member-assigner id=\"demo-role-member-assigner\"></section>",
  "imperative": "const assigner = JquanUIComponents.roleMemberAssignerApi.mount('#demo-role-member-assigner', {\n  roles,\n  members,\n  assignments\n});\n\nassigner.setRole('editor');\nassigner.toggle('u-1');",
  "attrs": [
    [
      "`jq-role-member-assigner`",
      "根节点"
    ],
    [
      "`roles[] / members[]`",
      "角色和成员数据"
    ],
    [
      "`assignments[roleKey]`",
      "角色成员关系"
    ]
  ],
  "methods": [
    [
      "mount(target, options?)",
      "按宿主元素挂载。同一宿主重复挂载返回现有句柄。"
    ],
    [
      "handle.setRole(key)",
      "切换已展示的角色。重复选择返回当前快照，保持静默。"
    ],
    [
      "handle.toggle(memberId)",
      "切换当前角色内已展示的成员，保留原按钮和焦点。"
    ],
    [
      "handle.setAssignments(assignments)",
      "整体替换角色成员关系并更新现有控件。"
    ],
    [
      "handle.state()",
      "返回 {id, activeRole, assignments, roles, members} 快照。"
    ],
    [
      "api.destroy(target) / handle.destroy()",
      "移除监听和实例标记。保留静态内容，首次成功返回 true。"
    ]
  ],
  "notes": [
    "按需导入自动加载 DOM。手动 script 保留原生选择器回退，非法选择器抛 SyntaxError。声明式使用 jq-role-member-assigner，参数化挂载使用 install:false。",
    "角色 key 与成员 id 归一为字符串，缺失或空值按索引生成，重复保留首项。默认选择首个角色。角色列表为空时，成员操作保持禁用。文本字段按纯文本渲染。",
    "assignments 保存包括未展示角色和成员在内的关系。忽略非数组分组及非字符串、非数字的成员 ID。同组 ID 去重。应用通过 change 事件提交结果，服务端负责校验与保存。",
    "成功更新后触发可冒泡的 jquan:role-member-assigner:change。detail 含独立状态快照和 action。setRole 另带 key，toggle 另带 memberId、role。",
    "无效目标、退役句柄或被同步事件取代的操作返回 null。首次挂载接管初始子节点，后续切换保留宿主中的其他节点。"
  ],
  "kind": "service",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<section jq-role-member-assigner id=\"demo-role-member-assigner\"></section>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const assigner = JquanUIComponents.roleMemberAssignerApi.mount('#demo-role-member-assigner', {\n  roles,\n  members,\n  assignments\n});\n\nassigner.setRole('editor');\nassigner.toggle('u-1');",
      "preview": false
    },
    {
      "id": "import-lifecycle",
      "title": "按需导入、参数化挂载与卸载",
      "language": "html",
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>角色成员分配</title>\n<script src=\"./dist/core/JquanUI@Core.js\"></script></head>\n<body class=\"bg-slate-50 text-slate-800\">\n<main class=\"mx-auto grid max-w-4xl gap-4 p-4 sm:p-8\">\n  <div class=\"flex flex-wrap items-baseline justify-between gap-2\">\n    <h1 class=\"text-2xl font-bold\">角色成员分配</h1>\n    <p id=\"current\" role=\"status\" class=\"text-sm font-medium\"></p>\n  </div>\n  <section id=\"assigner\" aria-label=\"角色与成员\"></section>\n</main>\n<script type=\"module\">\nconst api = await JquanUI.import('roleMemberAssigner', {install:false});\nconst root = document.getElementById('assigner');\nconst summary = document.getElementById('current');\nconst handle = api.mount(root, {\n  roles: [{key:'editor',label:'编辑'},{key:'reviewer',label:'审核'}],\n  members: [{id:'ada',name:'Ada',meta:'内容团队'},{id:'lin',name:'Lin',meta:'设计团队'}],\n  assignments: {reviewer:['lin']},\n  labels: {members:'成员',assign:'分配',remove:'移除'},\n  classes: {roleActive:'border-blue-700 bg-blue-50 text-blue-800',memberActive:'border-blue-700 bg-blue-50'}\n});\nconst render = ({activeRole,assignments}) => { summary.textContent = (assignments[activeRole]?.length ?? 0) + ' 人已分配'; };\nconst change = event => { if(event.target === root) render(event.detail); };\nroot.addEventListener('jquan:role-member-assigner:change',change);\nrender(handle.state());\nwindow.addEventListener('pagehide',()=>{\n  root.removeEventListener('jquan:role-member-assigner:change',change);\n  handle.destroy();\n},{once:true});\nawait JquanUI.compile([...document.querySelectorAll('[class]')].map(node=>node.className).join(' '));\nwindow.assignerDemo = {root,handle};\n</script></body></html>",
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
          "选择器或宿主，未命中返回 null。"
        ],
        [
          "roles / members",
          "array",
          "[]",
          "角色为 {key,label}，成员为 {id,name,meta}。可附加 JSON 可序列化字段。"
        ],
        [
          "assignments",
          "Record<string, (string | number)[]>",
          "{}",
          "按角色 key 索引成员 ID。"
        ],
        [
          "labels",
          "{ members?, assign?, remove? }",
          "Members / Assign / Remove",
          "无角色时的成员区标题、分配和移除文案。"
        ],
        [
          "classes",
          "object",
          "内置样式",
          "覆盖 root、sidebar、role、roleActive、panel、grid、member、memberActive、title、meta、action。"
        ]
      ],
      "returns": "RoleMemberAssignerHandle | null"
    }
  }
};
