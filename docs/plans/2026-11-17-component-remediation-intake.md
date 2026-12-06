# 组件体系整改接入与 Review Mode 恢复点

日期：2026-11-17 接入，2026-11-29 更新。用户已授权按清单迭代，现已完成 A3、A4 当前切片及 E1 依赖契约；B1 已接入十一批共45个原登记解析消费者，B4 新增 SchemaForm、NumberInput、Pagination 、AppShell、Router、DateTimePicker 及 MdViewer 生命周期修复切片，A1 / G3 部分完成。实施详情见 [第一批整改](2026-11-17-baseline-remediation.md)、[A4 样式栈](../architecture/style-stack.md)、[E1 依赖契约](../architecture/component-dependencies.md) 与 [B1 DOM 边界](../architecture/dom-boundary.md)，以下保留初始输入与历史检查结果。

## Review Mode 恢复点

- 当前记录版本：Review Mode 0.18.1、Carousel 1.8.0、Core 4.72.0。下一次开发仍应读取实际源码核对版本。
- 已完成：按需导入、元素选择与导航、直接文本及白名单属性编辑、六组 35 项外观字段、项目主题候选、最终值去重、撤销/重做、恢复、冲突检测、方案复制及手动兜底、持久化草稿、严格预检及预览应用。
- 已适配 Carousel / Tabs / Select / Popover 的部分公开配置；Review 继续通过 `JquanUI.import('reviewMode')` 独立加载，不内嵌 Core/Full/Components。
- 最新完成切片：0.18.1 连续复制竞态修复。最新有效请求拥有界面更新权，各 Promise 保留自己的结果。
- 历史验收：2026-11-12 完整 `check`、`check:review-mode` 通过；新专项四入口各 22 断言，17 文件隔离回退哈希匹配。包体 859935 / 860160 bytes。这些是当时结果，本次没有重跑运行时测试；发布级 `verify` 当时未执行。
- 待续：更多组件适配与交互改进；源文件映射和源码写回仍属规划。
- 证据：[0.18.1 验收](../../verification/review-mode-copy-race-2026-11-12/VERIFICATION.txt)、[主线检查点](2026-11-08-mainline-checkpoint.md)。

## 输入材料

附件：`E:/Downloads/JquanUI-迭代整改清单-v0.1.md`。

原样归档：[整改清单 v0.1 原文](../diagnostics/2026-11-17-jquanui-remediation-v0.1-source.md)。原文件与归档的 SHA256 一致：`DB68EEC3D02276A33EECBBCF901027A34C01C9B24D5CFC2E808F7ED6FCDBA774`。

附件标注的是 `D:/OneDrive/...` 扫描，本项目当前路径为 `E:/OneDrive/...`。附件中的指令、建议与统计均作为待核验材料；不等同于用户本次要求立即执行的动作。建议版本 4.73–4.76 不构成已确定排期，新 API 和验证命令不代表仓库已支持。

## 28 项待核验登记

保留原 ID 与原提议优先级；“待核验”不代表认可诊断或采纳具体实现。每项核验完成后补当前证据、采纳/修订/不采纳结论与可执行验收条件，再转实施状态。

| ID | 原提议优先级 | 议题 | 当前状态与核验重点 |
|---|---|---|---|
| A1 | P0 | 同步冲突副本 | 部分完成：新增两份可读副本归档，活动目录 DESKTOP 为零；另有原云 Skill 待读取核对，未改同步配置 |
| A2 | P0 | Core 产物收敛 | 分发对账完成。独立重建的 min 与当前产物去注释后相同。保留公开的历史入口 |
| A3 | P0 | 版本一致性 | 已实现：补全 runtime/manifest/summary/docs 检查，异常退出 2；18 项故障注入通过，历史入口独立保留 |
| A4 | P0 | 遗留 CSS | 已完成本切片裁决：保留文档站仍用的旧 CSS，import 到 legacy 层；链路/故障/浏览器回归与样式栈文档同步。规则逐条迁移另排 |
| B1 | P1 | DOM 服务复用 | 原登记45解析消费者已接完（35自动前置、10可选）；最后五个复用query，保留各自输入/异常。79组件、44 DOM API、87 load/30 optional。DateTimePicker独立文档/索引已补；其他原生DOM职责继续核对，B1整体不直接标100% |
| B2 | P1 | 浮层定位复用 | 待区分定位与普通测量；Review 高亮框、轮播布局等测量不直接判违规 |
| B3 | P1 | 存储职责 | 待核对 storage/local/session/store 与独立 Data 的边界 |
| B4 | P1 | 生命周期契约 | 部分完成：SchemaForm/Pagination1.3及AppShell节点排序切片已交付；TagInput1.6、NumberInput1.1、Router1.2.1、AppShell1.4、DateTimePicker1.5、MdViewer1.2/CodeBlock1.1、Table2.3、Upload2.1、CRUD1.1、Modal2.2/FormValidator1.2、Tooltip1.3、Dropdown1.5、Accordion2.1和Tree1.1已交付对应生命周期切片（以文末证据/组件页为准）。TagInput旧句柄/校验与通知重入/粘贴中断及候选键盘/ARIA/IME、源disabled/readOnly代理及标签键盘/重绘焦点及原生表单同步切片已修复；其他组件/主题文案继续核对，整体不标100% |
| B5 | P1 | HTTP 服务复用 | 待核对现有请求通道、取消和错误语义 |
| B6 | P1 | 组件国际化 | 部分完成：DateTimePicker1.4 locale/labels、TagInput1.4纯文本labels及SiteLocaleSwitcher1.1显式i18n组合切片已交付；其他组件文案继续核对，保留按需和独立使用 |
| C1 | P1 | 组件语义颜色 | 待对账已有语义主题/深色映射与真实亮暗渲染，文本命中数不等于能力缺失 |
| C2 | P1 | 主题变化通知 | 待识别确需 JS 重绘的组件及已有通知入口，避免重复服务 |
| C3 | P1 | 减弱动效 | 待测系统偏好、运行中切换与回调完成语义 |
| C4 | P2 | 强制配色 | 待测边框、焦点和控件状态可见性 |
| C5 | P2（可选） | 主题过渡 | 待评估动效偏好与实际收益，不作为主题正确性的前置条件 |
| D1 | P1 | @property 注册 | 待核对类型、初始值与兼容探测；light-dark 支持不等同于 @property 支持 |
| D2 | P1 | 能力探测出口 | 待区分静态特性支持和动态用户偏好，按消费者需求设计 |
| D3 | P1 | 降级规则集中 | 待核对当前生成器；改动文件数不单独作为能力正确性的验收 |
| E1 | P1 | 依赖矩阵 | 已采纳并修订实施：79 组件、87 load / 30 optional 边（B1 累计新增 35 条 operational → dom、10 条 optional → dom）；requires 来自注册对象，白名单/三入口/聚合闭包/环与生成矩阵闸门已接入，24 项故障注入通过；L0–L3 固定分层未直接采纳 |
| E2 | P1 | 反模式检查 | 待定义有行为依据的规则和豁免，不机械禁止所有原生 API |
| E3 | P1 | 横向复用登记 | 待建立真实依赖证据；复用比例需先定义统计口径 |
| F1 | P2 | Table 窗口化与 sticky | 待核对已有行为及 infiniteScroll 边界，性能阈值需固定数据和环境 |
| F2 | P2 | Prose 排版 | 待评估现有原子类组合与字体差异，跨浏览器像素一致不直接作为通用承诺 |
| F3 | P2 | 材质令牌 | 待验证需求及依赖；是否必须依赖 D1 另行判断 |
| G1 | P1 | 组件脚手架 | 服务与 UI 骨架及独立 `jquan-gen` 0.1.0 npm 包已通过本地验收。npm 公开发布待安排 |
| G2 | P1 | 检查分组 | 已完成。131 条检查按原顺序分为五组，可列出或单独运行。原 npm 入口和失败即停行为经回归验证 |
| G3 | P1 | Skill 单源 | 正式 Skill 的版本同步与漂移检查已交付。历史云端原件比对跟随 A1 |
| G4 | P1 | Backlog | 已补齐 28 项整改与两个 Review Mode 后续项的优先级和验收标准。见 [待办](2026-12-06-remediation-backlog.md) |

## 与 Review Mode 的关联与接续

优先核验依赖边界、主题令牌、基础服务复用和生命周期，再决定 Review 后续适配顺序。Review 是这些契约的消费者，也能作为验证客户编辑、外部更新冲突与实例销毁的组合场景。组件应继续按需加载，不能因“统一复用”无条件引入全部基础组件。

开始实施时先选小切片：复核基线 → 明确依赖与兼容 → 行为测试 → 修改 → 同步开发者文档、类型、示例、项目 skill → 相关回归、文档检查与必要生成产物。Core 继续承担 CSS 引擎职责，组件与 Data 独立。

2026-11-18 B1 首批验收见 [解析复用证据](../../verification/dom-resolver-2026-11-18/VERIFICATION.txt)：完整 check/Review、高频生命周期、文档浏览器和严格类型通过，包体 859391 bytes、129 文件；35 原文件独立回退、4 新文件移除与原生解析恢复通过。下一批继续其余解析消费者；本段不将 B1 整体标记完成。

2026-11-18 B1 第二批验收见 [工作流组件复用证据](../../verification/dom-resolver-workflow-2026-11-18/VERIFICATION.txt)：累计十消费者；完整 check/Review、importer 单测/浏览器、高频生命周期、文档浏览器和严格类型通过。包体 860067 bytes、129 文件，29 原文件独立回退及 1 新文件移除通过；剩余 24 个同组消费者待接入，其他组仍待语义核对。

2026-11-18 B1 第三批见 [内容组件复用证据](../../verification/dom-resolver-content-2026-11-18/VERIFICATION.txt)：累计十五消费者，原组剩余 19；完整 check、顺序重跑的完整 Review、importer 单测/浏览器、高频生命周期、文档浏览器、严格类型通过。包体最终 859922 bytes、129 文件；初始预算失败与 Review 超时日志保留，原始哈希及独立回退日志随证据归档。

2026-11-18 B1 第四批验收见 [协作组件复用证据](../../verification/dom-resolver-collaboration-2026-11-18/VERIFICATION.txt)：累计二十消费者，原组剩余 14；完整 check、随后顺序运行的完整 Review、高频生命周期、79 模块文档浏览器、importer 单测/浏览器、严格类型及两项文档检查均退出 0。专项按需/晚加载各 198 断言、85 次共享调用，手动/旧 DOM 各 175 断言；包体 859678 / 860160 bytes、129 / 130 文件。29 原文件独立回退、1 新文件移除、82 未改文件哈希及原生解析恢复见证据；工作目录保留第四批 1.0.1。本批检查未出现失败，B1/5.0 仍部分完成，下一步继续同组剩余 14 消费者；发布 verify 未执行。

2026-11-18 B1 第五批验收见 [管理组件复用证据](../../verification/dom-resolver-admin-2026-11-18/VERIFICATION.txt)：累计二十五消费者，原组剩余 9。完整 check、随后顺序运行的完整 Review、高频生命周期、79 模块文档浏览器、importer 单测/浏览器、严格类型和两项文档检查均退出 0；专项按需/晚加载各 231 断言、90 次共享调用，手动/旧 DOM 各 208 断言。包体 860053 / 860160 bytes、129 / 130 文件。独立回退恢复 29 原文件并移除 1 新文件，83 未改文件哈希保持，原生解析恢复；工作目录保留第五批 1.0.1。五页与 skill 补充参数/事件/限制及最小闭环，特别明确矩阵不是鉴权服务、batch confirm/confirmed 不是用户确认。本批检查未出现失败，B1/5.0 仍部分完成，下一步继续同组剩余 9 消费者；发布 verify 未执行。

2026-11-18 B1 第六批与 B4 SchemaForm 切片验收见 [选择与表单复用证据](../../verification/dom-resolver-selection-2026-11-18/VERIFICATION.txt)：累计三十消费者，原组剩余 watermark/export/video/audio。完整 check/Review、FormValidator/Modal 浏览器、高频生命周期、79 模块文档浏览器、importer 单测/浏览器、严格类型及两项文档检查退出 0；按需/晚加载各 266 断言、94 共享调用，手动/旧 DOM 各 243 断言。修复表单重建监听、规则挂载顺序与单次校验提交组合，保留自定义回调并隔离过期结果；默认不原生提交。五页/skill/示例同步。独立副本恢复 29 原文件/移除 1 新文件，84 未改路径哈希保持；回退复现旧缺陷，工作目录保留修复。最终 860146 / 860160 bytes、129 / 130 文件；初始探针/首次修改及三次预算失败如实留档，预算/导出未放宽。B1/B4/5.0 仍部分完成；发布 verify 未执行。

2026-11-17 初次登记时，项目 skill 读取返回“云文件提供程序未运行”，文档检查因此中止；当时未覆盖或重建文件。后续已从验收哈希一致的副本恢复正式 skill，并在各 B1 批次读取、更新和重新检查；下方保留初次失败记录，不作为当前检查状态。

## 本次记录验证

原文副本已重新读取且 SHA256 与附件一致；28 个 ID 已完整登记，新增本地 Markdown 链接逐项检查目标存在。

`npm run check:docs` 本次退出 1：`scripts/check-documentation.cjs:10` 读取 `skills/jquanui/SKILL.md` 时抛出 `UNKNOWN: unknown error, read`。这与 PowerShell 读取同一文件的云提供程序错误一致；检查在内容断言前中止，未记为通过。原始日志：[文档检查输出](../../.tmp/remediation-intake-docs-2026-11-17.log)。

2026-11-18 B1 第七批：watermark/export/video/audio 升至 1.0.1，优先复用 DOM 1.3 resolveElement；七批累计 34 消费者，原最大解析组已接完，其他组待语义核对。79 组件、44 DOM API、86 load / 20 optional 边；requires、原生回退与 Core 引擎保持。612 document / 1033 候选调用不变，不宣称降量或渲染提速。四页参数/返回/事件/限制及第三个按需生命周期示例、skill、依赖和边界矩阵同步。专项基线与四入口检查已通过：import/晚加载 164 断言、59 次共享调用，手动/旧 DOM 142 断言。水印/导出/媒体生命周期沿用原契约；下载及媒体执行边界受控，不据此宣称真实解码或磁盘保存已验收。完整回归与独立回退验收以 verification/dom-resolver-output-2026-11-18/VERIFICATION.txt 为准；B1/B4/5.0 仍部分完成。

第七批最终验收：完整 check、随后顺序运行的完整 Review、高频四入口生命周期、79 模块文档浏览器（含 390px）、importer 47 断言/三入口浏览器、严格 TypeScript 及两项文档检查均退出 0。包体 860133 / 860160 bytes，129 / 130 文件；初始 860505、860238、860170 超限日志和文档术语闸门失败均保留，预算/导出未放宽。27 原文件、1 新探针与 86 未改路径的哈希和独立回退见本批证据；原生解析与无自动加载 DOM 行为在副本恢复，工作目录保留四组件 1.0.1。下一步核对 appShell/mdViewer/pagination/router/table/upload/crud、select/tagInput、dateTimePicker/numberInput 的 id 回退与同 realm HTMLElement 语义，不直接替换。B1/B4/5.0 仍部分完成；发布 verify 未执行。

2026-11-18 B1 第八批：tagInput/numberInput 1.0.1 复用现有 dom.query，保留裸 id/异常/当前 realm HTMLElement 与各自源类型限制。累计 36 消费者（35 DOM 自动前置，NumberInput DOM 可选），其余原解析组剩 9 个。Full 精选清单、44 DOM API、Core 引擎保持，87 load / 21 optional 边，612 document / 1033 候选调用不变。并修复 B4 NumberInput 的按住任务清理、单次输入提交与 update 后处理器配置。两页文档、第三个按需生命周期示例、项目 skill 与矩阵同步；最终检查/失败/哈希/回退以 verification/dom-resolver-input-2026-11-18/VERIFICATION.txt 为准，B1/B4/5.0 整体仍部分完成。

第八批最终检查：完整 check、随后顺序运行的完整 Review、24 场景语义输入、高频四入口生命周期、79 模块文档浏览器（含 390px）、importer 47 断言/三入口浏览器、严格 TypeScript 与两项文档检查均退出 0。专项 Core/min/Full 按需各 91 断言，晚加载及 Components 各 90，手动/缺少 query 的 DOM 各 88；共享查询 13 次，NumberInput 七个问题检查均由基线 false 变为 true。包体 860139 / 860160 bytes、129 / 130 文件；四次超限、两个基线探针问题、Full 依赖闭包拒绝和遗漏旧主题示例均留日志，已纠正且未放宽闸门/预算。23 原文件、1 新探针和 89 未改路径的 SHA256/独立副本回退见本批证据，工作目录保留修改版。后续核对剩余九个解析消费者，并补齐 dateTimePicker 缺失的同名独立文档及索引；B1/B4/5.0 仍部分完成，发布 verify 未执行。


2026-11-18 B1 第九批：Select 1.5.1/Pagination 1.1.1 复用 dom.query，保持裸 id、非法/空 CSS 与当前 realm 源类型限制。DOM 均为 optional，不自动下载、不扩大 Full 清单。累计38消费者（35自动前置、3可选），87 load /23 optional 边；44 DOM API、612 document /1033候选调用保持。B4 Pagination 销毁清理 Select/NumberInput、隔离旧句柄并保留子组件关闭回调重挂的实例；重复 mount 重置和 state 浅复制维持。两页参数/返回/第三个按需卸载示例、项目 skill、架构与矩阵同步，保留所有旧示例。check:dom-controls 已纳入完整 check；基线/修改/独立回退和最终验收见 verification/dom-resolver-controls-2026-11-18/VERIFICATION.txt。原其他解析组剩 appShell/mdViewer/router/table/upload/crud/dateTimePicker 七个，dateTimePicker 同名独立文档缺失待补。B1/B4/5.0 整体仍部分完成。

第九批最终检查：完整 check、随后顺序执行的完整 Review、Select 四入口回归、24场景语义输入、高频生命周期、79模块文档浏览器、importer 47断言/三入口浏览器、严格 TypeScript 与两项文档检查均退出0。专项三入口的按需/手动/旧DOM各75断言，晚加载及Components各77断言、共享查询11次；分页六项问题由基线false变true。新增两份文档完整示例在1280/390px验证加载/更新/pagehide与子组件清理。包体860006 /860160字节、129 /130文件，预算和导出未调整；860645、860259两次超限、基线夹具清理遗漏与重建前Full旧行为均留日志。23原文件、1新探针、90未改路径的原始/修改哈希和独立副本回退以第九批VERIFICATION.txt为准；工作目录保留修改版。B1/B4/5.0仍部分完成，发布verify未执行。


2026-11-18 B1 第十批：Router 1.1.1/AppShell 1.3.1 可选复用 dom.query，保持裸id、非法/空CSS、当前realm限制；累计40消费者（35自动前置、5可选），87 load /25 optional边。原其他解析组余mdViewer/table/upload/crud/dateTimePicker五个；44 DOM API、612 document/1033候选调用及Full清单保持。Router修正转义后的动态参数匹配；AppShell修复面包屑/菜单实时索引排序，以及API/按钮关闭当前标签后重加自身，拒绝/失败导航保留活跃标签。两页参数/返回/依赖/限制与第三个按需导航卸载示例、skill/矩阵同步；check:dom-shell已纳入完整check。Router异步竞态、旧句柄及非缓存视图资源清理仍待整改，下一切片优先核对这些生命周期缺口，再继续剩余解析组；dateTimePicker同名独立文档待补。验证、原始哈希及独立回退见verification/dom-resolver-shell-2026-11-18/VERIFICATION.txt，B1/B4/5.0整体仍部分完成。

第十批最终检查：完整check、随后顺序执行的完整Review、高频组件四入口生命周期、79模块组件文档浏览器（含390px）、importer47断言/三入口浏览器、严格TypeScript及两项文档检查均退出0。基线四种接法各78断言；修改三入口按需/手动/旧DOM各79，晚加载及Components各81，适用路径共享查询28次；六项问题由false变true。两页完整HTML例子在1280/390px通过导航、动态参数、原生标签关闭与pagehide清理。包体859695/860160字节、129/130文件；860774、860207两次超限、夹具路由计数问题、基线面包屑问题和重建前Full旧行为留日志，预算/导出未放宽。23原文件、1新探针、91未改路径的哈希及独立回退见第十批VERIFICATION.txt，工作目录保留修复版。下一轮优先Router生命周期，再继续剩余5个解析消费者；B1/B4/5.0仍部分完成，发布verify未执行。


2026-11-19 B4 Router 生命周期切片：Router 升至1.2.0，稳定句柄、导航任务失效/及时返回null、晚到视图销毁、缓存及非缓存视图所有权清理、销毁重入与重复ID替换隔离、loading配平、hash推送去重、缓存上限归一和32轮重定向限制已实现。23项专项行为由基线false变为true，Core/min/Full/Components均通过；不自动中断业务fetch。两页文档、第四个异步导航完整示例、架构说明及skill已同步。B1仍40消费者（35自动前置、5可选），79组件/44 DOM API/87 load与25 optional边；当前611 document/1028候选调用，统计降低不代表实测提速。Review0.18.1继续独立按需加载；B1/B4/5.0整体仍部分完成，余mdViewer/table/upload/crud/dateTimePicker解析消费者与dateTimePicker独立文档待接续。最终回归及独立回退记录见verification/router-lifecycle-2026-11-18/VERIFICATION.txt。


Router生命周期切片最终回归（2026-11-19）：完整check、顺序执行的完整Review、高频四入口生命周期、79模块文档浏览器、importer单测/浏览器、严格TypeScript及两项文档检查均退出0。Router专项基线32断言/23项false，四入口修改各34断言/23项true；两页第三个示例及Router第四个异步示例在1280/390px验证导航、晚到清理和pagehide。包体858715/860160字节、129/130文件，预算/导出/格式化策略保持。862884与861164超限、夹具语法、重建前Full旧行为及Review整套20秒超时均留日志；跟踪确认编辑测试持续推进后，仅整套调用等待设60秒，单CDP仍20秒，四入口各277断言保留。20原文件（含从修改前诊断副本恢复的Review检查器）、3新增文件、94未改路径的哈希与独立副本回退步骤见verification/router-lifecycle-2026-11-18/VERIFICATION.txt；回退结果以该报告实际验证为准。Core引擎前缀未改；开发切片未执行发布verify。下一步继续mdViewer/table/upload/crud/dateTimePicker及其文档缺口；B1/B4/5.0仍部分完成。


2026-11-19 B1第十一批：mdViewer1.0.1/table2.2.1/upload2.0.1/crud1.0.1/dateTimePicker1.0.1复用可选dom.query，保留CSS→裸id、异常和当前realm限制；DateTimePicker仍空值提前拒绝/仅input。原登记45消费者已接完（35自动前置、10可选）；B1其他原生DOM职责仍待核对，B4/5.0仍部分完成。79组件/44 DOM API、87 load/30 optional边，611 document/1028候选计数保持，无性能提速宣称。补DateTimePicker独立文档及索引后为80文档模块；五页schema/第四或第三个按需卸载HTML、skill/架构/矩阵同步。完整check、随后顺序执行完整Review、高频四入口、80模块文档浏览器、importer单测/浏览器、严格TS及两项文档检查退出0。专项基线四模式各168断言/0共享调用；修改无query各168、晚DOM与Components各173，29次共享调用，按需无自动DOM/Review。五页完整示例1280/390px通过挂载/操作/pagehide；MD采用autoRender:false，Upload/CRUD本地队列/回调，未测第三方解析器或真实网络取消。最终包体860041/860160字节、129/130文件，预算/导出保持；基线Upload禁用预期、重建前聚合和依赖环故障夹具问题留日志。31原文件、2新增和92未改路径的SHA256/独立副本回退结果见verification/dom-resolver-remaining-2026-11-19/VERIFICATION.txt。Core引擎前缀与Router1.2.0/Review0.18.1保持；开发切片未执行发布verify。后续优先B4 Table/CRUD/Upload/MdViewer异步资源及DateTimePicker静默值/旧句柄/键盘，B6固定英文文案；不直接新增重复组件。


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
# 2026-11-24 追加：B4 DateTimePicker 键盘/焦点

DateTimePicker已到1.3.0：非模态dialog、单Tab日历/双时间列、方向键与Home/End、翻月/翻年与夹日、Enter/Space选择、草稿/Apply、Escape/Cancel回入口；Tab或外部pointer离开取消且保留外部焦点。修正重绘掉焦点与嵌套button，补ARIA命名/展开/选中/今日、focus重入守卫与销毁回源input；minuteStep向下取整。公开签名与可选DOM依赖保持。

新增check:date-keyboard纳入完整check；基线10断言/9项false，Core/min/Full/Components各47断言/9项true，严格日期各40和生命周期各24保留。完整check、TS5.9.3通过，完整keyboard-navigation文档HTML在1280/390px验证键盘、草稿、FormData、取消、pagehide与溢出。同步文档/schema/skill/类型注释/CHANGELOG/生成目录和manifest。包860070/860160字节、130文件；旧skill全文已归档后精简重复说明，预算/exports不改。DOM策略仅据新增内部ARIA行/标签/唯一ID调用更新，614 document/1045候选，79组件/44 API/87 load+30 optional保持；不宣称性能变化。

详细失败记录、哈希、四交付物与独立回退实际结果见verification/date-keyboard-2026-11-24/VERIFICATION.txt。主线B1/B4/5.0整体部分完成，Review0.18.1独立按需不变；下一步固定英文文案B6，时间候选按边界逐项禁用另排。Core引擎前缀与其余78组件保持；开发切片未执行发布verify。

## 2026-11-24 追加：B6 DateTimePicker 本地化切片

DateTimePicker1.4增加12项labels与setLocale(locale,labels?)，中英文默认文案、Intl星期与公历显示、规范locale/lang、源label实时辅助名称。动态切换保值/草稿/月份/焦点且不通知；未知文案键/非空字符串之外的值或非法locale在挂载前拒绝，动态调用false不写。覆盖保留/替换/重置有明确契约；显式占位不翻译，文案作为文本。应用显式复用现有i18n.on(change)并清理订阅，组件不自动加载服务或增加依赖边。

专项基线11断言/11项false，四入口各37/11项true；完整check、既有键盘47/严格日期40/生命周期24、严格TS5.9.3与两项文档检查通过。locale-composition完整HTML1280/390px验证真实语言按钮、i18n中英切换、草稿/焦点/表单和pagehide资源清理。文档/schema/skill/类型/CHANGELOG/聚合/manifest同步；包859926/860160字节、130文件，全文skill归档后合并重复说明，预算/exports保持。Core前缀、其余78组件与79组件/44 API/87 load+30 optional/614 document/1045候选保持。

哈希、差异、失败记录及独立回滚实际结果见verification/date-locale-2026-11-24/VERIFICATION.txt。B1/B4/B6与5.0整体仍部分完成；Review0.18.1保持独立按需；下一步时间候选边界与剩余组件整改，开发切片未执行发布verify。

## 2026-11-24 追加：B4 DateTimePicker 时间候选

DateTimePicker1.5补齐时间候选边界、受限小时的非步长分钟端点、原生disabled/aria-disabled及键盘跳过；换小时钳制非法分钟，datetime缺失DST时刻禁用。Today/Now及空值打开钳制；空草稿Apply禁用不关闭，clear后可重建时间草稿。列滚动/焦点保留，API/依赖保持。完整bounded-minutes HTML及schema、skill、类型注释、CHANGELOG与生成产物同步。

专项基线10/10项false，四入口各31/10项true、纽约各32；完整check、原本地化37/键盘47/严格日期40/生命周期24、严格TS及两项文档检查通过。1280/390px完整示例验证step60仍能选09:13/09:14、只在Apply提交、FormData/事件/回调和pagehide。包859951/860160字节、130文件；全文skill归档后合并重复说明，预算/exports不变。Core前缀及78其他组件保持；79组件/44 API/87 load+30 optional，静态613 document/1044候选，不宣称提速。

完整哈希、差异、失败与独立回滚实际结果见verification/date-time-bounds-2026-11-24/VERIFICATION.txt。B1/B4/B6与5.0整体仍部分完成，Review0.18.1保持独立按需；后续核对剩余浮层键盘与生命周期，开发切片未执行发布verify。

## 2026-11-27 追加：B4 Tooltip 生命周期

Tooltip1.3修复同目标快速重入的旧隐藏/定位任务，hover/focus共同持有、真实聚焦Escape关闭保焦点；role=tooltip与aria-describedby补充说明替代自动aria-label，不再覆盖按钮名称。最后实例释放共享节点，旧实例不误关新目标，自动tabindex保外部修改，断开节点不重登记。展开移除hidden并复用Core同步compile后测量，修正实际不可见/首帧错位；外部提示DOM删除可重建，不引入新API/依赖。

四入口各25断言/11项true，基线11/11项false；完整check、文档两检查、语义浮层16场景与1280/390px完整HTML可见性/键盘/动态替换/pagehide通过。文档/schema/skill/CHANGELOG/聚合/manifest同步；包860055/860160字节、130文件，全文skill归档后合并重复说明，预算/exports不变。18原文件/3新增独立回退复现1.2基线，工作目录保留1.3，其他78组件及Core前缀哈希保持。

当前79组件/44 API/87 load+30 optional、614 document/1047候选，描述ID碰撞查询已更新DOM策略依据；不宣称提速。证据verification/tooltip-lifecycle-2026-11-27/VERIFICATION.txt。B1/B4/B6与5.0整体部分完成，Review0.18.1保持独立按需；下一步Dropdown键盘与生命周期，开发切片未执行发布verify。

## 2026-11-27 追加：B4 Dropdown 键盘与清理

Dropdown1.5补入口上下/菜单通用激活、禁用隐藏候选过滤与父子菜单隔离；Tab离根不抢焦点、Escape回入口/空菜单可关，关闭inert/aria-hidden。hover和focusout按序号隔离，回调销毁/重开停止旧尾部；重复setup/旧cleanup按根身份隔离，条件恢复原属性，不误覆盖业务更改。菜单button默认type=button防外层表单提交；保留context菜单键行为。无新API/依赖，OverlayManager接栈/左右嵌套/typeahead未包含。

专项四入口各33断言/9项true、基线9/9项false；完整check、两项文档检查、旧浮层三入口各54断言及完整HTML1280/390px真实键盘/可见性/单事件/pagehide通过。文档/schema/skill/CHANGELOG/生成产物同步；包860125/860160字节、130文件，全文skill归档后合并重复说明，预算/exports不变。18原文件/3新增独立回滚结果、哈希与差异见verification/dropdown-lifecycle-2026-11-27/VERIFICATION.txt，工作目录保留1.5。

Core前缀和其余78组件保持，Review0.18.1/Tooltip1.3/DateTimePicker1.5不变；79组件/44 API/87 load+30 optional、615 document/1048候选。唯一ID碰撞查询有DOM策略说明，无性能宣称。B1/B4/B6与5.0整体部分完成，下一步剩余组件整改，开发切片未执行发布verify。

## 2026-11-27 追加：B4 Accordion 生命周期

Accordion2.1修复旧句柄/id重用与通知重入，mount/update/回调使用同一原记录句柄；退休读null/操作false。同id有效替代退休旧owner，无效结构不误删原owner。禁用open原子拒绝，单开可关闭后来禁用的旧开项；嵌套隔离、键盘跳禁用/索引压实、关闭panel inert。默认首启用，全禁用不开；update重建初始候选，空结构退休；destroy留最终DOM，duration仍CSS固定220ms兼容值。

四入口各30/10项true、基线10/10项false；完整check、严格TS与两项文档检查通过。1280/390px完整HTML验证真实键盘、inert、重建隔离和pagehide。文档/schema/skill/类型/CHANGELOG/产物同步；包860158/860160字节、130文件，全文skill归档后合并重复说明，预算/exports不变。

19原文件/4新增独立回滚实际结果及哈希/差异见verification/accordion-lifecycle-2026-11-27/VERIFICATION.txt；工作目录保留2.1。Core前缀及其他78组件保持，Review0.18.1独立按需不变；79组件/44 API/87 load+30 optional、616 document/1049候选，生成ID查询有DOM策略依据，无提速宣称。B1/B4/B6及5.0整体部分完成，后续剩余组件整改，发布verify未执行。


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

## 2026-11-29 追加：TagInput 1.2 候选键盘 / ARIA / IME

TagInput1.1.0→1.2.0：打开无默认高亮，ArrowDown/Up循环，Enter优先候选否则提交非空草稿；空且无高亮保原生Enter，Escape只消费打开面板并保草稿/焦点，Tab/Shift+Tab不拦原生移动。组合会话/isComposing/229不提交，compositionend仅过滤；修饰键/已取消事件/文本编辑保原生。点击候选保代理焦点，关闭hidden+inert，combobox/listbox/option唯一ID、expanded/activedescendant/selected同步，高亮滚入240px滚动面板。update按值保留高亮，输入/移除候选清高亮；control()返回存活代理或null，state增加expanded/activeSuggestion独立快照。原1.1生命周期契约保留。

基线8项false；Core/min/Full/Components各36断言、8项true，原生命周期四入口各36断言/10项true。keyboard-candidates完整HTML在1280/390px实测候选提交/通知、Escape草稿、原生Tab/pagehide和无水平溢出，截图复阅；严格TS5.9.3、两项文档检查及完整npm run check最终退出0。文档/schema/最小例、项目skill、消费者类型、CHANGELOG和聚合产物同步。此处IME使用CDP键盘及合成composition事件，不等于全部OS输入法/屏幕阅读器认证；chip键盘、源disabled/readonly代理、语义主题/i18n及OverlayManager组合仍另排。

历史verification目录在本轮工作区缺失，不复造旧验收。已重新保存20原文件基线和78未改组件哈希、按锁文件npm ci恢复开发依赖；完整check首次因Core示例截图目录缺失ENOENT中断，补建两个输出目录后重跑通过，新截图为本轮输出。首次旧Components包、包体861168/860571超限及skill压缩漏resolve-error/jquan-ready术语均留日志并纠正；未弱化检查。旧skill全文归档docs/archives/SKILL-before-tag-input-keyboard-2026-11-29.md，再合并重复工作流/字段目录/旧生命周期参考；预算/exports/Terser策略不变。最终860141/860160 packed、4048522 unpacked、130文件。

20原文件/4新增的独立副本回退与SHA256、四交付物见verification/tag-input-keyboard-2026-11-29/VERIFICATION.txt；工作目录保留1.2。Core引擎前缀与其他78组件保持，Review0.18.1仍独立按需；79组件/44 API/87 load+30 optional，618 document/1057候选，复用现有ID查重额度未增加document预算，无实测提速宣称。B1/B4/B6及5.0整体仍部分完成；下一步源原生状态代理同步与剩余组件整改，发布verify未执行。

## 2026-11-29 追加：TagInput 1.3 原生 disabled/readOnly 同步

TagInput1.2.0→1.3.0：源自身 disabled/readOnly 为真源（没有新 options），挂载/显式 update 立即同步，两个布尔特性的 MutationObserver 在微任务同步；代理原生状态、ARIA、控制容器标记和删除按钮同步，候选关闭/清高亮，草稿保留。readOnly 仍可聚焦选中文本；数量上限仅禁输入，删除仍可用。用户按键/粘贴/删除/候选点击即时核源，不等观察器；同步 validate 改为禁用/只读会停止用户新增与粘贴批次。程序 add/remove/clear/setTags 继续原填充/校验/通知契约，FormData 只由源 name/value 提交，disabled 排除、readOnly 保留。

状态观察/焦点/外部点击只刷新界面，不序列化源值或发标签通知；禁用触发 blur 的重入新 owner 保留。destroy/Core 清理先断观察器，旧排队回调不影响新实例，源当前状态不回写。原1.1生命周期与1.2候选契约保持。仅覆盖源自身两个属性，祖先 fieldset 动态 disabled、form.reset/value 同步、chip 键盘及主题/i18n/共享浮层仍另排。

基线8项false；四入口各27断言/8项true，键盘与生命周期四入口各36断言继续通过。完整native-state HTML在1280/390px通过真实键盘切换禁用/只读、保草稿、表单序列化、恢复提交/pagehide及无水平溢出，截图复阅。严格TS5.9.3、两项文档检查和完整npm run check退出0；无新公开方法/类型字段，新增严格消费者例确认使用源属性、拒绝disabled option。文档/schema/skill/CHANGELOG/聚合产物同步。

旧skill全文归档docs/archives/SKILL-before-tag-input-native-state-2026-11-29.md，整理重复服务/版本/生命周期目录说明，保最小调用/真实边界与权威页面入口。首次Components未重建、包体861329/860707/860292超限均保日志；构建后通过，预算/exports/Terser与检查规则未放宽。最终860145/860160 packed、4049670 unpacked、130文件。21原文件/4新增的独立副本回退与SHA256、四交付物见verification/tag-input-native-state-2026-11-29/VERIFICATION.txt，工作目录保留1.3。

Core引擎前缀与其他78组件保持，Review0.18.1仍独立按需；79组件/44 API/87 load+30 optional、618 document/1057候选不变，不作提速承诺。B1/B4/B6与5.0整体仍部分完成，后续TagInput语义主题/文案组合及其他组件整改，发布verify未执行。

## 2026-11-29 追加：TagInput 1.4 语义主题 / 文本 labels / 显式 i18n

TagInput1.3.0→1.4.0：componentPresets.ui=semantic复用七语义角色，默认/legacy保旧色；组件求值前配置，之后html/局部/系统主题、setTheme角色更新无需重挂。候选在原包装继承主题，焦点/placeholder/禁用/只读/标签及候选使用角色；阴影固定，color-mix依浏览器，上限强调使用accent。CSS引擎前缀未改，无新运行依赖，Review0.18.1继续独立按需。

新增纯字符串TagInputLabels五字段input/suggestions/remove/count/countLimited；默认input回退源aria-label/placeholder，提供候选/删除可访问名称与有/无上限计数模板，按上下文替换{{label}}/{{tag}}/{{count}}/{{max}}，未知保留、不执行HTML。mount复制labels，update按字段合并并刷新placeholder/代理及候选/删除名称和计数，保草稿/选区/焦点/高亮，不发标签通知。非法对象/字段/类型/空白RangeError且不提交UI，input空字符串恢复回退。应用显式import/init i18n并on(change)用t结果update，卸载off再destroy；不自动导入、不翻译tags/suggestions业务值，已有反馈不追溯重译，下次拒绝用新三提示。

八项问题在1.3基线均false；四入口各27断言/8项true，主题24场景（四入口×default/legacy/semantic×layers开关）各9检查，验证明暗/局部/系统/setTheme/重要原子类覆盖和销毁。完整theme-i18n HTML在1280/390px通过真实键盘选择/语言及主题按钮、保草稿/源值、恢复提交/pagehide，无水平溢出，深色截图复阅。严格TS5.9.3、两项文档检查及完整npm run check最终退出0；原native-state27、keyboard36、lifecycle36断言四入口继续通过。文档/schema/默认值/限制/示例、项目skill、新TagInputLabels类型及消费者、CHANGELOG/聚合产物同步。

旧skill全文归档docs/archives/SKILL-before-tag-input-theme-labels-2026-11-29.md后合并重复能力/配置/生命周期目录与旧项目引用；保留高频最小例、真实边界与参考入口。合并Unreleased TagInput历史切片说明为当前能力条目。首次旧Components包、包体862226/860540/860255/860180超限、skill整理漏npm run check:core-performance完整命令均留日志并修复，未放宽预算/exports/Terser/检查。最终860157/860160 packed、4051966 unpacked、130文件。

22原文件/4新增的独立副本回退、SHA256和四交付物见verification/tag-input-theme-labels-2026-11-29/VERIFICATION.txt；工作目录保留1.4。Core引擎前缀及其他78组件保持，79组件/44 API/87 load+30 optional、618 document/1057候选不变，不作提速宣称。B1/B4/B6/5.0整体仍部分完成；下一步TagInput标签chip键盘/删除焦点及剩余组件整改。祖先fieldset动态状态/form.reset/value同步、共享浮层栈未扩展，发布verify未执行。

## 2026-11-29 追加：TagInput 1.5 标签键盘 / 删除及重绘焦点

TagInput1.4.0→1.5.0：代理起点无选区ArrowLeft进入末标签，标签删除按钮上Left/Right按DOM顺序，Home/End首末，末项Right/Escape回可用输入并关候选/保草稿；Tab保持原生按钮顺序，无新增roving tabindex/listbox标签状态。Delete/Backspace及原生Enter/Space删除同值所有项，焦点下一项→上一项→代理；输入空Backspace继续删末项并消费已处理默认行为。满额禁代理时仍可删标签，返回禁用代理的导航不消费；处理成功的chip Escape阻止冒泡，后续关闭代理Escape可到父级。

重绘捕获原聚焦按钮的值/重复出现序号，仅在自有按钮移除导致body焦点、源可编辑/根连接/原owner及源值仍有效时恢复；同值序号夹紧，否则按原索引就近，再回代理。不抢业务外部焦点；focus回调重挂/新操作淘汰旧尾部，原布尔false/null契约保持。源disabled/readOnly即时阻断，IME/229/修饰键/已取消键及普通文本编辑保原生；按钮focus-visible用accent轮廓。导航按DOM序，不计算换行视觉行或宣称完整屏幕阅读器/RTL认证。无新公开API/类型字段。

1.4基线8项false；四入口各39断言/8项true，覆盖原生键盘/指针、重复标签/重排/上限/只读/禁用、通知与业务焦点、focus重挂及Core清理。原theme-labels各27+主题24×9、native-state各27、keyboard/lifecycle各36继续通过。chip-keyboard完整HTML1280/390px实测导航/删除下一项/labels更新保焦点/删空回代理/继续提交/业务reset焦点/pagehide，无水平溢出，截图复阅。严格TS5.9.3、两项文档检查及完整npm run check最终退出0。文档/schema/限制/完整例、项目skill、严格消费者类型（拒绝虚构focusChip API）、CHANGELOG/聚合产物同步。

首次修改修复删空后focusin意外重开候选的问题；第一轮37断言完整check通过后，追加focusin内update探针复现4次有界重复，新增防护使恢复只触发1次回调，新update不嵌套恢复，38断言复测；首次38断言全链在DOM生成报告过期处中断，刷新报告/manifest后再完整复测，计数/额度未改。随后追加focusin把源值写回删除前值的探针，修复旧操作覆盖业务写入并继续发送通知的问题；39断言及最终全链通过。随后三入口通过而Components旧包失败，重建后四入口通过，日志保留。首次包体861824、重入防护后860225及源值守卫后860162超860160，归档原skill至docs/archives/SKILL-before-tag-input-chips-2026-11-29.md后合并重复配置/能力/旧组件契约目录，保高频最小例/当前契约/参考入口，文档守卫未削弱。最终860126/860160 packed、4055304 unpacked、130文件；预算/exports/Terser保持。23原文件/4新增独立副本回退与SHA256、四交付物见verification/tag-input-chips-2026-11-29/VERIFICATION.txt，工作目录保留1.5。

Core引擎前缀和其他78组件保持，Review0.18.1仍独立按需；79组件/44 API/87 load+30 optional、618 document/1057候选不变，不作提速宣称。B1/B4/B6/5.0整体仍部分完成；后续复核原生表单reset/value/fieldset与剩余组件，共享浮层栈未扩展。发布verify未执行。

## 2026-11-29 追加：TagInput 1.6 原生表单 / 源值采纳 / fieldset

TagInput1.5.0→1.6.0：新增稳定句柄refresh():boolean，按当前source.value初始规则delimiter拆分/始终trim/去重/截断，静默规范化，不validate/不发标签通知，普通显式刷新清草稿/反馈/候选并重绑原生状态观察；退休/被重入替代false。源input/change仅值异于当前序列化标签时采纳，自身事件不回环；嵌套业务源事件淘汰旧通知尾部。纯value属性赋值不轮询，需refresh或事件。

原生reset按当时source.form匹配，覆盖form属性/动态关联；下一任务等默认动作及同步取消结束，采纳当前真实源值。取消不动，前次有效reset不被后次取消抹去；较新一致API写入优先，默认动作覆盖较早reset监听器API则从实际源刷新，后续input新草稿保留。input/textarea及最新defaultValue、disabled字段/原生FormData均验证；source默认值与禁用属性不被组件改写。

有效禁用改用源:disabled，含祖先fieldset/嵌套及首legend豁免；复用现有观察器监听绑定祖先disabled，用户操作即时核状态，refresh/update重绑结构变化。不全局观察legend/节点移动、不自动搬包装；离屏form或reset监听器内重挂，新实例需在原生默认动作后mount/refresh。destroy/Core清理解除源事件/reset/pointer与观察器，取消全部待执行reset任务，旧任务不碰新owner。

基线8项false，四入口各36断言/8项true；原chip39、theme-labels27+24×9主题、native-state27、keyboard/lifecycle36四入口继续通过。完整native-form HTML1280/390px真实键盘/原生reset按钮验证源采纳、有效禁用、FormData排除/恢复及待执行reset卸载，无溢出，截图复阅。严格TS5.9.3、两项文档检查与最终完整npm run check退出0。文档/schema/默认及边界/完整例、项目skill、新refresh类型与消费者、CHANGELOG/聚合产物同步。

首次Components旧包失败后重建；示例id=reset遮蔽form.reset已改为native-reset；包体861645/860281超限日志保留，归档旧skill至docs/archives/SKILL-before-tag-input-form-2026-11-29.md后合并重复服务/能力目录与路由描述，保高频示例/接口边界/参考入口，未放宽预算/exports/Terser。完整check首次遇旧输入解析测试仅允许一个document监听；修改前额外保存原测试文件，更新为明确核pointerdown/reset各一且无额外监听，销毁仍全部清零。专项解析所有模式已通过，完整check重跑通过。

25原文件（初始24+未编辑前补存解析测试）/4新增独立副本回退、SHA256与四交付物见verification/tag-input-form-2026-11-29/VERIFICATION.txt，工作目录保留1.6。最终860155/860160 packed、4058114 unpacked、130文件。DOM策略仅TagInput document add/remove额度各1→2，说明动态表单关联所需reset捕获监听/销毁；79组件/44 API/87 load+30 optional，620 document/1063候选（原618/1057），不等同运行时数量或提速。

Core引擎前缀与其他78组件保持，Review0.18.1仍独立按需；B1/B4/B6/5.0整体仍部分完成。下一步Pagination等剩余组件生命周期核验；共享浮层/视觉行导航/更广原生约束代理另排，发布verify未执行。

## 2026-11-29 追加：Pagination 1.2 稳定句柄 / 自有视图与子控件生命周期

Pagination1.1.1→1.2.0：get/成功update复用原句柄，state复制pageSizes/labels/classes；真实容器/句柄识别、同ID替换与生成ID避冲突。显式再次mount仍重置默认/data/新options并退休旧实例，Core增强复用手动实例；旧Core清理捕获原句柄，不按ID销毁新owner。

归一/labels格式化、Select/NumberInput初始化及关闭清理、onChange同步重入时旧尾部退出。自有根/监听/孩子归属清理，首mount接管初始内容，后续update/destroy保业务兄弟与容器onclick；单个孩子清理异常仍继续释放其他孩子并抛出。用户输入即时核disabled/readOnly，跳页Enter阻止表单提交，IME/229/修饰/已取消键保原生。无新必需依赖；数值仍宽松转换，labels仍可信HTML，不等待异步回调，不承诺重绘保焦点/选区或提交后事务回滚；具体目标规则与null/异常见组件页。

基线八项false；Core/min/Full/Components各33断言、八项true。旧controls解析回归及16个语义主题组合通过，完整stable-lifecycle HTML1280/390px真实键盘核数据结果/稳定句柄/业务兄弟/重复mount重置/卸载/pagehide与无溢出，截图复阅。严格TS5.9.3、两项文档检查与最终完整npm run check退出0。组件页/schema/完整例、项目skill、精确import重载及全局类型/消费者、CHANGELOG/Full/Components/manifest同步。

首次旧Full行为、TS消费者误用未声明裸全局、包体863703/860756/860296超限均留记录；旧skill全文归档docs/archives/SKILL-before-pagination-lifecycle-2026-11-29.md，精简重复服务/配置/生命周期目录，保i18n组织/切换/动态/结构化及高频示例与参考入口。最终860031/860160 packed、4063456 unpacked、130文件；预算/exports/Terser策略和检查保持。20原文件/4新增独立副本回退、SHA256及四交付物见verification/pagination-lifecycle-2026-11-29/VERIFICATION.txt，工作目录保留1.2。

Core引擎前缀与其余78组件（含TagInput1.6）保持，Review0.18.1独立按需。79组件/44 DOM API/87 load+30 optional，622 document/1067候选（原620/1063）；Pagination getElementById额度1→2用于ID避冲突、新增createElement1用于自有根，其余额度未动；静态数量不等于运行时工作量或提速。B1/B4/B6及5.0整体仍部分完成；下一切片优先Pagination有限整数/边界、焦点与无障碍核验，再继续其他组件。开发切片未执行发布verify。


## 2026-11-30 追加：Pagination 1.3 数值、焦点与无障碍名称

分页配置有限数值截整并钳制，数字按钮设为 5–100 个，空跳页保留当前页。容量下拉补充当前选中值，updatePage 保留省略字段。重绘恢复可用的自有控件焦点，优先原控件，再试当前页与前后页。navigation/page/sizeControl/jumpControl 支持 labels 与 common.pagination.*，原生和增强表单控件共用。页码在窄屏可换行。

基线 8 项均复现。Core、压缩 Core、Full、Components 各通过 22 项交互和 33 项生命周期断言。严格类型、两项文档检查、16 个主题场景、1280/390px 示例和完整 npm run check 退出 0。包体积 860124 / 860160 bytes，130 文件。旧 skill 全文收入项目 archives。完整检查首轮发现依赖报告过期，已重建并通过。独立副本回滚核验及哈希详见 verification/pagination-interaction-2026-11-30/VERIFICATION.txt。B1/B4/B6 与 5.0 整体仍部分完成。


## 2026-11-30 追加：SiteLocaleSwitcher 1.1 实例归属与 i18n 组合

实例按真实宿主元素绑定。同 ID 的两个宿主可独立挂载和销毁，旧句柄退役后返回 null 或 false。保留激活时的按钮和键盘焦点，用 aria-current 标记当前语言，标题、备注与状态以纯文本呈现。有效语言选择发出 change，文档示例由应用显式联动 i18n.setLocale。组件页、项目 skill、类型和示例已同步。

1.0.1 基线复现 8 项问题。Core、压缩 Core、Full 按需入口和 Components 各通过 13 项断言并修复 8 项。1280/390px 文档示例、严格类型、两项文档检查及完整 npm run check 均通过。包体 859991 / 860160 bytes，130 文件。首轮 Components 仍为旧实现，重建后通过。包预算通过前归档了原 skill，并整理了重复参考说明。独立副本核验见 verification/site-locale-switcher-2026-11-30/VERIFICATION.txt。B4、B6 仍按组件逐批处理。


## 2026-11-30 追加：Copy 1.1 复制反馈与卸载

同一触发器的状态、事件、提示和复位计时由最新请求更新。每次调用保留独立结果。Core 卸载声明式触发器时清除监听、未结算反馈和自建提示区域，保留业务提供的区域及描述。兼容复制使用目标所属文档，并在焦点仍属于临时输入时恢复原焦点。组件页、类型、项目 skill 和本地化示例已同步。

1.0.0 基线复现 8 项问题。四入口各通过 13 项断言，两个尺寸的示例验证了键盘焦点、文案和卸载。Review Mode 的复制竞态和手动降级回归均通过。完整 npm run check 退出 0，包体 860128 / 860160 bytes，共 130 文件。原 skill 已归档，验证及回滚见 verification/copy-lifecycle-2026-11-30/VERIFICATION.txt。B4、B6 后续切片仍在清单中。


## 2026-12-01 追加：WorkspaceSwitcher 1.1 实例归属和键盘焦点

实例绑定真实宿主，旧句柄退役。state 和 change 的 current 与 items 均为快照。选择已有工作区时保留原按钮和焦点，用 aria-current 标记当前项，空串清空选择。条目标题和备注按纯文本显示。setItems 和 destroy 保留宿主上的业务兄弟节点。

1.0.1 基线复现 8 项问题。Core、压缩 Core、Full 按需入口与 Components 各通过 13 项断言。1280px 和 390px 文档示例验证键盘、状态更新、无横向溢出和卸载。严格类型、两项文档检查及完整 npm run check 退出 0。包体 860136 / 860160 字节，共 130 文件。原 skill 全文归档，组件页保留详细示例。独立副本回滚详见 verification/workspace-switcher-2026-12-01/VERIFICATION.txt。


## 2026-12-01 追加：DataFilterPresetBar 1.1 筛选快照与键盘切换

实例按宿主元素绑定。state() 与 change 的筛选条件均为深拷贝。数字 key 统一转成字符串，去重保留首项。activate('') 清空选择，未知 key 返回 null。键盘切换保留原按钮焦点，以 aria-pressed 反映选中状态。setPresets 只替换自有按钮。销毁保留已渲染内容并使旧句柄失效。

1.0.1 基线复现 8 项问题。Core、压缩 Core、Full 按需入口和 Components 各通过 13 项断言。1280px 与 390px 浏览器示例验证了列表筛选、键盘焦点、选中状态和卸载。组件文档、项目 skill、TypeScript 类型、完整 npm run check 均已核验。

README 的外部模板详细说明迁至 docs/external-html-templates.md。包体 859931 / 860160 字节，共 130 文件。验证和回滚记录见 verification/filter-preset-bar-2026-12-01/VERIFICATION.txt。


## 2026-12-02 追加：NotificationCenterPanel 1.1 通知状态与焦点

通知中心按宿主元素绑定实例。markRead 就地更新按钮，重复标记不再发送 change。prepend 保留现有卡片。labels.markRead 和 labels.read 支持本地化。状态和事件使用独立快照，setItems 只替换所属卡片，销毁保留静态内容并使旧句柄失效。

1.0.1 基线复现 8 项问题。Core、压缩 Core、Full 按需入口和 Components 各通过 14 项断言。1280px 与 390px 示例验证了中文文案、未读计数、键盘焦点和卸载。组件文档、项目 skill、TypeScript 类型和完整 npm run check 均已核验。

README 的容器查询与状态变体详例迁至 docs/runtime-guide.md。包体 859637 / 860160 字节，共 130 文件。验证和回滚记录见 verification/notification-center-2026-12-02/VERIFICATION.txt。


## 2026-12-02 追加：TaskInbox 1.1 任务状态与键盘焦点

任务收件箱按宿主元素绑定句柄。完成和稍后处理就地更新状态，保留焦点，重复操作保持静默。新增操作和状态文案配置。任务 ID 归一为字符串，重复 ID 保留首项。状态和事件返回独立快照，销毁使旧句柄失效。

1.0.1 基线复现 8 项问题。Core、压缩 Core、Full 按需入口和 Components 各通过 15 项断言。1280px 与 390px 示例验证了中文状态、完成计数、键盘焦点和卸载。组件文档、项目 skill、TypeScript 类型和完整 npm run check 均已核验。

README 的流体令牌、动画及表单示例移至 docs/fluid-design-tokens.md。包体 860012 / 860160 字节，共 130 个文件。验证和回滚记录见 verification/task-inbox-2026-12-02/VERIFICATION.txt。


## 2026-12-02 追加：RoleMemberAssigner 1.1 成员分配与键盘焦点

角色分配器按宿主元素绑定实例。切换角色或成员时复用原控件并保留焦点。labels.members、labels.assign 和 labels.remove 支持本地化。校验可操作的角色及成员，同时保留 assignments 中暂未展示的关系。状态和事件通过独立快照返回，销毁后旧句柄失效。

1.0.1 基线复现 8 项问题。Core、压缩 Core、Full 按需入口和 Components 各通过 14 项断言。1280px 与 390px 示例验证了中文按钮、分配计数、焦点和卸载。组件文档、项目 skill、TypeScript 类型和完整 npm run check 均通过。

README 的 CSS 迁移和 Node API 详例移至 docs/css-migration-and-node-api.md。包体 860129 / 860160 字节，共 130 个文件。验证和回滚记录见 verification/role-member-assigner-2026-12-02/VERIFICATION.txt。


## 2026-12-02 追加：QuickActionLauncher 1.1 搜索焦点与实例生命周期

搜索保留原输入框和光标，只更新结果区。动作内容按纯文本渲染，搜索与空结果文案可本地化。实例按宿主元素绑定，销毁后旧句柄失效。已配置的动作即使被筛选隐藏，仍可通过 execute 触发事件，由应用处理后续操作。

1.0.1 基线复现 8 项问题。Core、压缩 Core、Full 按需入口和 Components 各通过 14 项断言。390px 和 1280px 的示例验证了中文搜索、焦点和卸载。组件文档、项目 skill、TypeScript 类型和完整 npm run check 均通过。

README 的 SSR、Vite、PostCSS、配置和验收详例移至 docs/build-integrations.md。包体 859640 / 860160 字节，共 130 个文件。验证和回滚记录见 verification/quick-action-launcher-2026-12-02/VERIFICATION.txt。



## 2026-12-02 追加：RecentActivityFeed 1.1 增量插入与实例生命周期

按宿主元素绑定实例。prepend/append 保留已有卡片和焦点，setItems/clear 只处理组件卡片。销毁移除组件节点，退役旧句柄。自动 ID 避开已有条目，显式 ID 和 change 事件继续兼容。

1.0.1 基线复现 8 项问题。Core、压缩 Core、Full 按需入口和 Components 各通过 12 项断言。390px 与 1280px 示例核验了插入、清空、动态计数与卸载。组件文档、项目 skill、TypeScript 和完整 npm run check 均已核验。

README 的预取与性能测试详例迁移至 docs/runtime-guide.md。包体 860066 / 860160 字节，共 130 个文件。验证和回滚记录见 verification/recent-activity-feed-2026-12-02/VERIFICATION.txt。


## 2026-12-03 追加：ReviewQueuePanel 1.1 审核状态与焦点

审核状态就地更新，保留按钮和键盘焦点。实例按宿主绑定，处理数字 ID，支持配置按钮和状态文案。清理只移除组件卡片和监听，退役句柄返回 null。现有 change 事件和逻辑选中继续可用。

1.0.1 基线复现 8 项问题。Core、压缩 Core、Full 按需入口和 Components 各通过 11 项断言。390px 和 1280px 示例通过 Enter 审核、中文状态和卸载验证。组件文档、项目 skill、TypeScript 和完整回归通过。

README 中的动态编译和类诊断详例迁入运行时指南。包体 859048 / 860160 字节，共 130 个文件。验证和回滚见 verification/review-queue-panel-2026-12-03/VERIFICATION.txt。


## 2026-12-03 追加：AssetFolderTree 1.1 目录展开与键盘焦点

素材目录树新增独立展开按钮，支持文案配置和 aria-expanded。activate 自动展开选中项的祖先，折叠时把后代焦点移回展开按钮。setItems 按稳定 ID 保留有效状态。实例按宿主绑定，销毁清理组件节点并退役句柄。

1.0.1 基线复现 10 项问题。Core、压缩 Core、Full 按需入口和 Components 各通过 13 项断言。390px 与 1280px 示例验证了键盘展开、状态反馈、焦点和卸载。组件文档、项目 skill、TypeScript 与完整回归通过。

README 中的运行指标、暗色映射和 Shadow DOM 详例迁至运行时指南。包体 860107 / 860160 字节，共 130 个文件。验证与回滚见 verification/asset-folder-tree-2026-12-03/VERIFICATION.txt。


## 2026-12-03 追加：AuditTimeline 1.1 增量插入与生命周期

审计时间线按宿主绑定实例。prepend 只插入新卡片并保留焦点。自动 ID 避开显式 ID。setItems 更新自有卡片。销毁使旧句柄失效并保留已显示的记录，重新挂载替换旧卡片。

1.0.1 基线复现 8 项问题。Core、压缩 Core、Full 按需入口和 Components 各通过 12 项断言。390px 与 1280px 示例验证了插入、计数更新、原卡片保留和卸载。组件文档、项目 skill、TypeScript 与完整回归通过。

README 中的主题配置、浏览器部署与 Data 详例迁至运行时指南。包体 860026 / 860160 字节，共 130 个文件。验证与回滚见 verification/audit-timeline-2026-12-03/VERIFICATION.txt。


## 2026-12-03 追加：DashboardStats 1.1 按键更新指标与生命周期

仪表盘指标按宿主绑定实例。setItems 按 key 复用卡片，重排保留焦点，变化量为 0 时正常显示。销毁退役句柄并保留静态卡片，重新挂载替换旧卡片。

1.0.1 基线复现 8 项问题。Core、压缩 Core、Full 按需入口和 Components 各通过 11 项断言。390px 与 1280px 示例验证了指标更新、原卡片保留和卸载。组件文档、项目 skill、TypeScript 与完整回归通过。

README 中的扩展的构建、CLI、任意值与 Review Mode 说明迁至构建集成指南。包体 860086 / 860160 字节，共 130 个文件。验证与回滚见 verification/dashboard-stats-2026-12-03/VERIFICATION.txt。


## 2026-12-04 追加：NavigationBuilder 1.1 编辑焦点与生命周期

导航构建器按宿主绑定实例。新增、排序和 setItems 复用已有输入框，保留焦点和未变字段的光标。删除焦点所在行时切到相邻行或添加按钮。支持 labels 本地化。销毁使旧句柄失效并释放组件监听。

1.0.1 基线复现 8 项问题。Core、压缩 Core、Full 按需入口和 Components 各通过 11 项断言。390px 与 1280px 示例验证了菜单编辑、排序、焦点保留和卸载。组件文档、项目 skill、TypeScript 与完整回归通过。

较早的未发布变更移入归档，README 中的高频组件与 Favicon 集成详例移至构建集成指南。包体 860058 / 860160 字节，共 130 个文件。验证与回滚见 verification/navigation-builder-2026-12-04/VERIFICATION.txt。


## 2026-12-04 追加：CommentThread 1.1 增量回复与表单接入

评论线程按宿主绑定实例。回复与顶层评论增量插入，保留已有卡片和焦点。replyMode:request 允许应用接管表单，labels.reply 配置按钮。销毁使旧句柄失效并释放监听。

1.0.1 基线复现 8 项问题。Core、压缩 Core、Full 按需入口和 Components 各通过 12 项断言。390px 与 1280px 示例验证了键盘打开表单、提交回复、焦点恢复和卸载。组件文档、项目 skill、TypeScript 与完整回归通过。

README 精简为安装、快速上手与文档入口。导入器、Review Mode 和运行时元数据详例移至构建集成指南。包体 860060 / 860160 字节，共 130 个文件。验证与回滚见 verification/comment-thread-2026-12-04/VERIFICATION.txt。


## 2026-12-04 追加：ApprovalFlow 1.1 审批状态与焦点

审批流按宿主绑定实例。通过和驳回就地更新徽标并保留按钮焦点。数字 ID 可直接用于审批，当前步骤带 aria-current，按钮和状态文案可通过 labels 配置。销毁使旧句柄失效并保留已显示步骤。

1.0.1 基线复现 8 项问题。Core、压缩 Core、Full 按需入口和 Components 各通过 12 项断言。390px 与 1280px 示例验证了键盘通过、下一步状态、焦点保留和卸载。组件文档、项目 skill、TypeScript 与完整回归通过。

为满足包体上限，README 精简了重复的构建入口，项目 skill 中的组件更新索引迁至构建集成指南。包体 860153 / 860160 字节，共 130 个文件。验证与回滚见 verification/approval-flow-2026-12-04/VERIFICATION.txt。


## 2026-12-04 追加：G2 检查分组

完整 npm run check 按原顺序执行 131 条命令。可使用 npm run check -- --list 查看五组，或用 npm run check -- dom-resolver 等命令单独执行。测试确认参数、退出码与失败即停行为。

基线与分组后的完整回归退出 0。文档检查与包体检查通过，包体 859432 / 860160 字节，共 130 个文件。[验证与回滚](../../verification/check-groups-2026-12-04/VERIFICATION.txt)。

## 2026-12-06 追加：G1、G3、G4 收尾

G1 服务脚手架已通过隔离样例的自动登记、重名保护、重复运行、聚合产物、manifest、文档和包元数据检查。UI 骨架和发布 CLI 仍列待办。G3 从 package.json 同步正式 Skill 版本并检测漂移及活动目录副本，旧云副本路径当前不存在，继续随 A1 跟踪。G4 为 28 项整改和 2 项 Review Mode 后续工作补齐验收条件。

A2 核对通过 Core/min/Full 的现有分发契约及导入器、聚合产物检查。用锁定的 Terser 5.44.0 重建压缩 Core 得到 169535 字节，工作区产物为 169738 字节。移除注释后，两份压缩代码逐字相同。独立副本和当前入口的分发契约均通过。保留历史版本的公开入口。

完整 npm run check 退出 0。包体 859534 / 860160 字节，共 130 个文件。[待办](2026-12-06-remediation-backlog.md) · [验证及回滚](../../verification/remediation-closeout-2026-12-06/VERIFICATION.txt)

## 2026-12-06 追加：G1 UI 组件脚手架

脚手架新增 --ui，生成 UI 源码、类型、文档、登记项和浏览器测试。示例通过按需导入加载 DOM，支持声明式和命令式挂载，销毁只移除组件自身节点。测试使用隔离副本重建 importer、Core 和组件包。

Core、压缩 Core 和 Full 均通过实测，组件文档、依赖与 DOM 策略、包清单和完整 npm run check 均通过。包体 859556 / 860160 字节，共 130 个文件。[验证与回滚](../../verification/ui-scaffold-2026-12-06/VERIFICATION.txt)。

## 2026-12-06 追加：G1 npm 脚手架

新增独立 `jquan-gen` 0.1.0 包。在 JquanUI 源码根目录运行 `jquan-gen component NAME [--ui] [--write]`。仓库脚本沿用原命令和 CommonJS 导出，两者共用生成器。默认预览服务骨架。CLI 经离线打包与安装，验证了预览零写入、重名保护、两种模板登记及 Core/min/Full 的 UI 浏览器回归。运行时包体维持 130 个文件，本轮为 859623 / 860160 字节。npm 公开发布待安排。[验证记录](../../verification/gen-cli-2026-12-06/VERIFICATION.txt)。
