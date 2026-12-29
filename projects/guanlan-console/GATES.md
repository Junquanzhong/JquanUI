# Gates: Guanlan Console core pages

OWNS: projects/guanlan-console/**, scripts/verify-guanlan-pages.cjs

Scope: build and verify the Guanlan Console core B-end pages around the shared gl-screen canvas

- [x] G1: all required Guanlan pages contain the shared screen canvas and semantic landmarks
  CHECK: node scripts/verify-guanlan-pages.cjs
  EXPECT: guanlan page verification passed
  EVIDENCE: checked 30 Guanlan pages（含 dashboard-preview（增长驾驶舱））; page verification passed after full-viewport canvas, sidebar flyout navigation, link tabs, native Tabs, and list selection updates

- [x] G2: JquanUI extraction resolves every class used by the Guanlan page set
  CHECK: node ../../dist/cli/jquan-extract.cjs --doctor --input pages --config jquan.config.cjs
  EXPECT: JquanUI doctor ok
  CWD: projects/guanlan-console
  EVIDENCE: classCount 471, ruleCount 528, warningCount 0, unresolvedClassCount 0, failedRuleCount 0, conflictCount 0

- [x] G3: the core page set is visually coherent at the browser surface
  EVIDENCE: local browser checked list and settings at a narrow viewport; stage/screen equal the viewport, sidebar flyout opens on focus and closes by default, Settings hash links select the matching JquanUI panel, list bulk selection works, no horizontal overflow observed, and no page console errors observed. Flyout close behavior includes a 140 ms pointer-leave buffer so users can cross the visual gap between the primary trigger and secondary menu without losing the menu.

- [x] G4: list filters and form controls use the shared Guanlan JquanUI treatment
  CHECK: node scripts/verify-guanlan-pages.cjs
  EXPECT: guanlan page verification passed
  EVIDENCE: the list primary toolbar uses search, type select, and Filters as a three-column desktop row; advanced filters are hidden by default and occupy an independent row when opened; list, form, and settings selects use the JquanUI select component; the form Tags field uses JquanUI tagInput; shared control theming lives in projects/guanlan-console/scripts/guanlan-controls.js.

- [x] G5: the updated Guanlan classes and scripts pass extraction and syntax checks
  CHECK: node dist/cli/jquan-extract.cjs --doctor --input .\projects\guanlan-console\pages --config .\projects\guanlan-console\jquan.config.cjs --json
  EXPECT: JquanUI doctor ok
  EVIDENCE: classCount 471, ruleCount 528, warningCount 0, unresolvedClassCount 0, failedRuleCount 0, conflictCount 0. Node syntax checks passed for guanlan-interactions.js, guanlan-controls.js, guanlan-preferences.js, check-guanlan-i18n.cjs, jquan.config.cjs, and guanlan-jquan.config.js.

- [x] G6: every UI string is localized in both locales
  CHECK: node scripts/check-guanlan-i18n.cjs
  EXPECT: all copy localized
  CWD: projects/guanlan-console
  EVIDENCE: 31 pages scanned, 0 untranslated. 词典（textMap）948 条，覆盖正文文本节点与 placeholder/title/aria-label/alt；人名、地名、编号、日期、文件名等内容数据由 allowlist + 模式排除，不算缺口。修复前为中文态 101 条、英文态 98 条残留。

- [x] G7: toolbars read as one row, and the dashboard fills the viewport
  CHECK: 目视 verification/toolbar-before-1440.png、toolbar-after-1440.png、home-zh-1440.png
  EXPECT: 主行动按钮与偏好条同处右侧；首页在 1440×900 与 1920×1080 下都铺满视口
  EVIDENCE: `.gl-toolbar` 改为「首个子元素吃掉剩余空间 + 偏好条左外边距归零」，主行动按钮不再被挤到标题右侧；首页末行网格 `xl:min-h-0 xl:flex-1`，柱状图容器 `min-h-40 flex-1` 并把面板改为 flex 列，活动流补到 6 条后由 `mt-auto` 的「已发布 / 审核中 / 新成员」统计条收尾，1440 与 1920 下均无底部死白。

- [x] G8: 增长驾驶舱（dashboard-preview）收敛进统一外壳并铺满一屏
  CHECK: 目视 verification/cockpit-zh-1440.png、cockpit-en-1920.png、cockpit-zh-390.png
  EXPECT: `gl-screen`/`gl-shell`/`gl-content` 结构与其他页同源；KPI 卡、覆盖地图、右栏两块面板在一屏内不溢出；中文/英文/移动端均无破版
  EVIDENCE: 旧页的 `grid-cols-[76px_390px_1fr]` 三段自绘与 `gl-stage` 之外的三张设计说明卡已删除，页面改由标准 flyout 导航 + 工具栏 + 4 张 KPI 卡 + `xl:grid-cols-[minmax(0,1fr)_380px]` 主网格组成；球体与网格改为百分比尺寸同心同位移（`-bottom-[52%] -right-[26%] w-[92%] aspect-square`），四个城市浮标落在球面上，趋势浮层卡只保留一张、覆盖信息降级为底部 chip；右栏用 `w-full table-fixed` + `py-1.5` 压缩月度表，1440×900 下左右两列均完整可见。该页已接入 15 个页面的 Workspace 二级导航。

- [x] G9: JquanUI 4.75.0 升级后，全站不再依赖 4.73 移除的示例组件
  CHECK: node scripts/verify-guanlan-pages.cjs
  EXPECT: guanlan page verification passed（含 removedIn473 黑名单断言）
  EVIDENCE: dist 由 4.72.0 升至 4.75.0（Core 303,917 B、components 80 个文件、jquan-extract CLI 同步），旧版整套备份在 `_backup/dist-4.72`。审计日志、任务中心、审核队列、媒体库、模型字段设计器、权限配置六页原先由 `auditTimeline`/`taskInbox`/`reviewQueuePanel`/`mediaPicker`/`collectionFieldDesigner`/`permissionMatrix`/`roleMemberAssigner` 渲染，这七个组件在 4.73 已被官方移除（CHANGELOG：27 个组件入口移除，静态布局从 UI 展示页复制、数据与事件由业务页面接入）。现改为静态原子标记 + `scripts/guanlan-governance.js` 接线：权限矩阵用 `aria-labelledby` 关联行列标题，审核/任务/分配/媒体选择的状态全部预渲染中英双语并用 `hidden` 切换（顺带修掉了组件自带、i18n 闸门扫不到的英文界面词：MODULE/VIEW/multiple/Selected/Add field）。`scripts/guanlan-showcase.js` 只保留 4.75 仍存在的 upload、URL 素材与通知中心。
  VERIFY: 目视 verification/audit-zh-1440.png、tasks-zh-1440.png、review-zh-1440.png、media-zh-1440.png、model-zh-1440.png、perms-zh-1440.png、tasks-zh-390.png、perms-zh-390.png；交互实测「审核通过→卡片转薄荷边+已通过」「矩阵清空→全列取消勾选」「媒体多选→描边与已选列表同步」

- [x] G10: 平台侧页面（数据源 / API 密钥 / 系统健康）与全站导航一致
  CHECK: node scripts/verify-guanlan-pages.cjs
  EXPECT: guanlan page verification passed（含 Platform 导航组断言）
  EVIDENCE: 新增 `pages/sources.html`、`pages/api-keys.html`、`pages/system-health.html`，与既有页共用 `gl-screen`/`gl-shell`/`gl-content`/`gl-toolbar`/`gl-panel`/`gl-table` 外壳与侧栏；侧栏新增 Platform 二级导航组，16 个业务页统一挂载且三个入口互相可达，当前页组图标点亮。内容用真实业务语义（同步节奏与重试队列 / 令牌范围与回调签名 / 服务延迟与事故记录），未引入页面级 CSS；doctor 由 408/465 增至 456/513，unresolved 0。i18n 补齐第六批词条（约 95 条），组合文案按 `·` 拆成独立 span 以便运行时分段翻译。`check-guanlan-i18n.cjs` 的 DATA_PATTERNS 增补掩码密钥、事件名、`p95 xx ms`、尺寸与时间片段，避免把数据当文案。
  VERIFY: 目视 verification/sources-zh-1440.png、keys-zh-1440.png、health-en-1920.png、keys-zh-390.png、health-zh-390.png；移动端 KPI 改双列、宽表保留横向滚动并给出「左右滑动」提示

- [x] G11: 清理 dist 残包并扩充六页（成员 / 安全 / 分类 / SEO / 账单 / 集成），全站 30 页、侧栏六组
  CHECK: node scripts/verify-guanlan-pages.cjs && node scripts/check-guanlan-i18n.cjs
  EXPECT: guanlan page verification passed（requiredPages 30 页 + People 组断言 + 六页自激活断言）与 all copy localized
  EVIDENCE: `dist` 删除 4.72 时期遗留的 4 个旧 core 与 4.73 已移除的 27 个组件 `.js`（31 文件 / 1.02 MB，删前定向确认全仓库零引用），补回 `dist/core/JquanUI@Core.min.js`（173,255 B）。新增 `pages/members.html`、`pages/security.html`、`pages/tags.html`、`pages/seo.html`、`pages/billing.html`、`pages/integrations.html`，全部复用 sources.html 外壳、零页面级 CSS；侧栏新增 People 组（成员 / 权限 / 安全），Taxonomy 与 SEO & redirects 挂 Content、Billing 挂 Administration、Integrations 挂 Platform，30 页统一挂载。文案侧把凡是「数字 + 英文量词」「A · B」的组合节点拆成独立 span（运行时只替换单文本节点，组合串在中文态会漏译），比值型数据（`128,430 / 200,000`）交给 DATA_PATTERNS 判为数据；第八批词条 922 条总量。视觉上统一角色 chip 为「白底 + 彩点」、开关改 `translate-x` 位移并加深关态轨道、用量条按真实百分比取值（64/68/60/23）、分类树加树线引导、301/302 统一状态 chip；网格左列统一补 `min-w-0`，修掉宽表把整列撑破导致的移动端横向溢出。doctor 424/481 → 456/513，unresolved 0。
  VERIFY: 目视 verification/n2-members-1440.png、n2-security-1440.png、n2-tags-1440.png、n2-seo-1440.png、n2-billing-1440.png、n2-integrations-1440.png、n2-billing-en-1440.png、n2-tags-390.png、n2-security-390.png、n2-integrations-390.png
- [x] G12: 状态与空态库页（states.html）与六页状态横幅，全站 31 页
  EXPECT: guanlan page verification passed（requiredPages 31 页，含 States 与 People 组断言）与 all copy localized
  EVIDENCE: 新增 `pages/states.html`（空表格 / 无搜索结果 / 加载骨架 / 权限不足 / 同步失败 / 只读模式），挂在 Workspace 组 Overview 之后，26 个带侧栏页面统一挂载（403/404/500/login/signup 无侧栏不挂）。空表格改为弹性结构（`sm:grid` 表头 + 居中空态），不再复用 `gl-table` 的 `min-w-[760px]`，修掉 390 下空态被推到右缘的问题；空态区由 `py-12` 逐级压到 `py-7`，首屏可见第二张卡。六页各加一条内联状态横幅（rose 错误 / amber 警示，白底 + 彩边 + 圆形淡色图标底 + 右侧动作），文案拆 span 以保证中文态不漏译。doctor 456/513 → 471/528，unresolved 0；i18n 词条 922 → 948 条，31 页零残留。

- [x] G13: 内容操作栏与「点得进去」的内容编辑器，另补栏目/表单/询盘/模板四页，全站 36 页
  CHECK: node scripts/verify-guanlan-pages.cjs && node dist/cli/jquan-extract.cjs --doctor --input .\projects\guanlan-console\pages --config .\projects\guanlan-console\jquan.config.cjs --json && node scripts/check-guanlan-i18n.cjs
  EXPECT: page verification passed（requiredPages 36 页，含五新页自激活断言）; classCount 548 / ruleCount 605 / unresolvedClassCount 0 / failedRuleCount 0; 36 pages, all copy localized
  EVIDENCE: `list.html` 行尾由单个省略号改成三个行内操作（编辑→`editor.html`、预览→`detail.html`、更多），列头加 `w-32`，标题与「新建」入口一并指向编辑器。新增 `editor.html`：左侧 sticky 工具栏（B/I/U/S、H2/H3、引用、无序/有序、链接、分割线、撤销重做）+ 实时字数、可编辑大标题与 slug、`contenteditable` 正文（p/h2/ul/blockquote 各自带原子排版）、底部字数与自动保存条、修订记录卡；右栏五卡（状态与负责人与发布日期、分类与标签、封面、搜索摘要带字符计数、说明）。新增 `categories.html`（树线栏目树 + 孤立内容卡 + 右侧编辑面板 + 统计）、`inquiries.html`（四张 KPI + 七列表格 + 询盘气泡与回复区 + 往来记录）、`forms.html`（三张表单卡 + 六个字段行 + 实时预览 + 分派规则）、`templates.html`（文件树 + 19 行模板语法深色代码块 + 可用变量卡）。侧栏统一插入 Categories / Forms / Inquiries 与 Templates，35 个业务页可达。doctor 471/528 → 548/605，unresolved 0；i18n 第十二批词条约 195 条，36 页零残留。
  VERIFY: 目视 verification/n4-list-1440.png、n4-editor-1440.png、n4-editor-en-1440.png、n4-categories-1440.png、n4-forms-1440.png、n4-inquiries-1440.png、n4-inquiries-en-1440.png、n4-inquiries-canned-1440.png、n4-templates-1440.png、n4-templates-en-1440.png、n4-editor-390.png、n4-inquiries-390.png、n4-templates-390.png；交互实测「点快捷模板→回复框写入正文」「点保存模板/清除缓存→图标转 check」
  NOTES: 三个踩过的坑写进 README 约束——① `group` 在 JquanUI 4.75 不是合法基础类，`group-hover:opacity-100` 只会留下永远不可见的元素，改用常显按钮 + hover 变色；② `gl-table` 是 `table-layout: auto`，只给 `th` 写 `w-56` 会被内容压回去，列挤成竖排，必须 `colgroup` + `table-fixed`；③ `gl-link-tabs` 原带 `overflow-x-auto` 且不换行，窄屏会出现一条横滚条，改为 `flex-wrap` 后自然折行。此外修掉一个真实缺陷：`applyLocale` 里的 `i18nApi.setLocale()` 在外部词典未就绪时永久挂起，导致语言切换点了没反应，现在加 250ms `Promise.race` 兜底并同步 `documentElement.lang`。

- [x] G14: select.js 组件接管全部下拉、进场动效补强、再扩四页（单页内容 / 订单 / 轮播与广告位 / 友情链接），全站 40 页
  CHECK: node scripts/verify-guanlan-pages.cjs && node dist/cli/jquan-extract.cjs --doctor --input .\projects\guanlan-console\pages --config .\projects\guanlan-console\jquan.config.cjs --json && node scripts/check-guanlan-i18n.cjs
  EXPECT: page verification passed（requiredPages 40 页，含四新页断言）; classCount 586 / ruleCount 642 / cssBytes ~74 KB / unresolvedClassCount 0 / failedRuleCount 0; 40 pages, all copy localized
  EVIDENCE: ① **下拉组件**：全站 22 个 `<select>` 早已带 `data-jq-select` 但从未挂载——`dist/components/select.js` 声明 `requires: ['jquanui-overlay-manager']`，项目没加载 `overlayManager.js`，core 的 `use()` 抛错后静默中断；给 23 页补 `<script src="../../../dist/components/overlayManager.js">` 并改成先 `use(overlayManager)` 再 `use(select)`，探测 `[jq-select-wrap]=1 / trigger 高 48px / 面板可展开（radio + 已选择徽标 + 箭头翻转）`；同时批量补 `data-select-clearable="false"` 去掉单值筛选上多余的 ×。② **动效**：两份 config（运行时 `design-system/tokens/guanlan-jquan.config.js` 与构建用 `jquan.config.cjs`）同步新增 `rise`/`fadeIn`/`popIn` 三组 keyframes 与 `rise 420ms`/`rise-slow 620ms`/`fade-in 320ms`/`pop-in 200ms`；`gl-action`/`gl-action-soft` 追加 `active:scale-[0.98]`，`gl-flyout-menu` 追加 `animate-pop-in origin-top-left`（侧栏二级菜单弹入），31 个 `gl-content` 加 `animate-fade-in`（页面进场淡入）。③ **扩页**：`single.html`（六张固定页列表 + 发布状态 + 固定页面编辑面板 + 四行模块开关）、`orders.html`（四张 KPI + 状态/渠道/搜索筛选 + 八列台账：订单号/客户/渠道/数量/总计/状态/下单日期/操作 + 分页与账本说明）、`banners.html`（四个广告位 + 三张渐变轮播卡 + 拖放上传区 + 轮播节奏三格 + 曝光表现）、`links.html`（合作伙伴/行业目录/媒体与报道三组 + 新增表单 + 页脚预览 + 链接健康）。四个入口分别插进 Content 与 Administration 组，31 页侧栏可达并正确点亮。④ 删掉 `_backup/dist-4.72`（137 文件），4.75 成为唯一版本。
  VERIFY: 目视 verification/n12-orders-zh-1440.png、n11-orders-en-1440.png、n9-single-1440.png、n10-banners-1440.png、n9-links-1440.png、n11-orders-390.png、n11-links-390.png、n11-single-390.png、n13-banners-toggle.png；交互实测「点第三张轮播卡开关→底色转主色、滑块右移」「`editor.html` 负责人下拉展开为自定义面板」。
  NOTES: 五个新坑——① `select.js` 缺 `overlayManager` 时报错被吞，组件静默不装（闸门看不出来，只能探测 DOM）；② 词条追加在 `reverseMap = buildReverseMap()` 之后不进反查表，「闸门全绿但页面半中半英」，现已在 `init()` 开头重建一次；③ `reverseMap` 是双向的，两个英文 key 共用同一中文值时英文态会串味（`States`/`Status` 都写成「状态」，切回英文后表头变成 `States`），把 `States` 改成「状态库」后修复；④ 新页模板里写成 `ph ph-ph-text-t` 造成图标全空白（CSS 里没有 `ph-ph-*` 字形），修正为 `ph ph-text-t`；⑤ 宽表客户列留 `1fr` 会被撑到 500px 以上，改成固定 `w-[300px]` 把余量交给操作列，行高才回到 56px 档。

- [x] G15: 再扩两页（报价单 / 客户档案）＋ 全局命令面板，修窄屏溢出与月份回译，全站 42 页
  CHECK: node scripts/verify-guanlan-pages.cjs && node dist/cli/jquan-extract.cjs --doctor --input .\projects\guanlan-console\pages --config .\projects\guanlan-console\jquan.config.cjs --json && node scripts/check-guanlan-i18n.cjs
  EXPECT: page verification passed（requiredPages 42 页，含 quote / accounts 断言）; classCount 598 / ruleCount 657 / cssBytes 74,983 / unresolvedClassCount 0 / failedRuleCount 0; 42 pages, all copy localized
  EVIDENCE: ① **报价单** `pages/quote.html`：左栏最近报价（4 条，含编号/客户/金额，选中态高亮）+ 审批卡（负责人/有效期/下一步）；右栏报价头（QUOTE 标签、QT-2412-08、客户与贸易术语、待回复 chip、编辑）、三行明细表（描述两行 + 单价/数量/金额/删除，`colgroup` + `table-fixed`，单元格 `py-3` 撑开行高）、条款文本域、汇总卡（小计 28,640 / 折扣 5% −1,432 / 税 6% 1,632 / 总计 28,840，与订单页 GL-24118 同额）、底部「草稿已保存 → 保存草稿 / 发送给客户」、发送记录时间线（已发送 → 客户查看 → 询价提问）。② **客户档案** `pages/accounts.html`：四张 KPI（128 / 86 / 62% / $14,300）+ 八列客户台账（colgroup 固定 236/132/108/68/108/100，`min-w-[760px]`，`self-start` 避免被右栏拉高）+ master-detail 档案卡（渐变头像、贸易条款 chip、税号/负责人/信用额度、两位联系人、最近订单、打开报价单）。③ **命令面板** `scripts/guanlan-command.js`：42 页注入，`Ctrl/⌘+K` 或侧栏放大镜唤起，`fixed inset-0 z-[95]` 遮罩 + `backdrop-blur-sm`，输入即筛（英文名/中文名/href/分组），↑↓ 与 ↵ 与 esc 全键盘可用，右侧显示分组标签，底部按平台显示 `Ctrl K` / `⌘K`；35 条页面索引是纯数据表。④ 两页互链 `orders.html`，交易链路闭环。⑤ 修 `hover:bg-danger/10`、`font-display` 两个不存在类（doctor 由 3 unresolved 归零），删掉 10 处 `font-display`。⑥ 修 390 溢出：grid 子项补 `min-w-0`，价格 `shrink-0`，`gl-panel self-start`。⑦ 修 `localizeValue` 月份回译：中文→英文方向的 `N 月` 加 `(?<!\d)`，否则 `12 月 31` 会变成 `1February 31`。
  EVIDENCE(2): 命令面板第二轮升级为「页面 + 动作」双模：空输入渲染「最近访问（localStorage，最多 3 条）+ 快捷动作」两组，小标题用 `text-xs font-bold uppercase tracking-[0.08em] text-faint`；动作只点页面上已有的控件 —— `切换深浅主题` 打 `[data-gl-theme-toggle]`、`切换到英文/中文` 打 `[data-gl-locale]`，主题与语言状态仍由 `guanlan-preferences.js` 单点掌管；`New article` 归入动作组并从 `PAGES` 表移除，避免同一入口出现两次。面板主体由 `<a>`（跳转）与 `<button>`（动作）混排，键盘 ↑↓/↵/esc 对两者一视同仁。同时修掉深色态两处硬白：联系人选中行改 `bg-primary/10`、侧栏搜索圆钮改 `bg-white/80`。
  VERIFY: 目视 verification/n16-quote-1440.png、n17-accounts-1440.png、n20-quote-en-1440.png、n18-quote-390.png、n18-accounts-390.png、n22-command-idle.png、n22-command-search.png、n22-theme-action.png；交互实测「侧栏放大镜→面板弹出、首项高亮、输入筛选、Esc 关闭」、「点第 2 项快捷动作→面板关闭且整页转深色」、「搜索『报价』只剩 1 条真实命中」与「英文态 Valid until 显示 December 31」。
  NOTES: 四个新坑——① 任意值类里的颜色 token 不存在时 doctor 只报计数不报类名，用「把全部 class 拆半进临时目录跑 doctor」的二分脚本才定位到 `hover:bg-danger/10` 与 `font-display`（前者 juice 里没有 danger 色阶，后者字体只配了 sans）；② 生成新页时若以已打补丁的页为壳，tail 切片要按 `</main>` 起切而不是按旧行号，否则会把注入的 `<script data-gl-demo>` 一起丢掉；③ 390 下 `minmax(0,1fr)` 只在 xl 生效，单列时 grid 项默认 `min-width:auto`，`min-w-[640px]` 的表会把整列顶出视口，必须给直接子项补 `min-w-0`；④ 动态创建的 DOM 能吃到原子类（select 面板即为先例），但命令面板的文案不走 `textMap`，只能脚本内自带中英字典，新增页面要同步 `PAGES`。

## G16 · 编辑器块级化（插入块 / 悬浮工具条 / 状态同步）

CHECK: `editor.html` 从"单段 contenteditable + execCommand"升级为可演示的块编辑器：工具栏状态跟随选区、可插入图片/表格/代码块、块可上移下移复制删除、Markdown 快捷转块；交互全部迁到 `scripts/guanlan-editor.js`。
EXPECT: 工具栏五个组的按钮在光标进出粗体/列表/H2/引用时正确亮灭；点插入按钮时新块落在当前光标处而非文章开头；块悬浮条只在 ≥768px 出现且不遮挡正文；`#`+空格等快捷不残留前缀字符；页脚统计词数与字符数同步；桌面 1440 与移动 390 均无横向溢出。
EVIDENCE: 正文预置 5 柱图表占位（`h-16/h-24/h-12/h-28/h-20` + `max-w-20` 收窄）、3 行 3 列台账、JSON 代码块；表格 `min-w-[340px]` 让 390 下三列完整而非被裁；页脚统计条与图注改「无底色 + 上边框」分层，`bg-surface-soft` 在深色下会留白带，本轮新增块一律不沿用；粘性工具栏补 `dark:bg-ink/85`，这是全站第一个 `dark:` 变体用例，深色下工具条由浅灰转深紫蓝、图标可读。
VERIFY: 目视 verification/n30-editor-light-1440.png、n31-editor-interact-1440.png（选区加粗 + B 按钮高亮 + 左侧悬浮条同框）、n31-editor-dark-1440.png（深色工具栏）、n34-editor-dark-body-1440.png（深色表格/代码块/统计条）、n35-editor-390-body.png（移动端三列表格完整）；闸门 verify 42 页通过、doctor 623/683/77,112 B、i18n 42 页零残留。
NOTES: ① `.gl-content` 才是滚动容器，`window.scrollTo` 与截图脚本的 `-Y` 对本站无效，要截正文中段必须 `document.querySelector('.gl-content').scrollTop = X`；② `document.documentElement.scrollHeight` 恒等于视口高，`-Full` 截不到整页；③ 新插入块若用 `bg-surface-soft` 会在深色下变成白带，改用边框分层；④ 脚本动态创建的悬浮条依赖的类（`size-7` `opacity-0` `duration-150` `z-30` 等）必须同时出现在页面 HTML 里，否则提取器扫不到、运行时无样式，故 `editor.html` 尾部保留一个 `hidden` 声明白名单；⑤ 段落内 `px-4 py-2` 统一提为 `px-4 py-3` 与全站台账行高一致。

## G17 · 修订记录可对比可恢复

CHECK: `editor.html` 的修订记录从"三个静态按钮"变成真的版本对比：点「对比」开左右两栏视图，行级 diff 高亮，可把正文恢复到所选版本并在列表顶部留痕。
EXPECT: 两栏同位置同内容的行不标色；内容在对方版本里存在的行两侧都不标色（左橙右绿的判定必须对称）；面板随 `documentElement.lang` 出中英两套，右栏不与左栏语言错位；恢复后统计刷新、状态 chip 改文案、修订列表新增 v15 且原「当前」标记消失；Esc 与点遮罩都能关闭。
EVIDENCE: 面板 DOM 写死在 `editor.html`（`[data-gl-diff]`，`hidden` + `data-[active=true]:flex`），类才会被提取器看到；快照以 `{ zh, en }` 双份存在脚本里，渲染按 `documentElement.lang` 选取，不使用 `i18nApi.t()`——该 API 只按整串 key 查，而本站大量整句是靠短语表拼出来的，硬用会出现右栏半中半英（本轮实测：`84 expanding accounts, +27% year over year` 这类 li 整句没有整串词条）。LCS 回溯完成后追加一遍"内容在对方存在即置 same"，否则 tie-break 会让同一行在左标记、在右不标记，看上去像判定不可信。
VERIFY: 目视 verification/n37-diff-v13-zh.png（中文态 −6/+1，左栏 3 行橙底 + 右栏 1 行绿底）、n38-diff-en.png（英文态整套文案与正文）、n38-restored-list-zh.png（恢复后正文变 30 词/166 字符、列表顶部新增 v15·刚刚·当前、原「当前」已摘）；闸门 verify 42 页通过、doctor 646/706/79,333 B、i18n 42 页零残留。
NOTES: ① `hidden` 与 `data-[active=true]:flex` 并存可用，变体规则优先级足够，不需要 JS 改 style.display；② 恢复只回写"文本块"，快照里没有的图表/表格/代码块会随之消失，这是版本回滚的正确语义，刷新即复原；③ 动态生成的行样式（`rounded-md px-3 py-2 text-sm leading-relaxed text-ink` 等）同样要写进页面尾部的 hidden 白名单；④ 修订列表容器与「当前」chip 必须打 `data-gl-revision-list` / `data-gl-current-chip`，否则恢复时插不进新条目；⑤ 正文真实中文文案要用运行时抓取（`pd-eval.ps1` 走 CDP Runtime.evaluate），不要照截图手抄——页面用词是"扩席"而非"扩容"。

## G18 · 保存即产生版本（改—比—回闭环）

CHECK: `editor.html` 的保存按钮不再只换文案：每次保存把当前正文快照成新版本插进修订记录，被顶掉的版本自动变成可对比项，从而形成"改 → 比 → 回"的闭环。
EXPECT: 保存后列表顶部出现新行（标题「已保存正文」、副行 `v16 · 刚刚`、「当前」chip、「对比」按钮），原「当前」标记消失且那一行补上「对比」按钮；内容与上次保存完全一致时不新增版本；保存后继续编辑再点最近一版的「对比」，左栏标题为「未保存的改动」而非版本号；恢复后正文与统计回到快照值、列表顶部插入新「当前」行；中文态下保存过程的三段文案（保存中… / 已保存 / 草稿已保存）不得露出英文。
EVIDENCE: 页面初始正文在脚本初始化时注册成 `VERSIONS.v14` 快照（`html` + `lines`），所以第一次保存后「Mina Chen 修改了正文与摘要 / v14」这一行立刻可对比——否则它会被摘掉 chip 后留成一行点不动的死行。保存产生的版本存整段 `innerHTML`，恢复走 `area.innerHTML = version.html`，图表/表格/代码块原样回来；只有内置的 v13/v1 才走 `buildBody(lines)` 重新拼。跨语言对比时 `version.lang !== documentElement.lang` 会关闭高亮并改写头部提示，避免刷一整屏假差异。
VERIFY: 目视 verification/n40-save-version-zh.png（保存后新行 + 中文态状态 chip，v14 行也拿到「对比」按钮，四行齐）、n41-save-then-diff-zh.png（未保存改动 vs v16，−1/+2，无空行）、n42-restore-after-save-zh.png（恢复后 v17·刚刚·当前 + 正文回到 364 字符）、n43-save-diff-en.png（英文态 Uncommitted edits / −1/+1）、n44-save-version-390.png（390 下四行不溢出，rowH=64）；断言输出 `lt=未保存的改动 | summary=−1 / +2 | emptyRows=0`、`state=已恢复到 v16 | words=364`。闸门 verify 42 页通过、doctor 646/706/79,333 B（未新增类）、i18n 42 页零残留。
NOTES: ① 摘「当前」chip 后要给那一行补按钮，判断行的办法是 `chip.parentElement.parentElement === list`（静态行 chip 是 row 的直接子元素，动态行的 chip 裹在一层 `flex items-center gap-3` 里），直接拿 `parentElement` 会把按钮 append 到列表容器上；② `domLines()` 必须过滤空文本块，否则被清空的 `<p>` 会变成一条空的高亮行（本轮实测出现过）；③ `savedHtml` 去重只在内存里，恢复时置空，所以「恢复后再保存」会再产一版，符合"回滚也是一次变更"的语义；④ 版本表不落 localStorage，刷新回到 v14，与既有 v15 的约定一致。

## G19 · 台账表格补回被漏掉的样式骨架

CHECK: `orders.html` 与 `accounts.html` 的列表此前只有结构、没有样式（表头是普通 th、单元格零内边距、行无 hover），与 `inquiries.html` 明显不在一个量级。
EXPECT: 三张表共用同一套骨架——`thead.gl-table-head` + `th.px-5 py-4` + `tr.gl-table-row` + `td.px-5 py-4`；表头单行不换行、状态 chip 单行、数字列（Items/Total/Orders/Value）与表头同向右对齐；订单与客户行首有缩写头像；首个主记录行带 `bg-primary/5`；英文态列头不溢出、渠道文本不截断。
EVIDENCE: 根因是 `gl-table` 这个 shortcut 只给 `w-full min-w-[760px] border-collapse text-left text-sm`，**不含任何单元格 padding**——`inquiries.html` 之所以好看，是它在每个 th/td 上手写了 `px-5 py-4` 并补了 `gl-table-head` / `gl-table-row`，另两张表全漏了。列宽同时从 `w-[112px]/w-[300px]/w-[104px]` 这类任意值收敛到 `w-28/w-64/w-36` 语义档。
VERIFY: 目视 verification/n45-accounts-table-zh.png（改前：表头无底纹、单元格贴边）、n47-orders-table-zh.png（中文态：列头单行、chip 单行、数字右对齐、六色头像）、n48-orders-table-en.png（英文态 CUSTOMER / Website form 完整）、n49-accounts-table-en.png（六列 th 溢出检测全 ok、tableW 894/894）、n50-accounts-390.png / n50-orders-390.png（390 下 docW 390/390 不横向溢出，表格在容器内横滑）。闸门 verify 42 页通过、doctor 645/705/79,275 B（比上轮少一个类：任意值列宽被语义档替换）、unresolved 0、i18n 42 页零残留。
NOTES: ① `th` 必须 `whitespace-nowrap`，否则窄列的中文列头会断行（首次改完出现过「数/量」「下单日/期」）；`td` 同为状态格必须 nowrap，否则「待确认」被拆成两行；② 订单表列头原写 `Customer`，切回英文却显示 `ACCOUNTS`——中文「客户」已被 `Accounts` 这个 key 占用，反向映射只认一个，改用独立 key `Ordering customer` 解决；③ 只读台账不加勾选列（询盘表加是因为要批量处理），这是语义差异不是省事；④ 表头的 `uppercase + tracking-[0.14em]` 是拉丁排版手法，中文态下字距会显得散，属引擎 shortcut 的已知短板，更合适的修法是在 4.76 给这类 shortcut 加 `:lang(en)` 守卫，而不是在页面里打补丁。

## G20 · 一级导航高亮唯一（每页恰好一个组）

CHECK: `sources.html` 同时点亮「平台」与「配置中心」两个一级导航；逐个页面检查后发现这不是孤例——37 个带侧栏页面里 13 个错了，其中「平台」组（数据源 / API 密钥 / 系统健康 / 集成）从来没被正确点亮过。
EXPECT: 每页恰好一个 `.gl-nav-active`，且该图标的 `href` 必须等于该页所属组的图标 `href`；六组图标的 `href` 与 `title` 在全站完全一致；`states.html` 的首页图标指向 `home.html` 而不是它自己。
EVIDENCE: 侧栏六组是 `home.html / list.html / form.html / settings.html / sources.html / members.html`，每组图标的 `href` 就是组键，成员在它的 `gl-flyout-menu` 里。错法有三种：① 把「平台」组页统一标成 `settings.html`（早期「平台」图标 href 还是 settings，后来改成 sources 只改了一半）；② 新加页时复制上一页侧栏，原 active 没清掉，于是出现双高亮（sources / integrations / members / security / seo / tags）；③ `states.html` 的首页图标被写成 `href="states.html"`，导致它的 active 在结构上不指向任何组图标。
VERIFY: 目视 verification/n51-nav-sources-zh.png（只有「平台」亮）、n51-nav-members-zh.png（只有「成员与安全」亮）；脚本断言：`sources.html` 的侧栏图标序列为「首页 内容 内容工作台 配置中心 平台* 成员与安全」，`members.html` 为「… 平台 成员与安全*」；全站复核「异常页数: 0」（37 个侧栏页每页一个 active 且都在六组之内）。闸门 verify 42 页通过、doctor 645/705/79,275 B、i18n 42 页零残留。
NOTES: ① 归属按各页 kicker 的面包屑定，不要凭感觉：`Administration / …` 归配置中心，`Workspace / …` 归首页，`Content / …` 归内容——本轮靠这条把 media-library、model-designer、review-queue、audit-log 留在配置中心，把 task-center、notifications、profile 挪回首页；② 修法用"先全部清掉 active，再按目标 href 加回"的幂等写法，避免逐页判断漏改；③ `states.html` 这类页面容易被自己的文件名带偏，组键只看图标 href；④ 新增页面时把这张归属表一起抄，比事后全站扫一遍便宜。

## G21 · 侧栏收敛成一份模板（37 页 32 版 → 1 版）

CHECK: 上一轮虽然把每页的高亮修对了，但侧栏本身还是逐页复制演化的产物：37 个页面里共有 **32 种不同的侧栏**，长度从 4.7 KB 到 6.5 KB 不等，四组页面菜单缺成员（任务中心/通知/个人资料不在首页组，审计日志不在配置中心组），缺的那部分靠 `guanlan-interactions.js` 的 `setupFeatureNavigation()` 在运行时往菜单里 `appendChild` 补链接。
EXPECT: 37 个 `<aside class="gl-sidebar">` 去掉高亮类后逐字节相同；菜单是完整静态结构（首页 7 项、内容 14 项、内容工作台 2 项、配置中心 11 项、平台 4 项、成员与安全 3 项）；一级图标点亮时，菜单里对应那一项同时带 `gl-flyout-menu-active` 与 `aria-current="page"`；菜单在 800px 高的视口里不跑出屏幕；面包屑首段与该页所属组一致。
EVIDENCE: 统一用模板函数生成 aside（六个组各一份成员表，页面只给「组键 + 活跃项 href」两个参数），再把 `setupFeatureNavigation()` 整段删掉——菜单既然是完整的，运行时补链接就成了"JS 修补 HTML"的坏味道，也是四个页面菜单顺序混乱的根源。面包屑不是简单改词：`billing` 写 `Workspace / Billing`、`list` 写 `Workspace / …`、`settings` 写 `Workspace / …` 都是组名错位（另有 `accounts/banners/links` 用 `Customers/Site` 这类旧域名词），共 11 页纠正；`members` 的 `People / People`、`settings` 的 `Administration / Administration` 顺带改成 `People / Members`、`Administration / Settings`。首段替换加了白名单（只认 Workspace/Content/Administration/Platform/People/Site/Commerce/Customers 这些已知词），因为首页 kicker 的首段是日期，早期正则把它误改成了 `Workspace`。
VERIFY: `node scripts/check-guanlan-nav.cjs` 输出「侧栏页面 37 个，侧栏版本 1 种 / 导航一致性：通过」；目视 verification/n52-flyout-admin-zh.png（账户页悬停配置中心：11 项全中文、客户高亮、组标题「管理」）、n53-flyout-content-en.png（英文态内容组 14 项、All content 高亮）、n54-flyout-scroll-1280.png（1280×800 下列菜单贴到视口底部 784 并内部滚动）。闸门 verify 42 页通过、doctor 646/707/79,435 B、i18n 42 页零残留。
NOTES: ① 面包屑是**整串词条**（`'Administration / Accounts': { zh: '配置中心 / 客户' }`），组名换一个词就要补一条，否则中文态露英文——本轮 11 页各补一条才过闸门；② 生成侧栏时不能取"aside 所在行的行首空白"当缩进：四个早期压缩页面把 `<aside>` 写在 `<div class="gl-shell">` 同一行，取行首会把 `<body>` 到 `<div>` 一起当成缩进复制到每一行（本轮踩过一次，靠备份恢复）；正确做法是行尾裁空白 + 固定缩进；③ 菜单限高写在 shortcut 里要带 `max-h-[calc(100vh_-_6rem)]`（下划线写法），无下划线的 calc 会被静默丢弃；④ 光有 max-h 不够——菜单 `top-0` 相对所在组定位，靠下的组仍会溢出，必须在 JS 里按"上下空间取大者"决定展开方向再限高，判断上方空间要用 `group.getBoundingClientRect().bottom` 而不是菜单当前的 bottom（未对齐前算出来是错的，本轮改了两版才准）；⑤ 侧栏模板改了要同时改 `jquan.config.cjs` 与 `design-system/tokens/guanlan-jquan.config.js`——前者给提取器/doctor 用，后者才是页面运行时真正读的那份。

## G22 · 开关全站一套行为 + 首页日期现算

CHECK: 全站 14 个开关（轮播 5、单页 4、安全 3、栏目 1、链接 1）里有 4 个完全点不动（栏目页 1 个、安全页 3 个），其余 6 个页面的开关逻辑是同一段 922 字节内联脚本各复制一份——而其中账号、订单、报价三页**根本没有开关**，等于留了三段死代码。首页 kicker 的日期写死为 `Wednesday, September 17, 2026`。
EXPECT: 每个开关都能点击 / 空格 / 回车切换，开态 `bg-primary` + 圆点 `translate-x-5`，关态 `bg-muted/35` + 圆点 `translate-x-0`，圆点有 `transition-transform duration-200`、底色有 `transition-colors`；页面里不再有开关内联脚本；首页 kicker 显示当天日期，切语言重填（中文「2026 年 12 月 26 日，星期六」/ 英文「Saturday, December 26, 2026」）。
EVIDENCE: 行为收进 `scripts/guanlan-interactions.js` 的 `setupSwitches()`（自动补 `role="switch"` / `tabindex` / `aria-checked`，已有 aria 的不覆盖）与 `flipSwitch()`，用 `span.h-6.w-11` 做事件委托，六个页面的内联块整段删除；`security.html` 有个关态开关的 `aria-checked="false` 缺右引号，一并修掉。日期改成 `<span data-gl-today>` + `paintToday(locale)`，在 `applyLocale` 的 then 里（`translateText` 之后）调用，切换语言必定重填。
VERIFY: 目视 verification/n57-switch-categories.png（栏目页「显示在导航」点击后：灰底、圆点回左）、n58-switches-banners-zh.png（三张轮播卡开关状态各异：关 / 开 / 关，视觉上能一眼读出哪张在线）、n55-home-today-zh.png / n56-home-today-zh.png（英文态与中文态的当天日期）；断言：`before true|rgb(89, 107, 232) -> false`（categories 点击前后 aria 与底色都变）、`count=5 first=false second=true`（banners 只切被点的那一个）。开关审计脚本 `开关总数 14，缺过渡 0`。闸门 verify 42 页通过、doctor 646/707/79,488 B、i18n 42 页零残留、nav 检查通过。
NOTES: ① 原子引擎按页面扫描类名生成 CSS，`bg-muted/35`、`translate-x-0` 只在 JS 里出现就不会有规则，表现为"点了没变色"——所以每个含开关的页面 body 末尾留一行 `hidden` 声明；② 内联脚本删之前先确认这块 `<script data-gl-demo>` 是否只含开关（本轮六页都是 922 字节且 `restLen=0`），否则会连带删掉别的交互；③ 首页日期不能让 i18n 去翻译——把日期放进独立 `span` 后，`/` 与 `Overview` 各是独立文本节点，`Overview` 走整串词条命中「总览」，日期则由脚本按语言现算，两者互不干扰；④ 图表 X 轴同时改成近 30 天的日期（`Nov 28 … Dec 26`），否则"近 30 天"配着 8 月的刻度很出戏，月份由既有 `phrasePairs` 自动转成「11 月 28」，不需要新增词条。

## G23 · 运行时文案（静态闸门扫不到的那一半）

CHECK: `check-guanlan-i18n.cjs` 一直报「42 pages, all copy localized」，但无头 Edge 把 42 页在中文态下逐页加载后，抓出 **105 处只剩拉丁字母的可见文本与属性**——通知中心三条消息的标题、正文与按钮（`Approval request` / `Mark read`）、编辑器块工具条的 `title`（`Move block up` / `Duplicate block` / `Delete block`）、`select` 组件自己写的 `aria-label="Toggle"` 与 `Select option`、注册页条款里的连词 `and`、回收站的 `Article · CNT-1984` 与 `28 days`。这些字符串只存在于 `guanlan-showcase.js` / 组件内部 / 拼接串里，静态扫源码永远看不见。
EXPECT: 中文态下除演示数据（客户名、公司名、单号、slug、`rel` 值、单位、技术名）外不再出现英文单词；组件生成的按钮与图标提示语一并中文；英文态切回不留中文；新增页面或新增组件文案后，闸门能立刻报出来而不是静默放过。
EVIDENCE: 三道成因分别是 ① 文案在 JS 里生成，`textMap` 没有对应整串词条，`localizeValue` 走到短语替换后原样返回——补 18 条整串词条（其中 `2 minutes ago · Content` 这种拼接串要靠 `minutes ago` 与 `Content` 两条短语拼）；② **属性变化不触发 `childList`**：组件先挂 DOM、再异步 `setAttribute('aria-label','Toggle')`，原有 observer 只监听 `childList`，所以文本全翻了、就那几个图标提示语还是英文——给 observer 加 `attributes: true` + `attributeFilter: ['aria-label','title','placeholder','alt']`，并在写回前比对值（已翻过就不重复 set）保证幂等、不会自激；③ 回收站把「类型 · 编号」「剩余 N 天」放在同一行，用整串 `days` 短语会把正文里的 `five days faster` 改成「five 天 faster」——改成两条锚定的正则（`^(\s*)(\d+)\s+days?(\s*)$`、`^(\s*)(Article|Product)\s*·\s*(.+)$`），只认整串形态。
VERIFY: 新增 `scripts/check-guanlan-i18n-runtime.ps1`（无头 Edge + CDP 逐页扫，输出 `runtime i18n: 42 pages scanned, 0 suspicious`，退出码 0）与 `scripts/i18n-runtime-allow.txt`（演示数据精确清单）。目视 verification/n60-notifications-zh.png（改前：`Approval request` / `Mark read` / `Q3 Regional Growth Report is ready for your review.` 全英文夹在中文界面里）、n61-notifications-zh.png（改后：待审核请求 / 标为已读 / 《Q3 区域增长报告》已可审核 / `2 分钟前 · 内容` / `昨天 · 工作区`）。静态四闸门同时全绿：verify 42 页通过、doctor 648/709/79,604 B、i18n 42 页零残留、nav 侧栏 1 种。
NOTES: ① 静态闸门和运行时闸门是两件事，不能互相替代——前者防"源码里写漏词条"，后者防"JS/组件生成的东西没人管"；② 白名单分规则层（通用形态）与清单层（具体演示数据），清单放在版本库里可评审，往清单里塞界面文案等于把漏洞藏起来；③ `aria-label` 的默认值（`Toggle`、`Select option`）来自组件本身，不要在页面里逐个改，补词条即可；④ 整串词条优先于短语替换，所以 `Read`（已读）这种短词也能安全收录——只要它的中文值不与既有词条重复（`reverseMap` 双向反查，一个中文只能对应一个英文 key）；⑤ 改完 `guanlan-preferences.js` 必须 bump 42 页的 `?v=`（当前 `20261226-i18n-29`），否则浏览器继续用缓存里的旧词典。

## G24 · 深色与对比度回填 + 命令面板扩充

CHECK: 拿 `scripts/audit-contrast.js` 在 `orders.html` 上量：浅色态 **19 处**文本对比低于 3:1，深色态 **8 处**。低对比主力是 `text-faint` 的 KPI 小标签（12 处，2.03）与菜单组标题，其次是彩色状态 chip（mint/amber/rose 的 `bg-*/12 + text-*`，2.1–2.3）。同时命令面板底栏把「共 38 条命令」写死，动作只有 4 条；面板背景是裸 `bg-white/80`，切深色就变成白板。
EXPECT: 深浅两态下正文与元信息都能读（对比 ≥3:1，纯装饰除外）；原生下拉、滚动条跟着主题；命令面板与 toast 在深色下是深色；底栏计数由页面+动作条数现算。
EVIDENCE: ① `gl-flyout-menu-title` 由 `text-faint` 改 `text-muted`（两份 config 同步）；12 处 KPI 小标签 `text-xs font-bold uppercase tracking-[0.08em] text-faint` → `text-muted`；归档态 chip `gl-status bg-line text-muted` → `bg-faint/15 text-muted`（深色下 1.80，最差一处）。② **深色只跟 shortcut，不跟裸原子类**：`applyTheme` 补 `documentElement.style.colorScheme`（原生控件配色由它决定，缺了就是深色下拉一拉白底浅字），且命令面板容器从裸 `bg-white/80` 改成 `gl-panel`、toast 改成 `gl-card`——实测 `.gl-panel` 深色 `rgb(22,34,53)`，同款类串写裸 `bg-white/80` 保持 `rgba(255,255,255,.8)`。③ 彩色文字的对比不是靠背景修，得靠深一档的**文本色**：新增 `mint-deep #0F9A5C / amber-deep #9A6B00 / orange-deep #C4572E / rose-deep #D03B52` 四个 token（两份 config 同加，与既有 `primary-deep` 同构），把 152 处「承载文字」的 `text-mint/orange/rose/amber` 换成 `-deep`，10 处纯图标串（含 `ph-`）保持原亮色不动。④ 命令面板 ACTIONS 4 → 7（打印本页 / 复制页面链接 / 回到顶部），底栏「共 N 条命令」改 `PAGES.length + ACTIONS.length`。
VERIFY: 审计脚本复测 `orders.html`：浅色 **19 → 9 → 1**（仅剩头像缩写 NS @1.87，纯装饰）、深色 **8 → 0**。目视 verification/n66-orders-light-zh.png（浅色 KPI 涨跌与三个状态 chip 明显更实）、n63-orders-dark-zh.png（深色可读）、n65-command-dark-zh.png（命令面板深色、7 条动作、面板底色与卡片一致）。闸门：verify 42 页通过、doctor `651 / 712 / 80,090 B / unresolved 0 / failed 0 / conflict 0`、nav 1 种、静态 i18n 42 页零残留、运行时 i18n 42 页 0 suspicious。
NOTES: ① 审计脚本自己也会骗人，本轮修了两处：**父级 `display:none` 时子元素 computed `display` 仍是 `block`**，只看自身会把隐藏的原生 `<select>` 与收起态的选项列表算成"低对比"（深色态 8 处假警报全是它），改用 `getClientRects().length` 判"是否真的渲染"；`<option>` 由系统弹层绘制，一律跳过。② 运行时闸门与截图脚本原先共用 9350 端口与 `%TEMP%\edge-live` profile，只要之前点过一次 EN，整轮扫描就跑在英文态上，输出 **1185 处"漏翻"**假警报；现在闸门用独立端口 9360 + `edge-i18n-gate` profile，启动前清 `Default\Local Storage`，并在每页 probe 前断言 `documentElement.lang === 'zh-CN'`，不是就先点回中文，点不回来就记 `PROBE FAILED` 而不是把它算成漏翻。③ 彩色语义色做文本必须备一档深色值，`text-mint` 这种"背景色当文字色"在白底只有 2.1:1；改深只改文字，图标/底色/描边保持原亮色，视觉才有层次。④ 换色是全局动作，改完必须重跑 doctor 看 `unresolvedClassCount`（本轮新增 3 条规则、0 未解析），别只看页面像不像。
⑤ 顺手清了词典卫生：`guanlan-preferences.js` 里 4 组完全重复的键（`Notifications` / `Personal profile` / `Model schema` / `Security`，值相同、后者覆盖前者）、1 条被后续批次覆盖的旧值（`States` 的「状态」，现在统一「状态库」）、1 条与基础批次同值的 `Task center`，共删 6 行；删完 `node --check` + 静态/运行时两道闸门全绿（`42 pages, 0 suspicious`）。大小写变体（`Media library` / `Media Library` 等）是**有意保留**的两种形态，不要一起抹平——导航用 Title case、正文用 sentence case，抹平会让英文态出现两个位置同样大写。

## G25 · 台账点列头排序 + 订单真分页

CHECK: 42 页里**一处可排序的列头都没有**；`orders.html` 底栏写着「Showing 1 to 6 of 41 orders」，旁边的 Previous / Next 是死按钮（点了不动，就 6 行数据也翻不出第二页）。这与全站「按钮必须真的响应」的标准冲突——演示时对方第一件事就是点列头和 Next。
EXPECT: 点列头按该列排序，再点切降序，第三次回原始顺序，`aria-sort` 跟着变、键盘 Enter/Space 同样有效；分页真的翻页、按钮在首/末页禁用、页码文案随页切换且中英都对；排序后回到第 1 页。
EVIDENCE: 新增 `scripts/guanlan-table.js`，接管 `table[data-gl-sortable]` 与 `[data-gl-pager][data-page-size]`。① 排序值按形态解析：`$28,640` 取数值、`12/22` 折成可比的年月日整数、`GL-24118` 走 `localeCompare(…, {numeric:true})`，所以金额/数量/日期/单号四类都能排对。② **只排"单元格是纯文本"的列**：客户列（头像 + 名称 + 城市三层 span）、状态列（`gl-status` 徽标）、操作列（按钮）自动跳过，否则会出现"按头像缩写 NS/KW 排"这种荒唐结果——orders 五列可排、三列不可排。③ 分页把 `tbody` 行按 `hidden` 类切换，页码文案用**两套预渲染 span**（`[data-gl-page-label="1|2"]`）hidden 切换，不拼字符串；排序触发 `gl:sorted` 事件让分页回到第 1 页，否则第二页会冒出已排到前面的行。④ `orders.html` 补了 6 行订单（GL-24112…GL-24107，复用已有客户名与城市，零新增白名单），12 行 ÷ 6 行/页 = 2 页，与"共 41 单"的文案自洽。
VERIFY: 断言输出 `P1 6 Showing 1 to 6 of 41 orders prev=true || P2 6 Showing 7 to 12 of 41 orders next=true first=GL-24112 || sort->P1 6 Showing 1 to 6 of 41 orders sortTop=$890`；中文态 `label=显示第 7-12 条，共 41 单`。目视 verification/n70-orders-page2-zh.png（TOTAL 列头升序箭头，$890→$2,460→$3,480→$5,120→$9,180）、n71-orders-page2-zh-cn.png（中文态第二页：状态「已支付/已发货/待确认」、渠道「邮件/展会/网站表单」）。闸门：verify 42 页通过、doctor `655 / 716 / 80,234 B / unresolved 0 / failed 0 / conflict 0`、nav 1 种、静态 i18n 42 页零残留、运行时 i18n `42 pages, 0 suspicious`。
NOTES: ① **`String.replace` 的替换串里 `$` 是元字符**：用脚本批量插 HTML 时 `$11,240` 被当成"组 11"展开，`$1` 直接替换成了捕获的 `</tbody>`，结果金额被吞、`</tbody>` 跑进了行里，DOM 从 12 行塌成 7 行——批量插入含 `$` 的内容必须用函数式替换 `replace(re, function (m) { return html + m; })`，或用编辑器工具写死文本。② 引擎按页面扫类名生成 CSS，JS 里才加的 `opacity-0 / opacity-40 / cursor-not-allowed / ml-1 / cursor-pointer / select-none` 必须在页面末尾 hidden 预置行里出现，否则"箭头不隐藏、禁用按钮不变灰"。③ `disabled:` 这类变体不要赌引擎支持，禁用态直接用 JS 切 `opacity-40 cursor-not-allowed` + `button.disabled`。④ 分页文案不能由 JS 拼——拼出来的串既没有词条、也过不了运行时闸门，预渲染两套 span 才是这个站的做法。

## G26 · core 换 CDN min + 移动端真的能进二级页

CHECK: ① 42 页引的是本地 `dist/core/JquanUI@Core.js`（297 KB 未压缩），单页传输量约 1.4 MB；② 390 宽下点侧栏任何图标都直接跳组首页，`banners / links / quote / accounts / categories / templates / forms / inquiries` 等二级页在手机上没有入口——`setupNavigationFlyouts()` 只挂了 `mouseenter / mouseleave / focusin / focusout`，触屏没有 hover。
EXPECT: core 换 CDN 压缩版后 42 页渲染不变；触屏点一级图标先展开该组菜单（14 项全在），菜单开着再点才进组首页，点面板外收起；桌面悬停展开与点击跳转一律照旧。
EVIDENCE: ① 42 页 core 统一换 `https://unpkg.com/jquanui@4.75.0/dist/core/JquanUI@Core.min.js`（HEAD 200，首屏 ≈492 ms），实测 `core=…min.js | JquanUI=object | panelBg=rgba(255,255,255,0.8) | sheets=5`——引擎挂载、`gl-panel` 生成、5 张样式表齐全。组件保持本地（`dist/components/*` 无 min 版，且是按页装配的）。② `guanlan-interactions.js` 加 `isTouch()` 分流：触屏 `click` 时若 `menu.hidden` 则 `preventDefault() + setOpen(true)`，否则放行；`mouseenter/mouseleave/focusin` 全部 gate 在桌面侧；新增 document 级外部点击收起。
VERIFY: 移动端断言 `url=orders.html menuHidden=false expanded=true items=14`（没跳页、菜单开、aria-expanded 同步、14 项齐）；桌面断言 `hoverNone=false wide=true hiddenBefore=true hiddenAfterHover=false`（悬停仍展开）。截图 `verification/m3-nav-390.png`（390 宽整条菜单，14 项中文、当前页「订单」高亮）、`n73-desktop-hover-zh.png`。闸门：verify 42 页通过（新断言同时接受 CDN min 与本地 dist，并校验 config 先于 core）、nav「侧栏页面 37 个 / 1 种」、静态 i18n「42 pages, all copy localized」。
NOTES: ① **`focusin` 必须一起 gate**：触屏点击 `<a>` 会先触发 focus → 菜单被打开 → 紧接着 click 发现 `menu.hidden === false` 就放行了，用户看到的是"菜单闪一下然后跳页"，症状与没改一样。② `max-lg:fixed` 那套抽屉样式早就在 shortcut 里（`left-3 right-3 top-20 max-h-[calc(100vh_-_7rem)]`），缺的只是"点击入口"，所以不用新写 CSS，也不用动 42 页 HTML。③ 换 CDN 属于全局替换，改完必须重跑 verify —— 它原来断言 `html.includes('JquanUI@Core.js')`，本地未压缩文件名也含这个串，不改成"两种来源都认"的写法就会静默放过 CDN 之外的漏页。④ 版本参数别忘了 bump（`interactions.js?v=…-touch`，38 页），否则浏览器缓存里还是旧脚本，手机上照样点不动。
