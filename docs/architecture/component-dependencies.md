# 组件依赖契约

E1 当前切片，日期 2026-11-18；Core 4.72.0、Review Mode 0.18.1。

## 三种关系与方向

所有边均为 **消费者 → 依赖**。完整组件清单来自 `dist/components/components.manifest.json`，它没有 `requires` 字段；插件安装前置读取组件实际注册对象的 `requires`。完整登记见 [Markdown 矩阵](../component-deps.md)，行号证据和传递加载闭包见 [JSON 矩阵](../component-deps.json)。

| 字段 | 权威输入 | 行为 |
|---|---|---|
| requiredPlugins | 注册对象的 name / requires | Core.use 要求依赖插件先安装；名称与组件文件名分开记录 |
| load | requires + config 的 operational + 真实 preset 引用 | JquanUI.import 先递归加载依赖，再执行/安装消费者；同一层可并行，不承诺兄弟依赖的完成顺序 |
| optional | 真实静态 API 引用，与 config 的 optional 白名单逐项对账 | 调用时的可选生态协作，不自动下载或安装 |

例如 Drawer → Modal → OverlayManager 是加载关系；Review → Copy 自动加载，而 Review → Carousel/Popover/Select/Tabs 只表示对业务已挂载实例的适配。Table 自动加载 Pagination/uiPreset，Permission 由业务根据需求加载。普通 script 标签的手动安装顺序仍由页面负责；Full/Components 包含文件不等于安装全部插件。

当前有82组件、87条load边、42条optional边。累计40消费者接入DOM：35条operational，NumberInput/Select/Pagination/Router/AppShell五条optional；requires及原生回退保持。第十批Router/AppShell复用query，不自动下载DOM，Full清单保持。AppShell的Router/Permission仍可选，路由壳层应先显式加载Router。原最大解析组已接完，其他原组余5个；SchemaForm仍需先安装FormValidator。名单/证据见DOM边界及生成矩阵；load/requires无环，聚合闭包完整，函数运行时读取不要求聚合源码顺序。filePreview 只在预览 Markdown 时请求 mdViewer。Review、mdBlocks、videoBg、filePreview 仅按需，Data 独立。videoBg 可复用已加载的 domApi，单独导入不下载播放器。

## 调用时导入

例如 mdViewer.mountToc 首次调用时导入 contentOutlinePanel。只使用 tocSelector 时不会发起此请求。mdViewer 1.4 仅在 blocks 为 true 时导入 mdBlocks。config/component-dependencies.json 的 lazyImports 按消费者列出这些 optional 目标。检查器逐项对照源码中显式 import 的静态目标，未登记、重复、已删除或已加入 load 的目标均会报错。静态检查只确认目标，何时加载由浏览器回归验证。

## 白名单与生成

`config/component-dependencies.json` 的 schemaVersion 为 1；operational 保留旧 importer 的六组兼容配置，optional 为每个组件列出已核对的可选引用。不是按旧文件的 requires=[] 就宣称零依赖，也不把可选 API 全部升级为强制加载。

operational 具体裁决：Modal/Popover/Select 兼容项指向 OverlayManager（当前也在 requires 中声明）；Table 的分页、CRUD 的弹窗/校验/表格/HTTP、Storage 的三个驱动保留原加载策略。preset 来自真实 registry 引用。新可选边须核对调用条件和缺失时行为后人工修改白名单；生成命令不会自动批准新依赖。白名单中未被源码使用的 optional 项同样报错。

```sh
npm run check:component-deps
# 人工确认源码与 config 后更新两份矩阵
npm run build:component-deps
```

| 命令/参数 | 默认行为 | 结果与退出状态 |
|---|---|---|
| check:component-deps | 只读核对 + 故障注入 | 成功 0；不一致、缺文件、非法输入非零 |
| node scripts/check-component-deps.cjs | 只读核对 | 同上，打印组件/边/目录/聚合入口数量 |
| --write / build:component-deps | 校验源码、白名单、三入口目录后写 docs/component-deps.json 与 docs/component-deps.md | 成功 0；先验失败不更新矩阵，不生成 runtime |
| build-component-import.cjs [--check] | 与矩阵共用 scripts/lib/component-deps.cjs | 无参数沿用生成 Core 内 importer 的旧行为；--check 只读。保留原有组件与依赖顺序 |

工具仅依赖 Node、本地项目文件和锁定 Acorn 8.19.0 开发依赖；不运行浏览器、不安装业务组件，无需要销毁的句柄。生成矩阵应先核对 runtime 目录；若目录确需变更，先按现有构建流程生成并验证 Core/min/Full，再生成矩阵。不要用旧源码覆盖当前产物。E1 初次交付保留运行时字节；后续 B1 按消费者新增 operational 关系并重新生成三入口目录与聚合包，Core 引擎本身保持不变。


<a id="component-reuse"></a>
## 组件复用登记

在源码根目录完成 `npm ci` 后，运行 `node scripts/check-component-reuse.cjs`。快检自动执行同一项检查。通过时退出 `0`，登记与源码不一致时退出 `1`。`--write` 更新 [登记报告](../component-reuse.md)，`--target` 同时检查 80% 的覆盖目标。

首批选择 CRUD、Table、Pagination、SchemaForm、FilterBuilder、QueryToolbar、MediaPicker 和 RelationPicker。每个消费者的每种控件职责计一次，重复行和实例共用一条登记。覆盖率为已复用项除以已复用项与候选项之和。

- 已复用项同时校验 E1 的直接依赖边、组件 API 引用与挂载或打开调用。可选增强在加载提供方时计为复用，登记保留原生回退。
- 候选项已有可评估的框架组件。登记注明接入前要核对的值、事件或生命周期。
- 原生控件满足当前需求时独立登记理由。布局、按钮和组件自身业务视图沿用语义 HTML，DOM、HTTP、FormValidator 等服务协作在 E1 矩阵追踪。

修改 `config/component-reuse.json` 时还要核对调用条件和控件职责。检查使用 Acorn token 匹配登记的源码片段并生成行号，运行时行为由各组件回归验证。当前覆盖率仅适用于登记的八个组件。新增审计范围时同步补齐各组件候选项。工具只读取本地文件，`--write` 仅更新登记报告。

## 检查范围与限制

AST 检查覆盖当前注册对象、局部 registry 别名、静态点/方括号/解构引用以及静态 JquanUI.import 调用，忽略注释和字符串中的示例。DOM API 等本地浏览器调用不算组件依赖。未知 registry 字段、动态键和不支持的元数据形式报错，不能靠静默漏记通过；复杂运行时反射、eval 和经外部函数间接访问不属于完整静态调用图，新增此类代码需扩展分析器和测试。注册别名重名遮蔽不受支持。

requires/load 必须是有向无环图，检测自环和多节点环；optional 是协作白名单，不机械禁止所有可选引用形成的环，也不把本清单建议的 L0–L3 编号当作未经验证的框架层级。重复插件身份、未知依赖、manifest 文件漂移、聚合遗漏 load 依赖、Review 被纳入聚合、三入口目录漂移、过时矩阵均失败。Core/min/Full 的目录从实际 AST 读取，支持压缩后的变量名。

故障注入在独立临时目录运行后清理，覆盖遗漏引用、registry 拼写/动态访问、依赖环、未知/重复依赖、目录与聚合漂移、过时产物；同时验证注释/字符串不制造依赖，以及 Review/Table 的可选协作不扩大加载闭包。现有 importer 回归继续验证实际按需加载、安装顺序、并发去重、重试和浏览器行为。

本轮没有改组件公开 API，不新增类型声明。开发者工具已同步本页、content/build-toolchain.js 和项目 skill。完整 check 接入依赖检查和契约回归；相关回归还包括 node scripts/check-component-import.cjs、node scripts/check-component-import-browser.cjs、check:bundles、check:docs 与 check:component-docs。

复用提示词：

```text
修改 JquanUI 组件依赖前先读 docs/component-deps.md 和本契约。解释消费者→依赖的方向，区分 requires、自动 load 与 optional；核对配置白名单和源码调用条件，保留 Review 按需及 Data 独立。同步 config、生成矩阵、开发者文档和 skill，运行依赖检查、importer 行为回归及文档检查，核对三入口实际目录。
```

本切片原始哈希、基线漏检、修改/隔离回退和命令记录见 [VERIFICATION.txt](../../verification/component-deps-2026-11-17/VERIFICATION.txt)。


2026-11-19 第十一批：当前79组件、87 load/30 optional；45个原登记目标解析消费者已接入（35自动前置、10可选）。新增mdViewer/table/upload/crud/dateTimePicker的optional→dom，既有运行依赖/requires/Full清单保持。DateTimePicker补独立文档后开发者文档为80模块（含独立Data等非组件页面），不应与79注册组件直接等同；MD的第三方CDN并非本地组件依赖边。
