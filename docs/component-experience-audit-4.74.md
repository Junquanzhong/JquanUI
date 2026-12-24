# 4.74 组件文档体验与能力盘点

## 文档展示盘点

组件索引包含 56 个模块。此前 `getDemoMarkup()` 对有专属演示的 50 个模块提供交互区，其余 6 个模块显示同一条“更偏向 API / 组合用途”提示。这个提示没有告诉用户组件输入什么、输出什么，也掩盖了内容型组件的可视价值。

本轮为 6 个模块补上符合其职责的示例，并强化 Table、Upload、Video 和 Audio 的演示：

| 模块 | 展示场景 | 可观察的行为 |
| --- | --- | --- |
| `table` | 产品任务台 | 人员/选择/进度/布尔类型列、排序筛选、勾选、列宽拖动、左固定列、宿主编辑回填、7/2500 行切换 |
| `mdBlocks` | 徒步指南 Markdown | 可编辑源文与渲染结果并排；提示、折叠区、步骤、双卡片同时出现 |
| `dateTimePicker` | 交付日期 | 打开日历、切换中英文、清空日期、查看返回值 |
| `filePreview` | 行前附件 | 切换 TXT、Markdown、图片并查看 adapter 与状态 |
| `videoBg` | 湖景标题区 | 仓库媒体、播放/暂停、媒体状态与 poster 反馈 |
| `overlayManager` | 发布确认框 | 焦点管理、Esc 与遮罩关闭、焦点返回 |
| `reviewMode` | 客户页面审阅 | 点击后按需导入，编辑示例内容并复制修改方案 |

Markdown 预览优先使用 mdViewer 的真实 `blocks:true` 渲染。Marked 或 DOMPurify CDN 暂不可访问时，演示从 mdBlocks AST 安全创建 DOM，保留源文/结构展示并给出状态；不会将 Markdown 原文作为 HTML 注入。

## 组件能力盘点

- **Table**：当前 2.14 已覆盖多维字段、宿主负责的单元格保存、键盘编辑、剪贴板、窗口化和列宽/固定列；本轮重点补足展示体验。Table 不应继续按表格页面需求扩张为通用 CRUD，导出、上传和服务端事务仍组合现有组件/宿主能力。
- **MdBlocks / MdViewer**：分工清楚。MdBlocks 提供可 round-trip 的内容块解析与序列化，MdViewer 提供清洗、目录和渲染。下一步可评估 block 目录锚点和编辑器示例，但先保持两者职责独立。
- **Video / Audio**：已有 native/custom 控件切换、播放/暂停、进度/音量、倍速、媒体状态事件；Video 另有 fullscreen/PiP。本轮演示已加入真实 `setPlaybackRate()` 循环控制和状态反馈，下一步再考虑原生与自定义控制模式并排比较，避免把 UI 偏好误判为缺失的媒体能力。
- **Upload / FilePreview**：Upload 已有并发、重试及分片请求钩子；FilePreview 按文件类型选 adapter，并有大小、来源及 Office 预览开关。本轮 Upload 演示已覆盖本地 mock 的首次失败、`retry()` 成功、`files()`、预览和清空，业务上传协议继续由宿主配置。
- **Overlay family**：OverlayManager 管理焦点、滚动锁、Esc、遮罩和栈顶；Modal/Drawer/Popover/Dropdown 继续负责各自语义和呈现。下一轮应做跨组件的可见层级/定位回归，避免重复叠加管理代码。
- **日期、表单和导航组件**：DateTimePicker 公开 locale、边界、清空与变更回调；Select、Tabs、Accordion 等已有键盘和状态示例。Tree 仍需单独补方向键导航。优先补本地化、错误回退、窄屏和销毁过程可见性，再按真实缺口增 API。

## 全量复核结果与下一轮建议

本轮覆盖索引中 56 个文档模块的静态展示分支与说明，重点为本轮修改页面执行浏览器交互验证。该盘点不代表 56 个组件的每个 API、动效和组合路径都已逐项验收。展示方式分成三类：

| 类型 | 当前结果 | 后续动作 |
| --- | --- | --- |
| 直接渲染 UI | Table、Upload、Video、Audio、MdViewer、MdBlocks、日期、浮层、表单和导航 | 保持真实演示；新增公开能力时先在演示中形成闭环 |
| 内容 / 数据服务 | Data、HTTP、Storage、Router、I18n、Permission、Export、Print 等 | 使用输入 ↔ 输出或状态面板，不强行制作伪 UI |
| 组合型 UI | Crud、SchemaForm、Overlay 家族、Tree、QuickActionLauncher、SiteLocaleSwitcher 等 | 展示组合结果和关键状态，避免重复底层组件的 API |

复核还发现两个真实的下一轮缺口：`tree.js` 与 `assetFolderTree.js` 当前主要依靠点击/原生控件切换，没有树项目的方向键移动规范；`quickActionLauncher.js` 当前监听输入和点击，没有命令面板常见的上下选择与 Enter 执行。它们属于可验证的组件能力缺口，优先级高于继续增加静态示例装饰。

1. 将 Video/Audio 的 native 与 custom controls 做成并列场景，对照浏览器原生媒体行为后再决定是否新增控制能力。
2. 为 Tree、AssetFolderTree 增加可选的方向键树导航，并为 QuickActionLauncher 增加上下选择、Enter 执行、Escape 清空的键盘闭环；补充类型、文档和浏览器回归。
3. 给表单与浮层补窄屏、错误回退、销毁后的监听断言，继续复用现有组件而不是创建页面级组件。
4. 功能改动依据浏览器和组件源码验证后再提出，且同时更新类型、组件文档、项目 Skill 和回归脚本。

### 能力与交互迭代候选

| 优先级 | 组件 | 当前依据 | 建议验收场景 |
| --- | --- | --- | --- |
| P1 | Tree、AssetFolderTree | 当前主要监听点击，没有方向键树导航 | 上下移动可见节点，左右展开/折叠，Home/End，折叠后焦点归还，可访问名称 |
| P1 | QuickActionLauncher | 当前监听输入与点击，没有上下选择逻辑 | 搜索后上下移动，Enter 执行，Escape 清空；禁用项跳过，保留普通 Tab 操作 |
| P1 | Upload | 已有并发、重试、取消和分片钩子；演示初始化曾被自动增强覆盖 | 成功/失败共存，重试成功，离页中止，旧回调不改新实例；暂停/续传先核对业务协议 |
| P1 | Modal、Drawer、Popover、Dropdown、Tooltip、Select | 已复用浮层管理，实际组合可能涉及多个滚动容器 | 屏幕边缘定位、嵌套滚动、快速开关、焦点返回、减少动态偏好；发现问题后修原组件 |
| P2 | Video、Audio | 倍速和原生/自定义控制模式已存在，本轮补倍速按钮 | 对照两种控制模式；加载失败反馈，离页暂停，异步生成资源及时释放 |
| P2 | DateTimePicker | 已有语言、边界和清空能力，本轮补可操作日历 | 跨月边界、禁用日期、语言切换、键盘与触屏；日期区间需另行设计契约 |
| P2 | MdBlocks、MdViewer | 已有解析/序列化、清洗和内容块渲染，本轮补双栏 | 编辑、清空、未知块、嵌套块、异步竞态与目录联动；目录增强先核对锚点契约 |
| P2 | Table | 2.14 已有多类型编辑、窗口化、列宽与固定列 | 继续验证 2500 行、编辑后切换、筛选与固定列组合；分组/聚合先确认需求与性能预算 |
| P2 | FormValidator、SchemaForm、TagInput、NumberInput | 现有表单交互与校验可组合 | 异步失败、提交中状态、禁用状态、输入法、错误定位和窄屏；逐项确认缺口再扩 API |
| P3 | Carousel、InfiniteScroll、VideoBg | 已有自动播放、暂停或背景策略 | 标签页隐藏、减少动态偏好、交互暂停与快速销毁；优先完善状态反馈和平滑衔接 |

表中的候选项是后续验收清单。除明确说明的源码缺口与本轮文档修复外，尚未据此新增运行时能力或承诺版本日期。

## 本轮检查

- `node --check js/components-docs.js`
- `node --check scripts/check-component-docs-browser.cjs`
- `npm run check:docs`
- `npm run check:component-docs`
- `npm run check:component-docs:browser`

以上检查本轮均通过。浏览器检查使用 Edge 150，覆盖真实按钮触发、Table 编辑保留、2500 行切换、Markdown 编辑与清空、Upload 失败重试、Review Mode 离页关闭，以及 Table/MdBlocks/Crud 文档的 390px 页面宽度。

Upload 曾在手动挂载后因 jq-upload 属性触发自动增强而被替换成默认实例，导致旧按钮绑定失效。演示宿主现在预先声明 jq-upload，在自动增强完成后挂载配置实例；回归直接点击按钮，验证模拟失败和重试成功。该问题属于文档初始化组合问题，本轮未修改 Upload 运行时代码。

UI 展示页分类数检查从过时的固定数量改为对照 js/admin-blocks.js 的分类元数据，继续验证分类名称完整一致。

当前仓库路径没有 Git 元数据，本报告记录内容状态而非提交状态。本轮不发布 npm、不推送 GitHub，不重建未改动的 Core 或 Full。
