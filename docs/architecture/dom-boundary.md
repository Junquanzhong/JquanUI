# DOM 服务边界与 B1 核验

日期：2026-11-19。当前 DOM 1.3.0、Core 4.72.0；已完成公开面核验与十一批共45个原登记解析消费者接入。

## 裁决与当前公开面

B1 关于“存在重复目标解析”的判断成立；“把所有原生 DOM 调用替换成 dom.js、以零命中为完成标准”修订为按实际语义分片迁移。当前服务有 44 个 API，没有附件建议的 qs/qsa/frag/cls/raf；现有名称为 query/queryAll/create/build 等。完整清单见 [生成报告](../dom-boundary.md)，参数、返回与最小用法见 content/components/dom.js。

```html
<script src="./dist/core/JquanUI@Core.js"></script>
<script type="module">
  const dom = await JquanUI.import('dom');
  const button = dom.query('[data-action]');
  const handler = () => dom.toggleClass(button, 'bg-primary/10');
  dom.on(button, 'click', handler);
  window.addEventListener('pagehide', () => dom.off(button, 'click', handler), { once: true });
</script>
```

import 默认安装；组件没有兄弟依赖，脚本注册后也暴露 JquanUIComponents.domApi 与 JquanDOM。加载阶段定义函数与注册对象，不扫描页面、不安装全局观察器；不要把源码字节数等同于初始化耗时。显式调用的 observer 需 disconnect，事件用原节点/函数/capture 调用 off；Dom 没有整体 destroy 自动收集业务资源。静态布局继续使用原子类。

| 领域 | 当前行为 | 迁移条件 |
|---|---|---|
| 查询 | queryAll 返回数组，root 未命中回退 document；非法选择器沿用原生异常 | 保留查询作用域、返回容器类型、异常/id 回退策略 |
| resolveElement | falsy 返回 null；字符串在当前 document 查询；nodeType===1 原样返回，含跨 realm/结构化输入；非法选择器直接抛出 | 单目标，不接受 root 参数，不做 root/id 回退，不挂载、不持有实例 |
| 目标 | 当前 realm 的 Node、Element、DocumentFragment 或 document；Window 不是 Node | Window、跨文档和其他 EventTarget 不机械改为 on |
| on/off | 返回原 handler；不返回 cleanup 闭包 | 保留绑定时节点快照、handler、capture，明确卸载所有权 |
| once | 集合内首次触发会解绑所有目标/事件 | 不与各 EventTarget 的原生 once:true 混同 |
| delegate | 只处理首个根节点，使用 event.target.closest 和包含关系 | 核对目标类型、Shadow DOM/多根与匹配边界 |
| debounce/throttle | 返回函数，当前没有 cancel/flush | 依赖 clearTimeout/generation 的销毁逻辑先保留 |
| 表单/模板 | formValidator 接受业务 id 并处理非法选择器；模板支持多节点片段 | 不把有意扩展的输入域压成单节点 query/build |

受控 Node EventTarget 夹具加载实际 dom.js 得到：window on 返回 null、queryAll 为 Array、缺失 root 回退 document、集合 once 计数 1 而原生 per-target once 计数 2、debounce.cancel 为 undefined。它证明这些输入域与生命周期差异，不是浏览器性能测试，原始命令见本轮验证记录。

## 真实计数与复用候选

从 manifest 的 79 个独立组件读取 AST，不扫描聚合包或同步副本。当前可静态识别 612 个 document 接收者调用，候选方法调用共 1033 个；新增一处属于 DOM 共享解析入口。三十六个消费者仍保留旧 script 的本地回退，因此不宣称原生代码数量下降。候选含 Window、作用域节点与其他 EventTarget，不能当作重复逻辑数量或实际执行次数。与附件的 576 不同，扫描口径、别名与方法集合均不同。JSON 保存文件、行列、表达式和方法，便于人工复查。

最初目标解析/toArray 形成 4 组相同 AST 候选，最大组覆盖 34 个组件。现已接入全部 34 个，保留兼容分支的助手单独成组；其余原解析组仍待语义核对；相同 AST 候选不等同于可无条件互换。dom.toArray 和 formValidator.toArray 的函数体不同，后者保留一般业务值，前者识别节点集合，不归为等价重复。

DOM 1.3 新增 resolveElement，RecentActivityFeed / QuickActionLauncher / SiteLocaleSwitcher / ReviewQueuePanel / AssetFolderTree 1.0.1 优先调用它。JquanUI.import 的 operational 配置先加载/安装 DOM；既有手动 script 没加载 DOM、旧 DOM 没有新方法时，原解析分支保持可用，后续加载 DOM 后自动使用新入口。组件 requires 保持原值，避免旧手动 use 接法因新增前置而失效。

第二批 TaskInbox / NotificationCenterPanel / WorkspaceSwitcher / DataFilterPresetBar / RoleMemberAssigner 1.0.1 接入同一路径。`npm run check:dom-workflow` 运行第二批专项（也已接入完整 check），覆盖四入口及按需/手动/旧 DOM/晚到 DOM、任务完成/稍后处理、通知已读、工作区与预设切换、角色/成员分配、状态事件、更新/销毁/重挂与跨文档。组件文档第三个示例提供完整按需生命周期；参数化 mount 根节点不带 jq 属性。销毁释放监听和标记、保留已渲染内容，原状态和事件契约不变。工具依赖/退出状态/资源清理与首批一致；`--batch workflow --snapshot baseline|rollback-copy` 仅用于本轮证据。见 [第二批验证](../../verification/dom-resolver-workflow-2026-11-18/VERIFICATION.txt)。

第三批 ContentOutlinePanel / MediaLibraryPanel / RevisionCompare / PublishScheduler / KanbanBoard 1.0.1 使用同样的解析与兼容策略，未扩展 DOM API。`npm run check:dom-content` 已接入完整 check，覆盖四入口及四种接法、大纲切换/空列表、媒体搜索与选择/清空、逐行差异和文本保留、调度输入/payload/应用与清空、看板相邻列移动及边界、更新/事件/销毁/重挂/跨文档。RevisionCompare 没有自有事件监听；其他组件按原监听类型清理。PublishScheduler 只维护表单并发送 payload；KanbanBoard 仍使用按钮/API 相邻列移动。类型不变；第三个文档示例展示 import/mount/pagehide 生命周期。`--batch content --snapshot baseline|rollback-copy` 使用本轮独立快照，其余依赖/退出状态/资源关闭同上；见 [第三批验证](../../verification/dom-resolver-content-2026-11-18/VERIFICATION.txt)。

第四批 ApprovalFlow / CommentThread / NavigationBuilder / DashboardStats / AuditTimeline 1.0.1 接入同一路径。`npm run check:dom-collaboration`（完整 check 已含）验证四入口/四种接法、审批通过/拒绝/推进与缺失步骤、嵌套回复/字面文本/追加、导航编辑/相邻排序/边界/增删、统计趋势/零值/空数据、审计元信息/前插，以及事件、状态快照、监听清理/销毁后控件无效/重挂/跨文档。统计和审计不持有 DOM 监听，其他组件按原 click/input 类型释放。内置审批不做身份/权限验证，评论按钮仍追加固定演示回复，导航仍为平铺列表；业务通过原方法回填。五页第三个示例提供 import/mount/pagehide。`--batch collaboration --snapshot baseline|rollback-copy` 仅供本轮快照，退出状态、Node/Chromium 依赖、浏览器/服务器清理同上；见 [第四批验证](../../verification/dom-resolver-collaboration-2026-11-18/VERIFICATION.txt)。

完整示例为 examples/dom-resolver.html；类型从 jquanui/components/dom 导出 DomApi，import('dom'/'dom.js')、JquanDOM 与 window.JquanUIComponents.domApi 均有类型。resolveElement 使用 nodeType 兼容结构化对象，并非 Element 类型校验或净化工具；mount 仍需真正可操作的元素。Core/min/Full 只更新导入目录，组件解析保持在 DOM，Review 继续仅按需。

`npm run check:dom-resolver` 在真实 Chromium 验证 Core/min/Full/Components、按需/手动/旧 DOM/晚到 DOM，以及选择器错误、非元素、结构化/跨文档节点、五组件挂载/更新/销毁、监听清理和重挂；1280/390px 示例验证无预加载、取消、销毁/重载和离页清理。成功 0，失败非零；需 Node 和 Chromium（JQUAN_BROWSER 可指定），浏览器及本地服务在完成后关闭。snapshot 参数只用于本轮基线/回退证据。类型用 `npm exec --yes --package typescript@5.9.3 -- tsc --strict --noEmit --target ES2020 --module node16 --moduleResolution node16 --lib ES2020,DOM,DOM.Iterable scripts/dom-resolver-types.ts` 核对根/DOM/Core 包出口，不新增 runtime 依赖。证据见 [首批解析复用](../../verification/dom-resolver-2026-11-18/VERIFICATION.txt)。

第五批 PermissionMatrix / CollectionFieldDesigner / RecordMetaPanel / BatchActions / QueryToolbar 1.0.1 接入同一路径。`npm run check:dom-admin`（完整 check 已含）验证四入口、自动 import/手动 script/旧 DOM/晚到 DOM；覆盖矩阵单元/行/列/全选/替换、字段输入/排序/边界/增删、记录区块和动作、批量阈值与 execute 元数据、查询输入/零值/筛选/排序/apply/reset，以及事件快照、监听清理、销毁后控件无效、重挂和跨文档。矩阵不是鉴权服务，批量 confirm/confirmed 只为配置元数据，组件不自动确认或执行请求；字段设计器不做数据库迁移，查询/记录仅发事件，由业务层处理。五页补齐参数缺省、限制与 import/mount/pagehide 闭环。`--batch admin --snapshot baseline|rollback-copy` 仅供本轮快照；Node/Chromium 依赖、退出状态及浏览器/服务器清理同上；见 [第五批验证](../../verification/dom-resolver-admin-2026-11-18/VERIFICATION.txt)。

第六批 FilterBuilder / Tree / SchemaForm / MediaPicker / RelationPicker 1.0.1 接入同一路径，SchemaForm 的 formValidator required 前置保留。`npm run check:dom-selection` 已接入完整 check；专项支持异步探针，手动接法先安装必要的 FormValidator。覆盖筛选逻辑/规则/字段重置、树展开/选择/勾选级联/增删改、Picker 单多选/搜索/媒体类型与视图/失配键、表单值类型/更新/重置/替换结构/必填校验，以及状态事件、监听释放/重挂/跨文档。

本批同时修复 SchemaForm 的 B4 生命周期切片：render 前解绑旧表单三个事件，再绑定新表单；显式挂载生成校验规则后才 enhance，避免空规则自动挂载；提交消费 FormValidator 的单次校验结果，保留 onValidate/onSuccess/onError，默认只发 submit 事件，不调用原生提交。替换/销毁退休旧校验器，忽略过期提交。探针验证每次原生提交只有一次校验、自定义回调保留，旧表单与异步结果不影响新表单；B4 整体仍待其他消费者核对。Picker 的 open/close 仅发事件，values 返回匹配项引用；Filter queryPreview 不作 SQL 执行。五页同步最小闭环、参数缺省、返回与限制。`--batch selection --snapshot baseline|rollback-copy` 使用本轮快照；原始版本的监听/规则/原生提交问题如实保留，依赖/退出状态/清理同上。见 [第六批验证](../../verification/dom-resolver-selection-2026-11-18/VERIFICATION.txt)。

## 增长检查与维护

`config/dom-boundary.json` 为每个组件登记原生 document 方法调用上限及保留理由，并登记现有公开 API。服务实现、跨文档、图标 head、模板、翻译、表单、Review 与浮层分别说明用途；其他内部渲染/目标解析先保留已审基线，后续逐条迁移。上限不是零调用要求，也不代表所有基线调用均为最佳实现。

```sh
npm run check:dom-boundary
npm run build:dom-boundary
```

| 入口/参数 | 用途、返回/状态 |
|---|---|
| check:dom-boundary | 只读核对 API、组件集合、理由、document 方法上限及报告，然后运行 16 项故障注入；成功 0，失败非零 |
| node scripts/check-dom-boundary.cjs | 同上，仅检查，不运行故障注入 |
| --write / build:dom-boundary | 先验证已批准上限，再只写 docs/dom-boundary.json/md；不改配置、runtime 或组件依赖 |

依赖 Node、本地文件与已锁定 Acorn；无浏览器全局、持久服务或待销毁句柄。完整 check 已接入检查和故障回归。新增原生调用要人工评估复用入口和生命周期后调整配置理由/上限；生成命令不自动批准。减少原生调用允许通过预算，再生成报告，适时同步收紧上限。

静态检查识别 document、window/global/globalThis.document、ownerDocument/contentDocument 与局部初始化别名，支持点写法、静态方括号和可选链；动态 document 方法键报错。它不做完整类型、控制流或反射分析：别名分配/遮蔽、通过参数或外部函数传递的 document 可能需要人工补核。`scoped-or-other` 只作候选登记，不推断为某个组件职责违规；Window 和 AbortSignal 的监听继续由原生命周期管理。新增代码使用复杂别名时应扩展分析器与回归。

故障注入覆盖原生调用增长、别名/方括号/可选链、动态键、API 漂移、缺失配置、非法预算/理由和过时报告；控制项验证注释/字符串不制造调用、减少调用可通过、其他 EventTarget 不触发 document 预算，以及两个 toArray 不被误判等价。基线原始哈希、旧闸门漏检与独立回退见 [验证记录](../../verification/dom-boundary-2026-11-18/VERIFICATION.txt)。

复用提示词：

```text
先读 DOM 公开 API、docs/dom-boundary.md/json 和本页。按源码证据比较输入域、返回值、异常、文档归属和销毁语义，再复用或演进 dom；同步依赖矩阵、组件文档与 skill，运行 DOM 边界、相关组件行为回归和文档检查。区分原生候选调用数量与已经验证的重复逻辑。
```

第七批 watermark/export/video/audio 1.0.1 接入相同解析路径，新增四条 operational→dom、requires 保持。原最大 34 组件组完成，B1 整体仍部分完成。`npm run check:dom-output` 已接入完整 check，支持 `--batch output --snapshot baseline|rollback-copy` 独立快照；基线与修改覆盖水印层生成/转义/更新/定位恢复/运行时 id 销毁，CSV/JSON/TXT/表格与 JSON script/下载 BOM/URL 回收，以及媒体控件、状态格式、事件/监听释放/重挂/跨文档。四页补齐参数、返回、限制和第三个 import 生命周期示例，skill 同步。

下载测试截获 Blob URL、a.click 与 1200ms 定时器，验证 Blob 内容和回收，未验证操作系统保存。媒体测试在真实 DOM/媒体节点上控制播放、加载与媒体状态边界，验证组件事件/控件/清理，不验证真实解码、自动播放、全屏或画中画。媒体 destroy 不暂停或清空 src；水印重复挂载不保证句柄引用相等，旧句柄按 id 访问实例，缺失数值属性转零后钳制。保留这些原行为，未把 B4 整体标记完成。依赖/退出状态/资源关闭同前批，见 [第七批验证](../../verification/dom-resolver-output-2026-11-18/VERIFICATION.txt)。

第八批 TagInput/NumberInput 1.0.1 复用现有 dom.query，仅替换字符串的选择器查询分支；保留裸 id 回退及直接输入的当前 realm HTMLElement 检查，未扩展 DOM API。原余 11 消费者已接入 2 个，剩余 appShell/mdViewer/pagination/router/table/upload/crud、select、dateTimePicker 九个。累计 36 消费者：35 operational→dom，NumberInput→dom 为 optional，避免把 DOM 实现加进 Full 精选清单；单独 import NumberInput 不下载 DOM，显式 import dom 或其他消费者前置后开始复用。requires 不变；生成图为 87 load / 21 optional。

本批 B4 NumberInput：重复 pointerdown 取消旧按住任务，pointerup/cancel/destroy 释放定时器与文档监听，异步任务核对实例身份；commitOnInput 不再递归派发 input，API 仍保留一次 input/change/回调；更新后的步长与输入选项立即用于键盘和指针。`npm run check:dom-input` 已接入完整 check，四入口/四种接法覆盖源元素恢复、原生/自定义事件、标签校验/建议/键盘/静默批量、数字精度/范围/步进和生命周期；同 realm 限制及非法选择器传播都有反例。定时器与 input 递归边界受控，不是原生长按耗时或性能测试。两页文档/skill 同步，基线缺陷及独立回退见 [第八批验证](../../verification/dom-resolver-input-2026-11-18/VERIFICATION.txt)。

第九批 Select 1.5.1/Pagination 1.1.1 接入 dom.query；保持 CSS 查询→裸 id 回退、非法/空选择器抛错、当前 realm HTMLElement 以及 Select 原生 select 限制。两条 DOM 边均为 optional：按需导入不下载 DOM，显式加载后复用，Full 精选清单不变。累计38消费者（35自动前置、3可选），87 load /23 optional 边；原其他解析组余 appShell/mdViewer/router/table/upload/crud/dateTimePicker 七个。原生计数仍612/1033，不代表渲染性能结论。

本批 B4 Pagination：destroy 先退休父实例，再销毁增强 Select/NumberInput，最后清空容器；子组件关闭回调同步重挂的实例保留。旧句柄 state/update 返回 null，destroy 返回 false。重复 mount 仍重置配置，包装句柄不保证同引用，state 仍浅复制，容器 id/jq-pagination 保留；未声称其他消费者旧句柄问题全部解决。`check:dom-controls` 纳入完整 check：真实浏览器验证 Select 选择/搜索/行为设置/事件/稳定句柄，分页按钮/容量/跳页/Data结果/禁用/空数据、重绘及销毁子组件/监听与回调重挂。命令式夹具用 install:false，避免 Pagination behavior 重挂；基线/独立回退记录六个旧行为 false。两页参数与第三个按需闭环、skill 同步，原有主题/远程/Review 例子保留。证据见 [第九批验证](../../verification/dom-resolver-controls-2026-11-18/VERIFICATION.txt)。


第十批：Router1.1.1/AppShell1.3.1复用query、DOM为optional，不自动下载，Full清单及requires保持；累计40消费者（35自动、5可选），87/25边。目标仍是CSS查询→裸id回退，非法/空串抛错，直接输入保留当前realm限制；Router root错误在导航Promise暴露，首次导航后台捕获异常。Router动态段按正确转义匹配并解码，静态正则字符仍为字面量。AppShell子节点排序改用实时索引，关闭当前标签先选剩余备用路由，守卫拒绝/失败恢复活跃标签。

check:dom-shell覆盖四入口/按需/手动/旧DOM/晚加载、hash/history、query数组/零值、动态参数/嵌套父链/重定向/守卫/可选Permission、keepAlive节点/LRU/清缓存/销毁回调/窗口监听，以及菜单/面包屑/标签/API与按钮关闭/动作/更新/独立壳层。六项问题检查在基线为false、修改为true；初始路由数断言修正及基线面包屑问题均留日志。两页schema、第三个完整HTML示例和skill同步。Router destroy保留DOM，非缓存回调/异步竞态/旧句柄仍需后续整改；本批不将B4整体标记完成，也不宣称原生计数或渲染耗时降低。证据见[第十批验证](../../verification/dom-resolver-shell-2026-11-18/VERIFICATION.txt)。


第十一批（2026-11-19）：mdViewer/table/upload/crud/dateTimePicker五个剩余目标解析器仅复用可选dom.query，不扩展Full或requires。累计45消费者（35自动前置、10可选），87 load/30 optional；原登记解析组接完，B1其他原生DOM职责仍待核对。DateTimePicker保留空值前置/input限制，其余四个保留空串异常。独立DateTimePicker文档/索引、五页schema/完整HTML/skill同步。专项覆盖四入口与按需/手动/旧DOM/晚加载、错误/realm/id回退、真实Table/CRUD本地查询、Upload本地队列及日期原生点击/事件/销毁；不声明网络取消、Markdown第三方解析或性能提速已验收。历史第十批Router生命周期边界已由Router1.2.0后续切片修订，详见router-lifecycle.md。

复用提示词：`优先使用现有Table/CRUD/Upload/MdViewer/DateTimePicker；解析仅复用可选dom.query，保留各自错误与源类型。同步参数/返回/依赖/限制/卸载示例和skill，运行check:dom-remaining。`

本批原始哈希、基线/修改/独立回退见[验证记录](../../verification/dom-resolver-remaining-2026-11-19/VERIFICATION.txt)。
