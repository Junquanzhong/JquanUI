# 组件与生态 API

用于回答"这个交互有没有现成组件、怎么装、怎么销毁、生命周期边界在哪"。原子类见 [ATOMS.md](./ATOMS.md)，动效见 [MOTION.md](./MOTION.md)。

组件优先级：现成组件 → 扩展原组件 → 原生 HTML + 原子类 → 新组件。不许在业务页里重新实现已有的表格、分页、浮层、校验、请求、存储或模板逻辑。

## JavaScript 与组件

动态状态优先修改标准属性或 `data-state`，让原子变体负责视觉：

```js
button.setAttribute('aria-expanded', String(open));
panel.dataset.state = open ? 'open' : 'closed';
```

不要在 JavaScript 中反复写 `element.style.*`。动态类必须是完整可扫描字符串；无法静态发现时加入 `safelist` 或调用 `JquanUI.addSafelist()`。

需要提前准备动态 UI 时，按用途选择 API：`JquanUI.compile(classes)` 用于已确定且需要立即生成的类；`JquanUI.prefetch(classes, options)` 用于有数量、CSS 字节和同步耗时预算的受控预热。默认预算是 `maxClasses: 100`、`maxBytes: 100000`、`timeoutMs: 50`。检查返回值的 `accepted`、`skipped`、`reason` 和 `truncated`；`skipped[].reason` 只会是 `max-classes`、`max-bytes` 或 `timeout`。已处理类不会重复插入或占用本次字节预算。

```js
const result = JquanUI.prefetch(
  ['grid', 'gap-4', 'hover:bg-primary/90', 'before:block'],
  { maxClasses: 40, maxBytes: 32000, timeoutMs: 16 }
);

if (result.truncated) console.table(result.skipped);
```

### 浮层与分页主题

新页面在 Core/Full/Components **之前**配置 `componentPresets: { ui: 'semantic' }`，并提供 `surface`、`surface-muted`、`text`、`text-muted`、`border`、`accent`、`focus` 七个 `theme.semantic` light/dark 色值。`overlay` 缺省继承 `ui`，可显式设为 `'legacy'` 保留旧浮层，或单独设为 `'semantic'`。不运行中切换预设模式；日常切换根元素 `.dark/.light`、跟随系统或用 `setTheme()` 更新完整角色集合。

```js
// 先显式加载 overlayPreset.js、msg.js、pagination.js（Core 之后）。
const preset = JquanUIComponents.overlayPreset; // classes/tones/icons、mode、presets
const messageApi = JquanUIComponents.msgApi;
const paginationApi = JquanUIComponents.paginationApi;
const message = messageApi.show({ content: '保存成功', duration: 0 });
const pager = paginationApi.mount('#pager', { total: 120, showSizer: false });
// 卸载：message.close(); pager.destroy(); 预设无需 destroy。
```

Core、压缩 Core、Full 和 Components 入口都内置 `JquanUI.import`；只引入 Core 后即可按名称加载本地组件，命令式 Pagination 使用 `{ install: false }`。完整可复制 HTML 和配置参数见 `content/components/overlayPreset.js` 的 `semantic-minimum`，分页见 `content/components/pagination.js`。共享面板、Msg/Toast、Popover 箭头、分页和 Select/NumberInput 增强外观已接入；Tooltip 保持反色，Modal 表单待迁移。body 中的消息/portal 不继承触发器局部 `.dark`。状态图标用显式 dark 色档，阴影和遮罩保持固定。

### Select / NumberInput 主题组合

沿用上面的七角色配置与 `componentPresets.ui='semantic'`（组件加载前设置），然后命令式挂载：

```js
const [selectApi, numberApi] = await JquanUI.import(['select', 'numberInput'], { install: false });
const select = selectApi.mount('#flavor', { multiple: true }); // 原生 select
const number = numberApi.mount('#quantity', { largeStep: 5 }); // 原生 input[type=number]
select.setValue(['milk']);
number.step(5);
// 卸载：select.destroy(); number.destroy(); 原生字段和值保留。
```

完整 HTML、参数与销毁见两个组件页的 `semantic-minimum`。需 CSS color-mix()；Select 的 body 面板跟随页面主题，触发器跟随局部容器。NumberInput 的 classes 仅 mount 应用，颜色覆盖用 `!bg-red-100` 等 important 类。Select、Modal、Dialog、Drawer 和 Popover 已接入共享栈；Tooltip/Dropdown 等继续分批核对。

Select 的 mount/get 返回同一存活句柄，旧句柄不能控制同 id 重挂实例。远程搜索用 `remoteMethod(query, handle, {signal, requestId})`；输入立即取消旧请求，`searchDebounce` 只延迟新请求，`search()` 立即执行。只接收最新结果；错误保留候选，业务自行提示。close/update/destroy 取消异步工作。完整参数、键盘与示例见组件页 `remote-api`；手动加载需先引入 overlayManager.js。

### 历史颜色类的暗色语义映射（Core 4.72+，显式启用）

已有页面可以用 `darkMapping` 降低批量迁移成本。它默认关闭，只对 `map` 中列出的颜色令牌生成暗色 CSS 覆盖，不改写 DOM 或 class；映射目标必须是 `theme.semantic` 中的角色。

```js
window.JQUAN_CONFIG = {
  darkMapping: {
    enabled: true,
    map: { white: 'surface', 'slate-700': 'text', 'slate-200': 'border' }
  },
  theme: { semantic: {
    surface: { light: 'white', dark: 'slate-900' },
    text: { light: 'slate-700', dark: 'slate-100' },
    border: { light: 'slate-200', dark: 'slate-700' }
  } }
};
```

`bg-white/90`、`text-slate-700`、`border-slate-200` 以及对应的 `decoration-*`、`outline-*`、`ring-*`、`fill-*`、`stroke-*`、`caret-*`、`accent-*`、`placeholder:text-*` 会保留原亮色规则，并在 `.dark` 与 `prefers-color-scheme: dark` 下使用目标角色的 dark 值；透明度后缀会保留。`dark:bg-*`、`dark-class:*` 和 `dark-media:*` 等显式变体优先，不会再叠加自动映射。未列入 `map` 的历史类继续保持原义。`darkMapping` 必须在 Core 之前配置。

映射匹配主题节点自身和后代，例如 `<html class="dark bg-white">`；根 `.light` 阻止系统暗色回退。自动覆盖使用低权重主题条件，同一重要性、同类状态下显式 dark 规则优先；`!bg-white` 仍高于普通 `dark:bg-*`。`map` 的键为不带 `/90` 的颜色令牌，目标角色必须已配置；缺失角色会跳过。配置按颜色而非用途生效，`white -> surface` 也影响 `text-white`，需要保持白字时显式声明 `dark:text-white`。字号、边框宽度、任意值和阴影不参与映射。

占位符使用当前实际语法 `placeholder:text-slate-700`。Table semantic 预设已补齐正文、表头、空/加载状态、排序标记和工具栏按钮焦点环；完整示例见 `content/components/table.js`。排序 `<span>` 的键盘操作仍待后续迭代。验证用 `npm run check:dark-mapping`（Core/压缩/Full/静态提取、冷热缓存、系统/局部主题）和 `npm run check:semantic-theme`；切换检查使用可聚焦的刷新按钮，并保留节点/输入选区断言。

复用提示：`为旧页面配置显式 darkMapping，逐一核对相同颜色在背景、文字和图标中的用途，保留显式 dark 覆盖；用浏览器验证根节点、系统/局部主题、透明度、重要性、冷热缓存和静态 CSS，并同步文档与 skill。`

复用提示：`为现有 Msg/Toast/Popover/Pagination 接入 semantic 预设，先配置七个角色，保留 classes 覆盖；核对挂载层级与局部主题，执行明暗/系统主题、焦点、分页行为回归并同步文档和 skill。`

## 生态复用规范

JquanUI 采用“复用优先、原组件演进、独立能力解耦”的设计：

1. 先检查现有组件、API、适配器和工具链，优先直接调用公开能力。
2. 现有能力不足时，优先迭代原组件，保持旧 API 兼容并补齐通用能力。
3. 新组件只能调用扩展后的统一 API，不得复制 HTTP、存储、状态、分页、表格、校验或模板逻辑。
4. 只有职责边界或运行环境确实不同，才创建新的独立组件或适配器。
5. 扩展必须同步类型、文档、回归测试和聚合包。

例如：Data 请求复用 `JquanUIComponents.httpApi`；HTTP 缺少通用能力时先扩展 `http.js`，不要在 Data 中重新实现 `fetch()`。Data 的页面结果交给 `paginationApi.updatePage()`；持久化优先复用 `storageApi`，只有 IndexedDB 等不同存储模型才新增适配器。

每次新增生态能力前，AI 必须说明已检查哪些现有能力、为何不能直接复用、是否应先迭代原组件，以及新 API 的归属。

需要交互组件时先检查 `jquanui/components`，不要重复实现现有 button、dialog、dropdown、tabs、tooltip、table、form、upload、router 等能力。

## 组件调用规范

JquanUI Core 只负责原子 CSS。组件位于 `dist/components`，通过 `window.JquanUIComponents` 暴露；不要把组件 API 当成 Core API，也不要在只加载 Core 时调用组件。

### 选择引入方式

按实际需求选择最小入口：

```html
<!-- 1. 只使用原子排版：默认首选 -->
<script src="./js/JquanUI@core.min.js"></script>

<!-- 2. 使用少量组件：Core + 单组件文件 -->
<script src="./js/JquanUI@core.min.js"></script>
<script src="./dist/components/dialog.js"></script>

<!-- 3. 使用多个组件：Core + Components 聚合包 -->
<script src="./js/JquanUI@core.min.js"></script>
<script src="./dist/components/JquanUI@components.js"></script>

<!-- 4. 需要完整运行时和全部组件时才使用 Full -->
<script src="./dist/full/JquanUI@full.js"></script>
```

不要同时加载 Full、Core 和 Components 聚合包。不要同时加载 Components 聚合包和其中的单组件文件。npm 浏览器项目可使用 `import 'jquanui/core'` 和 `import 'jquanui/components/dialog'`；使用全部组件时使用 `import 'jquanui/components'`。

### 标准安装顺序

组件脚本注册的是组件定义，必须在 Core 就绪后安装：

```html
<script src="./js/JquanUI@core.min.js"></script>
<script src="./dist/components/dialog.js"></script>
<script>
  JquanUI.use(JquanUIComponents.dialog);
</script>
```

AI 必须遵守：

1. 先加载 Core，再加载组件脚本，再调用 `JquanUI.use()`。
2. 每个组件只安装一次；Core 会按组件名去重，但代码中仍不得重复调用。
3. 有依赖的组件先安装依赖，再安装主组件。
4. 声明式节点应在组件安装前已经存在；动态插入后可调用 `JquanUI.enhance(root)`。
5. 页面卸载、视图替换或测试结束时调用句柄/API 的 `destroy()`；不要遗留监听器和实例。
6. 不要猜测 API。先查 `js/components-docs.js` 中对应 `id`，再查 `dist/components/{name}.js` 的实际 `*Api` 导出。

依赖安装示例：

```js
JquanUI.use(JquanUIComponents.pagination);
JquanUI.use(JquanUIComponents.table);

JquanUI.use(JquanUIComponents.modal);
JquanUI.use(JquanUIComponents.formValidator);
JquanUI.use(JquanUIComponents.table);
JquanUI.use(JquanUIComponents.crud);
```

### 声明式优先，命令式补充

静态 HTML 优先写 `jq-*` / `data-jq-*` 属性，让插件自动增强：

```html
<div jq-tabs id="account-tabs">
  <nav jq-tab-list>
    <button type="button" jq-tab jq-target="#profile-panel">资料</button>
    <button type="button" jq-tab jq-target="#security-panel">安全</button>
  </nav>
  <div jq-tab-content>
    <section id="profile-panel" jq-tab-panel>资料内容</section>
    <section id="security-panel" jq-tab-panel>安全内容</section>
  </div>
</div>
```

需要数据、回调或程序控制时使用对应 API：

```js
const tabs = JquanUIComponents.tabsApi.mount('#account-tabs', {
  mode: 'fade'
});
JquanUI.use(JquanUIComponents.tabs);

tabs.goTo(1);
```

首次 options 需要在自动增强前 mount；如果插件已增强目标，使用已有句柄的 update({ mode: 'fade' })。

优先保存 `mount()` 返回的句柄，不要反复 mount 同一节点。更新时优先使用句柄的 `update()`、`patch()`、`setData()` 等现有方法，不要销毁 DOM 后重新实现组件。

### 高频组件范式

按钮通常只需声明式属性：

```html
<button type="button" jq-button data-variant="primary" data-size="sm">保存</button>
```

Dialog 是纯声明式组件，使用触发器和目标选择器；当前没有 `dialogApi`：

Dialog 1.5 使用共享 OverlayManager：`await JquanUI.import('dialog')` 自动安装依赖；手动脚本/npm 按 overlayManager → dialog 加载并安装。打开后统一管理顶层 Escape/Tab、焦点返回、嵌套滚动锁和 z-index；初始 `data-state="open"` 也加入栈。`jq-dialog-initial-focus` 放在面板内可见可用元素，关闭按钮可含图标。节点移除自动释放；不调用 `__jquan*` 私有方法或手写 body overflow。完整依赖、参数、状态与卸载见组件页 `shared-minimum`，回归使用 `node scripts/check-overlay-browser.cjs`、`node scripts/check-modal-browser.cjs`。

Drawer 1.2 通过 `const drawers = await JquanUI.import('drawer')` 自动安装 overlayManager → modal → drawer。`const panel = drawers.open({ id: 'filters', title: '高级筛选', content: '<p>条件</p>' })` 返回稳定包装句柄；`panel.state()` 读取 isTop/isClosing/destroyed/busy/closePending。update/patch 累积参数，返回相同句柄；服务也接受当前句柄。相同业务 id 再次 open 会销毁旧实例，旧句柄不影响替代实例。`await panel.close()` 的 true 表示开始退出动画；卸载用 `panel.destroy()` 立即清理。不要据 close 的 true 判断 DOM 已移除，不手写焦点或 body 锁。完整参数、回调、依赖与类型见 Drawer 页；回归运行 `node scripts/check-modal-browser.cjs`。

```html
<button type="button" jq-dialog-trigger jq-target="#confirm-dialog">打开</button>
<div jq-dialog id="confirm-dialog" aria-labelledby="confirm-title">
  <div jq-dialog-backdrop></div>
  <section jq-dialog-panel class="p-6">
    <h2 id="confirm-title">确认操作</h2>
    <button type="button" jq-dialog-close>取消</button>
  </section>
</div>
```

```js
JquanUI.use(JquanUIComponents.dialog);
```

数据表格先安装 pagination，再安装 table：

```js
JquanUI.use(JquanUIComponents.pagination);
JquanUI.use(JquanUIComponents.table);

const table = await JquanUIComponents.tableApi.mount('#records', {
  columns: [
    { key: 'name', title: '名称', sortable: true },
    { key: 'status', title: '状态' }
  ],
  data: rows
});

table.state();
```

表单校验使用原生 `form`、`label`、`name` 和约束属性，组件只补充规则与反馈：

```js
JquanUI.use(JquanUIComponents.formValidator);
const validator = JquanUIComponents.formValidatorApi.mount('#profile-form', {
  schema: { email: ['required', 'email'] }
});
const result = await validator.validate();
```

Toast、Msg、Copy 等命令式工具直接调用对应 API，不为它们重复创建状态系统：

```js
JquanUI.use(JquanUIComponents.toast);
JquanUIComponents.toastApi.success({ title: '保存成功' });
```

具体参数必须以当前组件文件为准，因为不同组件的 `mount/update/state/destroy` 签名可能不同。

### 基础服务组件调用规范

这些模块不是 Core 原子类，也不是页面级 CSS。使用前按“Core -> 组件脚本 -> use/install”加载；静态布局继续写 JquanUI 原子类，服务组件只处理运行时行为。

#### DOM 工具集

~~~html
<script src="./js/JquanUI@core.min.js"></script>
<script src="./dist/components/dom.js"></script>
<script>
  JquanUI.use(JquanUIComponents.dom);
  JquanDOM.ready(() => {
    const card = JquanDOM.create('article', {
      className: 'rounded-lg border border-slate-200 p-4 text-sm',
      text: '准备就绪'
    });
    JquanDOM.append('#root', card);
  });
</script>
~~~

JquanDOM / JquanUIComponents.domApi 支持 query/queryAll、create/build、append/prepend/before/after/remove/empty、html/text/val、attr/data/css、类名读写、节点关系、事件、表单序列化和三类原生观察器。目标参数可以是选择器、Element 或节点集合；on() 返回 handler，事件解绑时传给 off()；observer 需要调用 disconnect()。静态样式不要用 css() 逐项写回，优先原子类。

#### Permission 权限显示控制

~~~js
JquanUI.use(JquanUIComponents.permission);
const permissions = JquanUIComponents.permissionApi;
permissions.setPermissions(['component.read', 'component.write']);
permissions.setRoles(['admin']);
~~~

~~~html
<button type="button"
  data-permission="component.write"
  data-permission-deny="disable">
  保存
</button>
<div data-role-permission="admin">管理员区域</div>
~~~

has(values, mode)、hasRole(values, mode) 支持 some/every；can({ permission, permissionMode, role, roleMode }) 用于组合判断。默认拒绝会隐藏节点，data-permission-deny="disable" 会禁用控件。权限组件只控制前端显示，不替代服务端鉴权；权限变化后使用 refresh(root?)，不重新实现节点扫描。

#### Router 路由

~~~js
JquanUI.use(JquanUIComponents.router);
const router = JquanUIComponents.routerApi.create({
  root: '#router-view',
  mode: 'hash',
  routes: [
    { path: '/', title: '首页', component: '<h1>Home</h1>' },
    { path: '/users/:id', component: target => '<h1>User ' + target.params.id + '</h1>' }
  ],
  beforeEach: (to, from) => to.route?.meta?.public !== false
});
await router.push('/users/42');
~~~

句柄提供 current()、routes()、push(location)、replace(location)、resolve(location)、clearCache(path?)、destroy()。beforeEach 返回 false 取消导航，返回字符串执行重定向；afterEach 适合记录成功导航。component 可返回 HTML 字符串、Node，或 { content, destroy }。meta.permission/meta.role 会调用 Permission；keepAlive: true 配合 cacheLimit 使用。history 模式还需要服务器把未知路径回退到入口 HTML。

#### Store 状态仓库

~~~js
JquanUI.use(JquanUIComponents.storage);
JquanUI.use(JquanUIComponents.store);

const store = JquanUIComponents.storeApi.create({
  state: { filters: { status: 'all' }, page: 1 },
  persist: { key: 'filters', driver: 'local' }
});

const stop = store.watch(
  state => state.filters.status,
  status => console.log(status)
);
store.update('filters.status', 'active');
~~~

使用 getState() 读取完整快照，get(path, fallback?) 读取路径；set() 替换、patch() 深合并、update() 按路径更新。subscribe(listener, immediate?) 监听完整状态，watch(selector, listener, immediate?) 监听选择器，二者都返回取消函数。action(type, payload, meta) 记录动作，onAction() 监听动作；transaction() 适合一次性提交多项变更，reset() 恢复创建时的初始状态。persist 只能在 create() 中配置，并依赖 Storage 与对应 driver，不是 store 实例方法。视图销毁时取消订阅并调用 destroy()。

#### Toast 与 Msg

Toast 是卡片式操作反馈，使用 title/description；Msg 是更轻量的系统消息，使用 content。两者都通过 API 命令式调用：

~~~js
JquanUI.use(JquanUIComponents.toast);
const handle = JquanUIComponents.toastApi.success({
  title: '保存成功',
  description: '配置已更新'
});
handle.update({ description: '已同步' });
handle.close();
~~~

对应的 Msg 调用是 JquanUIComponents.msgApi.success({ content: '保存成功' })。两者都提供 show/info/success/warning/error/loading、update(id, options)、close(id)、closeAll(placement?)、config(options) 和 promise(promiseLike, states)；show() / loading() 返回 { id, close(), update() }。promise() 会把同一条 loading 通知更新为 success/error，并继续返回原 Promise 的结果或异常。不要为 Toast/Msg 重建一套状态管理；异步操作优先使用 promise()。

### 模板引擎

模板引擎属于 Components，不属于 Core：

```html
<script src="./js/JquanUI@core.min.js"></script>
<script src="./dist/components/template.js"></script>
<script>
  JquanUI.use(JquanUIComponents.template);
</script>
```

页面内公共模板使用 `include`：

```html
<template id="shared-card">
  <article class="rounded-lg border border-slate-200 p-4">
    <h3>{{ item.title }}</h3>
  </article>
</template>

<script type="text/jq-template" id="page-template">
  {% for item in items %}
    {% include 'shared-card' with { item: item } %}
  {% endfor %}
</script>

<main jq-template="page-template" data-jq-template-data='{"items":[]}'></main>
```

命令式模板使用：

```js
const templateApi = JquanUIComponents.templateApi;
const view = templateApi.mount('#view', {
  template: '<h2>{{ title }}</h2>',
  data: { title: 'JquanUI' },
  sanitize: true,
  safeExpressions: true
});

view.patch({ title: '更新后的标题' });
```

`{{ value }}` 默认转义，`{!! html !!}` 输出原始 HTML。模板或数据不完全可信时启用 `sanitize: true` 和 `safeExpressions: true`，并避免原始 HTML 输出。

统一安全场景优先使用 `safe: true`，不要只打开其中一项：它会同时启用安全表达式、HTML 净化、资源协议过滤和过滤器白名单。需要自定义过滤器时显式提供 `safeFilters`，并只加入无副作用、无 HTML 注入能力的过滤器。CLI 页面构建使用 `--safe`。

外部公共 HTML 模板已支持。必须先注册加载器，再安装 Template 插件：

```js
const templateApi = JquanUIComponents.templateApi;

templateApi.useLoader({
  name: 'JQFileLoader',
  base: './templates/',
  extensions: ['.html'],
  cache: {
    maxEntries: 64,
    ttl: 300000,
    version: 'site-v1'
  }
});

JquanUI.use(JquanUIComponents.template);
```

页面模板可以直接引用公共文件：

```html
<script type="text/jq-template" id="page-template">
  {% include 'header.html' %}
  <main>{{ title }}</main>
  {% include 'footer.html' %}
</script>

<div jq-template="page-template" data-jq-template-data='{"title":"首页"}'></div>
```

外部文件通过 `fetch()` 加载，页面必须运行在 HTTP 服务中，不能依赖 `file://`。命令式调用使用 `renderAsync()` / `mountAsync()`；同步 `render()` 不加载外部文件。可使用 `preload()`、`clearTemplateCache()`、`templateCacheSize()` 和 `inspectTemplate()` 管理缓存。外部缓存使用有上限的 LRU；`ttl` 单位是毫秒，`0` 表示不过期，部署新模板时顺延 `version`。编译缓存默认最多 500 项，特殊长生命周期页面可通过 `cacheLimit` 调整。默认禁止父级 `..` 路径、跨域 URL 和非 `.html/.htm` 文件；只有明确需求时才调整加载器选项。

调试多文件模板时使用 `await templateApi.dependencyGraph('page.html')` 获取递归依赖图；动态 include 表达式会进入 `dynamicDependencies`，不会被误请求为文件。捕获渲染错误时读取 `templateName`、`includeChain`、`position` 和 `snippet`，不要通过解析错误消息猜文件。`inspect(name)` 是 `inspectTemplate(name)` 的简写。

Vite 开发服务器会自动监听 `.html/.htm` 模板变化、清除匹配缓存并重渲染已挂载实例，生产构建不会注入 HMR 客户端。只有项目已有其他模板热更新方案时才配置 `templateHmr: false`。自定义开发服务器可以派发 `jquan:template:update` 事件，或直接调用 `templateApi.invalidate(name)` / `await templateApi.refresh(name)`。

生产静态站优先在构建期展开公共模板，避免浏览器运行时 `fetch()`：

```bash
npx jquan-extract --render-html ./pages --html-output ./dist --templates ./templates --data ./site.json
```

AI 使用该命令时必须把页面入口与公共模板目录分开：`pages` 只放需要输出的页面，`templates` 放 header、footer、layout 等片段。目录构建会保持页面相对路径；`site.json` 必须是对象。不得用 `..` 绕出模板根目录。需要在 Node 中接入时使用 `buildTemplatePages()`；只渲染一个页面字符串时使用 `renderTemplateFile()`，不要另写正则替换 include。

如果页面必须保留客户端模板渲染，则改用生产模板预打包，不要让每个 include 单独请求：

```bash
npx jquan-extract --bundle-templates ./templates --template-bundle-output ./dist/jquan.templates.js --templates ./templates
```

生成脚本可在 `template.js` 之前或之后加载；它写入 `window.JQUAN_TEMPLATES`，并在 API 已存在时调用 `registerTemplates()`。Vite 项目配置 `templateInput`、`templateRoot`、`templateBundle` 即可自动发射和注入；只有项目自行管理脚本标签时才设 `templateBundleInject: false`。静态内容优先用 `--render-html` 直接生成最终 HTML，确实需要浏览器数据驱动时才使用模板 bundle。

需要审计依赖或做精确缓存时，增加 `--template-bundle-report`，或在 Vite/PostCSS 中配置 `templateBundleReport`。SSR 代码优先使用语义明确的 `renderToString()` / `renderToStringAsync()`。

只有大模板且频繁更新、需要保留输入焦点或局部 DOM 状态时才设置 `patch: true`；普通页面不要启用，默认 `innerHTML` 更快。Patch 不是业务状态管理，仍应通过 `data`、句柄和标准属性更新状态。

### Iframe 通信组件

父页面与 iframe 子页面通信使用独立的 `iframeBridge`，不要在业务页面重复封装 `window.postMessage`。先加载 Core 和组件脚本，再安装组件：

```html
<script src="./dist/core/JquanUI@Core.js"></script>
<script src="./dist/components/iframeBridge.js"></script>
<script>
JquanUI.use(JquanUIComponents.iframeBridge);

const bridge = JquanUIComponents.iframeBridgeApi.createParent({
  iframe: '#report-frame',
  targetOrigin: window.location.origin,
  namespace: 'report'
});

bridge.on('ready', () => bridge.send('context', { locale: 'zh-CN' }));
bridge.on('request:health', () => ({ ok: true }));
const result = await bridge.request('load', { page: 1 });
bridge.destroy();
</script>
```

子页面使用 `createChild({ targetOrigin, namespace })`，请求处理器使用 `on('request:name', handler)`，普通消息使用 `on('name', handler)`。`ready()` 完成 handshake 后再发送依赖连接的请求。`targetOrigin` 必须是明确 origin；`targetOrigin: '*'` 只有显式设置 `allowAnyOrigin: true` 才会被接受。MessageChannel 默认启用，不能用时自动回退到 `postMessage`。销毁页面或 iframe 前调用 `destroy()`。

安全边界：通信协议只验证协议版本、命名空间、来源和消息源，不验证业务权限。不要把 payload 直接写入 `innerHTML`、执行为代码或当作登录授权；服务端权限仍需独立校验。

### Favicon 图标组件

浏览器标签页图标、未读数量和加载/成功/错误状态使用独立的 `favicon` 组件，不要在业务页面重复操作 `link[rel="icon"]` 或引入重复的 Favico 封装。它不依赖 Core，但推荐在 Core 后加载并安装：

```html
<script src="./dist/core/JquanUI@Core.js"></script>
<script src="./dist/components/favicon.js"></script>
<script>
JquanUI.use(JquanUIComponents.favicon);

const favicon = JquanUIComponents.faviconApi;
favicon.set('/assets/brand.svg');
favicon.badge(12, { color: '#dc2626' });
favicon.status('loading');
setTimeout(() => favicon.status('success'), 800);
</script>
```

公开能力：

- `set(source, options)` 设置 href、`{ svg }` 或 `{ canvas }` 图标，成为当前实例的 base icon。
- `badge(value, options)` 生成未读数量徽标；数字超过 999 显示 `999+`，空值通过 `clear()` 返回 base icon。
- `status('idle' | 'loading' | 'success' | 'error' | 'warning' | 'info', options)` 生成内置状态图标；loading 默认按帧更新，可用 `animate: false` 关闭。
- `watch({ light, dark })` 根据 `prefers-color-scheme` 选择图标，返回停止监听的函数。
- `clear()` 清除徽标/状态并恢复实例 base icon；`restore()` 恢复调用前原始 link；`destroy()` 停止计时器、主题监听并恢复原始图标。
- `create(options)` 创建独立句柄；多个句柄共享一个受管 favicon 节点，销毁非当前 owner 不会误删其他实例的图标。

输入规则：优先使用项目已有的静态 favicon URL；SVG 仅传入受信任的 `<svg>` 字符串，组件会拒绝 `script`、`foreignObject`、事件属性、脚本协议和 HTML 数据源；Canvas 必须能通过 `toDataURL('image/png')` 导出。组件会复用已有 `link[rel~="icon"]`，没有时才创建一个，不要为每次状态更新手动插入新的 link。

组件与 `notificationCenterPanel`、`msg` 或 `Data` 配合时，只传递未读数量或状态结果；不要把 favicon 当作通知队列、持久化层或权限提示的替代品。完整参数与开发者示例见 `components.html`。

### HTTP 请求客户端

HTTP 是纯 JavaScript 服务组件，不提供声明式 DOM。先加载 Core、HTTP 文件并安装组件，再通过 `JquanUIComponents.httpApi` 或独立实例调用：

```html
<script src="./dist/core/JquanUI@Core.js"></script>
<script src="./dist/components/http.js"></script>
<script>
  JquanUI.use(JquanUIComponents.http);
  const api = JquanUIComponents.httpApi.create({
    baseURL: '/api',
    timeout: 10000,
    retries: 2
  });
</script>
```

使用 `get/delete/head/options` 发送无请求体请求，使用 `post/put/patch` 发送 JSON、文本、Blob、FormData 或 URLSearchParams。普通对象默认序列化为 JSON，文件表单使用 `postForm()`，不要手动设置 multipart boundary。

```js
const response = await api.get('/contacts', {
  params: { status: 'active', page: 1 },
  responseType: 'json'
});
console.log(response.data, response.status, response.duration);

const created = await api.post('/contacts', { name: 'Ada' });
```

响应统一包含 `requestId`、`data`、`status`、`headers`、`config`、`url`、`ok`、`duration` 和 `raw`。非 2xx 默认抛出 `JquanHttpError`，读取 `error.code`、`error.response` 和 `error.config`，不要只依赖字符串消息。`timeout` 会产生 `ERR_TIMEOUT`；网络失败通常为 `ERR_NETWORK`；取消使用 `cancelSource()` 和 `isCancel()`：

```js
const source = api.cancelSource();
const pending = api.get('/report', { signal: source.signal });
source.cancel('离开报表页');
try {
  await pending;
} catch (error) {
  if (JquanUIComponents.httpApi.isCancel(error)) return;
  throw error;
}
```

拦截器 `use()` 返回移除函数；路由离开、组件销毁和测试结束时必须调用它。`setAuth({ token })` 或 `setAuth({ getToken })` 默认生成 Bearer Authorization 头，公共请求默认实例可直接调用 `httpApi.get()`。Data、Crud、Upload 等能力必须复用 HTTP，缺少通用能力时先扩展 HTTP 并补类型、文档和测试。

### i18n 国际化

i18n 同时支持声明式 DOM 和命令式 API。先注册消息，再初始化一次；用户操作时调用 `setLocale()`，不要在每次切换时重复 `init()`。

#### 消息 key 的三种组织方式

运行时的完整寻址形式是 `locale -> namespace -> key`。`registerMessages()` 的输入可以按下面三种方式组织：

| 语言包形状 | 注册调用 | 节点 key | 适用场景 |
| --- | --- | --- | --- |
| 平铺（默认） | `registerMessages({ 'zh-CN': { greeting: '你好' } })` | `greeting` 或 `common.greeting` | 小页面；所有消息放入默认 `common` namespace |
| 显式嵌套 | `registerMessages({ 'zh-CN': { common: { greeting: '你好' }, account: { title: '账户' } } }, { nested: true })` | `common.greeting`、`account.title` | 多模块语言包；namespace 名称明确 |
| 单语言 namespace | `registerLocale('zh-CN', { title: '账户' }, { namespace: 'account' })` | `account.title`（或节点加 `data-i18n-namespace="account"` 后使用 `title`） | 按需加载或独立维护的模块 |

资源顶层值全部为对象，且出现 `common` 或 `fallbackNamespaces` 中的名称时，会自动按 namespace 拆分；其他 namespace 使用 `{ nested: true }` 明确声明。普通嵌套消息可用 `{ nested: false }`，或显式传入 `{ namespace }` 避免自动识别。点号路径在同一 namespace 内继续表示嵌套对象，例如 `common.menu.file`；带点号的字面 key 也支持。

```js
const i18n = JquanUIComponents.i18nApi;
i18n.registerMessages({
  'zh-CN': {
    common: { greeting: '你好，{{name}}', menu: { file: '文件' } },
    account: { title: '账户' }
  },
  'en-US': {
    common: { greeting: 'Hello, {{name}}', menu: { file: 'File' } },
    account: { title: 'Account' }
  }
}, { nested: true });
```

原生 HTML 使用 `data-i18n` 翻译文本，`data-i18n-placeholder`、`data-i18n-title` 翻译属性，控件值使用 `data-i18n="key" data-i18n-target="value"`。`data-i18n-params` 传入 JSON 插值参数，`data-i18n-switcher` 提供语言切换按钮：

```html
<h1 data-i18n="common.greeting" data-i18n-params='{"name":"Ada"}'>欢迎</h1>
<h2 data-i18n="title" data-i18n-namespace="account">账户</h2>
<button type="button" data-i18n-switcher="en-US">English</button>
```

#### init 与 setLocale 的完整生命周期

页面先引入 Core、`dist/components/localStorage.js` 和 `dist/components/i18n.js`。下面代码放在 DOM 后的 `<script type="module">`；localStorage 供 `persist:true` 使用：

```html
<h1 data-i18n="greeting" data-i18n-params='{"name":"Ada"}'>欢迎</h1>
<button type="button" data-locale="zh-CN">中文</button>
<button type="button" data-locale="en-US">English</button>
```

```js
JquanUI.use(JquanUIComponents.localStorage);
JquanUI.use(JquanUIComponents.i18n);
const i18n = JquanUIComponents.i18nApi;
i18n.registerMessages({
  'zh-CN': { greeting: '你好，{{name}}' },
  'en-US': { greeting: 'Hello, {{name}}' }
});

await i18n.init({
  locale: 'zh-CN',
  fallbackLocale: 'en-US',
  availableLocales: ['zh-CN', 'en-US'],
  detectOrder: ['storage', 'default'],
  persist: true,
  autoObserve: false,
  syncDocument: true
});

document.querySelectorAll('[data-locale]').forEach(button => {
  button.addEventListener('click', async () => {
    await i18n.setLocale(button.dataset.locale, { reason: 'language-button' });
  });
});
```

`init()` 只初始化一次；再次调用只合并配置，不执行切换。`setLocale()` 在 `autoLoad:true` 时等待资源，始终重新翻译整个 `document`，同步 `<html lang>` 与 RTL 的 `dir`，并触发 `change`。`persist:true` 依赖已引入的 localStorage API，或 Storage 门面及对应 driver。演示/测试使用 `persist:false` 和 `detectOrder:['default']` 固定初始语言；默认检测顺序是 URL、存储、HTML、浏览器、默认值，单独传入 `locale` 不会覆盖较高优先级来源。

默认插值会写入 `textContent` 并转义参数。句子包含 `<b>`、链接等结构时，优先拆成多个 key；只有语言包完全可信且确实要保留标签时，才使用 `data-i18n-html` 或 `data-i18n-target="html"`：

```html
<!-- 推荐：每个结构片段独立翻译，保留 DOM 语义 -->
<p><b data-i18n="meal.time">早餐</b><span data-i18n="meal.name">牛奶</span></p>
<!-- 仅对完全可信的语言包开放 HTML -->
<p data-i18n="meal.markup" data-i18n-html></p>
```

`data-i18n-html` 只作为标记，key 仍由 `data-i18n` 提供；HTML 模式没有内置标签/key 白名单，且该标记关闭插值转义。只为应用审核过的静态语言包 key 开放 HTML（例如 `new Set(['meal.markup'])`），语言包中的外部输入需要在进入引擎前净化。`data-i18n-target="html"` 保留参数转义，但也不净化语言包标签。父节点不要同时加文本 key，否则会替换后代结构。

小页面通常无需额外监听，切换时由 `setLocale()` 翻译 `document`。已有内容的局部更新调用 `translate(root)`；持续注入的列表/模板可调用 `observe(root)` 增量翻译新增节点。它不改变语言切换的全量行为，也不监听参数属性变化。`autoObserve` 默认 true，初始化会观察 body；要管理局部根应设 `autoObserve:false`。观察器是引擎级单一资源，重复 `observe()` 会替换旧根；它不立即翻译已有节点。视图卸载时调用 `disconnect()`，`on('change', handler)` 返回的取消函数另行调用。

```js
const panel = document.querySelector('#messages'); // 已存在的容器
const row = document.createElement('p');
row.dataset.i18n = 'greeting';
row.dataset.i18nParams = JSON.stringify({ name: 'Ada' });
panel.append(row);
i18n.translate(panel);       // 一次性局部更新
i18n.observe(panel);         // 后续插入自动增量翻译
// 无 observe 时，新插入的 data-i18n-switcher 还需 i18n.bindSwitchers(panel)
// 路由卸载：i18n.disconnect();
```

列表、数量和日期使用数据驱动渲染：循环创建节点后设置 `data-i18n` 与 `data-i18n-params`，再局部翻译，不为每种语言复制列表模板。复数使用 `t(key, { count })`；`tn/td/tc` 将数字/日期/货币格式化后放入 `{{value}}`，不会自动传入 `count`。语言包可通过 `localesPath` 或 `loader(locale, options)` 异步加载；开启 `autoLoad` 后 `init()` 与 `setLocale()` 会等待资源。

### Storage 存储生态

Storage 是统一门面，不是新的介质。使用它前必须加载并安装 `localStorage`、`sessionStorage`、`cookie` 三个 driver，再安装 `storage`：

```js
JquanUI.use(JquanUIComponents.localStorage);
JquanUI.use(JquanUIComponents.sessionStorage);
JquanUI.use(JquanUIComponents.cookie);
JquanUI.use(JquanUIComponents.storage);

const storage = JquanUIComponents.storageApi;
storage.config({ namespace: 'crm', defaultDriver: 'local' });
storage.set('filters', { status: 'active' }, { ttl: 86400000 });
const filters = storage.get('filters', {});
```

统一 API 包括 `get`、`set`、`remove`、`has`、`touch`、`keys`、`entries`、`getMany`、`setMany`、`clear` 和 `purgeExpired`。单次操作通过 `{ driver: 'session' }` 覆盖默认 driver；`storage.driver('cookie')`、`storage.local()`、`storage.session()` 可读取原始 driver。对象和数组自动序列化，TTL 单位为毫秒；Cookie 自身的 `maxAge` 单位是秒。

支持事件的 driver 的 `on(key, callback)` 返回取消函数。localStorage 会转发当前页写入和其他标签页的 `storage` 事件；sessionStorage 只在当前标签页有效。默认 `clear()` 只清理当前 namespace，跨项目或测试环境务必设置独立 namespace。存储不可用时先检查 `isAvailable()`，不要把 localStorage、sessionStorage 或可脚本读取的 Cookie 当作密钥保管区。

### 组件索引

优先复用下列已有组件，不要重新实现同类能力：

- 基础交互：`button`、`accordion`、`tabs`、`dialog`、`modal`、`drawer`、`dropdown`、`popover`、`tooltip`、`select`。
- 表单与输入：`formValidator`、`schemaForm`、`tagInput`、`upload`、`relationPicker`、`mediaPicker`、`filterBuilder`。
- 数据与内容：`table`、`pagination`、`tree`、`infiniteScroll`、`mdViewer`、`codeBlock`、`carousel`、`video`、`audio`、`map`。
- 反馈与输出：`toast`、`msg`、`notificationCenterPanel`、`copy`、`export`、`print`、`watermark`、`favicon`。
- 应用能力：`router`、`appShell`、`http`、`store`、`storage`、`localStorage`、`sessionStorage`、`cookie`、`permission`、`i18n`、`template`、`dom`。
- 组合能力：`crud`、`kanbanBoard`、`approvalFlow`、`auditTimeline`、`commentThread`、`revisionCompare`、`taskInbox`、`workspaceSwitcher` 等。

组件索引只用于发现能力。实际调用前必须核对当前组件文档和源码，尤其是组合组件的依赖、异步返回值和销毁方法。

### 组件样式规则

- 组件外层布局仍使用 Core 原子类，不把业务页面布局塞进组件配置。
- 优先通过组件提供的 `classes`、variant、size 或状态属性定制；没有公开入口时再评估扩展。
- 不修改组件内部生成 DOM 的私有 class，不依赖未文档化结构写深层 CSS。
- 动态状态优先使用 `aria-*`、`data-state` 和原生属性，配合 Core 变体。
- 组件不存在时，先判断能否用原生 HTML + Core 原子类完成；只有重复且通用的交互才新增组件。

表单优先使用 `field-sizing-content` / `field-sizing-fixed`、`color-scheme-light` / `color-scheme-dark` 和 `caret-*`，不要为原生控件尺寸、深浅色控件或光标颜色新增 CSS。

现代排版优先使用 `text-wrap-stable`、`text-box-trim-*`、`text-box-edge-*`、`interpolate-size-*` 和 `box-decoration-*`，只有引擎没有对应语义映射时才写 CSS。

## 生命周期契约

下面几条在升级、同 id 重挂、销毁重入时最容易出错。改动相关组件或写路由卸载逻辑前，逐条核对。

### Carousel / Tabs 最小闭环

类型分别从 `jquanui/components/carousel` / `jquanui/components/tabs` 导入；`JquanUI.import('carousel')` / `import('tabs')` 返回精确 API 类型。mount / update 的同步回调若销毁或替换当前实例，原调用返回 null；检查返回值再使用句柄。Carousel next / prev / 自动播放同步公开 currentIndex。回归命令：`npm run check:highfreq-lifecycle`（Core、压缩 Core、Full、Components）。

### Popover 共享生命周期与表单组合

Popover 1.5 通过 `await JquanUI.import('popover')` 安装 OverlayManager；需要 mount(options) 时使用 `{ install: false }`，先命令式挂载再自动增强。重复 mount 返回相同句柄且保留初始配置。多个 Popover 独立进入共享栈，Escape/Tab/外部 click 仅由顶层处理，不锁滚动。click 默认自动聚焦并 trap；hover 默认不移动或 trap 焦点，业务可显式配置 trapFocus。`state()` 为 boolean，销毁后 null；旧句柄和 API 使用旧句柄不能影响重新挂载的实例。卸载时移除声明属性及视图根节点，再 destroy；组件取消定位帧与监听，owner 移除也会关闭层。完整参数/返回/依赖/限制见 Popover 页。

Modal 表单提交统一由 Modal 管理，FormValidator 只校验，不触发原生提交；更新/销毁清理校验句柄与旧提交，旧异步结果不关闭新表单或清除新 busy。用 `node scripts/check-modal-browser.cjs` 与 `node scripts/check-popover-browser.cjs` 验证组合。

FormValidator 1.1 的 mount/get 返回同一存活句柄，自动 enhance 保留手动 mount 的选项；同 id 新表单退休旧实例，旧节点或句柄 destroy 不删除新实例。用 handle.updateSchema(patch) 合并规则并重新绑定事件；reset/updateSchema/destroy 使旧异步结果失效，同字段只应用最新请求，淘汰结果含 valid:false、cancelled:true。卸载保存并调用原 handle.destroy()；状态读取 handle.state().destroyed。独立应用自行提交要给 onSuccess 并返回 false，否则有效表单默认调用原生 submit。示例见 FormValidator stable-lifecycle；运行 `node scripts/check-form-validator-browser.cjs` 与 Modal 组合回归。
