# 观澜台 Guanlan Console

基于 JquanUI 的 B 端浅色大屏设计项目。项目视觉基准来自 `design-references/reference-dashboard.png`，核心关键词是：浅色、蓝紫、玻璃浮层、柔和 3D 地图、数据驾驶舱。

## 目录

- `design-references/`：原始参考图与后续视觉样本。
- `style-extraction/`：从参考图提取出的设计语言、参数和落地规则。
- `design-system/tokens/`：JquanUI 主题令牌、shortcut 与可复用样式入口。
- `design-system/components/`：后续沉淀的业务组件规范。
- `pages/`：可直接预览的页面原型与业务页面。
- `scripts/`：页面共享脚本。`guanlan-preferences.js` 同时承载中英文文案词典、深浅色与语言切换；`check-guanlan-i18n.cjs` 是文案闸门。
- `verification/`：视觉校验截图、检查记录和后续自动化脚本。

## 本地预览

页面用 `../../../` 引用 `dist/` 与 `assets/`，**站点根必须是 `JquanUI V3.2` 这一层**，不能直接开 `pages/` 下的文件：

```powershell
# 仓库根目录（JquanUI V3.2）起静态服务，端口别和 pitchdeck 的 5180 撞
python -m http.server 5181 --bind 127.0.0.1 --directory "D:\OneDrive\Documents\web\JquanUI V3.2"
# 然后访问 http://127.0.0.1:5181/projects/guanlan-console/pages/home.html
```

## 验证

```bash
# 在仓库根目录：页面骨架与共享运行时
node scripts/verify-guanlan-pages.cjs

# 在仓库根目录：原子类提取体检
node dist/cli/jquan-extract.cjs --doctor --input .\projects\guanlan-console\pages --config .\projects\guanlan-console\jquan.config.cjs --json

# 在 projects/guanlan-console：中英文文案零残留（退出码非 0 即存在未翻译文案）
node scripts/check-guanlan-i18n.cjs

# 在 projects/guanlan-console：侧栏单一模板 + 每页恰好一个一级/二级高亮 + 面包屑与组一致
node scripts/check-guanlan-nav.cjs

# 在 projects/guanlan-console：运行时文案零残留（需先起 5181 服务；会开无头 Edge 逐页扫，约 2.5 分钟）
pwsh -NoProfile -File scripts/check-guanlan-i18n-runtime.ps1
```

**为什么有两道文案闸门**：`check-guanlan-i18n.cjs` 是静态扫源码，快，但组件和脚本在运行时生成的文案它看不见——例如通知中心的三条消息、编辑器块工具条的 `title`、`select` 组件自己写的 `aria-label="Toggle"`，静态闸门全绿，页面照样半中半英。`check-guanlan-i18n-runtime.ps1` 用无头 Edge 逐页加载、在中文态下抓「只剩拉丁字母」的可见文本与 `placeholder/title/aria-label/alt`，再用白名单滤掉演示数据。真漏翻时退出码为 1 并逐条列出。

白名单分两层：脚本里的 `$allow` 是**规则**（缩写、单号、slug、rel、单位、技术名、模板语法等通用形态）；`scripts/i18n-runtime-allow.txt` 是**清单**（客户名、公司名、询盘原文这类具体演示数据，一行一条）。新增演示数据就追加一行；如果把界面文案写进白名单，等于把漏洞藏起来，正确的做法是在 `guanlan-preferences.js` 里补词条。

闸门跑在自己的无头实例上（端口 9360、profile `%TEMP%\edge-i18n-gate`），不和截图脚本共端口——共用时上一轮点过的 EN / 深色会被继承，整轮扫描跑在英文态上，输出上千处假"漏翻"。脚本每页 probe 前还会断言 `documentElement.lang === 'zh-CN'`，不是就先点回中文，点不回来记 `PROBE FAILED`，不会被当成漏翻混进结果里。

## 当前基线

- 项目名：观澜台 Guanlan Console
- 数据大屏：`pages/dashboard-preview.html`（「增长驾驶舱 Growth cockpit」，已收敛进统一 `gl-screen`/`gl-shell`/`gl-content` 外壳，球体覆盖地图 + 城市浮标 + 4 张 KPI + 主市场/月度对比，一屏无滚动）
- 业务页面：41 个，覆盖内容库、详情、**文章编辑器**（`pages/editor.html`）、表单、**表单与字段设计**（`pages/forms.html`）、**询盘与留言**（`pages/inquiries.html`）、**栏目与分类**（`pages/categories.html`）、**模板文件**（`pages/templates.html`）、配置、权限、导入导出、审计、通知、回收站、任务中心、审核队列、个人资料、状态与空态（`pages/states.html`）、平台侧（数据源 `pages/sources.html`、API 密钥 `pages/api-keys.html`、系统健康 `pages/system-health.html`、应用集成 `pages/integrations.html`）、成员与安全（`pages/members.html`、`pages/security.html`）、分类与标签 `pages/tags.html`、SEO 与重定向 `pages/seo.html`、账单 `pages/billing.html`、登录注册与 403/404/500，以及**单页内容**（`pages/single.html`：About/Contact/资质/招聘/隐私/条款六张固定页 + 模块开关）、**订单与转化**（`pages/orders.html`：四张 KPI + 状态/渠道/搜索三联筛选 + 八列订单台账）、**报价单**（`pages/quote.html`：最近报价列表 + 三行明细与折算 + 条款 + 发送记录时间线）、**客户档案**（`pages/accounts.html`：四张 KPI + 八列客户台账 + master-detail 档案卡）、**轮播与广告位**（`pages/banners.html`：四个广告位 + 三张轮播卡 + 拖放上传 + 轮播节奏与曝光表现）、**友情链接**（`pages/links.html`：三组链接 + 新增表单 + 页脚预览 + 链接健康）；全站共 42 个页面（第 15 轮再扩 2 页：Quotes / Accounts，订单—报价—客户三页互链成一条交易链路）
- 文案：默认中文，页头偏好条切换中英与深浅色；词典与切换逻辑在 `scripts/guanlan-preferences.js`
- 核心页面：`pages/home.html`、`pages/list.html`、`pages/editor.html`、`pages/detail.html`、`pages/form.html`、`pages/forms.html`、`pages/inquiries.html`、`pages/categories.html`、`pages/templates.html`、`pages/settings.html`、`pages/sources.html`、`pages/api-keys.html`、`pages/system-health.html`、`pages/login.html`、`pages/signup.html`
- 侧栏导航分六组：Workspace / Content / Content studio / Administration / Platform / People；Workspace 组承载概览、状态与空态、增长驾驶舱与内容库，Content 组承载全部内容、文章、产品、新建文章（`editor.html`）、栏目、表单、询盘、单页内容（`single.html`）、订单（`orders.html`）、报价单（`quote.html`）、分类与标签、SEO 与重定向，Administration 组承载工作区、成员、通知、账单、客户（`accounts.html`）、轮播（`banners.html`）、友情链接（`links.html`）与模板文件，Platform 组承载数据源、API 密钥、系统健康与应用集成，People 组承载成员、权限与安全，37 个带侧栏页面均已挂载
- 全局命令面板：`scripts/guanlan-command.js`（42 页均已注入），快捷键 `Ctrl/⌘ + K`，或在侧栏底部点放大镜进入；打开即给「最近访问（localStorage 记 3 条）+ 七条快捷动作：新建文章 / 打印本页 / 复制页面链接 / 回到顶部 / 切深色 / 切英文 / 切中文」，输入后筛页面名/分组/href/动作，↑↓ 选择、↵ 执行、esc 关闭。动作分两类：`kind: 'go'` 跳页并写入最近访问；`kind: 'do'` 只点页面上已存在的控件（切主题、切语言），不自己维护状态。面板 DOM 由脚本动态创建，容器用 `gl-panel`、toast 用 `gl-card`（裸 `bg-white/*` 在深色下不会跟随），文案内置中英两份副本（按 `documentElement.lang` 选择），不走 `textMap`，因此 `check-guanlan-i18n.cjs` 扫不到它，新增页面记得同步脚本里的 `PAGES` 表
- JquanUI 版本：4.75.0（`dist/core/JquanUI@Core.js`、`dist/core/JquanUI@Core.min.js`、`dist/components/*`）；`_backup/dist-4.72` 已删除，4.75 是唯一版本；4.72 残留的旧 core 与 4.73 已移除的 27 个组件 `.js` 也早已从 `dist` 清除
- 主题入口：`design-system/tokens/guanlan-jquan.config.js`
- 设计规范：`style-extraction/visual-style-guide.md`

## JquanUI 使用约束

- 配置脚本必须放在 JquanUI Core 之前。
- 页面默认使用语义 HTML + JquanUI 原子类，不新增页面级 CSS，不写 `style=""`。
- 品牌色、重复阴影、圆角和渐变进入 theme token 或 shortcut。
- 组件优先复用 `dist/components` 中已有能力，业务状态优先使用 `data-*` 与 ARIA。
- **4.73 起被移除的 27 个示例组件不得再引用**（含 auditTimeline、taskInbox、reviewQueuePanel、mediaPicker、collectionFieldDesigner、permissionMatrix、roleMemberAssigner）。这类界面按官方迁移说明写成静态原子标记，交互接线放 `scripts/guanlan-governance.js`，`scripts/verify-guanlan-pages.cjs` 里有黑名单断言防止回归。
- 运行时切换的状态文案必须中英两份预渲染在 HTML 里（用 `hidden` 切换），不要用 JS 拼文案——`scripts/check-guanlan-i18n.cjs` 只扫静态文本。
- **组件/脚本生成的文案要自己补词条**：组件渲染出的按钮、消息、`aria-label` 不在源码里，静态闸门看不见。凡是 `guanlan-showcase.js`、`guanlan-interactions.js` 里写死的中英字符串，都要在 `guanlan-preferences.js` 末尾批次里配一条整串词条，然后跑 `check-guanlan-i18n-runtime.ps1` 验证。改完记得确认反查表还能命中原串（整串优先于短语替换，`2 minutes ago · Content` 这种拼接串靠 `minutes ago` + `Content` 两条短语拼出来）。
- **属性变化不会触发 `childList`**：组件常常先挂 DOM、再异步 `setAttribute('aria-label', 'Toggle')`，只监听 `childList` 的 MutationObserver 永远看不到它，表现是「文本都翻了，就那几个图标的提示语还是英文」。`guanlan-preferences.js` 的 observer 现在同时听 `attributes`（`attributeFilter` 限定 `aria-label/title/placeholder/alt`），靠「值已被翻过就不重复写」保证幂等、不会自激。
- 页面至少检查 390px 移动端和 1280px 桌面端无遮挡、无横向溢出。
- 宽表所在的网格左列必须带 `min-w-0`（`gl-table` 有 `min-w-[760px]`，不加会把整列撑破，移动端表现为右侧内容跑出视口）。
- 需要固定列宽的宽表用 `<colgroup>` + `table-fixed`（只写 `th` 的 `w-*` 在 `table-layout: auto` 下会被内容压回原宽，列会挤成竖排）。
- 下拉选择统一用 `dist/components/select.js`（`<select data-jq-select>`）：它声明 `requires: ['jquanui-overlay-manager']`，页面必须先加载 `dist/components/overlayManager.js`，并按 `JquanUI.use(overlayManager)` → `JquanUI.use(select)` 的顺序装配；漏装依赖时 core 的 `use()` 会抛错，组件静默不挂载，页面只剩原生下拉。默认带清除按钮，单值筛选要显式写 `data-select-clearable="false"`。
- **台账可以点列头排序，分页是真的**：`scripts/guanlan-table.js` 接管 `table[data-gl-sortable]` 与 `[data-gl-pager][data-page-size]`。列头点击 asc → desc → 还原原始顺序，`aria-sort` 同步，`Enter/Space` 也认；金额（`$28,640`）按数值、日期（`12/22`）折成可比值、单号走数字感知的 `localeCompare` 排序。**只排"单元格是纯文本"的列**——带三层 span 的客户列、带 `gl-status` 徽标的状态列、带按钮的操作列自动跳过，否则会出现"按头像缩写排"。分页按 `hidden` 切行，页码文案走**两套预渲染 span**（`[data-gl-page-label]`）而不是 JS 拼串；排序后回第 1 页。JS 里才用到的原子类（`opacity-0`、`opacity-40`、`cursor-not-allowed`、`ml-1`、`cursor-pointer`、`select-none`）由页面末尾一行 hidden 预置 div 声明，禁用态用 JS 切类而不用 `disabled:` 变体。
- **新增词条必须放在 `reverseMap` 构建之前**：`guanlan-preferences.js` 里 `var reverseMap = buildReverseMap()` 只执行一次，追加在它后面的 `Object.assign(textMap, …)` 不进反查表，表现就是「文案闸门全绿、页面却半中半英」。现在 `init()` 开头会重建一次 `reverseMap`，但新批次仍建议紧跟既有批次书写。
- 一条中文只能对应一个英文 key：`reverseMap` 是双向反查，中文值重复时英文态会串味（本轮把 `States` 的中文从「状态」改成「状态库」，否则 `Status` 切回英文会变成 `States`）。同一个坑在台账列头上又出现一次：中文「客户」已归 `Accounts`（侧栏与 KPI 用），订单表列头若也写「客户」，切回英文就成了 `ACCOUNTS`——现在订单表列头改用独立 key `Ordering customer`（中文「下单客户」、英文 `Customer`），两个页面各自读得对。
- 词条值必须是 `{ 'zh-CN': …, 'en-US': … }` 对象；写成纯字符串不会报错，但 `textMap[key][locale]` 取到 `undefined`，界面原样输出英文。
- 月份回译要挡住数字边界：`phrasePairs` 里 `['February', '2 月']` 这类配对的 from 侧是中文字符串，英文方向还原 `12 月` 时会被 `2 月` 抢先命中，输出 `1February`。`localizeValue` 已给「中文 → 英文」方向的 `N 月` 上加 `(?<!\d)`，新增类似「短串是中串子串」的配对（如 `min ago` vs `minutes ago`）时也要检查顺序与边界。
- **深色只跟项目 shortcut，不跟裸原子类**：`gl-panel` / `gl-card` / `gl-chip` / `gl-input` / `gl-table-wrap` 这类在 config 里声明的 shortcut 才有深色覆盖；裸写 `bg-white/80` 只生成了浅色规则，深色下仍是白块（实测 `.gl-panel` 深色 `rgb(22,34,53)`，同款类串写裸 `bg-white/80` 保持 `rgba(255,255,255,.8)`）。所以 JS 动态创建的浮层、toast、面板一律套 `gl-panel` / `gl-card`，别自己拼背景色——命令面板最初就是一开深色就变白板。
- **切主题要同步 `color-scheme`**：原生控件（`<option>` 下拉、滚动条、日期选择器）的配色不看 class，`applyTheme` 里必须写 `documentElement.style.colorScheme = 'dark' | 'light'`，否则深色下拉一展开就是白底浅字。这是之前深色态 8 处低对比里最难定位的一类。
- 对比度自查：把 `scripts/audit-contrast.js` 整段粘进 DevTools Console 回车，它遍历可见文本节点算 WCAG 对比度，打印所有低于 3:1 的「文本 @ratio [class]」，深浅两态各跑一次。低于 3 的多数是 KPI 小标签（`text-faint` 已改 `text-muted`）、彩色状态 chip 和头像缩写（纯装饰）。它会跳过父级隐藏的元素（`getClientRects().length === 0`）和 `<option>`——这两类不按 CSS 前景/背景组合渲染，算了只会产生假警报。
- **彩色文字要备深一档**：`mint / amber / orange / rose` 是背景色量级的亮色，直接当文字色在白底只有 2.1:1。凡是承载文字（状态 chip 文字、KPI 涨跌、表内红绿数字）用 `text-mint-deep / amber-deep / orange-deep / rose-deep`，图标、底色、描边继续用原亮色——同一套色相，两种明度，视觉才有层次又不牺牲可读性。改色是全局动作，改完重跑 doctor 看 `unresolvedClassCount`。

## 侧栏与一级导航归属

侧栏六个一级图标就是组键，`href` 等于组键，成员列在各自 `gl-flyout-menu` 里。每个页面**恰好一个** `.gl-nav-active`，且只能加在所属组的图标上：

| 一级导航 | 组键 | 成员页 |
| --- | --- | --- |
| 首页 | `home.html` | home, states, dashboard-preview, task-center, notifications, profile |
| 内容 | `list.html` | list, editor, detail, categories, forms, inquiries, single, orders, quote, tags, seo, import-export, recycle-bin |
| 内容工作台 | `form.html` | form |
| 配置中心 | `settings.html` | settings, accounts, billing, banners, links, templates, media-library, model-designer, review-queue, audit-log |
| 平台 | `sources.html` | sources, api-keys, system-health, integrations |
| 成员与安全 | `members.html` | members, permissions, security |

归属按页面 kicker 的面包屑判断，不按文件名：`Administration / …` 进配置中心，`Workspace / …` 进首页，`Content / …` 进内容。403 / 404 / 500 / login / signup 没有侧栏，不参与这套规则。新增页面时先定组，再抄同组页面的侧栏——直接复制上一个页面最容易留下两个 active。

**侧栏全站只有一份**：37 个页面的 `<aside class="gl-sidebar">…</aside>` 必须逐字节相同（只差 `gl-nav-active` / `gl-flyout-menu-active` / `aria-current`）。历史上它是逐页复制演化的，一度出现 32 个不同版本、四组页面缺成员、靠 `guanlan-interactions.js` 在运行时往菜单里补链接。现在菜单是完整静态结构，脚本只负责开合与视口适配，不再往 DOM 里加项。改菜单的正确做法是改一处模板、用同一段代码重写 37 页，不要手动逐页补；`scripts/check-guanlan-nav.cjs` 会把「版本数 > 1」直接判为失败。二级项高亮（`gl-flyout-menu-active`）是这一份模板的另一半：一级图标点亮之后，菜单里对应的那一项也要点亮，否则用户点进菜单看不出自己在哪。

## 台账列表的统一规格

`gl-table` 只负责 `w-full / min-w-[760px] / border-collapse / text-left / text-sm`，**它不带任何单元格内边距**。所以一张表"看起来没样式"，八成是漏了这三个角：

1. 表头：`<thead class="gl-table-head">` + 每个 `<th class="px-5 py-4">`（`gl-table-head` 给的是下边框、浅底、`text-xs font-black uppercase tracking`）；
2. 行：`<tr class="gl-table-row">`（行分隔线 + `hover:bg-primary/5`），当前聚焦的那条再加 `bg-primary/5`；
3. 单元格：每个 `<td class="px-5 py-4">`，状态格加 `whitespace-nowrap`，数字列加 `text-right` 且表头同步 `text-right`。

`inquiries.html` / `orders.html` / `accounts.html` 三张表都按这套写的，列宽用 `colgroup` 的语义档（`w-28` `w-36` `w-64`）而不是 `w-[112px]` 这类任意值；`th` 一律 `whitespace-nowrap`，否则中文列头会断成两行（「数/量」「待确/认」）。三张表的角色也不同：询盘是待处理队列，所以有勾选列与批量动作；订单与客户是只读台账，不加勾选列，靠行内头像色、状态 chip 与行尾图标按钮做扫读锚点。

## 演示交互（零分享脚本）

演示站不需要后端，但按钮必须真的响应。除 `editor.html`（交互较多，单独放 `scripts/guanlan-editor.js`）外，其余落在页面底部的内联 `<script data-gl-demo>`：

- `editor.html`（交互在 `scripts/guanlan-editor.js`，不在页面内联）：工具栏四个组（文字样式 / 段落块 / 列表与内联 / 插入块 / 历史）全部走 `document.execCommand`，选区变化时用 `queryCommandState` + `queryCommandValue('formatBlock')` 实时回写 `data-active`，所以 B / H2 / 引用 / 列表会跟着光标亮灭，再点一次同类块即还原成段落。插入块支持图片块（柱状图占位 + 可改写的图注）、表格（3 列固定列宽，表头无底色只留边框）、代码块（等宽深底 + JSON 示例），插入前恢复上次选区，不会把块插到文章开头。
- `editor.html` 的块悬浮条：鼠标进入任一顶层块，左侧浮出 24px 竖条（上移 / 下移 / 复制 / 删除），移出 240ms 后淡出；窄于 768px 不显示，避免盖住正文。它只操作 `[data-gl-editor-body]` 的直接子元素，不写进正文 DOM，所以不会被复制进文章内容里。
- `editor.html` 的 Markdown 快捷：段落开头输入 `#` `##` `>` `-` `1.` ` ``` ` 再敲空格即转成对应块（标题 / 引用 / 有序无序列表 / 代码块），文字前缀不会残留。
- `editor.html` 的修订记录：每条给「对比」按钮，打开的是左右两栏版本视图——左栏永远是当前正文（从 DOM 实时提取，图表/表格/代码块各压成一行），右栏是所选版本快照；行级 LCS 比对后，左栏被改/被删的行标橙底、右栏新增的行标绿底，头部给 `−N / +N` 计数。「恢复这一版」会把正文换成该快照、刷新统计、把状态 chip 换成「已恢复到 v16」，并在修订记录顶部插入一条新的「当前」行（原「当前」标记自动摘掉，那一行同时获得「对比」按钮，历史链不会断）。
- `editor.html` 的「保存即产生版本」：点保存（或 `Cmd/Ctrl + S`）成功后，当前正文被快照成新版本（`v16`、`v17`…）插到修订记录顶部并标记「当前」，被顶掉的那一版自动变成可对比的历史版本；内容与上次保存完全一致时不再堆版本。于是「改 → 比 → 回」闭环成立：保存后继续编辑，再点最近一次的「对比」，左栏标题会显示「未保存的改动」而不是版本号，右栏是刚保存的快照，改了什么一眼可读。快照存整段 `innerHTML`，所以图表 / 表格 / 代码块都能原样回来；版本只活在当前会话内，刷新后回到 v14。
- 对比面板的语言判定：v13 / v1 这类内置快照存 `{ zh, en }` 双份，随界面语言取用；保存产生的快照只有一种语言，若切了语言再对比，头部会写「语言不同，已关闭差异标注」而不是刷一片橙绿——比假装能比更诚实。
- 快照文本不走 `textMap`：页面里的整句有相当一部分是靠短语表拼出来的，`i18nApi.t()` 只认整串 key，硬用会出现「右栏一半中文一半英文」。
- `editor.html` 的统计与保存：正文输入实时更新词数（两处，工具栏与页脚）与字符数，`Cmd/Ctrl + S` 等同点保存，按钮给「保存中… → 已保存」反馈并把状态 chip 换成「草稿已保存」（英文态对应 Saving… / Saved / Draft saved，两套文案由脚本按 `documentElement.lang` 选，不写进页面文案）。
- `inquiries.html`：三个快捷模板 chip 把回复正文写入 `#reply-box`；发送后按钮转 `check-circle` 并锁定，输入新内容再解锁。
- `templates.html`：保存模板与清除缓存给 `check-circle` 反馈，未保存提示随之淡出。
- 反馈一律复用已有图标与词条，不新增界面文案——运行时 i18n 只替换文本节点，新词不写词典就会在中英切换后露馅。
- **开关（switch）全站一套**：结构是 `span.h-6.w-11` 外套一个圆点 `span`，开态 `bg-primary` + 圆点 `translate-x-5`，关态 `bg-muted/35` + 圆点 `translate-x-0`。行为统一在 `scripts/guanlan-interactions.js`（`setupSwitches()` + `flipSwitch()`，点击 / 空格 / 回车都认，自动补 `role="switch"` / `tabindex` / `aria-checked`），页面里不要再写内联开关脚本——之前账号、订单、报价、轮播、链接、单页六页各复制了一份相同逻辑，其中三页根本没有开关，等于留了三段死代码。
- 开关切换用的 `bg-muted/35`、`translate-x-0` 必须在页面里至少出现一次（每个含开关的页面 body 末尾有一行 `hidden` 声明），因为原子引擎是按页面扫描类名生成 CSS 的，JS 里才用到的类不会生成，表现为「点了没变色」。
- **侧栏菜单会自己找位置**：`fitMenu()` 在打开时测量，下方装不下就先比上下空间、往更宽的一侧展开，还装不下才限高滚动，所以 14 项的内容菜单在 1280×800 上不会跑出屏幕，靠底部的组也不会被切掉。菜单本身也带 `max-h` 兜底。移动端（`<lg`）是整条落下来的抽屉，走 `max-lg:fixed` 那套，不参与这套测量。
- **触屏没有 hover，一级图标第一次点是「展开」而不是「进组首页」**：`setupNavigationFlyouts()` 里用 `isTouch()`（`!matchMedia('(min-width:1024px)')` 或 `matchMedia('(hover:none)')`）分流——触屏点图标时若菜单还闭着就 `preventDefault()` + 展开，菜单开着再点才跳转到该组首页；点面板外面收起。桌面侧完全不变（悬停展开、点击直接跳转）。不改这一步，手机上 `banners / links / quote / accounts / categories / templates / forms / inquiries` 这 14 个二级页**永远进不去**（图标本身是 `<a href>`，一碰就走）。`focusin` 也只在桌面侧打开菜单，否则触屏点击会先被 focus 打开、click 立刻跳走，等于没展开。
- **core 走 CDN**：42 页统一引用 `https://unpkg.com/jquanui@4.75.0/dist/core/JquanUI@Core.min.js`（169 KB，替代本地 297 KB 未压缩版）；组件仍是本地 `dist/components/*.js` 按需装配（没有 min 版）。离线演示把这一行换回 `../../../dist/core/JquanUI@Core.min.js` 即可，其余不用动。`verify-guanlan-pages.cjs` 已同时接受两种来源，并校验 config 必须先于 core。
- **首页 kicker 的日期是现算的**：`<span data-gl-today>` 由 `paintToday(locale)` 按当前语言填（中文「2026 年 12 月 26 日，星期六」/ 英文「Saturday, December 26, 2026」），切换语言会重填。不要把某一天写死在页面里——上一版写死的是 9 月 17 日，一个月后就变成了明显的过期内容。
- `single.html` / `banners.html` / `links.html` / `orders.html`：开关按 `span.h-6.w-11` 自动接管，点击或空格/回车切换 `bg-primary`↔`bg-line`、滑块 `translate-x-5`↔`translate-x-0`，并同步 `role="switch"` 与 `aria-checked`；初始开合状态由 HTML 里滑块已有的位移类推断。
- `quote.html` 与 `accounts.html` 互链 `orders.html`，形成「询盘 → 报价 → 订单 → 客户档案」的交易闭环；三页共用同一批客户名与金额（Northline $28,640 等），演示时可以从任意一页进入另一页而不出戏。
- 全局命令面板 `scripts/guanlan-command.js` 是唯一跨页交互：任何页面 `Ctrl/⌘ + K` 唤起；空输入显示「最近访问 + 快捷动作」，当前 7 条——新建文章 / 打印本页 / 复制页面链接 / 回到顶部 / 切换深浅主题 / 切换英文 / 切换中文。后面几条都是零依赖实现：打印走 `window.print()`（配合 `@media print` 已能出干净版式）；复制用 `navigator.clipboard.writeText(location.pathname)`，读不到剪贴板（`file://` 或非安全上下文）时改成用 toast 把链接显出来；回到顶部滚的是 `.gl-content` 而不是 `window`，因为滚动容器是内容区。底栏「共 N 条命令」由 `PAGES.length + ACTIONS.length` 现算，别写死数字。输入即筛 34 个页面与 7 个动作，回车执行。主题和语言两条动作只点页面上已有的控件（`[data-gl-theme-toggle]`、`[data-gl-locale]`），状态仍由 `guanlan-preferences.js` 单点掌管，面板不存第二份真相。面板容器与 toast 都用 `gl-panel` / `gl-card`，跟着深色走。`PAGES` 是纯数据表，新增页面补一行英文名 / 中文名 / href / 图标 / 分组即可。

