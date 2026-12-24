// JquanUI component documentation: tree
export default {
  "id": "tree",
  "title": "Tree",
  "chinese": "树结构",
  "category": "数据展示",
  "version": "1.1.0",
  "file": "dist/components/tree.js",
  "api": "JquanUIComponents.treeApi",
  "summary": "用于栏目、菜单、分类、权限节点的树形组件，支持展开、选择、勾选级联和运行时增删改。",
  "install": "// Core 之后，在 module 或 async 函数中：\nconst component = await JquanUI.import('tree');\n// 手动 script：加载组件脚本后 JquanUI.use(JquanUIComponents.tree);",
  "declarative": "<section jq-tree id=\"demo-tree\">\n  <script type=\"application/json\" jq-tree-data>\n    [{\"key\":\"content\",\"label\":\"内容管理\",\"children\":[{\"key\":\"posts\",\"label\":\"文章\"}]}]\n  </script>\n</section>",
  "imperative": "const tree = JquanUIComponents.treeApi.mount('#demo-tree', {\n  data: nodes,\n  expandedKeys: ['content']\n});\n\ntree.select('posts');\ntree.append('content', { key: 'pages', label: '页面' });",
  "attrs": [
    [
      "`jq-tree`",
      "根节点"
    ],
    [
      "`jq-tree-data`",
      "声明式 JSON 数据脚本"
    ],
    [
      "`jq-tree-toggle`",
      "展开/收起控制"
    ],
    [
      "`jq-tree-check`",
      "勾选框"
    ],
    [
      "`jq-tree-label`",
      "节点标题按钮"
    ]
  ],
  "methods": [
    [
      "`mount(target, options)`",
      "挂载树实例"
    ],
    [
      "`expand / collapse / toggle / expandAll`",
      "展开控制"
    ],
    [
      "`select / check`",
      "选中与勾选"
    ],
    [
      "`append / update / remove`",
      "节点增删改"
    ],
    [
      "`state() / tree()`",
      "读取状态和完整树数据"
    ],
    [
      "`destroy(target) / handle.destroy()`",
      "成功销毁返回 true，API 找不到实例返回 false；卸载时主动调用，释放监听，保留渲染内容。"
    ],
    [
      "`collapseAll() / setData(data)`",
      "收起全部 / 替换数据并重置键状态。退休false。"
    ]
  ],
  "notes": [
    "组件自带的颜色或状态反馈过渡跟随系统减弱动效；聚焦与操作结果不等待动画。",
    "TypeScript 可从 jquanui/components/tree 导入 TreeApi。JquanUI.import(组件名) 会推断该类型。",
    "适合 PocketBase / Directus / Strapi / PbootCMS 里的栏目树、菜单树、权限树。",
    "1.0.1 优先复用 DOM 1.3 resolveElement；import 自动先加载/安装 DOM。手动 script 未加载 DOM、旧 DOM 缺少方法时保留原生回退；晚加载后复用。requires 不变。",
    "options.data/expandedKeys/checkedKeys 默认 []，selectedKey 默认 null，checkable/selectable 默认 true。key 转字符串；state() 返回键数组和总数，tree() 返回数据深拷贝。",
    "只管理本地树和键集合，不自动请求/保存；setData 清空展开、勾选与选择。disabled 禁用渲染控件，不是 API 权限约束，check 的后代级联仍包含 disabled 节点。不存在的 append/update/remove 返回 false。",
    "1.1：mount按根节点身份复用同一存活句柄，不合并新options；配置前用import(\"tree\",{install:false})。同id的新根挂载成功会退休旧实例；数据/键数组初始化失败不退休原owner。生成id避开存活记录，data-tree-id是内部标记，不要复制。api.destroy(target)同时核对根身份，伪造标记不会销毁其他根。",
    "所有句柄操作绑定原实例。首次destroy为true，重复/退休为false；退休state/tree返回null，其余操作false。释放click/change和仍由组件持有的标记，保留最后DOM/class/内容，不恢复初次HTML、不删除根。旧句柄和Core旧cleanup不会操作同根或同id的新实例；手动mount需要自行销毁。",
    "target为CSS或元素，falsy/未找到/非元素节点返回null，非法CSS抛SyntaxError；无裸id回退。节点事件只归最近data-tree-id根，嵌套已挂载树不误触父树；父树重绘仍替换全部后代，嵌套业务应在重绘前自行卸载。",
    "expand/collapse/toggle/expandAll/collapseAll/setData成功返回状态，退休false。select/check/append/remove/update先提交视图再派发专属事件，正常返回当前状态；事件中销毁/同id替换后返回null，已提交变化不回滚；同实例重入返回最新状态。append父键/update/remove未找到仍false；check未找到保留旧行为返回未变状态。",
    "根冒泡事件jquan:tree:expand/select/check/update的detail以独立状态快照为基础，附key及对应expanded/checked/action/parentKey/patch。程序expand/collapse/toggle/expandAll/collapseAll/setData不派发事件，expand仅用户按钮触发。文案Expand/Collapse固定英文；本切片不新增ARIA树键盘、三态或远程加载。数据key须唯一且稳定，update不宜改key/共享children；remove仍仅清指定key集合，后代键清理与模型约束另排。无新依赖；保留DOM服务复用，业务请求/持久化由应用组合。"
  ],
  "kind": "ui",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<section jq-tree id=\"demo-tree\">\n  <script type=\"application/json\" jq-tree-data>\n    [{\"key\":\"content\",\"label\":\"内容管理\",\"children\":[{\"key\":\"posts\",\"label\":\"文章\"}]}]\n  </script>\n</section>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式 / API 用法",
      "language": "javascript",
      "code": "const tree = JquanUIComponents.treeApi.mount('#demo-tree', {\n  data: nodes,\n  expandedKeys: ['content']\n});\n\ntree.select('posts');\ntree.append('content', { key: 'pages', label: '页面' });",
      "preview": false
    },
    {
      "id": "import-lifecycle",
      "title": "按需导入、参数化挂载与卸载",
      "language": "html",
      "code": "<section id=\"selection-root\"></section>\n<script src=\"./dist/core/JquanUI@Core.js\"></script>\n<script type=\"module\">\n  const component = await JquanUI.import('tree');\n  const handle = component.mount('#selection-root', { data: [{ key: 'content', label: '内容', children: [{ key: 'pages', label: '页面' }] }], expandedKeys: ['content'] });\n  window.addEventListener('pagehide', () => handle?.destroy(), { once: true });\n</script>",
      "preview": false
    },
    {
      "id": "stable-lifecycle",
      "title": "完整示例：按需挂载、修改与旧句柄隔离",
      "language": "html",
      "preview": false,
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><script src=\"./dist/core/JquanUI@Core.js\"></script></head><body class=\"p-6\">\n<main class=\"mx-auto max-w-lg grid gap-4\"><h1 class=\"text-xl font-bold\">栏目树</h1><section id=\"tree\"></section><div class=\"flex flex-wrap gap-2\"><button id=\"expand\" type=\"button\" class=\"px-4 py-2 border border-slate-300 rounded-lg\">展开全部</button><button id=\"recreate\" type=\"button\" class=\"px-4 py-2 border border-slate-300 rounded-lg\">重建实例</button></div><output id=\"status\" aria-live=\"polite\"></output></main>\n<script type=\"module\">\nconst api=await JquanUI.import('tree',{install:false}),root=document.querySelector('#tree'),status=document.querySelector('#status');\nconst data=[{key:'content',label:'内容',children:[{key:'pages',label:'页面'}]}];let handle=api.mount(root,{data});\nconst expand=()=>handle.expandAll();const recreate=()=>{const old=handle;old.destroy();handle=api.mount(root,{data});const isolated=old.select('pages')===false&&old.state()===null;status.textContent='旧句柄隔离：'+isolated;window.treeExample.isolated=isolated;};\nconst selected=event=>{status.textContent='已选：'+event.detail.selectedKey;};const expandButton=document.querySelector('#expand'),recreateButton=document.querySelector('#recreate');\nexpandButton.addEventListener('click',expand);recreateButton.addEventListener('click',recreate);root.addEventListener('jquan:tree:select',selected);\nwindow.treeExample={root,get handle(){return handle;}};\naddEventListener('pagehide',()=>{expandButton.removeEventListener('click',expand);recreateButton.removeEventListener('click',recreate);root.removeEventListener('jquan:tree:select',selected);root.remove();handle.destroy();},{once:true});\n</script></body></html>"
    }
  ],
  "schema": {
    "mount": {
      "signature": "api.mount(target, options?)",
      "options": [
        [
          "target",
          "string | Element",
          "必填",
          "CSS或元素；无匹配null，非法CSS抛错。"
        ],
        [
          "data",
          "TreeNode[]",
          "[]",
          "key字符串化，label缺失回key，children递归复制。"
        ],
        [
          "checkable / selectable",
          "boolean",
          "true / true",
          "显示勾选框 / 用户标题选择。"
        ],
        [
          "expandedKeys / checkedKeys",
          "(string | number)[]",
          "[]",
          "初始展开 / 勾选集合。"
        ],
        [
          "selectedKey",
          "string | number | null",
          "null",
          "初始选中。"
        ],
        [
          "classes",
          "Partial<Record<className,string>>",
          "内置原子类",
          "root/node/row/rowActive/rowHover/toggle/togglePlaceholder/checkbox/label/children/toolbar；toolbar当前不渲染。"
        ]
      ],
      "returns": "TreeHandle或null；同根复用，保留首次配置。"
    },
    "operations": {
      "signature": "handle.select/check/append/remove/update; handle.state/tree/destroy",
      "options": [
        [
          "key / parentKey",
          "string | number；parentKey可null",
          "必填",
          "null父键追加顶层；disabled仅约束用户控件，API和级联不拒绝。"
        ],
        [
          "checked",
          "boolean",
          "true",
          "false取消，其他值按true处理。"
        ],
        [
          "node / patch",
          "TreeNode / Partial<TreeNode>",
          "node必填 / patch {}",
          "append规范化复制，update浅合并。"
        ]
      ],
      "returns": "存活返回状态；append/update/remove未找到false；事件销毁后null；退休读null/操作false。destroy首次true、后续false。"
    }
  }
};
