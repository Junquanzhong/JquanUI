# JquanUI 迭代整改清单（v0.1 草案）

> 状态：待你完善。基线数据来自本机 `D:\OneDrive\Documents\web\JquanUI V3.2` 只读扫描，可能与 GitHub 完整版有偏差，逐条核实时以仓库为准。
> 版本基线：`package.json` = 4.72.0

---

## 0. 这份清单怎么用

每条包含五段：

| 段 | 含义 |
|---|---|
| 证据 | 实测数字或文件路径，不是感觉 |
| 目标 | 改完之后的形态 |
| 动作 | 具体要动什么 |
| 完成标准 | **可执行断言**，不用"体验更好"这类词 |
| 验证 | 用哪个命令/脚本判绿 |

所有完成标准都尽量落到「命令退出码」或「grep 命中数」上，这样 AI 和你都能自己判绿，不用人肉验收。

优先级：P0 = 不做后面全白干；P1 = 本轮主线；P2 = 可以排后。

---

## 1. 基线数据（验收对照用）

| 指标 | 实测值 | 说明 |
|---|---|---|
| 登记组件 | 79 | `components.manifest.json` |
| 目录文件 | ~92 | 含 `.d.ts` 与聚合包 |
| 裸 DOM 调用 | **576** | TOP：dateTimePicker 32 / modal 32 / mediaPicker 26 / permissionMatrix 23 / select 23 |
| 写死 HEX 颜色 | **97** | TOP：select 35 / numberInput 18 / map 15 / favicon 10 |
| 写死 `rgb()/rgba()` | **140** | TOP：dateTimePicker 45 / tagInput 18 / mdViewer 15 / upload 14 |
| 主题感知命中 | **1 / 79** | 实质为 0，唯一命中的 favicon 与主题无关 |
| 原生 `popover`/`anchor` 使用 | **0** | 79 个组件全部为 0 |
| `getBoundingClientRect` 定位 | 8 个组件（各 2 处） | dropdown/popover/select/tooltip/carousel/tabs/infiniteScroll/reviewMode |
| `table.js` 虚拟化/sticky | **0** | `virtual\|infinite\|sticky` 全 0 |
| `@property` 注册 | **0** | Core 中唯一空白的现代特性 |
| OneDrive 冲突副本 | **15** | 含 2 份 Core 副本 |
| Core 产物代际 | **3 代 5 文件** | 4.5 / 4.5.3.min / 4.72 并存 |

**一句话诊断**：引擎的能力已经跑到 2026 年，组件还停在"各写各的"。缺口不在特性，在**回灌通道**。

---

## 2. A 组：真源与基线（P0）

### A1 清理 OneDrive 冲突副本

- **证据**：15 个 `*-DESKTOP-064SV5C*` 文件，分布于根目录 4、dist 4、skills 2、scripts 3、dist/core 2。
- **目标**：仓库内不存在任何同步冲突产物。
- **动作**：逐对比对内容，保留最新那份，其余删除；确认 GitHub 为唯一真源，OneDrive 改单向备份，并排除 `node_modules`、`dist`、`.tmp`。
- **完成标准**
  - 断言：`Get-ChildItem -Recurse -Filter "*-DESKTOP-*"` 结果为 0
  - 断言：`git status --porcelain` 为空
  - 断言：CHANGELOG / README / ROADMAP / SKILL 各仅 1 份，且含当前版本号
- **验证**：`npm run check:version` + 人工 diff 确认无内容丢失

### A2 Core 产物收敛到单一形态

- **证据**：`dist/core` 同时存在 `JquanUI@Core.js`、`JquanUI@Core v4.5.js`、`jquanui-core-4.5.3.min.js` 及 2 份冲突副本。
- **目标**：一个未压缩源 + 一个 min 产物，版本号与 `package.json` 一致。
- **动作**：确定保留名单，其余移入 `legacy/core/` 或删除；`build-core.cjs` 输出固定命名。
- **完成标准**
  - 断言：`dist/core` 文件数 ≤ 2（+ 可选 map）
  - 断言：Core 产物 banner 版本 = `package.json` version
  - 断言：`npm run check:size` 记录包体基线并回写文档
- **验证**：`check:version`、`check:size`、`prepublish-guard`

### A3 版本一致性闸门

- **证据**：`package.json` 4.72.0，但 `dist/core` 有 4.5 代产物，路径目录名是 `V3.2`，三者不一致。
- **目标**：版本号只有一个来源。
- **动作**：`check-version.cjs` 扩展到覆盖 package / core banner / manifest / release-summary / 文档版本标签五处。
- **完成标准**：断言：五处版本字符串完全一致，任一不一致时脚本退出码 2。
- **验证**：`npm run check:version`

### A4 遗留 CSS 的去留裁决

- **证据**：`css/JquanUIex@3.0.css`（148KB）+ `css/app.css` 仍 `@import` 它；该文件 `@container` / `@supports` / `@layer` 均为 0，且保留 `::-webkit-scrollbar` 老写法。
- **目标**：明确它是 legacy 还是仍在生产路径，不允许"两套引擎同时生效"且无标记。
- **动作**：若仍需保留，收进 `@layer legacy` 并写注释说明；若已弃用，移入 `legacy/css/` 并从 `app.css` 摘除。
- **完成标准**
  - 断言：`app.css` 的 `@import` 列表与文档"当前样式栈"章节一致
  - 断言：不存在未标记的 legacy 样式文件被生产页面引用
- **验证**：`npm run check:docs` + 页面样式链路抽样

---

## 3. B 组：单向依赖（组件 → 引擎）P1

> 原则：**组件是引擎的衍生品**，只能向上依赖引擎与兄弟组件，绝不能各干各的。本条对应你说的"dom 操作就应该 import dom.js"。

### B1 DOM 操作全部收口到 `dom.js`

- **证据**：79 个组件共 576 处裸 `document.*` 调用；`dom.js` 已存在（17.8KB）但未被统一使用。
- **目标**：组件内不再出现裸 DOM 查找/创建/监听。
- **动作**：先定义 `dom.js` 的唯一公开面（`qs / qsa / create / frag / on / off / delegate / attr / cls / ready / raf`），再逐组件替换；可先写 codemod，再人工复核复杂点。
- **完成标准**
  - 断言：非白名单组件中 `document.(createElement|querySelector|querySelectorAll|addEventListener)` 命中数 = **0**
  - 白名单仅允许：`dom.js` 自身、`iframeBridge.js`（跨文档）、`favicon.js`（head/图标操作），且白名单登记在脚本里而非注释里
  - 断言：新增 `npm run check:dom-boundary` 退出码 0
- **验证**：`check:dom-boundary`、`check:core-regressions`、`check:highfreq-lifecycle-browser`

### B2 浮层定位收口到 `overlayManager` + 原生能力

- **证据**：79 个组件中 `anchor-name / position-anchor / position-try / showPopover / showModal` 命中 **0**；8 个组件仍在用 `getBoundingClientRect`。
- **目标**：定位逻辑只有一个实现点，且优先使用引擎已有的 anchor positioning 与 popover 能力。
- **动作**：`overlayManager` 增加 anchor 模式：`popover` 属性 + `anchor-name` / `position-anchor` + `position-try-fallbacks` 自动翻转；不支持的环境走 JS 兜底；组件只负责"开/合"和内容。
- **完成标准**
  - 断言：`getBoundingClientRect` 仅在 `overlayManager.js` 出现，其余组件为 0
  - 断言：fixture 新增用例——触发元素位于 `overflow:hidden` 容器内时浮层可见且不被裁剪
  - 断言：滚动容器滚动 300px 后，浮层与触发点偏移 < 1px
  - 断言：JS 定位代码行数相对基线下降 ≥ 50%
- **验证**：`check:overlay-browser`、`check:popover-browser`、`check:semantic-overlays-browser`

### B3 存储收口

- **证据**：`localStorage.js` / `sessionStorage.js` / `storage.js` / `store.js` 四个已有模块并存。
- **目标**：组件不直接触碰 `localStorage` / `sessionStorage` / `indexedDB`。
- **动作**：明确四者的职责边界并写入文档（建议：storage = 门面，local/session = 驱动，store = 响应式状态）。
- **完成标准**：断言：非存储类组件中 `localStorage\.|sessionStorage\.|indexedDB` 命中数 = 0。
- **验证**：`check:doctor` + 新增 grep 闸门

### B4 生命周期契约统一

- **证据**：`modal / drawer / popover / select` 各自实现了类似的开合、焦点、销毁逻辑。
- **目标**：所有可销毁组件实现同一套契约。
- **动作**：统一 `mount() → update() → destroy()` 三件套，`destroy()` 必须解绑事件、清定时器、还原 body 滚动锁、还原 `inert`。
- **完成标准**
  - 断言：79 个组件中所有返回句柄的组件，`destroy()` 后 `document` 上残留监听数 = 0（fixture 用 `getEventListeners` 或计数桩验证）
  - 断言：连续 `mount → destroy` × 50 次，内存/DOM 节点数不增长（±5%）
- **验证**：新增 `check:lifecycle-contract`（可复用现有 `check-highfreq-lifecycle-browser` 骨架）

### B5 请求收口到 `http.js`

- **完成标准**：断言：组件内不出现裸 `fetch(` / `XMLHttpRequest`（`http.js` 与其测试除外）。

### B6 国际化收口到 `i18n.js`

- **证据**：`i18n.js` 33.6KB 已存在，`siteLocaleSwitcher.js` 单独存在。
- **完成标准**：断言：组件内不出现中文硬编码文案（除文档/示例），全部走 `i18n` key；`check:i18n-runtime` 覆盖全部面向用户的文案键。

---

## 4. C 组：主题与偏好联动（P1）

> 对应你说的："页面已经切换，组件还是事不关己高高挂起的样子"。

### C1 颜色全部 token 化

- **证据**：97 处写死 HEX + 140 处 `rgba()`，`data-theme` / `prefers-color-scheme` 感知命中 1/79。
- **目标**：组件内零硬编码颜色，暗色由 token 自动生效。
- **动作**：`jquan-migrate --dark-audit` 出清单 → 逐类替换为语义 token（`--jq-bg`、`--jq-text`、`--jq-border`…）→ 品牌色常量登记进 tokens，不留在组件里。
- **完成标准**
  - 断言：`jquan-migrate --source ./dist/components --dark-audit` 的 critical 数 = 0
  - 断言：组件内 `#[0-9a-fA-F]{3,8}` 与 `rgba?\(` 命中数 ≤ 白名单（白名单条目必须登记在 tokens 文件）
  - 断言：79 组件 × 亮/暗两态截图对比无"白块残留"
- **验证**：`check:dark-mapping-browser`、`check:semantic-theme-browser`

### C2 主题切换广播机制

- **证据**：组件层无任何订阅机制，切换主题后只有纯 CSS 的少数组件能跟上。
- **目标**：需要重绘的组件（canvas 类、图表、code 高亮、地图）能收到主题变更。
- **动作**：Core 暴露 `JquanUI.theme.subscribe(cb)` + `themechange` 事件，`setTheme()` 单点触发；组件只在自己需要重绘时订阅，并在 `destroy()` 里退订。
- **完成标准**
  - 断言：`setTheme('dark')` 后 1 帧内，抽样 20 个组件的 `getComputedStyle` 背景/前景色发生变化
  - 断言：`map / carousel / codeBlock / mdViewer` 在暗色下重绘正确（截图断言）
  - 断言：连续切换 10 次不产生重复监听（计数桩 = 0 增长）
- **验证**：新增 `check:theme-propagation`

### C3 `prefers-reduced-motion` 组件级响应

- **证据**：Core 有 10 处，**组件层 0 处**；而 modal / carousel / drawer / toast / tabs 全是动画大户。
- **目标**：系统偏好减弱动效时，组件不再做位移/缩放/视差，只保留必要的淡入。
- **动作**：动画类组件加 `@media (prefers-reduced-motion: reduce)` 分支，JS 侧读取 `matchMedia` 决定是否跳过动画等待。
- **完成标准**
  - 断言：`reduce` 环境下 fixture 内不存在 `transition-duration > 0` 且属性含 `transform` 的规则
  - 断言：动画结束回调仍会触发（不能因为跳过动画导致状态卡住）
- **验证**：新增 `check:reduced-motion`

### C4 强制配色（P2）

- **目标**：`forced-colors: active` 下不丢失边框与焦点可见性。
- **完成标准**：断言：`forced-colors` 模拟下所有交互控件有可见边框与焦点环。

### C5 主题切换过渡（P2，可选）

- **动作**：用 `@starting-style` / view transition 做颜色过渡，配合 `@property` 才能真正插值（见 D1）。
- **完成标准**：断言：`prefers-reduced-motion: no-preference` 下切换主题有 ≤200ms 过渡且无闪烁。

---

## 5. D 组：引擎能力补齐（P1）

### D1 `@property` 注册 token

- **证据**：全库 `@property` 命中 **0**，是唯一缺失的现代特性。
- **目标**：token 有类型、有初始值、可继承、可参与过渡。
- **动作**：`jquan-tokens` 增加 `@property` 输出；先注册颜色、圆角、间距、字号四类；`@supports (color: light-dark(...))` 环境启用，其余回退普通变量。
- **完成标准**
  - 断言：Core 产物含 `@property` 注册条目 ≥ token 分类数
  - 断言：材质类 token（如 `--jq-hue`）可在 CSS 中 `transition` 并产生中间值（fixture 断言 `getComputedStyle` 取到非首尾值）
  - 断言：不支持 `@property` 的浏览器下变量仍生效（回退分支存在）
- **验证**：新增 `check:property-registration`

### D2 能力探测统一出口

- **目标**：组件不再各自 `CSS.supports()` 判断。
- **动作**：Core 暴露 `JquanUI.capabilities`（containerQueries / anchorPosition / viewTransitions / property / popover / reducedMotion…），内部用 `@supports` 与特性检测。
- **完成标准**
  - 断言：`capabilities` 至少含 10 个布尔键
  - 断言：与浏览器实际 `CSS.supports` 结果一致（fixture 对照测试）
  - 断言：组件内不出现裸 `CSS.supports(`

### D3 特性降级规则集中

- **证据**：Core 已有 `@supports` 6 处、`cascadeLayers` 36 处，但无统一"能力 → 规则形态"的映射表。
- **目标**：每月新特性进来只改一处，不改组件。
- **动作**：把 utility 生成器的分支抽成 `capability → rule-variant` 表。
- **完成标准**：断言：新增一个特性只允许改动 ≤ 2 个文件（用改动统计验证）。

---

## 6. E 组：组件互助（P1）

> 对应你说的"要帮忙就找别的组件同事"。

### E1 依赖白名单矩阵

- **动作**：输出 `docs/component-deps.md`，声明每个组件**允许**依赖哪些兄弟组件。分层建议：
  - L0 基础：`dom / storage / http / i18n / store`
  - L1 原子 UI：`button / tooltip / popover / overlayManager`
  - L2 组合：`select / dateTimePicker / schemaForm`
  - L3 业务：`crud / kanbanBoard / approvalFlow`（只能被页面依赖，不得被 L0/L1 依赖）
- **完成标准**
  - 断言：实际 import 依赖 ⊆ 声明依赖（脚本解析检查）
  - 断言：不存在从 L3 反向依赖到 L0/L1 的循环
- **验证**：新增 `check:component-deps`

### E2 反模式清单

必须自动化拦截，不许靠自觉：

| 反模式 | 替换方案 |
|---|---|
| 组件内 `document.querySelector` | `dom.js` |
| 组件内手算浮层位置 | `overlayManager` |
| 组件内写死颜色值 | 语义 token |
| 组件内复制另一个组件的渲染逻辑 | 复用该组件 |
| 组件内新增写死断点 | 容器查询变体 |
| `z-index` 手写大数 | 层叠层级 token |

- **完成标准**：断言：`npm run check:anti-patterns` 覆盖 6 条规则，历史违规数从基线降到 0 或逐条登记豁免理由。

### E3 横向复用登记

- **动作**：文档标注"谁复用了谁"，例如 `schemaForm` 复用 `select / numberInput / tagInput`。
- **完成标准**：断言：L2/L3 组件的子控件引用率 ≥ 80%（不出现自绘控件）。

---

## 7. F 组：能力变现（P2）

### F1 `table` 虚拟滚动 + sticky

- **证据**：`table.js`（29.6KB）`virtual|infinite|sticky` 命中 **0**。
- **目标**：后台场景的核心资产能用。
- **动作**：固定行高窗口化 + sticky 表头 + 列宽策略 + 与 `infiniteScroll` 的边界划分。
- **完成标准**
  - 断言：10000 行 × 8 列首屏渲染 < 100ms
  - 断言：滚动过程长任务 < 50ms（DevTools 采样）
  - 断言：DOM 行节点数 < 200
- **验证**：扩展现有 `check:table-browser` / `check:table-runtime`

### F2 排版容器 `<Prose>`

- **证据**：引擎已有 `text-spacing-trim` 18 处、`text-wrap` 31 处，但没有组合它们的组件。
- **动作**：一个容器内建中文标点挤压、孤行控制、中西文间距、数字对齐、竖排开关。
- **完成标准**
  - 断言：默认应用后中文标点在 Chrome/Safari 截图像素级一致（或差异 ≤ 1px）
  - 断言：段落末行不出现单字孤行（抽样 20 段断言）
- **验证**：新增 `check:prose-typography`（截图对比）

### F3 材质 token 层

- **依赖**：D1 的 `@property` 必须先落地。
- **动作**：把镭射 / 软金属 / 拉丝 / 温变 / 光变 / 植绒做成 token 化材质层，而不是每个组件硬写渐变。
- **完成标准**：断言：材质切换只改 token，不改组件 CSS；每种材质有亮/暗两态且可过渡。

---

## 8. G 组：成本治理（P1）

### G1 组件脚手架

- **证据**：新增一个组件要动 7 处登记（源码 / 类型 / 文档模块 / manifest / 聚合包 / fixture / 回归脚本），79 个组件 × 60 个 check 脚本，边际成本已高到"加不动"。
- **动作**：`npx jquan-gen component <name>` 生成 7 件套骨架并自动登记。
- **完成标准**
  - 断言：生成后直接 `npm run check:manifest && check:component-docs && check:package` 全绿
  - 断言：全程无需人工编辑登记文件（0 处手工改动）
- **验证**：新增 `check:scaffold`

### G2 check 脚本分组

- **证据**：`scripts/` 下约 60 个独立 `check-*.cjs`。
- **动作**：按 core / component / data / docs / build 五组归类，保留 `check:all` 聚合入口。
- **完成标准**：断言：`npm run check:all` 一条命令跑完全部，失败时输出分组与首个失败点。

### G3 Skill 文档单源

- **证据**：`skills/jquanui` 下有 `SKILL.md`（80.9KB）、`SKILL-DESKTOP-064SV5C.md`（66.6KB）、`SKILL-DESKTOP-064SV5C-2.md`（75.4KB）三份。
- **动作**：合并为一份，版本段落由构建产出注入，不再手改多副本。
- **完成标准**：断言：目录内仅 1 份 SKILL.md；其版本号 = package version。

### G4 backlog 复活

- **证据**：`组件计划.txt` 四条（iframe 通信 / doT 模板 / favico / 虚拟滚动条）**全部已完成**，之后无新条目——这是"很久没开发新组件"的真正原因：不是做不动，是没有 backlog。
- **动作**：把本清单的 F 组 + 你新提的想法落成带 ID 的 backlog，每项含完成标准。
- **完成标准**：断言：backlog 中每项都有 ID、优先级、完成标准；空 backlog 视为流程故障。

---

## 9. 建议排期（三批）

| 批次 | 内容 | 理由 |
|---|---|---|
| 第一批 | A1–A4、G1、G3 | 先清真源和成本，否则后续改动都有覆盖风险 |
| 第二批 | D1、C1、C2、B1、B2 | 地基（@property）+ 主题联动 + 单向依赖，三件事互为支撑 |
| 第三批 | B4–B6、C3、D2、D3、E1–E3、F1–F3、G2、G4 | 收口与变现 |

版本落位建议：4.73 = 第一批，4.74 = D1+C 组，4.75 = B 组 + E 组，4.76 = F 组。

---

## 10. 待确认（我拿不准的，需要你判断）

1. **定位逻辑是否真的集中在 `overlayManager`**：8 个组件各 2 处 `getBoundingClientRect`，看起来像共享 helper。若确为集中，B2 就是一处改造、八个组件受益；若各写各的，工作量要翻倍。→ 需看 `overlayManager.js` 与组件的调用关系。
2. **`css/JquanUIex@3.0.css` 是否仍在生产使用**：它和 4.72 Core 并存且无 `@container`/`@layer`，需确认是文档站旧资产还是线上样式。→ 决定 A4 是"收进 @layer legacy"还是"直接下线"。
3. **`-2` 后缀副本哪个最新**：`SKILL-DESKTOP-064SV5C-2.md` 与 `JquanUI@Core-DESKTOP-064SV5C-2.js` 的 `-2` 可能是"冲突产生的第二份"而非"第二版"。→ 清理前需逐字节比对。
4. **`table.js` 是否依赖外部 `infiniteScroll`**：扫描 0 命中，确认是"没做"还是"设计上交给 `infiniteScroll`"。→ 影响 F1 的边界划分。
5. **组件层是否可接受 `@property` 回退分支的样式重复**：若不接受，D1 需要等 baseline 三家齐了再做。→ 这是取舍题，你定。

---

*本清单所有数字均为只读扫描所得，未修改仓库任何文件。*
#（注：内容由AI生成）
