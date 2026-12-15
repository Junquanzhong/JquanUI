# 从业务组件迁移到 HTML 区块

本次调整移除了下表中的 JS 文件、导入登记、相关类型和组件文档。旧项目升级前请搜索这些名称，以及对应的 script、JquanUI.import、JquanUI.use 和事件监听。复制区块后由业务页面维护状态，旧句柄与事件不会自动迁移。已发布的 npm 版本保持原样。

| 旧组件 | UI 展示页源码 | 业务接入 |
|---|---|---|
| appShell | [应用外壳](../admin-blocks.html#appShell) | 替换侧栏链接，需要单页导航时用 router.create({root, routes})，标签页用 tabs，卸载时销毁实例 |
| kanbanBoard | [静态看板](../admin-blocks.html#kanbanBoard) | 由业务代码处理跨列移动与保存 |
| taskInbox | [任务收件箱](../admin-blocks.html#taskInbox) | 使用表单控件更新状态，完成、稍后处理及持久化交给应用 |
| recentActivityFeed | [最近动态](../admin-blocks.html#recentActivityFeed) | 数据变化时由页面追加或替换列表 |
| dashboardStats | [统计卡](../admin-blocks.html#dashboardStats) | 绑定指标数据与趋势 |
| auditTimeline | [操作日志](../admin-blocks.html#auditTimeline) | 按时间排序后渲染记录 |
| recordMetaPanel | [元信息侧栏](../admin-blocks.html#recordMetaPanel) | 填入记录字段并绑定操作 |

## 页面分工

[CSS 文档](../index.html) 提供原子类、变体与主题。[组件文档](../components.html) 提供交互、数据处理和生命周期 API。[UI 展示页](../admin-blocks.html) 中的七个区块使用 HTML 和原子类。使用图标或主题色的示例需要相应图标字体或项目颜色配置。[CSS Extras](../ex.html) 集中演示独立扩展样式。以上区块无需加载 EX。

优先复用已有功能。例如 contentOutlinePanel 提供目录定位，permissionMatrix 管理批量勾选和权限数据，queryToolbar 生成查询条件，这些组件继续保留 JS 入口。纯布局优先在展示页增加示例。

## 第二轮精简 · 2026-12-15

以下入口已从脚本、导入清单和组件文档移除。UI 区块只提供结构，复选框和下拉框保留浏览器原生交互。移动、筛选、审批、数据持久化及事件由宿主处理。

- navigationBuilder → [navigationBuilder](../admin-blocks.html#navigationBuilder)
- workspaceSwitcher → [workspaceSwitcher](../admin-blocks.html#workspaceSwitcher)
- mediaPicker → [mediaPicker](../admin-blocks.html#mediaPicker)
- commentThread → [commentThread](../admin-blocks.html#commentThread)
- mediaLibraryPanel → [mediaLibraryPanel](../admin-blocks.html#mediaLibraryPanel)
- revisionCompare → [revisionCompare](../admin-blocks.html#revisionCompare)
- filterBuilder → [filterBuilder](../admin-blocks.html#filterBuilder)
- relationPicker → [穿梭框](../admin-blocks.html#transfer)
- queryToolbar → [queryToolbar](../admin-blocks.html#queryToolbar)
- batchActions → [batchActions](../admin-blocks.html#batchActions)
- collectionFieldDesigner → [collectionFieldDesigner](../admin-blocks.html#collectionFieldDesigner)
- permissionMatrix → [permissionMatrix](../admin-blocks.html#permissionMatrix)
- approvalFlow → [approvalFlow](../admin-blocks.html#approvalFlow)
- publishScheduler → [publishScheduler](../admin-blocks.html#publishScheduler)
- dataFilterPresetBar → [dataFilterPresetBar](../admin-blocks.html#dataFilterPresetBar)
- roleMemberAssigner → [roleMemberAssigner](../admin-blocks.html#roleMemberAssigner)
- reviewQueuePanel → [reviewQueuePanel](../admin-blocks.html#reviewQueuePanel)

store 的订阅与更新逻辑交由应用状态层维护。uiPreset 和 overlayPreset 的默认样式已合入使用它们的组件，删除对应脚本及 import。继续使用 componentPresets.ui 和 componentPresets.overlay 配置语义主题。
