# 主线进度与支线切换：2026-11-08

## 本轮安排

## 2026-12-06 追加：G1 npm 脚手架

新增独立 `jquan-gen` 0.1.0 包。在 JquanUI 源码根目录运行 `jquan-gen component NAME [--ui] [--write]`。仓库脚本沿用原命令和 CommonJS 导出，两者共用生成器。默认预览服务骨架。CLI 经离线打包与安装，验证了预览零写入、重名保护、两种模板登记及 Core/min/Full 的 UI 浏览器回归。运行时包体维持 130 个文件，本轮为 859623 / 860160 字节。npm 公开发布待安排。[验证记录](../../verification/gen-cli-2026-12-06/VERIFICATION.txt)。

## 2026-12-06 追加：G1 UI 组件脚手架

脚手架新增 --ui，生成 UI 源码、类型、文档、登记项和浏览器测试。示例通过按需导入加载 DOM，支持声明式和命令式挂载，销毁只移除组件自身节点。测试使用隔离副本重建 importer、Core 和组件包。

Core、压缩 Core 和 Full 均通过实测，组件文档、依赖与 DOM 策略、包清单和完整 npm run check 均通过。包体 859556 / 860160 字节，共 130 个文件。[验证与回滚](../../verification/ui-scaffold-2026-12-06/VERIFICATION.txt)。

## 2026-12-06 追加：G1、G3、G4 收尾

G1 服务脚手架已通过隔离样例的自动登记、重名保护、重复运行、聚合产物、manifest、文档和包元数据检查。UI 骨架和发布 CLI 仍列待办。G3 从 package.json 同步正式 Skill 版本并检测漂移及活动目录副本，旧云副本路径当前不存在，继续随 A1 跟踪。G4 为 28 项整改和 2 项 Review Mode 后续工作补齐验收条件。

A2 核对通过 Core/min/Full 的现有分发契约及导入器、聚合产物检查。用锁定的 Terser 5.44.0 重建压缩 Core 得到 169535 字节，工作区产物为 169738 字节。移除注释后，两份压缩代码逐字相同。独立副本和当前入口的分发契约均通过。保留历史版本的公开入口。

完整 npm run check 退出 0。包体 859534 / 860160 字节，共 130 个文件。[待办](2026-12-06-remediation-backlog.md) · [验证及回滚](../../verification/remediation-closeout-2026-12-06/VERIFICATION.txt)

## 2026-12-04 追加：G2 检查分组

完整 npm run check 按原顺序执行 131 条命令。可使用 npm run check -- --list 查看五组，或用 npm run check -- dom-resolver 等命令单独执行。测试确认参数、退出码与失败即停行为。

基线与分组后的完整回归退出 0。文档检查与包体检查通过，包体 859432 / 860160 字节，共 130 个文件。[验证与回滚](../../verification/check-groups-2026-12-04/VERIFICATION.txt)。

## 2026-12-04 追加：ApprovalFlow 1.1 审批状态与焦点

审批流按宿主绑定实例。通过和驳回就地更新徽标并保留按钮焦点。数字 ID 可直接用于审批，当前步骤带 aria-current，按钮和状态文案可通过 labels 配置。销毁使旧句柄失效并保留已显示步骤。

1.0.1 基线复现 8 项问题。Core、压缩 Core、Full 按需入口和 Components 各通过 12 项断言。390px 与 1280px 示例验证了键盘通过、下一步状态、焦点保留和卸载。组件文档、项目 skill、TypeScript 与完整回归通过。

为满足包体上限，README 精简了重复的构建入口，项目 skill 中的组件更新索引迁至构建集成指南。包体 860153 / 860160 字节，共 130 个文件。验证与回滚见 verification/approval-flow-2026-12-04/VERIFICATION.txt。

## 2026-12-04 追加：CommentThread 1.1 增量回复与表单接入

评论线程按宿主绑定实例。回复与顶层评论增量插入，保留已有卡片和焦点。replyMode:request 允许应用接管表单，labels.reply 配置按钮。销毁使旧句柄失效并释放监听。

1.0.1 基线复现 8 项问题。Core、压缩 Core、Full 按需入口和 Components 各通过 12 项断言。390px 与 1280px 示例验证了键盘打开表单、提交回复、焦点恢复和卸载。组件文档、项目 skill、TypeScript 与完整回归通过。

README 精简为安装、快速上手与文档入口。导入器、Review Mode 和运行时元数据详例移至构建集成指南。包体 860060 / 860160 字节，共 130 个文件。验证与回滚见 verification/comment-thread-2026-12-04/VERIFICATION.txt。

## 2026-12-04 追加：NavigationBuilder 1.1 编辑焦点与生命周期

导航构建器按宿主绑定实例。新增、排序和 setItems 复用已有输入框，保留焦点和未变字段的光标。删除焦点所在行时切到相邻行或添加按钮。支持 labels 本地化。销毁使旧句柄失效并释放组件监听。

1.0.1 基线复现 8 项问题。Core、压缩 Core、Full 按需入口和 Components 各通过 11 项断言。390px 与 1280px 示例验证了菜单编辑、排序、焦点保留和卸载。组件文档、项目 skill、TypeScript 与完整回归通过。

较早的未发布变更移入归档，README 中的高频组件与 Favicon 集成详例移至构建集成指南。包体 860058 / 860160 字节，共 130 个文件。验证与回滚见 verification/navigation-builder-2026-12-04/VERIFICATION.txt。

## 2026-12-03 追加：DashboardStats 1.1 按键更新指标与生命周期

仪表盘指标按宿主绑定实例。setItems 按 key 复用卡片，重排保留焦点，变化量为 0 时正常显示。销毁退役句柄并保留静态卡片，重新挂载替换旧卡片。

1.0.1 基线复现 8 项问题。Core、压缩 Core、Full 按需入口和 Components 各通过 11 项断言。390px 与 1280px 示例验证了指标更新、原卡片保留和卸载。组件文档、项目 skill、TypeScript 与完整回归通过。

README 中的扩展的构建、CLI、任意值与 Review Mode 说明迁至构建集成指南。包体 860086 / 860160 字节，共 130 个文件。验证与回滚见 verification/dashboard-stats-2026-12-03/VERIFICATION.txt。

## 2026-12-03 追加：AuditTimeline 1.1 增量插入与生命周期

审计时间线按宿主绑定实例。prepend 只插入新卡片并保留焦点。自动 ID 避开显式 ID。setItems 更新自有卡片。销毁使旧句柄失效并保留已显示的记录，重新挂载替换旧卡片。

1.0.1 基线复现 8 项问题。Core、压缩 Core、Full 按需入口和 Components 各通过 12 项断言。390px 与 1280px 示例验证了插入、计数更新、原卡片保留和卸载。组件文档、项目 skill、TypeScript 与完整回归通过。

README 中的主题配置、浏览器部署与 Data 详例迁至运行时指南。包体 860026 / 860160 字节，共 130 个文件。验证与回滚见 verification/audit-timeline-2026-12-03/VERIFICATION.txt。

## 2026-12-03 追加：AssetFolderTree 1.1 目录展开与键盘焦点

素材目录树新增独立展开按钮，支持文案配置和 aria-expanded。activate 自动展开选中项的祖先，折叠时把后代焦点移回展开按钮。setItems 按稳定 ID 保留有效状态。实例按宿主绑定，销毁清理组件节点并退役句柄。

1.0.1 基线复现 10 项问题。Core、压缩 Core、Full 按需入口和 Components 各通过 13 项断言。390px 与 1280px 示例验证了键盘展开、状态反馈、焦点和卸载。组件文档、项目 skill、TypeScript 与完整回归通过。

README 中的运行指标、暗色映射和 Shadow DOM 详例迁至运行时指南。包体 860107 / 860160 字节，共 130 个文件。验证与回滚见 verification/asset-folder-tree-2026-12-03/VERIFICATION.txt。

## 2026-12-03 追加：ReviewQueuePanel 1.1 审核状态与焦点

审核状态就地更新，保留按钮和键盘焦点。实例按宿主绑定，处理数字 ID，支持配置按钮和状态文案。清理只移除组件卡片和监听，退役句柄返回 null。现有 change 事件和逻辑选中继续可用。

1.0.1 基线复现 8 项问题。Core、压缩 Core、Full 按需入口和 Components 各通过 11 项断言。390px 和 1280px 示例通过 Enter 审核、中文状态和卸载验证。组件文档、项目 skill、TypeScript 和完整回归通过。

README 中的动态编译和类诊断详例迁入运行时指南。包体 859048 / 860160 字节，共 130 个文件。验证和回滚见 verification/review-queue-panel-2026-12-03/VERIFICATION.txt。

## 2026-12-02 追加：RecentActivityFeed 1.1 增量插入与实例生命周期

按宿主元素绑定实例。prepend/append 保留已有卡片和焦点，setItems/clear 只处理组件卡片。销毁移除组件节点，退役旧句柄。自动 ID 避开已有条目，显式 ID 和 change 事件继续兼容。

1.0.1 基线复现 8 项问题。Core、压缩 Core、Full 按需入口和 Components 各通过 12 项断言。390px 与 1280px 示例核验了插入、清空、动态计数与卸载。组件文档、项目 skill、TypeScript 和完整 npm run check 均已核验。

README 的预取与性能测试详例迁移至 docs/runtime-guide.md。包体 860066 / 860160 字节，共 130 个文件。验证和回滚记录见 verification/recent-activity-feed-2026-12-02/VERIFICATION.txt。

## 2026-12-02 追加：QuickActionLauncher 1.1 搜索焦点与实例生命周期

搜索保留原输入框和光标，只更新结果区。动作内容按纯文本渲染，搜索与空结果文案可本地化。实例按宿主元素绑定，销毁后旧句柄失效。已配置的动作即使被筛选隐藏，仍可通过 execute 触发事件，由应用处理后续操作。

1.0.1 基线复现 8 项问题。Core、压缩 Core、Full 按需入口和 Components 各通过 14 项断言。390px 和 1280px 的示例验证了中文搜索、焦点和卸载。组件文档、项目 skill、TypeScript 类型和完整 npm run check 均通过。

README 的 SSR、Vite、PostCSS、配置和验收详例移至 docs/build-integrations.md。包体 859640 / 860160 字节，共 130 个文件。验证和回滚记录见 verification/quick-action-launcher-2026-12-02/VERIFICATION.txt。

## 2026-12-02 追加：RoleMemberAssigner 1.1 成员分配与键盘焦点

角色分配器按宿主元素绑定实例。切换角色或成员时复用原控件并保留焦点。labels.members、labels.assign 和 labels.remove 支持本地化。校验可操作的角色及成员，同时保留 assignments 中暂未展示的关系。状态和事件通过独立快照返回，销毁后旧句柄失效。

1.0.1 基线复现 8 项问题。Core、压缩 Core、Full 按需入口和 Components 各通过 14 项断言。1280px 与 390px 示例验证了中文按钮、分配计数、焦点和卸载。组件文档、项目 skill、TypeScript 类型和完整 npm run check 均通过。

README 的 CSS 迁移和 Node API 详例移至 docs/css-migration-and-node-api.md。包体 860129 / 860160 字节，共 130 个文件。验证和回滚记录见 verification/role-member-assigner-2026-12-02/VERIFICATION.txt。

## 2026-12-02 追加：TaskInbox 1.1 任务状态与键盘焦点

任务收件箱按宿主元素绑定句柄。完成和稍后处理就地更新状态，保留焦点，重复操作保持静默。新增操作和状态文案配置。任务 ID 归一为字符串，重复 ID 保留首项。状态和事件返回独立快照，销毁使旧句柄失效。

1.0.1 基线复现 8 项问题。Core、压缩 Core、Full 按需入口和 Components 各通过 15 项断言。1280px 与 390px 示例验证了中文状态、完成计数、键盘焦点和卸载。组件文档、项目 skill、TypeScript 类型和完整 npm run check 均已核验。

README 的流体令牌、动画及表单示例移至 docs/fluid-design-tokens.md。包体 860012 / 860160 字节，共 130 个文件。验证和回滚记录见 verification/task-inbox-2026-12-02/VERIFICATION.txt。

## 2026-12-02 追加：NotificationCenterPanel 1.1 通知状态与焦点

通知中心按宿主元素绑定实例。markRead 就地更新按钮，重复标记不再发送 change。prepend 保留现有卡片。labels.markRead 和 labels.read 支持本地化。状态和事件使用独立快照，setItems 只替换所属卡片，销毁保留静态内容并使旧句柄失效。

1.0.1 基线复现 8 项问题。Core、压缩 Core、Full 按需入口和 Components 各通过 14 项断言。1280px 与 390px 示例验证了中文文案、未读计数、键盘焦点和卸载。组件文档、项目 skill、TypeScript 类型和完整 npm run check 均已核验。

README 的容器查询与状态变体详例迁至 docs/runtime-guide.md。包体 859637 / 860160 字节，共 130 文件。验证和回滚记录见 verification/notification-center-2026-12-02/VERIFICATION.txt。

## 2026-12-01 追加：DataFilterPresetBar 1.1 筛选快照与键盘切换

实例按宿主元素绑定。state() 与 change 的筛选条件均为深拷贝。数字 key 统一转成字符串，去重保留首项。activate('') 清空选择，未知 key 返回 null。键盘切换保留原按钮焦点，以 aria-pressed 反映选中状态。setPresets 只替换自有按钮。销毁保留已渲染内容并使旧句柄失效。

1.0.1 基线复现 8 项问题。Core、压缩 Core、Full 按需入口和 Components 各通过 13 项断言。1280px 与 390px 浏览器示例验证了列表筛选、键盘焦点、选中状态和卸载。组件文档、项目 skill、TypeScript 类型、完整 npm run check 均已核验。

README 的外部模板详细说明迁至 docs/external-html-templates.md。包体 859931 / 860160 字节，共 130 文件。验证和回滚记录见 verification/filter-preset-bar-2026-12-01/VERIFICATION.txt。

## 2026-12-01 追加：WorkspaceSwitcher 1.1 实例归属和键盘焦点

实例绑定真实宿主，旧句柄退役。state 和 change 的 current 与 items 均为快照。选择已有工作区时保留原按钮和焦点，用 aria-current 标记当前项，空串清空选择。条目标题和备注按纯文本显示。setItems 和 destroy 保留宿主上的业务兄弟节点。

1.0.1 基线复现 8 项问题。Core、压缩 Core、Full 按需入口与 Components 各通过 13 项断言。1280px 和 390px 文档示例验证键盘、状态更新、无横向溢出和卸载。严格类型、两项文档检查及完整 npm run check 退出 0。包体 860136 / 860160 字节，共 130 文件。原 skill 全文归档，组件页保留详细示例。独立副本回滚详见 verification/workspace-switcher-2026-12-01/VERIFICATION.txt。

## 2026-11-30 追加：Copy 1.1 复制反馈与卸载

同一触发器的状态、事件、提示和复位计时由最新请求更新。每次调用保留独立结果。Core 卸载声明式触发器时清除监听、未结算反馈和自建提示区域，保留业务提供的区域及描述。兼容复制使用目标所属文档，并在焦点仍属于临时输入时恢复原焦点。组件页、类型、项目 skill 和本地化示例已同步。

1.0.0 基线复现 8 项问题。四入口各通过 13 项断言，两个尺寸的示例验证了键盘焦点、文案和卸载。Review Mode 的复制竞态和手动降级回归均通过。完整 npm run check 退出 0，包体 860128 / 860160 bytes，共 130 文件。原 skill 已归档，验证及回滚见 verification/copy-lifecycle-2026-11-30/VERIFICATION.txt。B4、B6 后续切片仍在清单中。

## 2026-11-30 追加：SiteLocaleSwitcher 1.1 实例归属与 i18n 组合

实例按真实宿主元素绑定。同 ID 的两个宿主可独立挂载和销毁，旧句柄退役后返回 null 或 false。保留激活时的按钮和键盘焦点，用 aria-current 标记当前语言，标题、备注与状态以纯文本呈现。有效语言选择发出 change，文档示例由应用显式联动 i18n.setLocale。组件页、项目 skill、类型和示例已同步。

1.0.1 基线复现 8 项问题。Core、压缩 Core、Full 按需入口和 Components 各通过 13 项断言并修复 8 项。1280/390px 文档示例、严格类型、两项文档检查及完整 npm run check 均通过。包体 859991 / 860160 bytes，130 文件。首轮 Components 仍为旧实现，重建后通过。包预算通过前归档了原 skill，并整理了重复参考说明。独立副本核验见 verification/site-locale-switcher-2026-11-30/VERIFICATION.txt。B4、B6 仍按组件逐批处理。

## 2026-11-30 追加：Pagination 1.3 数值、焦点与无障碍名称

分页配置有限数值截整并钳制，数字按钮设为 5–100 个，空跳页保留当前页。容量下拉补充当前选中值，updatePage 保留省略字段。重绘恢复可用的自有控件焦点，优先原控件，再试当前页与前后页。navigation/page/sizeControl/jumpControl 支持 labels 与 common.pagination.*，原生和增强表单控件共用。页码在窄屏可换行。

基线 8 项均复现。Core、压缩 Core、Full、Components 各通过 22 项交互和 33 项生命周期断言。严格类型、两项文档检查、16 个主题场景、1280/390px 示例和完整 npm run check 退出 0。包体积 860124 / 860160 bytes，130 文件。旧 skill 全文收入项目 archives。完整检查首轮发现依赖报告过期，已重建并通过。独立副本回滚核验及哈希详见 verification/pagination-interaction-2026-11-30/VERIFICATION.txt。B1/B4/B6 与 5.0 整体仍部分完成。

## 2026-11-29 追加：Pagination 1.2 稳定句柄 / 自有视图与子控件生命周期

Pagination1.1.1→1.2.0：get/成功update复用原句柄，state复制pageSizes/labels/classes；真实容器/句柄识别、同ID替换与生成ID避冲突。显式再次mount仍重置默认/data/新options并退休旧实例，Core增强复用手动实例；旧Core清理捕获原句柄，不按ID销毁新owner。

归一/labels格式化、Select/NumberInput初始化及关闭清理、onChange同步重入时旧尾部退出。自有根/监听/孩子归属清理，首mount接管初始内容，后续update/destroy保业务兄弟与容器onclick；单个孩子清理异常仍继续释放其他孩子并抛出。用户输入即时核disabled/readOnly，跳页Enter阻止表单提交，IME/229/修饰/已取消键保原生。无新必需依赖；数值仍宽松转换，labels仍可信HTML，不等待异步回调，不承诺重绘保焦点/选区或提交后事务回滚；具体目标规则与null/异常见组件页。

基线八项false；Core/min/Full/Components各33断言、八项true。旧controls解析回归及16个语义主题组合通过，完整stable-lifecycle HTML1280/390px真实键盘核数据结果/稳定句柄/业务兄弟/重复mount重置/卸载/pagehide与无溢出，截图复阅。严格TS5.9.3、两项文档检查与最终完整npm run check退出0。组件页/schema/完整例、项目skill、精确import重载及全局类型/消费者、CHANGELOG/Full/Components/manifest同步。

首次旧Full行为、TS消费者误用未声明裸全局、包体863703/860756/860296超限均留记录；旧skill全文归档docs/archives/SKILL-before-pagination-lifecycle-2026-11-29.md，精简重复服务/配置/生命周期目录，保i18n组织/切换/动态/结构化及高频示例与参考入口。最终860031/860160 packed、4063456 unpacked、130文件；预算/exports/Terser策略和检查保持。20原文件/4新增独立副本回退、SHA256及四交付物见verification/pagination-lifecycle-2026-11-29/VERIFICATION.txt，工作目录保留1.2。

Core引擎前缀与其余78组件（含TagInput1.6）保持，Review0.18.1独立按需。79组件/44 DOM API/87 load+30 optional，622 document/1067候选（原620/1063）；Pagination getElementById额度1→2用于ID避冲突、新增createElement1用于自有根，其余额度未动；静态数量不等于运行时工作量或提速。B1/B4/B6及5.0整体仍部分完成；下一切片优先Pagination有限整数/边界、焦点与无障碍核验，再继续其他组件。开发切片未执行发布verify。


## 2026-11-29 追加：TagInput 1.6 原生表单 / 源值采纳 / fieldset

TagInput1.5.0→1.6.0：新增稳定句柄refresh():boolean，按当前source.value初始规则delimiter拆分/始终trim/去重/截断，静默规范化，不validate/不发标签通知，普通显式刷新清草稿/反馈/候选并重绑原生状态观察；退休/被重入替代false。源input/change仅值异于当前序列化标签时采纳，自身事件不回环；嵌套业务源事件淘汰旧通知尾部。纯value属性赋值不轮询，需refresh或事件。

原生reset按当时source.form匹配，覆盖form属性/动态关联；下一任务等默认动作及同步取消结束，采纳当前真实源值。取消不动，前次有效reset不被后次取消抹去；较新一致API写入优先，默认动作覆盖较早reset监听器API则从实际源刷新，后续input新草稿保留。input/textarea及最新defaultValue、disabled字段/原生FormData均验证；source默认值与禁用属性不被组件改写。

有效禁用改用源:disabled，含祖先fieldset/嵌套及首legend豁免；复用现有观察器监听绑定祖先disabled，用户操作即时核状态，refresh/update重绑结构变化。不全局观察legend/节点移动、不自动搬包装；离屏form或reset监听器内重挂，新实例需在原生默认动作后mount/refresh。destroy/Core清理解除源事件/reset/pointer与观察器，取消全部待执行reset任务，旧任务不碰新owner。

基线8项false，四入口各36断言/8项true；原chip39、theme-labels27+24×9主题、native-state27、keyboard/lifecycle36四入口继续通过。完整native-form HTML1280/390px真实键盘/原生reset按钮验证源采纳、有效禁用、FormData排除/恢复及待执行reset卸载，无溢出，截图复阅。严格TS5.9.3、两项文档检查与最终完整npm run check退出0。文档/schema/默认及边界/完整例、项目skill、新refresh类型与消费者、CHANGELOG/聚合产物同步。

首次Components旧包失败后重建；示例id=reset遮蔽form.reset已改为native-reset；包体861645/860281超限日志保留，归档旧skill至docs/archives/SKILL-before-tag-input-form-2026-11-29.md后合并重复服务/能力目录与路由描述，保高频示例/接口边界/参考入口，未放宽预算/exports/Terser。完整check首次遇旧输入解析测试仅允许一个document监听；修改前额外保存原测试文件，更新为明确核pointerdown/reset各一且无额外监听，销毁仍全部清零。专项解析所有模式已通过，完整check重跑通过。

25原文件（初始24+未编辑前补存解析测试）/4新增独立副本回退、SHA256与四交付物见verification/tag-input-form-2026-11-29/VERIFICATION.txt，工作目录保留1.6。最终860155/860160 packed、4058114 unpacked、130文件。DOM策略仅TagInput document add/remove额度各1→2，说明动态表单关联所需reset捕获监听/销毁；79组件/44 API/87 load+30 optional，620 document/1063候选（原618/1057），不等同运行时数量或提速。

Core引擎前缀与其他78组件保持，Review0.18.1仍独立按需；B1/B4/B6/5.0整体仍部分完成。下一步Pagination等剩余组件生命周期核验；共享浮层/视觉行导航/更广原生约束代理另排，发布verify未执行。


## 2026-11-29 追加：TagInput 1.5 标签键盘 / 删除及重绘焦点

TagInput1.4.0→1.5.0：代理起点无选区ArrowLeft进入末标签，标签删除按钮上Left/Right按DOM顺序，Home/End首末，末项Right/Escape回可用输入并关候选/保草稿；Tab保持原生按钮顺序，无新增roving tabindex/listbox标签状态。Delete/Backspace及原生Enter/Space删除同值所有项，焦点下一项→上一项→代理；输入空Backspace继续删末项并消费已处理默认行为。满额禁代理时仍可删标签，返回禁用代理的导航不消费；处理成功的chip Escape阻止冒泡，后续关闭代理Escape可到父级。

重绘捕获原聚焦按钮的值/重复出现序号，仅在自有按钮移除导致body焦点、源可编辑/根连接/原owner及源值仍有效时恢复；同值序号夹紧，否则按原索引就近，再回代理。不抢业务外部焦点；focus回调重挂/新操作淘汰旧尾部，原布尔false/null契约保持。源disabled/readOnly即时阻断，IME/229/修饰键/已取消键及普通文本编辑保原生；按钮focus-visible用accent轮廓。导航按DOM序，不计算换行视觉行或宣称完整屏幕阅读器/RTL认证。无新公开API/类型字段。

1.4基线8项false；四入口各39断言/8项true，覆盖原生键盘/指针、重复标签/重排/上限/只读/禁用、通知与业务焦点、focus重挂及Core清理。原theme-labels各27+主题24×9、native-state各27、keyboard/lifecycle各36继续通过。chip-keyboard完整HTML1280/390px实测导航/删除下一项/labels更新保焦点/删空回代理/继续提交/业务reset焦点/pagehide，无水平溢出，截图复阅。严格TS5.9.3、两项文档检查及完整npm run check最终退出0。文档/schema/限制/完整例、项目skill、严格消费者类型（拒绝虚构focusChip API）、CHANGELOG/聚合产物同步。

首次修改修复删空后focusin意外重开候选的问题；第一轮37断言完整check通过后，追加focusin内update探针复现4次有界重复，新增防护使恢复只触发1次回调，新update不嵌套恢复，38断言复测；首次38断言全链在DOM生成报告过期处中断，刷新报告/manifest后再完整复测，计数/额度未改。随后追加focusin把源值写回删除前值的探针，修复旧操作覆盖业务写入并继续发送通知的问题；39断言及最终全链通过。随后三入口通过而Components旧包失败，重建后四入口通过，日志保留。首次包体861824、重入防护后860225及源值守卫后860162超860160，归档原skill至docs/archives/SKILL-before-tag-input-chips-2026-11-29.md后合并重复配置/能力/旧组件契约目录，保高频最小例/当前契约/参考入口，文档守卫未削弱。最终860126/860160 packed、4055304 unpacked、130文件；预算/exports/Terser保持。23原文件/4新增独立副本回退与SHA256、四交付物见verification/tag-input-chips-2026-11-29/VERIFICATION.txt，工作目录保留1.5。

Core引擎前缀和其他78组件保持，Review0.18.1仍独立按需；79组件/44 API/87 load+30 optional、618 document/1057候选不变，不作提速宣称。B1/B4/B6/5.0整体仍部分完成；后续复核原生表单reset/value/fieldset与剩余组件，共享浮层栈未扩展。发布verify未执行。


## 2026-11-29 追加：TagInput 1.4 语义主题 / 文本 labels / 显式 i18n

TagInput1.3.0→1.4.0：componentPresets.ui=semantic复用七语义角色，默认/legacy保旧色；组件求值前配置，之后html/局部/系统主题、setTheme角色更新无需重挂。候选在原包装继承主题，焦点/placeholder/禁用/只读/标签及候选使用角色；阴影固定，color-mix依浏览器，上限强调使用accent。CSS引擎前缀未改，无新运行依赖，Review0.18.1继续独立按需。

新增纯字符串TagInputLabels五字段input/suggestions/remove/count/countLimited；默认input回退源aria-label/placeholder，提供候选/删除可访问名称与有/无上限计数模板，按上下文替换{{label}}/{{tag}}/{{count}}/{{max}}，未知保留、不执行HTML。mount复制labels，update按字段合并并刷新placeholder/代理及候选/删除名称和计数，保草稿/选区/焦点/高亮，不发标签通知。非法对象/字段/类型/空白RangeError且不提交UI，input空字符串恢复回退。应用显式import/init i18n并on(change)用t结果update，卸载off再destroy；不自动导入、不翻译tags/suggestions业务值，已有反馈不追溯重译，下次拒绝用新三提示。

八项问题在1.3基线均false；四入口各27断言/8项true，主题24场景（四入口×default/legacy/semantic×layers开关）各9检查，验证明暗/局部/系统/setTheme/重要原子类覆盖和销毁。完整theme-i18n HTML在1280/390px通过真实键盘选择/语言及主题按钮、保草稿/源值、恢复提交/pagehide，无水平溢出，深色截图复阅。严格TS5.9.3、两项文档检查及完整npm run check最终退出0；原native-state27、keyboard36、lifecycle36断言四入口继续通过。文档/schema/默认值/限制/示例、项目skill、新TagInputLabels类型及消费者、CHANGELOG/聚合产物同步。

旧skill全文归档docs/archives/SKILL-before-tag-input-theme-labels-2026-11-29.md后合并重复能力/配置/生命周期目录与旧项目引用；保留高频最小例、真实边界与参考入口。合并Unreleased TagInput历史切片说明为当前能力条目。首次旧Components包、包体862226/860540/860255/860180超限、skill整理漏npm run check:core-performance完整命令均留日志并修复，未放宽预算/exports/Terser/检查。最终860157/860160 packed、4051966 unpacked、130文件。

22原文件/4新增的独立副本回退、SHA256和四交付物见verification/tag-input-theme-labels-2026-11-29/VERIFICATION.txt；工作目录保留1.4。Core引擎前缀及其他78组件保持，79组件/44 API/87 load+30 optional、618 document/1057候选不变，不作提速宣称。B1/B4/B6/5.0整体仍部分完成；下一步TagInput标签chip键盘/删除焦点及剩余组件整改。祖先fieldset动态状态/form.reset/value同步、共享浮层栈未扩展，发布verify未执行。


## 2026-11-29 追加：TagInput 1.3 原生 disabled/readOnly 同步

TagInput1.2.0→1.3.0：源自身 disabled/readOnly 为真源（没有新 options），挂载/显式 update 立即同步，两个布尔特性的 MutationObserver 在微任务同步；代理原生状态、ARIA、控制容器标记和删除按钮同步，候选关闭/清高亮，草稿保留。readOnly 仍可聚焦选中文本；数量上限仅禁输入，删除仍可用。用户按键/粘贴/删除/候选点击即时核源，不等观察器；同步 validate 改为禁用/只读会停止用户新增与粘贴批次。程序 add/remove/clear/setTags 继续原填充/校验/通知契约，FormData 只由源 name/value 提交，disabled 排除、readOnly 保留。

状态观察/焦点/外部点击只刷新界面，不序列化源值或发标签通知；禁用触发 blur 的重入新 owner 保留。destroy/Core 清理先断观察器，旧排队回调不影响新实例，源当前状态不回写。原1.1生命周期与1.2候选契约保持。仅覆盖源自身两个属性，祖先 fieldset 动态 disabled、form.reset/value 同步、chip 键盘及主题/i18n/共享浮层仍另排。

基线8项false；四入口各27断言/8项true，键盘与生命周期四入口各36断言继续通过。完整native-state HTML在1280/390px通过真实键盘切换禁用/只读、保草稿、表单序列化、恢复提交/pagehide及无水平溢出，截图复阅。严格TS5.9.3、两项文档检查和完整npm run check退出0；无新公开方法/类型字段，新增严格消费者例确认使用源属性、拒绝disabled option。文档/schema/skill/CHANGELOG/聚合产物同步。

旧skill全文归档docs/archives/SKILL-before-tag-input-native-state-2026-11-29.md，整理重复服务/版本/生命周期目录说明，保最小调用/真实边界与权威页面入口。首次Components未重建、包体861329/860707/860292超限均保日志；构建后通过，预算/exports/Terser与检查规则未放宽。最终860145/860160 packed、4049670 unpacked、130文件。21原文件/4新增的独立副本回退与SHA256、四交付物见verification/tag-input-native-state-2026-11-29/VERIFICATION.txt，工作目录保留1.3。

Core引擎前缀与其他78组件保持，Review0.18.1仍独立按需；79组件/44 API/87 load+30 optional、618 document/1057候选不变，不作提速承诺。B1/B4/B6与5.0整体仍部分完成，后续TagInput语义主题/文案组合及其他组件整改，发布verify未执行。


## 2026-11-29 追加：TagInput 1.2 候选键盘 / ARIA / IME

TagInput1.1.0→1.2.0：打开无默认高亮，ArrowDown/Up循环，Enter优先候选否则提交非空草稿；空且无高亮保原生Enter，Escape只消费打开面板并保草稿/焦点，Tab/Shift+Tab不拦原生移动。组合会话/isComposing/229不提交，compositionend仅过滤；修饰键/已取消事件/文本编辑保原生。点击候选保代理焦点，关闭hidden+inert，combobox/listbox/option唯一ID、expanded/activedescendant/selected同步，高亮滚入240px滚动面板。update按值保留高亮，输入/移除候选清高亮；control()返回存活代理或null，state增加expanded/activeSuggestion独立快照。原1.1生命周期契约保留。

基线8项false；Core/min/Full/Components各36断言、8项true，原生命周期四入口各36断言/10项true。keyboard-candidates完整HTML在1280/390px实测候选提交/通知、Escape草稿、原生Tab/pagehide和无水平溢出，截图复阅；严格TS5.9.3、两项文档检查及完整npm run check最终退出0。文档/schema/最小例、项目skill、消费者类型、CHANGELOG和聚合产物同步。此处IME使用CDP键盘及合成composition事件，不等于全部OS输入法/屏幕阅读器认证；chip键盘、源disabled/readonly代理、语义主题/i18n及OverlayManager组合仍另排。

历史verification目录在本轮工作区缺失，不复造旧验收。已重新保存20原文件基线和78未改组件哈希、按锁文件npm ci恢复开发依赖；完整check首次因Core示例截图目录缺失ENOENT中断，补建两个输出目录后重跑通过，新截图为本轮输出。首次旧Components包、包体861168/860571超限及skill压缩漏resolve-error/jquan-ready术语均留日志并纠正；未弱化检查。旧skill全文归档docs/archives/SKILL-before-tag-input-keyboard-2026-11-29.md，再合并重复工作流/字段目录/旧生命周期参考；预算/exports/Terser策略不变。最终860141/860160 packed、4048522 unpacked、130文件。

20原文件/4新增的独立副本回退与SHA256、四交付物见verification/tag-input-keyboard-2026-11-29/VERIFICATION.txt；工作目录保留1.2。Core引擎前缀与其他78组件保持，Review0.18.1仍独立按需；79组件/44 API/87 load+30 optional，618 document/1057候选，复用现有ID查重额度未增加document预算，无实测提速宣称。B1/B4/B6及5.0整体仍部分完成；下一步源原生状态代理同步与剩余组件整改，发布verify未执行。


2026-11-19 B1第十一批：mdViewer1.0.1/table2.2.1/upload2.0.1/crud1.0.1/dateTimePicker1.0.1复用可选dom.query，保留CSS→裸id、异常和当前realm限制；DateTimePicker仍空值提前拒绝/仅input。原登记45消费者已接完（35自动前置、10可选）；B1其他原生DOM职责仍待核对，B4/5.0仍部分完成。79组件/44 DOM API、87 load/30 optional边，611 document/1028候选计数保持，无性能提速宣称。补DateTimePicker独立文档及索引后为80文档模块；五页schema/第四或第三个按需卸载HTML、skill/架构/矩阵同步。完整check、随后顺序执行完整Review、高频四入口、80模块文档浏览器、importer单测/浏览器、严格TS及两项文档检查退出0。专项基线四模式各168断言/0共享调用；修改无query各168、晚DOM与Components各173，29次共享调用，按需无自动DOM/Review。五页完整示例1280/390px通过挂载/操作/pagehide；MD采用autoRender:false，Upload/CRUD本地队列/回调，未测第三方解析器或真实网络取消。最终包体860041/860160字节、129/130文件，预算/导出保持；基线Upload禁用预期、重建前聚合和依赖环故障夹具问题留日志。31原文件、2新增和92未改路径的SHA256/独立副本回退结果见verification/dom-resolver-remaining-2026-11-19/VERIFICATION.txt。Core引擎前缀与Router1.2.0/Review0.18.1保持；开发切片未执行发布verify。后续优先B4 Table/CRUD/Upload/MdViewer异步资源及DateTimePicker静默值/旧句柄/键盘，B6固定英文文案；不直接新增重复组件。

Router生命周期切片最终回归（2026-11-19）：完整check、顺序执行的完整Review、高频四入口生命周期、79模块文档浏览器、importer单测/浏览器、严格TypeScript及两项文档检查均退出0。Router专项基线32断言/23项false，四入口修改各34断言/23项true；两页第三个示例及Router第四个异步示例在1280/390px验证导航、晚到清理和pagehide。包体858715/860160字节、129/130文件，预算/导出/格式化策略保持。862884与861164超限、夹具语法、重建前Full旧行为及Review整套20秒超时均留日志；跟踪确认编辑测试持续推进后，仅整套调用等待设60秒，单CDP仍20秒，四入口各277断言保留。20原文件（含从修改前诊断副本恢复的Review检查器）、3新增文件、94未改路径的哈希与独立副本回退步骤见verification/router-lifecycle-2026-11-18/VERIFICATION.txt；回退结果以该报告实际验证为准。Core引擎前缀未改；开发切片未执行发布verify。下一步继续mdViewer/table/upload/crud/dateTimePicker及其文档缺口；B1/B4/5.0仍部分完成。

2026-11-19 B4 Router 生命周期切片：Router 升至1.2.0，稳定句柄、导航任务失效/及时返回null、晚到视图销毁、缓存及非缓存视图所有权清理、销毁重入与重复ID替换隔离、loading配平、hash推送去重、缓存上限归一和32轮重定向限制已实现。23项专项行为由基线false变为true，Core/min/Full/Components均通过；不自动中断业务fetch。两页文档、第四个异步导航完整示例、架构说明及skill已同步。B1仍40消费者（35自动前置、5可选），79组件/44 DOM API/87 load与25 optional边；当前611 document/1028候选调用，统计降低不代表实测提速。Review0.18.1继续独立按需加载；B1/B4/5.0整体仍部分完成，余mdViewer/table/upload/crud/dateTimePicker解析消费者与dateTimePicker独立文档待接续。最终回归及独立回退记录见verification/router-lifecycle-2026-11-18/VERIFICATION.txt。

2026-11-18 B1 第十批：Router 1.1.1/AppShell 1.3.1 可选复用 dom.query，保持裸id、非法/空CSS、当前realm限制；累计40消费者（35自动前置、5可选），87 load /25 optional边。原其他解析组余mdViewer/table/upload/crud/dateTimePicker五个；44 DOM API、612 document/1033候选调用及Full清单保持。Router修正转义后的动态参数匹配；AppShell修复面包屑/菜单实时索引排序，以及API/按钮关闭当前标签后重加自身，拒绝/失败导航保留活跃标签。两页参数/返回/依赖/限制与第三个按需导航卸载示例、skill/矩阵同步；check:dom-shell已纳入完整check。Router异步竞态、旧句柄及非缓存视图资源清理仍待整改，下一切片优先核对这些生命周期缺口，再继续剩余解析组；dateTimePicker同名独立文档待补。验证、原始哈希及独立回退见verification/dom-resolver-shell-2026-11-18/VERIFICATION.txt，B1/B4/5.0整体仍部分完成。

第十批最终检查：完整check、随后顺序执行的完整Review、高频组件四入口生命周期、79模块组件文档浏览器（含390px）、importer47断言/三入口浏览器、严格TypeScript及两项文档检查均退出0。基线四种接法各78断言；修改三入口按需/手动/旧DOM各79，晚加载及Components各81，适用路径共享查询28次；六项问题由false变true。两页完整HTML例子在1280/390px通过导航、动态参数、原生标签关闭与pagehide清理。包体859695/860160字节、129/130文件；860774、860207两次超限、夹具路由计数问题、基线面包屑问题和重建前Full旧行为留日志，预算/导出未放宽。23原文件、1新探针、91未改路径的哈希及独立回退见第十批VERIFICATION.txt，工作目录保留修复版。下一轮优先Router生命周期，再继续剩余5个解析消费者；B1/B4/5.0仍部分完成，发布verify未执行。

2026-11-18 B1 第九批：Select 1.5.1/Pagination 1.1.1 复用 dom.query，保持裸 id、非法/空 CSS 与当前 realm 源类型限制。DOM 均为 optional，不自动下载、不扩大 Full 清单。累计38消费者（35自动前置、3可选），87 load /23 optional 边；44 DOM API、612 document /1033候选调用保持。B4 Pagination 销毁清理 Select/NumberInput、隔离旧句柄并保留子组件关闭回调重挂的实例；重复 mount 重置和 state 浅复制维持。两页参数/返回/第三个按需卸载示例、项目 skill、架构与矩阵同步，保留所有旧示例。check:dom-controls 已纳入完整 check；基线/修改/独立回退和最终验收见 verification/dom-resolver-controls-2026-11-18/VERIFICATION.txt。原其他解析组剩 appShell/mdViewer/router/table/upload/crud/dateTimePicker 七个，dateTimePicker 同名独立文档缺失待补。B1/B4/5.0 整体仍部分完成。

第九批最终检查：完整 check、随后顺序执行的完整 Review、Select 四入口回归、24场景语义输入、高频生命周期、79模块文档浏览器、importer 47断言/三入口浏览器、严格 TypeScript 与两项文档检查均退出0。专项三入口的按需/手动/旧DOM各75断言，晚加载及Components各77断言、共享查询11次；分页六项问题由基线false变true。新增两份文档完整示例在1280/390px验证加载/更新/pagehide与子组件清理。包体860006 /860160字节、129 /130文件，预算和导出未调整；860645、860259两次超限、基线夹具清理遗漏与重建前Full旧行为均留日志。23原文件、1新探针、90未改路径的原始/修改哈希和独立副本回退以第九批VERIFICATION.txt为准；工作目录保留修改版。B1/B4/5.0仍部分完成，发布verify未执行。

2026-11-18 B1 第八批：tagInput/numberInput 1.0.1 复用现有 dom.query，保留裸 id/异常/当前 realm HTMLElement 与各自源类型限制。累计 36 消费者（35 DOM 自动前置，NumberInput DOM 可选），其余原解析组剩 9 个。Full 精选清单、44 DOM API、Core 引擎保持，87 load / 21 optional 边，612 document / 1033 候选调用不变。并修复 B4 NumberInput 的按住任务清理、单次输入提交与 update 后处理器配置。两页文档、第三个按需生命周期示例、项目 skill 与矩阵同步；最终检查/失败/哈希/回退以 verification/dom-resolver-input-2026-11-18/VERIFICATION.txt 为准，B1/B4/5.0 整体仍部分完成。

第八批最终检查：完整 check、随后顺序运行的完整 Review、24 场景语义输入、高频四入口生命周期、79 模块文档浏览器（含 390px）、importer 47 断言/三入口浏览器、严格 TypeScript 与两项文档检查均退出 0。专项 Core/min/Full 按需各 91 断言，晚加载及 Components 各 90，手动/缺少 query 的 DOM 各 88；共享查询 13 次，NumberInput 七个问题检查均由基线 false 变为 true。包体 860139 / 860160 bytes、129 / 130 文件；四次超限、两个基线探针问题、Full 依赖闭包拒绝和遗漏旧主题示例均留日志，已纠正且未放宽闸门/预算。23 原文件、1 新探针和 89 未改路径的 SHA256/独立副本回退见本批证据，工作目录保留修改版。后续核对剩余九个解析消费者，并补齐 dateTimePicker 缺失的同名独立文档及索引；B1/B4/5.0 仍部分完成，发布 verify 未执行。

第七批最终验收：完整 check、随后顺序运行的完整 Review、高频四入口生命周期、79 模块文档浏览器（含 390px）、importer 47 断言/三入口浏览器、严格 TypeScript 及两项文档检查均退出 0。包体 860133 / 860160 bytes，129 / 130 文件；初始 860505、860238、860170 超限日志和文档术语闸门失败均保留，预算/导出未放宽。27 原文件、1 新探针与 86 未改路径的哈希和独立回退见本批证据；原生解析与无自动加载 DOM 行为在副本恢复，工作目录保留四组件 1.0.1。下一步核对 appShell/mdViewer/pagination/router/table/upload/crud、select/tagInput、dateTimePicker/numberInput 的 id 回退与同 realm HTMLElement 语义，不直接替换。B1/B4/5.0 仍部分完成；发布 verify 未执行。

2026-11-18 B1 第六批：filterBuilder/tree/schemaForm/mediaPicker/relationPicker 升至 1.0.1，优先复用 DOM 1.3 resolveElement，累计三十消费者，原最大组余 watermark/export/video/audio 四个。79 组件、44 DOM API、82 load / 20 optional 边；requires 与原生回退保持，SchemaForm 保留 FormValidator 前置，Core 引擎/DOM/类型/前二十五消费者/Review 不改，只重建导入目录与聚合包。612 document / 1033 候选调用不变，不宣称原生降量或渲染提速。

本批交付 B4 的 SchemaForm 切片：表单重建迁移三种监听并清理旧节点；先显式校验挂载再 enhance；原生提交只校验一次并使用结果发事件，保留自定义回调、默认不原生提交；过期提交不影响替换/销毁后的实例。五页参数/返回/事件/限制/第三个按需生命周期示例与 skill 同步。check:dom-selection 已接入完整 check；基线记录原问题，修改专项覆盖表单/筛选/树/Picker 的真实交互与销毁。Skill 精简重复项目/服务/Review 说明但保留约束，CHANGELOG 合并六批重复条目；预算保持。初始探针三次失败、首次修改的双校验导致回调失效，以及三次包体超限日志保留。证据见 verification/dom-resolver-selection-2026-11-18/VERIFICATION.txt；B1/B4/5.0 整体仍部分完成。

第六批最终验收：完整 check、随后顺序运行的完整 Review、FormValidator/Modal 组合浏览器、高频生命周期、79 模块文档浏览器、importer 单测/浏览器、严格类型及两项文档检查均退出 0。按需/晚加载各 266 断言、94 次共享调用；手动/旧 DOM 各 243 断言。SchemaForm 重绑、旧节点静默、必填校验、提交、自定义回调和过期隔离均 true，原生提交调用 0；基线/独立回退相应旧行为保持 false、原生提交计数 1（测试拦截方法，不导航）。独立副本恢复 29 原文件/移除 1 新文件，84 未改路径哈希一致，工作目录保留修改版。包体最终 860146 / 860160 bytes，129 / 130 文件；此前 860540、860260、860229 三次超限均保留日志，预算/导出未放宽。下一批继续 watermark/export/video/audio；发布 verify 未执行。

2026-11-18 B1 第五批：permissionMatrix/collectionFieldDesigner/recordMetaPanel/batchActions/queryToolbar 升至 1.0.1，复用 DOM 1.3.0 resolveElement。累计二十五消费者，最大原候选组余 9 个；新增五条 operational→dom，requires/手动 script/旧 DOM/晚到 DOM 兼容保留。当前 79 组件、44 DOM API、77 load / 20 optional 边；612 document / 1033 候选调用不变，不宣称去重降量或渲染提速。

check:dom-admin 已接入完整 check。原始基线与修改专项覆盖矩阵单元/行/列/全选、字段输入/排序/边界/增删、记录区块/动作、批量阈值/execute、查询筛选/零值/apply/reset，以及事件快照、监听清理/销毁后控件无效/重挂/跨文档。五页补齐参数/缺省/返回、事件、业务边界与第三个 import/mount/pagehide 示例，项目 skill 同步。矩阵只编辑数据不鉴权；批量 confirm/confirmed 仅为配置元数据，业务自行确认后提交；字段设计器不迁移数据库，查询与记录只发事件。Core 引擎前缀、DOM/类型、前二十消费者及 Review 保持原字节，仅导入目录/聚合包重建。证据见 verification/dom-resolver-admin-2026-11-18/VERIFICATION.txt；B1/5.0 仍部分完成。

第五批最终检查：完整 check、随后顺序运行的完整 Review、高频四入口生命周期、79 模块组件文档浏览器、importer 47 断言/三入口浏览器、严格 TypeScript consumer、两项文档检查均退出 0。专项按需/晚加载各 231 断言、90 次共享调用，手动/旧 DOM 各 208 断言；包体 860053 / 860160 bytes、129 / 130 文件，预算未调整。独立回退恢复 29 原文件并移除 1 新文件，83 未改文件哈希保持，原生解析和无自动 DOM 加载行为恢复；工作目录保留 1.0.1。本批执行检查未出现失败；下一步继续同组剩余 9 消费者，其他解析组待语义核对，发布 verify 未执行。

2026-11-18 B1 第四批：approvalFlow/commentThread/navigationBuilder/dashboardStats/auditTimeline 升至 1.0.1，复用 DOM 1.3.0 resolveElement，累计二十消费者，最大原候选组余 14 个。新增五条 operational→dom 保留 requires 和原生兼容回退；当前 79 组件、44 API、72 load / 20 optional 边，612 document / 1033 候选调用不变，不宣称去重降量。

check:dom-collaboration 已接入完整 check；先运行原始五组件基线，再验证四入口/四种接法及审批推进/拒绝、嵌套回复、导航增删/排序/边界/字段输入、统计趋势/零值、审计前插、事件和状态快照、销毁监听清理/重挂/跨文档。五页文档补齐 import/target/销毁/第三个最小闭环及原能力限制；项目 skill 同步并精简重复工作流/文档页面规则。Core 引擎、DOM、类型、前十五消费者与 Review 保持原字节，导入目录/聚合包重建；证据见 verification/dom-resolver-collaboration-2026-11-18/VERIFICATION.txt。下一批继续剩余 14 个同组消费者，B1/5.0 整体仍部分完成。

第四批最终检查：完整 check、随后顺序运行的完整 Review、高频四入口生命周期、79 模块组件文档浏览器、importer 47 断言/三入口浏览器、严格 TypeScript consumer、两项文档检查均退出 0。专项按需/晚加载各 198 断言、85 次共享调用，手动/旧 DOM 各 175 断言；包体 859678 / 860160 bytes、129 / 130 文件，预算未调整。29 原文件、1 新文件和 82 未改文件的 SHA256 与独立回退行为见本批证据；工作目录保留 1.0.1。本批执行检查未出现失败；下一步继续同组剩余 14 个消费者，B1/5.0 仍部分完成，发布 verify 未执行。

2026-11-18 B1 第三批：contentOutlinePanel/mediaLibraryPanel/revisionCompare/publishScheduler/kanbanBoard 升至 1.0.1，复用既有 DOM 1.3.0 resolveElement，累计十五消费者接入，最大原候选组余 19 个。五条新增 operational→dom 保持 requires、手动 script/旧 DOM/晚到 DOM 兼容。当前 79 组件、44 API、67 load / 20 optional 边；612 document / 1033 候选调用不变，保留原生回退，不宣称代码去重降量。

check:dom-content 与批次共用浏览器入口已接入完整 check；基线先验证大纲激活/空列表、媒体选择/搜索/清空、版本逐行差异/文本保留、调度输入/payload/应用/清空、看板跨列移动/边界，再验证共享调用、监听清理、销毁后控件无效、重挂和跨文档。五份组件文档/最小生命周期示例、skill 与两份架构文档/生成矩阵同步；Core 引擎前缀、DOM、类型、前两批消费者与 Review 保持原字节，导入目录及聚合包重新生成。最终验收见 verification/dom-resolver-content-2026-11-18/VERIFICATION.txt；下一步继续剩余 19 个同组消费者，B1 整体与 5.0 仍部分完成。

第三批最终检查：完整 check、完整 Review、高频四入口生命周期、79 模块组件文档浏览器、importer 47 断言/三入口浏览器、严格 TypeScript consumer 均通过；专项按需/晚加载各 171 断言、60 次共享调用，手动/旧 DOM 各 148 断言。初始包体 860277 超限，精简 skill 重复规则且保留参数/兼容/文档约定后为 859922 / 860160 bytes、129 / 130 文件；预算和导出未放宽。首轮并行 Review 出现 Runtime.evaluate timeout；保留日志，在完整 check 结束后顺序重跑通过，未改超时或断言。29 原文件及 1 新测试文件的回退、81 未改文件和 Core 前缀哈希见独立证据；工作目录保留 1.0.1。发布 verify 未执行。

2026-11-18 B1 第二批：taskInbox/notificationCenterPanel/workspaceSwitcher/dataFilterPresetBar/roleMemberAssigner 升至 1.0.1，复用既有 DOM 1.3.0 resolveElement，累计 10 个消费者接入、最大原候选组余 24 个。自动 import 新增五条 operational→dom，requires 和手动 script/旧 DOM/晚到 DOM 回退保留。当前 79 组件、44 DOM API、62 load / 20 optional 边；原生 document 612 / 候选 1033 调用保持，不宣称去重降量。

新专项 check:dom-workflow 覆盖四入口、四种接法与五组件真实动作/事件、更新、监听解绑、销毁后按钮无效、重挂和跨文档；已接入完整 check。组件文档第三个例子补齐 import/参数化 mount/pagehide 销毁；项目 skill 同步。Core 4.72.0 引擎前缀保持原字节，DOM 1.3.0、类型、Review 0.18.1 与其余组件保持原字节，仅更新 Core/min/Full 导入目录与 Components 聚合。验收与回退以 verification/dom-resolver-workflow-2026-11-18/VERIFICATION.txt 为准；后续继续剩余 24 消费者，B1 整体与 5.0 仍部分完成。

第二批最终验收：完整 check、完整 Review、高频生命周期、79 模块组件文档浏览器、47 断言 importer 单测及三入口 importer 浏览器、严格 TypeScript consumer 通过。专项按需/晚加载每入口 159 断言并观察到 60 次共享调用，手动/旧 DOM 每入口 136 断言；基线与独立回退同探针通过。包体 860067 / 860160 bytes、129 / 130 文件；本轮未超限或提高预算。隔离回退恢复 29 原文件、移除 1 新测试文件，79 个未改文件与 Core 引擎前缀哈希保持；工作目录保留五组件 1.0.1。发布 verify 未执行。

2026-11-18 B1 首批复用：DOM 1.3.0 新增 resolveElement，五组件（recentActivityFeed/quickActionLauncher/siteLocaleSwitcher/reviewQueuePanel/assetFolderTree）1.0.1 优先复用。import 自动加载/安装 DOM，旧 script、旧 DOM 与晚到 DOM 接法兼容；保留 requires，新增 operational 依赖。当前 44 API、79 组件、57 load / 20 optional 边；612 处 document / 1033 处候选调用，增长来自 DOM 服务本身的新方法，未宣称去重降量。最大相同解析助手候选组由 34 留下 29，其他组未迁移，B1 整体仍部分完成。

文档、项目 skill、44 方法类型和按需示例同步；Core/min/Full 更新导入目录，Components 重建，Core 引擎前缀保持原字节。五消费者覆盖挂载/更新/销毁/监听清理/重挂、跨文档节点与选择器异常；1280/390px 示例验证按需、取消、重载和 pagehide 清理。进度与最终检查结果以 verification/dom-resolver-2026-11-18/VERIFICATION.txt 为准。Review 保留 0.18.1 独立按需，源文件写回仍属规划；下一批继续剩余解析消费者，不把 B1 或 5.0 标记全部完成。

本轮验收：完整 check、完整 check:review-mode、高频组件四入口生命周期、79 模块组件文档浏览器、严格 TypeScript consumer 均通过；完整 check 包含 DOM/依赖契约故障注入、文档、产物对账与打包检查。初始包体 861956 超限，精简 README 重复 Data 概览、保留完整指南/类型/API 索引后为 859391 / 860160 bytes，129 / 130 文件；未提高预算。新增文档例子最初违反前两个示例固定映射约定，移到第三位后通过。隔离回退恢复 35 原文件并移除 4 新文件，恢复 DOM 1.2 原生解析行为；74 个未改组件/manifest 哈希保持一致，工作目录保留 DOM 1.3。发布 verify 未执行。

2026-11-18 B1 核验切片已交付：保留现有 DOM 1.2.0 的 43 API，纠正文档版本；验证 Window 目标域、queryAll 数组、缺失 root 回退、集合 once 和计时器清理差异。79 组件 AST 登记 611 处 document 调用和 1032 处候选调用（含非 document 接收者），不将其直接算作重复或复用率；目标解析助手形成 4 组相同 AST 候选，最大组为 34 组件。check:dom-boundary 按逐组件理由/方法上限检查增长，16 项故障注入与 5 个控制项已接入完整 check。build:dom-boundary 只更新报告，不自动批准预算。

本轮完整 check、DOM 边界、check:docs / check:component-docs、组件文档真实浏览器交互回归通过；包体 860091 / 860160 bytes，Core/全部组件/聚合产物未重建。配套文档与 skill 已同步；B1 整体仍部分完成，下一切片优先核对 34 个 resolveTarget 消费者的输入与销毁契约后迭代原 DOM 组件，再分批接入。证据见 verification/dom-boundary-2026-11-18/VERIFICATION.txt；Review 仍保留 0.18.1 按需入口，发布 verify 未执行。

2026-11-18 E1 已交付：依赖方向统一为消费者 → 依赖；依据真实注册元数据、preset 引用与旧 importer 兼容项区分 load / optional。79 组件、52 条自动加载边、20 条可选协作边已生成 docs/component-deps.md/json，包含源码行号与传递加载闭包。配置白名单与 importer 生成器共用 AST 分析器；Core/min/Full 三份实际目录、两种聚合依赖闭包、强制依赖环、过时矩阵与 24 项故障注入接入检查。Core/组件产物字节保持，Review 仍按需；固定 L0–L3 分层未直接作为框架事实。

本轮完整 check、check:component-deps、importer 47 断言与三入口浏览器、bundle 一致性、check:docs / check:component-docs 均通过；包体 860064 / 860160 bytes。文档与 skill 已同步，Dialog 手动示例补齐 OverlayManager 前置。基线漏检与隔离回退证据见 verification/component-deps-2026-11-17/VERIFICATION.txt。下一项从 B1 DOM 服务公开面及重复逻辑核验切入，再依据证据安排复用；Review 恢复点保留 0.18.1，发布 verify 未执行。

2026-11-17 A4 接续：确认 index/components/admin-blocks 仍经 app.css 加载旧 CSS，保留原路径并用 layer(legacy) 标记。补齐 config/docs-style-stack.json、静态/八项故障/真实浏览器检查及开发者文档、skill。基线证明 cascadeLayers:true 时旧 font-mono 覆盖项目主题，修改版恢复当前 Core 优先。证据见 verification/legacy-style-stack-2026-11-17/VERIFICATION.txt；后续转 E1 依赖矩阵，旧样式逐条迁移与外部项目审计另排。

A4 验收：完整 check、check:styles、check:visual、check:docs、check:component-docs 通过。既有组件文档浏览器检查先因固定 78 项断言失败，改为与文档 index 的 79 个 ID 对账并修正 CSS MIME 后通过；原失败日志保留。隔离回退恢复 11 个原文件并移除 5 个新增文件，浏览器恢复旧字体冲突；工作目录保留 legacy 分层。包体 860138 / 860160 bytes，未提高预算。Core/min/Full/Components/Review 与旧 CSS 原字节保留。基线重跑曾出现一次浏览器启动超时，顺序重试通过；发布 verify 未执行。

2026-11-17 继续：已按整改清单交付 A3 版本一致性闸门；A1 / G3 部分完成。恢复验收哈希匹配的正式 skill，归档两份可读冲突副本；原云 Skill 留在独立证据目录待读取。Review 恢复点保留 0.18.1；后续优先核验 A4 样式链路，再做组件依赖/主题切片。详见 [第一批整改](2026-11-17-baseline-remediation.md)。

2026-11-17 用户要求先记录当前进度，优先接入新的组件体系整改议题。Review Mode 恢复点为 0.18.1 / Carousel 1.8.0；后续新增 Review 切片暂缓排入，先核验整改清单。接入记录见 [组件体系整改接入](2026-11-17-component-remediation-intake.md)，附件原文保存在 [整改清单 v0.1](../diagnostics/2026-11-17-jquanui-remediation-v0.1-source.md)。本次仅记录，附件中的扫描数字、API、命令、架构和版本建议均待核验，未据此改动运行时或分发入口。

用户已授权自行安排推进顺序。Core 实战反馈支线已收口，主线已推进到 Review Mode 0.18.1；当前修复连续复制竞态，后续继续组件审查与交互体验切片。5.0 继续分片迭代。

主线恢复时先读本文件、`docs/plans/2026-10-30-visual-review-mode.md`、项目 skill 和当前源码。支线实施队列见 `docs/plans/2026-11-08-core-runtime-remediation.md`。

## 当前实现

2026-11-12 最新恢复点：Review Mode 0.18.1 连续复制竞态修复。只有最新有效 copyPlan 请求更新 UI，新请求立即清除旧手动面板；旧 Promise 仍返回各自结果。新增四入口专项，保留现有方案 schema、编辑历史和按需导入。完整 check 与 check:review-mode 退出 0；专项四入口各 22 断言通过，隔离回退 17 文件哈希匹配。包体 859935 / 860160 bytes，未提高预算；Core/min/Full/Components 原字节保留。验证与回退见 verification/review-mode-copy-race-2026-11-12/VERIFICATION.txt。

2026-11-11 最新恢复点：Carousel 1.8 / Review Mode 0.18 无损控制切片。Carousel 通过 setIndicators/setProgress 只替换自有控制节点，保留当前页、内容、句柄与播放计时；Review 增加 component:carousel.indicators/progress，复用历史、草稿、strict apply 和冲突规则。复制失败兜底仍保留，完整验收见 verification/review-mode-carousel-controls-2026-11-11/VERIFICATION.txt。

2026-11-11 Carousel 无损控制切片已交付，不再作为下一项重复实施；证据见 verification/review-mode-carousel-controls-2026-11-11/VERIFICATION.txt。


2026-11-10 最新恢复点：Review Mode 0.16.1 动态审查输入修复。后台刷新保留当前聚焦的未应用文字/属性/间隔输入和光标，干净输入跟随源值；显式操作沿用真实值和冲突验证。未应用输入不进入历史、导出或持久化草稿。文档、skill和按需示例同步，完整验收以 verification/review-mode-input-drafts-2026-11-10/VERIFICATION.txt 为准。

2026-11-09 补录恢复点：Review Mode 0.16.0 / Tabs 2.5.0 首尾循环审查已完成，稳定 setLoop(boolean)、state().loop、component:tabs.loop；四入口67断言、高频组件31断言、完整check/Review和类型检查、22文件隔离回退通过，见 verification/review-mode-tabs-loop-2026-11-09/VERIFICATION.txt。原文件已更新0.16版本行，但上轮恢复点段落因换行匹配未插入，本次补录。

2026-11-09 最新恢复点：Review Mode 0.15.0 排版切片已交付，新增 font-family/text-decoration-line/white-space 与项目字体候选，六组35字段。完整 check、完整 Review 回归、四入口各74断言、1280/390px 按需示例与严格类型通过；文档/skill/类型同步，Core/min/Full/Components 哈希保持本轮基线。truncate 作为跨字段复合类保留，旧 overflow 方案含它时预检 invalid-value，不写 DOM；需要拆开编辑时先拆源类并重新生成方案。证据见 verification/review-mode-typography-2026-11-09/VERIFICATION.txt。后续从0.15继续，不重做 Core 支线或0.14主题候选。

2026-11-09 最新恢复点：已返回主线并交付 Review Mode 0.14.0 项目主题候选切片。utilities/面板发现 fontSize、fluid.fontSize、borderRadius/radius、boxShadow；每新增字段64个配置候选上限，复用 Core 最终解析和既有历史/草稿/apply，隔离自定义 resolver 异常。四入口各68断言、1280/390px 按需示例、最终源码完整 check 与完整 Review 回归、严格类型均通过。文档/skill/类型/示例同步，Core/min/Full/Components 哈希保持本切片开始时的值。证据见 verification/review-mode-theme-tokens-2026-11-09/VERIFICATION.txt；从当前0.14继续后续审查切片，不重做 Core 支线或主题候选。

2026-11-08 最新恢复点：Core 支线第 1–3 项已完成；第 4 项版本元数据、三种引入说明、类型/skill 与 21 份同步副本归档已交付。完整 check、严格类型、实际打包安装 smoke 通过，证据见 `verification/core-distribution-2026-11-08/VERIFICATION.txt`。新增 engineVersion/versionLabel，旧 version 兼容保留。尚有 1 份 CHANGELOG 云占位副本原位待文件可读后核对归档，不记为全部目录清理完成。主线可以从 Review Mode 0.13.1 已完成切片继续，不重做前 3 项或既有 Popover 生命周期修复。

- Core 正式版本仍为 4.72.0，源码 `dist/core/JquanUI@Core.js`。
- Review Mode 已更新到 0.18.1，继续作为独立按需组件，通过 `JquanUI.import('reviewMode')` 加载，依赖 Copy，Core/Full/Components 不包含其实现。
- 已有元素选择/导航、直接文本片段、白名单属性、六组 35 项外观字段、搜索/色样、最终值去重、撤销/重做、逐项恢复及方案复制。
- 已接入 Carousel/Tabs 配置、Select 配置与可见触发器映射、Popover 开关、显式持久化草稿和默认 dry-run 的严格 `applyPlan`。
- 源码定位与源文件写回仍为规划，完整 5.0 尚未完成。

## Popover 切片本轮修正

原适配器按 DOM 属性猜测挂载状态，并在操作时重新查找节点上的实例；销毁后重挂会让旧记录操作新实例。

Popover 1.6.0 新增只读 `getHandle(target)`，Review 捕获原始稳定句柄并核对 `handle.element() === node`。销毁、同节点重挂、同 id 换节点时旧记录转为 conflict，即使新实例开关值相同也不会被撤销/恢复修改。未挂载标记节点和子节点不暴露组件字段。业务组件继续独立导入/挂载，Review 不自动加载业务 Popover。

同步更新组件文档、项目 skill、类型、按需示例、CHANGELOG 和聚合产物。示例真实按钮触发 Review 导入，pagehide 先销毁 Review 再销毁业务实例。

## 验证与回退证据

当前验收日志及四入口基线/修复/回退行为保存在 `verification/review-mode-popover-lifecycle/`，最终命令与退出状态见 `VERIFICATION.txt`。

本轮当前 Popover 切片验收完成。`npm run check:review-mode` 最终退出 0：四入口每入口基础 46、编辑 275、按需 14、草稿 62、apply 41、Popover 生命周期 40 项断言通过，配套示例通过。`check:overlays`、`check:docs`、`check:component-docs`、types-surface、严格 TypeScript consumer、manifest、size 和 bundle 一致性检查通过。完整 5.0 仍按上述未完成项继续推进。

- 专项断言覆盖句柄身份、未挂载/销毁/重挂、历史/去重/恢复、草稿、严格 apply、外部更新及回调重入。
- 回退在独立 rollback-copy 上执行，逐文件核对原始 SHA256，并重新运行相同行为探针；工作目录保留修复实现。
- 完整 Review 回归曾出现 Runtime.evaluate 超时，以及固定等待 150ms 后的 Full 移动布局失败；独立 min/Full 复跑通过。布局回归改为有上限地等待实际重排结果，保留原来的越界/重叠断言。初次失败日志也保留；最终回归状态以 VERIFICATION.txt 为准。
- Core 和压缩 Core 本轮未改。发布候选 `npm run verify` 本轮未执行。

**旧证据口径更正：** `verification/review-mode-popover/BASELINE_FILE.js` 已是 0.13；其中 MODIFIED_FILE 只增加 fixture 注释，不能证明功能回退或实例隔离正确。该旧目录不作为本次验收证据。

## Core 支线结论及恢复点

输入为根目录 `ISSUES-2026-11-08-core-4.72.md` 和相邻 excel 项目的 `js/__diag.html`；附件中的建议按待核验材料处理。完整判定见 `docs/diagnostics/2026-11-08-core-4.72-assessment.md`，可复跑探针和原始输出见 `verification/core-4.72-audit-2026-11-08/`。

成立且优先：普通 borderRadius/boxShadow/fontSize 令牌缺失、未知配置缺诊断、非法颜色/字体可中断初始化、动态 compile 完成契约与文档不符。

需纠正：首次受支持的晚到配置会恢复未解析类；普通 scan 保留诊断；仓库的 js 压缩入口存在。直接 resolve 是只读查询，compile/扫描会记录未解析类，二者应区分。

Core 支线第 1 项已实现普通 borderRadius（radius 别名）、boxShadow、fontSize 与结构化 configWarnings；runtime、min、Full、静态提取、doctor 与构建严格模式已接入。文档/skill/类型/示例同步；`npm run check`、`npm run check:review-mode`、Core 性能预算和严格类型均通过，最终验收状态见 verification/core-config-tokens-2026-11-08/VERIFICATION.txt。下一项为动态编译完成契约，随后是类诊断、版本与分发入口。Core 源码、压缩版及 Full 已在本支线更新，前文“Core 本轮未改”仅指 Popover 切片；原始哈希与回退副本另存。未改传入的诊断页，也未删除或归档同步副本。

2026-11-08 动态编译完成契约已完成：Core/min/Full 的 `compile()` 返回 awaitable 本批结果；`flush({maxMs})` 提供同步合作式预算快照；保留 20/40 默认切片并增加 sync 选项。结果明确区分 processed/unresolved/failed/pending，支持 busy/budget/stylesheet-unavailable/destroyed/config-changed 原因；缓存格式 4 保存负结果。文档、skill、类型、示例和 `check:core-compile` 已同步，每入口 46 断言及 fallback/缓存/无样式表/示例检查通过，完整 `npm run check`、严格 TypeScript consumer、Core 性能三样本通过。Full 的 Core 改用组件既有紧凑格式（不压缩变换/重命名），修复包体预算超限且保留公开归档导出。证据见 verification/core-compile-completion-2026-11-08/VERIFICATION.txt。当前第 3 项诊断与自动化接法仍未完成；发布 `verify` 未执行。

本切片完整 `check:review-mode` 已退出 0，主线 Review 按需导入和原四入口全套断言保持通过；基线/修改/独立回退及逐文件 SHA256 对照通过，工作目录保留修改版。恢复工作从 Core 支线第 3 项继续，无需重新做第 1/2 项。

2026-11-08 第 3 项已收口：Core checkClasses 只读批量查询和独立历史 runtime 状态已落地，保留数量/时间预算，区分未命中、解析异常、CSSOM 插入异常和预算跳过；查询不改变样式/队列/debug/指标/缓存。缓存格式 5 保存失败阶段、4 失效，jquan-ready 不再产生未解析噪声。文档、skill、类型、参数表、架构页交互和独立示例已同步。三入口各 49 断言与缓存/无样式表检查、24 提取对账、1280/390px 实际 CSS、完整 check、严格类型、三样本性能和完整 Review 回归均通过。证据在 verification/core-class-diagnostics-2026-11-08/VERIFICATION.txt；发布 verify 未执行。恢复工作改从第 4 项版本/入口/同步副本继续；完整 5.0 和源文件写回仍在规划。


2026-11-19 B4 DateTimePicker 生命周期切片：1.0.1 → 1.1.0。setValue(value,false)同步源input/FormData、草稿、日历和显示但不通知；mount/get复用稳定句柄，销毁后旧句柄读空/写false且不影响重挂实例；同ID不同input先退休旧实例。提交先渲染再按input→change→专属事件→onChange通知，每步检查实例身份和操作版本，回调写入/开关/销毁重挂使旧尾部失效。open/close按真实状态边缘通知；onClose打开第三实例及onChange关闭重开保留最新操作。销毁恢复原hidden/来源标记、移除实例监听器和包装，不触发onClose；已发生的写入/事件不因返回false回滚。

DateTimePicker独立文档、第四个静默表单/退休句柄完整HTML、项目skill、CHANGELOG、聚合及manifest已同步；新check:date-time-picker-lifecycle纳入完整check。专项基线24断言/15项false，Core/min/Full/Components修改各24断言/15项true。45解析消费者（35自动前置/10可选）、79组件/44 DOM API、87 load/30 optional边和611 document/1028候选保持；80文档模块含Data等，不等同组件数量。Core引擎前缀及Review0.18.1保持，Review仍独立按需导入。日期宽松解析、英文控件文案、完整键盘/焦点模型仍待后续；Table/CRUD/Upload/MdViewer异步资源继续B4。B1/B4/5.0整体仍部分完成；本开发切片未执行发布verify。最终回归/包预算/独立回退以verification/date-time-picker-lifecycle-2026-11-19/VERIFICATION.txt为准。

DateTimePicker切片最终回归（2026-11-19）：完整check、随后顺序运行的完整Review、高频四入口生命周期、80模块文档浏览器、importer单测/浏览器、五个既有解析示例及新增第四个日期示例（1280/390px）、严格TypeScript5.9.3和两项文档检查均退出0。新示例验证静默FormData=2026-11-20、退休写入false、新实例与FormData=2026-11-21、无DOM/Review请求、无横向溢出及pagehide还原。包体859945/860160字节、129/130文件；初始861006超限通过精简历史CHANGELOG重复表述回到预算，未调整导出/格式化/预算。Review首轮截图20秒超时日志保留，原代码/超时/断言不变整套复跑通过；旧TS缓存缺失及npm下载ECONNRESET记录保留，官方5.9.3包续传并与官方dist.integrity核对SHA512后严格编译通过。17原文件、2新增脚本与93未改路径的原始/修改哈希和独立副本回退实际结果见本批VERIFICATION.txt；工作目录保留1.1.0。后续继续Table/CRUD/Upload/MdViewer异步资源，日期严格解析/完整键盘焦点与英文文案另行跟进。


2026-11-19 B4 MdViewer生命周期切片：1.0.1→1.1.0。每实例稳定句柄绑定原记录；节点查询核对element身份，同ID重挂退休旧记录。新render/update/destroy/替换让旧任务及时返回null并AbortController取消自身源Markdown fetch；陈旧成功/错误/TOC/状态尾部不再写回，渲染中的mount退休时返回null。高亮/图表/公式持有独立内容子树，已开始的共享加载/扩展不自动取消；保留已提交DOM及外部TOC，不声称事务回滚。观察器在自身渲染期间断开、完成按autoObserve重连，消除自触发循环与销毁后晚挂；期间外部变更不排队。update只更新配置/观察开关并使旧任务失效，不自动render。

专项基线31断言/22项false；Core/min/Full/Components修改各31断言/22项true。解析器/清理库用CDP拦截固定URL的本地夹具，验证任务归属、回调和DOM提交，不据此宣称真实Markdown语法/DOMPurify安全性或Mermaid/MathJax生态已验收；另有真实本地HTTP慢源取消。当前错误仍reject/onError一次、可恢复与显式空源均保留。独立文档schema/返回/依赖/取消限制/第四个完整HTML和项目skill同步，新增check:md-viewer-lifecycle纳入完整check。45原登记解析消费者（35自动前置/10可选）、79组件/44 DOM API、87 load/30 optional、611 document/1028候选及80文档模块保持；计数不代表提速。Core引擎前缀及DateTimePicker1.1.0/Router1.2.0/Review0.18.1保持，Review独立按需。B1/B4/5.0仍部分完成；下一步继续Table/CRUD/Upload，MdViewer共享依赖失败重试与CodeBlock等子组件登记释放另排。最终回归、包预算及独立回退实际结果见verification/md-viewer-lifecycle-2026-11-19/VERIFICATION.txt；开发切片未执行发布verify。


2026-11-19 B4 Upload生命周期切片：Upload2.0.0/2.0.1→2.1.0。句柄绑定记录/元素身份，同ID重挂退休旧实例；每个文件任务拥有AbortController，destroy/remove/clear/重挂取消custom/HTTP/fetch/分片请求，重试计时器与预览URL同步清理；晚到进度、成功、错误、change和队列尾部被忽略。request(item,record,signal)增加第三signal，取消不触发onError；不响应signal的业务Promise仍由身份守卫隔离。当前错误仍error/onError一次，异步add在退休后返回null。文档schema、skill、第四个生命周期示例、CHANGELOG及npm check同步。专项基线12断言/7项修复false，四入口修改12断言/7项true；完整check、文档检查、依赖/边界/包检查通过，包体860069/860160字节、129/130文件。独立回退恢复Upload2.0.0并验证17原文件、2新增、92不可变路径。真实服务器重试/断点续传协议仍由业务验证；B1/B4/5.0整体部分完成，下一步Table/CRUD。证据见verification/upload-lifecycle-2026-11-19/VERIFICATION.txt；开发切片未执行发布verify。

2026-11-19 B4 Table 生命周期切片：Table 2.2.1 → 2.3.0。稳定句柄绑定实例记录，同容器重挂退休旧实例；远程 `load(payload, handle, signal)` 接收 AbortSignal，reload/update/destroy/重挂取消旧任务并隔离晚到结果。update 默认只合并配置并渲染，不自动 reload；取消后清除 loading，当前远程错误仍 reject，退休任务返回 null。文档、skill、第四个稳定生命周期示例、check:table-lifecycle、CHANGELOG、聚合包与 manifest 已同步。专项 Core/min/Full/Components 各 10 项断言及 1280/390px 示例通过；包体 860048 / 860160 packed bytes、129 / 130 files；Table 类型签名同步。B4/5.0 仍部分完成，CRUD 异步资源继续排队；发布 verify 未执行。


2026-11-23 B4 CRUD 生命周期切片：1.0.1 → 1.1.0。稳定句柄与元素身份绑定，同 ID 重挂退休旧实例；request.list/create/remove 的第三参、update 的第四参为 AbortSignal，hooks 上下文含 signal。销毁/替换取消待决请求与钩子尾部，清理自有 Table、表单、确认窗及校验器；关闭单表单取消其保存而保留工作台。Modal 统一持有校验器和提交，CRUD 不重复挂载；成功保存刷新后关闭原表单，旧任务不触发 after 钩子/新实例刷新。忽略 signal 的业务 Promise 仅隔离 UI 尾部，已提交服务端写入不回滚。

四入口专项各27断言/12项修复通过，基线16断言/12项false；完整示例1280/390px验证本地新建、保存、刷新、重挂及pagehide；严格 TypeScript consumer 通过。文档/schema/skill/类型/CHANGELOG 与 check:crud-lifecycle 同步；旧历史 CHANGELOG 全文归档 docs/archives/CHANGELOG-before-crud-1.1-2026-11-23.md。当前79组件/44 DOM API/87 load+30 optional、611 document/1031候选，统计增加来自任务监听，不代表性能变化。Review0.18.1保持独立按需。B1/B4/5.0仍部分完成；Modal 内部 submit/手动校验双路径、MdViewer共享依赖/扩展子组件清理、日期严格解析/键盘焦点及B6文案继续排队。最终完整回归、包体与独立回退以 verification/crud-lifecycle-2026-11-20/VERIFICATION.txt 为准；开发切片未执行发布 verify。


CRUD 切片最终验收（2026-11-23）：完整 npm run check、Modal 三入口各51断言、FormValidator 浏览器回归、严格 TypeScript5.9.3 consumer、两项文档检查均退出0。第四个完整HTML在1280/390px实际新建/编辑/确认删除/刷新/pagehide通过。最终包体857978/860160字节、130/130文件，未调整预算/导出/格式化策略。初次863023超限经完整归档旧历史CHANGELOG后回到预算；例子检查器误替换 stable-lifecycle 和重建前旧 Full 行为已纠正，源码取消与旧句柄基线真实复现。独立副本回退及SHA256最终结果见 verification/crud-lifecycle-2026-11-20/VERIFICATION.txt。下一步优先核对Modal内部双校验路径，再安排MdViewer子组件资源、日期与B6文案；B4/5.0仍部分完成，未执行发布verify。


2026-11-23 B4 Modal提交去重切片：Modal2.1→2.2 / FormValidator1.1→1.2。FormValidator新增bindSubmit（默认true）及handle.validate(trigger)/api.validate(target,trigger)；Modal强制关闭校验器submit监听，以submit触发名执行一次校验并统一成功/失败通知与提交，等待校验期间忽略重复submit。保留独立宿主/输入失焦校验、无效字段聚焦、同步回调重入后的身份检查与旧提交失效。显式validate不执行原生提交或成功/失败提交通知；两组件需配套更新。

专项基线10断言/7项false，四入口修改各18断言/7项true；两页完整HTML示例在1280/390px均rules=1/saves=1并在pagehide销毁。完整check、既有Modal三入口各51断言、FormValidator、CRUD27断言四入口及其完整新建/编辑/删除示例、严格TS5.9.3和两项文档检查退出0。文档/schema/skill/类型/CHANGELOG与check:modal-submit同步；最终包体859542/860160字节、130/130文件，预算/导出/格式化策略不变。79组件/44 DOM API/87 load+30 optional、611 document/1031候选保持，Core引擎前缀、CRUD1.1与Review0.18.1保持原字节。独立回退和原始哈希见verification/modal-submit-2026-11-23/VERIFICATION.txt。B1/B4/5.0仍部分完成；下一步MdViewer共享依赖失败重试/扩展子组件资源，日期严格解析/完整键盘焦点及B6文案另排。开发切片未执行发布verify。


2026-11-23 B4 MdViewer资源切片：MdViewer1.1→1.2 / CodeBlock1.0→1.1。修正MdViewer调用不存在render导致高亮未执行的问题，改用真实mount(pre)并登记返回句柄；替换/销毁释放旧CodeBlock与MathJax.typesetClear记录，晚到句柄/数学排版再次清理。保留已提交HTML和外部TOC，不取消其他实例或共享模块。CodeBlock新增宿主在途挂载去重、旧句柄隔离、复制监听/计时器清理、晚到clipboard保护；声明增强跟踪持久pre，宿主移除与挂载中移除均释放。默认声明选择器使用原生:has，不支持时用命令式mount。

marked/DOMPurify、Mermaid、MathJax、高亮核心/语言加载失败后，下次显式调用重试，共享在途请求、首次URL不变，重试附jq-retry避免入口失败缓存；不后台循环、不承诺第三方传递依赖缓存恢复。MathJax支持业务预配置和load/startup完成，Mermaid仅缓存初始化成功对象。源码、两页文档/schema/完整HTML、skill、全局类型与check:md-resources同步。

专项基线20断言/15项false，四入口修改各27断言/15项true；既有MdViewer四入口各31断言、完整npm run check、严格TS5.9.3和两项文档检查退出0。两页完整HTML在1280/390px验证实际高亮、登记释放、HTML保留及无溢出。第三方依赖用CDP本地夹具替代，仅验证生命周期/重试，不声称真实SDK语法/净化或复杂图形已验收。最终860071/860160字节、130/130文件；未改预算/exports/格式化策略。完整历史CHANGELOG及CRM专用skill段落归档docs/archives/*before-md-resources-2026-11-23.md。初始863359、860948及860162超限与中间manifest哈希失败记录保留，最终重建后通过。

当前79组件/44 DOM API/87 load+30 optional、611 document/1037候选，候选增加来自事件/父宿主操作，不代表提速。Core引擎前缀、Modal2.2/FormValidator1.2/CRUD1.1/Review0.18.1保持，Review仍独立按需。最终SHA256与独立副本回退见verification/md-resources-2026-11-23/VERIFICATION.txt。CodeBlock.refresh对已渲染宿主仍返回null，文档已明确；该能力、日期严格解析/键盘焦点与B6文案继续排队，B1/B4/5.0仍部分完成。开发切片未执行发布verify。


2026-11-24 B4 DateTimePicker严格解析切片：1.1→1.2。字符串完整匹配date YYYY-MM-DD、time HH:mm、datetime YYYY-MM-DDTHH:mm（单空格兼容），验证公历0001–9999、真实月日、时分；无效非空/非法Date/不支持类型返回false，原值/草稿/显示不变且不发事件。空白/null/undefined仍清空，Date按本地字段复制并去秒。挂载先核对mode、原生字段类型、边界和非空初值，无效/越界/倒置RangeError发生在隐藏源字段或退休旧实例之前。datetime边界当天可选并钳制继承时间，切月先落月首避免31号溢出。

新专项基线20断言/16项false，四入口修改各40断言/16项true；上海/UTC每入口40，纽约41（含DST不存在时刻拒绝）。既有日期生命周期四入口各24断言、完整npm run check、严格TS5.9.3和两项文档检查均退出0；strict-validation完整HTML在1280/390px验证非法日期保留、静默FormData与pagehide恢复。文档/schema/skill/全局类型/CHANGELOG与check:date-validation同步。字符串不再宽松归一或接受秒/时区/日期时间缺时分，业务需先规范化再检查返回值；local datetime不做时区转换，重复时刻沿用本地Date消歧。

初次862532超预算，经完整归档旧skill到docs/archives/SKILL-before-date-validation-2026-11-24.md并压缩重复批次/主题/草稿说明后，最终860128/860160字节、130/130文件；预算/exports/格式化策略不改。Core引擎前缀和其余78组件原字节保持；79组件/44 DOM API/87 load+30 optional、611 document/1037候选不变，不宣称性能提速。重建前Components旧行为与编辑脚本模板语法失败记录保留，最终产物已对齐。原始哈希与独立副本回退以verification/date-validation-2026-11-24/VERIFICATION.txt为准。B1/B4/5.0仍部分完成，下一步完整日期键盘导航/焦点，固定英文与B6国际化另排；开发切片未执行发布verify。
# 2026-11-24 追加：DateTimePicker 1.3 键盘与焦点切片

DateTimePicker 1.2.0→1.3.0：非模态日历六行网格与时间双列表各自使用游走焦点；方向键、Home/End、PageUp/Down（Shift翻年）、月末/闰日及日期边界夹制；Enter/Space激活，datetime/time保留草稿至Apply。入口ArrowUp/Down打开聚焦，Escape/Cancel回入口，Tab离开或外部pointer关闭不抢焦点，重绘保焦点，清空按钮拆成兄弟节点。增加源标签/当前值名称、aria-expanded/controls/selected/current；focus回调重入停止旧操作，销毁按条件回可见源input。minuteStep向下取整，非步长API分钟保持原值。

四入口各47断言、9问题由基线false变true；既有严格日期各40、生命周期各24保留。完整npm run check及严格TS5.9.3通过；文档keyboard-navigation完整HTML在1280/390px验证真实CDP键盘、草稿/提交FormData、取消、无横向溢出与pagehide还原。组件文档/schema、项目skill、类型注释、CHANGELOG、聚合/目录/manifest同步。DOM边界增加3个内部文档调用（ARIA行、标签与唯一ID），为614 document/1045候选；79组件/44 API/87 load+30 optional保持，无提速宣称。

发布包860070/860160字节、130文件；保留全文skill归档docs/archives/SKILL-before-date-keyboard-2026-11-24.md后合并重复说明，未改包预算/exports/格式化策略。首次Tab时序失败、重建前Components旧行为、DOM边界新增调用与863230/861447超限均留记录，最终检查通过。原始SHA256、四交付物与独立副本回退结果见verification/date-keyboard-2026-11-24/VERIFICATION.txt；工作目录保留1.3.0。Core引擎前缀与其他78组件保持，Review0.18.1仍独立按需。B1/B4/5.0整体仍部分完成；下一步B6固定英文文案，时间候选逐项边界禁用另排；本开发切片未执行发布verify。

## 2026-11-24 追加：B6 DateTimePicker 1.4 本地化

DateTimePicker1.3→1.4：locale同时覆盖按钮、占位、星期与辅助名称；zh-*内置简体中文，英文默认，其他语言操作回退英文并可用12项labels覆盖。setLocale(locale,labels?)保留值/草稿/浏览月/打开状态/焦点，不提交或通知；省略覆盖保留、{}重置、新对象替换。非法locale/labels挂载前RangeError，动态调用false保原状态；源label每次重读。Intl显示固定公历，与实际日历格一致。组件不自动导入/订阅i18n，应用显式组合已有服务并在卸载取消订阅。

新check:date-locale纳入完整check；基线11断言/11项false，四入口各37断言/11项true。既有键盘各47、严格日期各40、生命周期各24与完整npm run check通过，严格TypeScript5.9.3及两项文档检查通过。locale-composition完整HTML在1280/390px验证中英按钮、源标签、草稿/焦点/FormData、取消订阅与pagehide。文档/schema/skill/类型/CHANGELOG/生成产物同步。包859926/860160字节、130文件；旧skill全文存docs/archives/SKILL-before-date-locale-2026-11-24.md后合并重复说明，预算/exports/格式化策略不改。Core前缀与78组件保持，79组件/44 DOM API/87 load+30 optional/614 document与1045候选保持；不宣称性能变化。

副本、SHA256、失败记录、完整差异与独立回滚实际结果见verification/date-locale-2026-11-24/VERIFICATION.txt。工作目录保留1.4；Review0.18.1继续独立按需。B1/B4/B6及5.0整体仍部分完成，下一步时间候选逐项边界与后续组件整改；开发切片未执行发布verify。

## 2026-11-24 追加：DateTimePicker 1.5 时间边界

小时/分钟按min/max及本地时刻有效性禁用，datetime随草稿日期重算；键盘跳过禁用项，合成点击仍验证。受限小时补合法分钟首尾，09:13–09:14配step60仍可选；换小时保留合法分钟，否则取最近合法分钟，等距取小。普通无边界分钟候选与非步长API值保持。Today/Now和空值打开钳制边界；空/无效草稿Apply禁用且不关闭，打开时clear后可重新选时间。时间两列复用渲染并保留滚动/焦点，无公开签名或依赖变化。

新check:date-time-bounds纳入完整check；基线10断言/10项false，四入口各31/10项true，纽约时区各32覆盖DST缺失02点禁用与跳过。完整check、既有本地化37/键盘47/严格日期40/生命周期24、严格TS5.9.3、两项文档检查通过。bounded-minutes完整HTML1280/390px验证端点、草稿、FormData09:14、单回调/3事件、取消和pagehide。文档/schema/skill/类型注释/CHANGELOG/聚合与manifest同步。包859951/860160字节、130文件；skill全文归档后合并重复索引/样式说明，预算/exports/格式化策略不改。79组件/44 DOM API/87 load+30 optional保持，静态调用613 document/1044候选，不代表实测提速。

原始哈希、四交付物、失败记录与独立回滚实际结果见verification/date-time-bounds-2026-11-24/VERIFICATION.txt；工作目录保留1.5。Core引擎前缀及其余78组件保持，Review0.18.1仍独立按需。B1/B4/B6及5.0整体部分完成；下一步继续剩余浮层键盘/生命周期核对；开发切片未执行发布verify。

## 2026-11-27 追加：Tooltip 1.3 生命周期与描述

Tooltip1.2→1.3：同目标重入取消旧RAF/180ms隐藏任务，以实例/序号守卫避免陈旧定位和隐藏；hover/focus共同持有，聚焦触发器Escape立即关闭保焦点，双方离开后可新交互重开。提示role=tooltip与唯一ID，以aria-describedby提供补充描述而非代填aria-label；保业务描述token与名称。清理幂等且不误关新目标，最后实例移除提示/箭头，自动tabindex仅未被业务修改时还原。断开节点不重登记，外部移除提示时重建成对节点。

实际截图发现hidden与block并存及首帧动态CSS测量未就绪，已移除展开hidden并复用Core.compile({sync:true})后RAF定位，未改Core管线。四入口各25断言/11项true，基线11/11项false；完整npm run check、两项文档检查及语义浮层16场景通过。lifecycle-minimum完整HTML1280/390px验证真实可见性、描述/名称、Escape、替换按钮与pagehide释放；文档/schema/skill/CHANGELOG/生成产物同步，无新公开API/类型。包860055/860160字节、130文件；全文skill归档docs/archives/SKILL-before-tooltip-lifecycle-2026-11-27.md后合并重复说明，预算/exports/格式化策略保持。

18原文件/3新增文件独立回退到1.2并复现基线；工作目录保留1.3。Core引擎前缀和其余78组件哈希一致，Review0.18.1/DateTimePicker1.5保持。79组件/44 DOM API/87 load+30 optional，614 document/1047候选；唯一描述ID碰撞查询已说明并更新DOM策略，不宣称提速。详细命令/失败/差异/哈希见verification/tooltip-lifecycle-2026-11-27/VERIFICATION.txt。B1/B4/B6及5.0整体部分完成，下一步Dropdown键盘/生命周期；开发切片未执行发布verify。

## 2026-11-27 追加：Dropdown 1.5 键盘与生命周期

Dropdown1.4→1.5：入口上下开首/末，菜单上下循环/Home/End、Enter/Space激活通用项，跳过disabled/aria-disabled/hidden/inert/display:none；按所属根隔离嵌套项。关闭menu同步inert/aria-hidden，Tab自然离根关闭不抢焦点，Escape支持空菜单且回入口。默认菜单button补type=button防误提交。hover计时/延迟focusout及open/close/select尾部核身份/序号，回调重开淘汰旧尾部；清理幂等、条件恢复原属性，旧cleanup不影响替代实例。context键盘入口和子菜单事件不再互相干扰；仍未接OverlayManager栈，无新公开API/依赖。

四入口各33断言/9项true、基线9/9项false；完整npm run check、两项文档检查、既有浮层Core/min/Full各54断言通过。lifecycle-minimum完整HTML1280/390px验证可见菜单、禁用跳过、通用项单次激活、Tab/Escape与pagehide原属性恢复；真实form验证动作不提交。文档/schema/skill/CHANGELOG/生成产物同步，无新公开类型。包860125/860160字节、130文件；skill全文归档docs/archives/SKILL-before-dropdown-lifecycle-2026-11-27.md后合并重复说明，预算/exports/格式化不变。

独立回滚、原始哈希、四交付物及失败记录见verification/dropdown-lifecycle-2026-11-27/VERIFICATION.txt；工作目录保留1.5。Core前缀与其余78组件哈希保持，Tooltip1.3/DateTimePicker1.5/Review0.18.1不变。当前79组件/44 API/87 load+30 optional、615 document/1048候选，唯一菜单ID碰撞查询已更新DOM策略依据，不宣称提速。B1/B4/B6及5.0整体部分完成，下一步继续剩余组件整改；开发切片未执行发布verify。

## 2026-11-27 追加：Accordion 2.1 稳定句柄与禁用导航

Accordion2.0→2.1：句柄绑定原记录且mount/update稳定；同id新根退休旧实例，旧句柄读null/写false。视图先提交→onChange→专属事件，每步核身份/序号，回调销毁/update/新操作抑制旧尾部。禁用open先拒绝不关闭当前项；单开切换可收起后来被禁用的旧开项。嵌套根独立、无效条目索引压实；初始首启用/全禁用无展开，键盘跳禁用，关闭panel inert使隐藏链接退出Tab。duration仍固定CSS220ms兼容参数，destroy保最终DOM，仅退休解绑。

四入口各30断言/10项true、基线10/10项false；完整npm run check、严格TS5.9.3及两项文档检查通过。stable-lifecycle完整HTML1280/390px验证键盘、单开index2、inert、重建/旧句柄隔离与pagehide退休。文档/schema/skill/类型/CHANGELOG/生成产物同步。包860158/860160字节、130文件；旧skill全文归档docs/archives/SKILL-before-accordion-lifecycle-2026-11-27.md后合并重复说明，预算/exports/格式化不改。

19原文件/4新增独立回滚实际结果、SHA256、四交付物及失败记录见verification/accordion-lifecycle-2026-11-27/VERIFICATION.txt；工作目录保留2.1。Core前缀和其他78组件保持，Dropdown1.5/Tooltip1.3/DateTimePicker1.5/Review0.18.1不变。79组件/44 API/87 load+30 optional、616 document/1049候选，生成ID碰撞查询有DOM策略依据，无提速宣称。B1/B4/B6及5.0整体部分完成，后续剩余组件整改，发布verify未执行。


## 2026-11-27 追加：Tree 1.1 生命周期

Tree1.0.1→1.1：所有方法绑定原实例，退休state/tree为null、其余操作false；同根mount稳定并保首次配置，同id有效新根退休旧owner。规范化失败保旧实例；生成id避开存活记录，API destroy核根身份，外部改写标记保留。旧句柄/旧Core cleanup不碰替代实例，嵌套根事件隔离；destroy只解绑/清自有标记并保最终DOM。select/check/增删改提交后派事件，事件退休返回null；现有disabled/API级联、浅patch与删除键集合语义保留，完整树键盘/三态/模型校验另排。

四入口各17断言/6项true、基线6项false；完整npm run check、严格TS5.9.3、两项文档检查通过。stable-lifecycle完整HTML1280/390px实测键盘展开/选择/重建隔离/pagehide，截图已复阅。文档/schema/skill/类型/CHANGELOG/生成产物同步；旧skill全文归档docs/archives/SKILL-before-tree-lifecycle-2026-11-27.md后合并服务/构建/能力地图重复说明，保持原检查与预算/exports/格式策略。包860035/860160字节、4034032 unpacked、130文件。

19原文件/4新增的独立回退、原始哈希和四交付物见verification/tree-lifecycle-2026-11-27/VERIFICATION.txt；工作目录保留1.1。Core引擎前缀及其他78组件保持，Review0.18.1继续独立按需；79组件/44 API/87 load+30 optional、616 document/1049候选，无提速宣称。B1/B4/B6和5.0整体仍部分完成，下一步AppShell自身句柄及剩余组件整改，发布verify未执行。

## 2026-11-28 追加：AppShell 1.4 / Router 1.2.1 生命周期

AppShell1.3.1→1.4：get/动作回调/mount/open/update使用稳定原记录句柄，退休router:null、tabs:[]、open/update:null、closeTab/destroy:false；tabs复制对象。每次mount仍重建，先退休同id/容器owner，生成id避存活记录。销毁先退休解绑并移自有骨架再释放Router，外部兄弟节点/回调新实例保留，嵌套事件隔离。初始化回调可get/销毁，退休mount:null并释放晚返回原Router；若teardown分支返回已归活跃新壳层的Router句柄则保留。创建/清理异常仍传播且自有资源已退休；后台open/链接处理Promise拒绝，需要结果用Router Promise。无新load依赖，仍手动显式卸载。

固定Router id初始化重入探针发现Router.create按id返回后来新句柄；Router1.2.0→1.2.1在正常登记后返回原记录句柄，即使初始beforeEach/loading/组件函数同步退休它，get(id)仍取最新；原teardown新owner优先分支保持。三种直接Router探针、固定id与teardown已接管Router组合均已验证。

专项Core/min/Full/Components各31断言/9项true，基线9项false；最终完整npm run check、严格TS5.9.3与两项文档检查通过。stable-lifecycle完整HTML1280/390px通过真实Enter菜单导航、标签/afterEach同步、重建隔离与pagehide；截图已复阅。本切片仅验证布局无水平溢出，AppShell语义主题/默认布局与Home/SPA/close文案仍属C1/B6后续工作。

两页文档/schema、项目skill、消费者类型、CHANGELOG和产物同步；旧skill全文归档docs/archives/SKILL-before-app-shell-lifecycle-2026-11-28.md后合并重复参考说明，保留最小示例和文档链接，未放宽预算/exports/格式化/检查。最终包860128/860160字节、4035819 unpacked、130文件。21原文件/4新增的独立回退行为与SHA256、四交付物及中间失败记录见verification/app-shell-lifecycle-2026-11-28/VERIFICATION.txt；工作目录保留AppShell1.4/Router1.2.1。Core前缀及其他77组件保持，Review0.18.1继续独立按需；79组件/44 API/87 load+30 optional、616 document/1049候选，无提速宣称。B1/B4/B6/5.0整体仍部分完成，发布verify未执行。

## 2026-11-28 追加：NumberInput 1.1 生命周期

NumberInput1.0.1→1.1：mount/get/update/setValue/step/事件回调稳定原实例句柄，退休读写null、destroy:false；重复id新input退休旧owner。通知input→change→专属事件→onChange，每步核身份/序号/值，回调destroy/update/新写或直接改值淘汰旧尾部，返回null不回滚。step尊重原生disabled/readOnly；update/退休/松开/取消/重入淘汰停止按住，范围端点停循环。

销毁先退休解绑，条件恢复仍由组件持有的class/三个标记，在当前包装位置解包，业务移动/删除后不追加回旧父；保最新值/id/type=number。焦点blur回调重挂保新owner及包装/快捷按钮；挂载前标签/blur回调新owner优先，孤立无父input修改源属性前抛错。Core清理不复活离屏字段，旧cleanup不碰手动替代实例。共享样式保留、数值严校验/按钮Enter-Space及选项到原生属性映射未扩展，文档明确。

四入口各33断言/10项true、基线10项false；真实CDP按住/松开、更新/销毁/回调取消任务及文档监听清零、键盘Arrow/Page/Home/End、焦点回调/属性恢复和Core清理通过。stable-lifecycle完整HTML1280/390px实测数量8、通知/重挂隔离、pagehide无复活及无水平溢出；截图复阅。语义输入24场景、严格TS5.9.3、两项文档检查及最终完整npm run check通过。

开发者schema/限制/完整例、项目skill、NumberInput消费者类型和事件类型、CHANGELOG/产物同步。旧skill全文归档docs/archives/SKILL-before-number-input-lifecycle-2026-11-28.md后合并参考说明；首次文档压缩遗漏stylesheet-unavailable/config-changed已恢复，未削弱检查。包预算/exports/格式策略保持，最终860118/860160 packed、4040195 unpacked、130文件。生成输入id新增一次document.getElementById碰撞检查，DOM策略仅对应预算1→2并说明用途；其他document预算不变。79组件/44 API/87 load+30 optional、617 document/1050候选，无提速宣称。

19原文件/4新增独立回退实际行为、SHA256与四交付物见verification/number-input-lifecycle-2026-11-28/VERIFICATION.txt；工作目录保留1.1，Core引擎前缀和其他78组件保持，AppShell1.4/Router1.2.1/Review0.18.1未改。B1/B4/B6及5.0整体仍部分完成，下一步TagInput等剩余组件核验；发布verify未执行。

## 2026-11-28 追加：TagInput 1.1 生命周期

TagInput1.0.1→1.1：mount/get/update/回调稳定原记录句柄，退休tags:[]、state/update:null、其他false；同id不同source退休旧owner。get按真实源节点或最近挂载包装，不再误识别任意同名id。同步validate/onMax/onInvalid重入后核身份/操作序号/源值，不提交旧标签/旧反馈；input→change→专属事件→onChange逐边界守卫，旧操作false且已提交状态不回滚。普通粘贴拒绝继续，退休/新操作立即停剩余项及旧聚合通知。

修复最后合法标签达到上限禁用输入时，自身focusout刷新被误判外部改值而漏通知的问题；保留初始trim/setTags不逐项validate/trim、update静默规范化及既有分隔规则。destroy先退休/解绑/条件恢复hidden，再blur并移自有包装，保源值/data-count/id及业务移动/删除；初始隐藏字段/卸载焦点回调新owner与旧Core cleanup隔离。孤立无父源预检抛错。data-tag-max-text/duplicate-text/invalid-text三属性现在真实读取，源aria-label首次映射代理，缺省placeholder。

四入口各36断言/10项true、基线10项false；同步校验/通知/粘贴重入、真实Enter/Backspace、textarea/候选点击/焦点重挂、属性/ID及Core清理通过。完整stable-lifecycle HTML1280/390px验证Docs+Review提交/通知、代理名称、重挂隔离/pagehide/无水平溢出，截图复阅；严格TS5.9.3、两项文档检查及完整npm run check通过。

文档/schema/限制/完整例、项目skill、TagInput消费者与事件类型、CHANGELOG/产物同步。旧skill全文归档docs/archives/SKILL-before-tag-input-lifecycle-2026-11-28.md后将重复B4说明合并成调用索引，保完整文档和证据入口；包预算/exports/格式策略不变。最终860134/860160 packed、4045470 unpacked、130文件。生成源id新增一次getElementById，DOM策略仅对应额度2→3并说明碰撞检查用途；其他document预算不变，79组件/44 API/87 load+30 optional、618 document/1051候选，无提速宣称。

19原文件/4新增独立回退行为、SHA256、差异及四交付物见verification/tag-input-lifecycle-2026-11-28/VERIFICATION.txt；工作目录保留1.1，Core前缀及其他78组件保持，NumberInput1.1/AppShell1.4/Router1.2.1/Review0.18.1未改。B1/B4/B6/5.0整体仍部分完成；后续候选完整键盘/Escape、原生disabled/readonly代理同步、主题/文案及其他组件，发布verify未执行。
