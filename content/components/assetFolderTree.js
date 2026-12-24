// JquanUI component documentation: assetFolderTree
export default {
  "id": "assetFolderTree",
  "title": "AssetFolderTree",
  "chinese": "素材目录树",
  "category": "页面结构",
  "version": "1.1.0",
  "file": "dist/components/assetFolderTree.js",
  "api": "JquanUIComponents.assetFolderTreeApi",
  "summary": "只需折叠目录可复制 admin-blocks.html#assetFolderTree。需要激活节点、展开祖先路径和更新数据时使用本组件。目录按钮负责选中，独立按钮负责展开或折叠分支。",
  "install": "const api = await JquanUI.import('assetFolderTree', { install: false });",
  "declarative": "<aside jq-asset-folder-tree id=\"asset-folders\" aria-label=\"素材目录\"></aside>\n<script type=\"module\">\n  const api = await JquanUI.import('assetFolderTree');\n  api.mount('#asset-folders')?.setItems([{ id: 'images', title: '图片' }]);\n</script>",
  "imperative": "const api = await JquanUI.import('assetFolderTree', { install: false });\nconst tree = api.mount('#asset-folders', {\n  items: [{ id: 'root', title: '素材', children: [{ id: 'images', title: '图片' }] }],\n  labels: { expand: '展开', collapse: '折叠' }\n});\ntree?.activate('images'); // 自动展开 root\n// 卸载时调用 tree?.destroy()。",
  "attrs": [
    [
      "`jq-asset-folder-tree`",
      "声明式宿主。动态插入后可调用 JquanUI.enhance(root)。"
    ],
    [
      "`id / title / meta / children`",
      "可嵌套的目录数据。id 接受字符串或数字，title 和 meta 按纯文本展示。"
    ]
  ],
  "methods": [
    [
      "api.mount(target, options?)",
      "按宿主元素挂载，重复挂载复用句柄，未找到宿主返回 null。"
    ],
    [
      "handle.activate(itemId)",
      "选中目录，展开它的祖先及自身分支。目录按钮也执行该操作。"
    ],
    [
      "handle.toggle(itemId)",
      "单独展开或折叠分支。折叠时若焦点位于后代目录，焦点回到该分支的展开按钮。"
    ],
    [
      "handle.setItems(items)",
      "替换整棵目录。保留仍有效的展开项，已移除的选中项回退到根层第一项或空字符串。展开选中项的祖先。会重新创建目录按钮。"
    ],
    [
      "handle.state()",
      "返回独立的 { id, active, expanded, items } 快照。"
    ],
    [
      "handle.destroy() / api.destroy(target)",
      "清理组件内容和监听，保留业务节点。首次返回 true，重复销毁返回 false，旧句柄的读写方法返回 null。"
    ]
  ],
  "notes": [
    "按需导入自动加载 DOM，既有手动 script 保留原生选择器和元素回退。声明式宿主移除时自动销毁，命令式由调用方释放自己的监听并销毁句柄。",
    "条目及自定义字段需可 JSON 序列化。ID 转为字符串，缺失 ID 与后续重复 ID 会获得树内唯一的 folder-N。需跨 setItems 保留状态时请给每项提供稳定且唯一的 ID。",
    "使用原生按钮，Tab 切换焦点，Enter 或空格触发。选中目录具有 aria-current，分支控制报告 aria-expanded。",
    "jquan:asset-folder-tree:change 冒泡，detail 包含快照、action 和可选 itemId。activate、toggle、setItems 可用于触发业务过滤等操作。未知目录和叶子上的 toggle 保持静默。同步监听更改或销毁实例时，外层操作返回 null。"
  ],
  "kind": "ui",
  "examples": [
    {
      "id": "declarative",
      "title": "声明式用法",
      "language": "html",
      "code": "<aside jq-asset-folder-tree id=\"asset-folders\" aria-label=\"素材目录\"></aside>\n<script type=\"module\">\n  const api = await JquanUI.import('assetFolderTree');\n  api.mount('#asset-folders')?.setItems([{ id: 'images', title: '图片' }]);\n</script>",
      "preview": true
    },
    {
      "id": "imperative",
      "title": "命令式挂载",
      "language": "javascript",
      "code": "const api = await JquanUI.import('assetFolderTree', { install: false });\nconst tree = api.mount('#asset-folders', {\n  items: [{ id: 'root', title: '素材', children: [{ id: 'images', title: '图片' }] }],\n  labels: { expand: '展开', collapse: '折叠' }\n});\ntree?.activate('images'); // 自动展开 root\n// 卸载时调用 tree?.destroy()。",
      "preview": false
    },
    {
      "id": "import-lifecycle",
      "title": "按需加载、键盘展开和卸载",
      "language": "html",
      "code": "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>素材目录</title>\n<script src=\"./dist/core/JquanUI@Core.js\"></script></head>\n<body class=\"bg-slate-50 text-slate-800\">\n<main class=\"mx-auto grid max-w-xl gap-4 p-4 sm:p-8\">\n  <h1 class=\"text-2xl font-bold\">素材目录</h1>\n  <nav id=\"folders\" aria-label=\"素材目录\"></nav>\n  <p id=\"outcome\" role=\"status\" class=\"text-sm\">当前目录：全部素材</p>\n</main>\n<script type=\"module\">\nconst api = await JquanUI.import('assetFolderTree', { install: false });\nconst root = document.getElementById('folders');\nconst outcome = document.getElementById('outcome');\nconst handle = api.mount(root, { items: [\n  { id: 'assets', title: '全部素材', meta: '24', children: [\n    { id: 'images', title: '图片', meta: '18' },\n    { id: 'video', title: '视频', meta: '6' }\n  ] }\n], labels: { expand: '展开', collapse: '折叠' } });\nconst listeners = new AbortController();\nroot.addEventListener('jquan:asset-folder-tree:change', ({ detail }) => {\n  if (detail.action === 'toggle') outcome.textContent = detail.expanded.includes(detail.itemId) ? '目录已展开' : '目录已折叠';\n  if (detail.action === 'activate') {\n    const button = root.querySelector('[aria-current=\"true\"]');\n    outcome.textContent = '当前目录：' + button.textContent;\n  }\n}, { signal: listeners.signal });\nwindow.addEventListener('pagehide', event => {\n  if (event.persisted) return;\n  listeners.abort();\n  handle.destroy();\n});\nawait JquanUI.compile([...document.querySelectorAll('[class]')].map(node => node.className).join(' '));\nwindow.folderDemo = { root, handle };\n</script></body></html>",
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
          "AssetFolderItem[]",
          "[]",
          "目录及子目录。"
        ],
        [
          "active",
          "string | number",
          "根层第一项或空字符串",
          "初始选中项。传空字符串表示不选中。"
        ],
        [
          "expanded",
          "(string | number)[]",
          "[]",
          "初始展开的分支。选中项的祖先会自动加入。"
        ],
        [
          "labels",
          "{ expand?, collapse? }",
          "Expand / Collapse",
          "展开按钮的无障碍文案，后接目录名。"
        ],
        [
          "classes",
          "object",
          "内置样式",
          "root、item、row、button、meta、children、toggle。"
        ]
      ],
      "returns": "AssetFolderTreeHandle | null"
    }
  }
};
