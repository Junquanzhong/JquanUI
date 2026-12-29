# 原子类选择指南

用于回答"这个视觉需求该用哪一档类、能不能写任意值、要不要写 CSS"。路由与硬规则见 [SKILL.md](./SKILL.md)，组件交互见 [COMPONENTS.md](./COMPONENTS.md)。

选择顺序恒定：语义 HTML → 现有原子类 → 变体 → 最接近的令牌 → 任意值 → shortcut/主题 → 自定义工具。跳过前面任何一层都会被验收打回。

## 语义近似规则

视觉差异不可感知时，使用最近的语义令牌：

- `font-size: 15px` -> `text-md`，不要写 `fs-[15px]`。
- `font-size: 16px` -> `text-md` 或 `text-base`。
- `margin: 15px` -> `m-4`（16px）。
- `gap: 7px` -> `gap-2`（8px）。
- `border-radius: 7px` -> `rounded-lg`（8px）。
- `width: 398px` 若不是固定规格 -> 使用响应式宽度、`max-w-*` 或布局约束。

可接受的近似范围：字号 1px、间距 2px、圆角 2px。品牌色、对齐基线、固定画布、协议尺寸和计算布局不得擅自近似，应配置主题令牌或使用任意值。

优先使用：

```text
text-xs 12px | text-sm 14px | text-md/text-base 16px | text-lg 18px
text-xl 20px | text-2xl 24px | text-3xl 30px | text-4xl 36px
p-1 4px | p-2 8px | p-3 12px | p-4 16px | p-6 24px | p-8 32px
gap-1 4px | gap-2 8px | gap-3 12px | gap-4 16px | gap-6 24px
```

## 任意值使用条件

仅在以下情况使用 `[...]`：

- `calc()`、`clamp()`、`minmax()`、复杂网格轨道。
- 设计稿中的固定设备/画布尺寸。
- CSS 变量、data URL、渐变、遮罩或裁剪路径。
- 项目未提供语义令牌且该值不能合理近似。
- 原生属性任意写法，例如 `[content:attr(data-label)]`。

任意值中的空格使用 `_`：

```html
<div class="grid grid-cols-[minmax(12rem,_18rem)_1fr]"></div>
<div class="w-[calc(100%-2rem)]"></div>
```

同一任意值出现两次以上时，升级为主题令牌、shortcut 或自定义工具，不要复制散落的魔法值。

## 能力地图

优先组合以下能力，不要重新实现：

- 布局：`block`、`flex`、`grid`、`container`、columns、float、position、inset、z-index。
- 尺寸与间距：width/height/min/max/size、margin、padding、gap、space、divide。
- 排版：font family/weight/style/size、line-height、tracking、word spacing、list、clamp、writing mode。
- 复合排版：`text-shadow-none` / `text-shadow-sm` / `text-shadow-md` / `text-shadow-lg`；复杂文字阴影使用 `text-shadow-[...]`，复合字体声明使用 `font-[...]`。
- 视觉：主题色与透明度、border、radius、outline、shadow、ring、gradient、background、mask、blend。
- 现代色彩：主题支持 `oklch()`、Display P3、`light-dark()`、`color-mix()` 及 `/透明度`；品牌色仍必须进入主题配置，不在 HTML 重复长颜色函数。
- 流体令牌：重复的响应式间距和字号配置到 `theme.extend.fluid`，使用 `py-fluid-section`、`max-w-fluid-frame`、`text-fluid-display`，不在模板散落 `clamp(...)`。
- 变换：translate、scale、rotate 2D/3D、skew、origin，自动合成 transform。
- 效果：opacity、filter、backdrop-filter、transition、animation。
- 现代滚动与性能：`scrollbar-gutter-*`、`overflow-anchor-*`、`content-visibility-*`、`contain-*`、`contain-intrinsic-size-*`。
- 滚动驱动动画：`animation-timeline-*`、`animation-range-*`、`scroll-timeline-*`、`view-timeline-*`、`timeline-scope-*`。
- 现代图形与排版：`image-rendering-*`、`text-size-adjust-*`、`shape-*`、`offset-*`、`decoration-skip-ink-*`。
- Anchor Positioning / View Transitions：`anchor-name-*`、`anchor-scope-*`、`position-anchor-*`、`position-area-*`、`position-try-*`、`position-try-order-*`、`position-visibility-*`、`view-transition-name-*`、`view-transition-class-*`、`view-transition-group-nearest`、`view-transition-group-*`、`view-transition-types-*`。优先使用语义值，确有项目自定义锚点或区域时再使用任意值。
- 国际化排版：`text-autospace-*`、`text-spacing-trim-*`、`hyphenate-character-*`、`ruby-position-*`、`ruby-align-*`。
- 字体渲染：`font-kerning-*`、`font-optical-sizing-*`、`font-palette-*`、`font-synthesis-*`。
- SVG 与遮罩：`mask-mode-*`、`mask-type-*`、`mask-composite-*`、`mask-origin-*`、`paint-order-*`、`fill-rule-*`、`clip-rule-*`、`vector-effect-*`。
- 高级国际化排版：`font-variant-ligatures-*`、`font-variant-east-asian-*`、`text-rendering-*`、`text-orientation-*`、`white-space-collapse-*`。
- 表格与图像：`scrollbar-color-*`、`image-orientation-*`、`border-image-*`、`empty-cells-*`、`tab-size-*`。
- 打印分页：`break-*`、`page-break-*`、`orphans-*`、`widows-*`。新项目优先使用 `break-*`，仅需兼容旧打印引擎时使用 `page-break-*`。
- 逻辑布局与国际化换行：`is-*`、`bs-*`、`min-is-*`、`max-is-*`、`break-anywhere`、`break-auto-phrase`、`line-break-*`、`underline-position-*`、`resize-inline`、`resize-block`。
- SVG 高级表现：`shape-rendering-*`、`color-rendering-*`、`color-interpolation-*`、`text-anchor-*`、`dominant-baseline-*`、`baseline-shift-*`、`marker-*`。
- 字体回退与裁剪：`font-size-adjust-*`、`overflow-clip-margin-*`。仅在需要控制替代字体视觉比例或裁剪装饰溢出时使用。
- 逻辑滚动与东亚排版：`scroll-mi`、`scroll-mbs`、`scroll-pi`、`scroll-pbe`、`emphasis-*`。
- 逻辑边框与媒体：`border-bs-*`、`border-be-*`、`image-resolution-*`。
- 性能诊断：开发阶段使用低成本只读快照 `JquanUI.getMetrics()` 查看解析总数、规则数、队列状态、缓存命中率、最慢解析项、扫描/队列耗时和预算告警；需要未解析类、失败规则、插件状态或冲突明细时再使用 `JquanUI.debug()` / `JquanUI.diagnose()`。`getMetrics()` 不触发额外扫描；生产环境不要开启冲突追踪。
- 精确预取：路由、弹窗、异步区块或组件即将显示前，可调用 `JquanUI.prefetch(classes, { maxClasses, maxBytes, timeoutMs })` 预热明确类名。只传完整类名，不传 `hover:*`、`bg-*` 等无界模式；该 API 不扫描 DOM，并复用 Core 的解析、排序和缓存管线。
- 层叠顺序：Core 与构建提取共享 canonical utility order，`p-4 pt-2` 与 `pt-2 p-4` 的结果一致；大型项目可再配置 `cascadeLayers: true` 固定 `reset -> theme -> components -> utilities` 外层顺序。
- Shadow DOM：支持环境默认使用 Constructable Stylesheet；调用 `JquanUI.adopt(shadowRoot)` 会同步编译已有类并监听后续 class、状态属性和子节点变化，销毁时必须调用 `JquanUI.detach(shadowRoot)` 清理 observer 与插件行为。静态提取已覆盖全部类时可用 `{ scan: false }`，不可变根可用 `{ observe: false }`；通过 `JquanUI.getAdoptionStatus(shadowRoot)` 检查挂载状态。`adopt()` / `detach()` 可重复调用且不会移除第三方 sheet。可用 `constructableStylesheets: false` 强制 document 的 `<style>` fallback，但此模式不能挂载 ShadowRoot；不要创建第二套原子规则。
- 任意值安全：保留合法的 `calc()`、`env()`、`image-set()` 和 data URL；不要使用 `expression()`、`-moz-binding`、`behavior`、`javascript:` URL，也不要用未闭合的括号或方括号。
- 现代颜色：主题可使用 `oklch()`、`oklab()`、`lab()`、`lch()`、Display P3 和 8 位 HEX；alpha 组合会尽量保留颜色空间。重复颜色优先进入主题令牌，不要在 HTML 散落长颜色函数。
- 模板安全：不可信模板使用 `safe: true`；必要时配置 `safeResourceProtocols`、`safeDataImages: false` 或 `safeSanitizer`。内置净化始终先执行，后处理钩子不能替代它。
- 布局环境：responsive breakpoints、`max-*` / `min-*` 范围、dark/light、print、motion、contrast、LTR/RTL。
- 文档与设备环境：`lang-*`、`not-lang-*`、`pointer-*`、`hover-none`、`hover-hover`、`forced-colors`、`transparency-reduce`。
- 原生交互状态：`open:*`、`details-open:*`、`popover-open:*`、`modal:*`、`inert:*`、`user-valid:*`、`user-invalid:*`、`starting:*`。
- 移动安全区：`p-safe`、`px-safe`、`pt-safe`、`pb-safe`、`inset-safe`、`bottom-safe`，并支持 `pb-safe-4` 形式的语义附加间距。
- 容器查询：`@sm:`、`@[min-width:400px]:`、`@sm/sidebar:`、兼容的 `@sidebar/lg:`、`container-name-*`；重复阈值配置到 `theme.extend.containers`。
- 关系选择器：`group-*`、`peer-*`、`has-*`、`group-has-*`、`peer-has-*`、`*:`、`**:`。
- 任意变体：`[.scrolled_&]:`、`[&>img]:`、`supports-[...]`、`media-[...]`、`[@supports(...)]:`、`[@media(...)]:`。
- 属性状态：`data-*`、`aria-*`、`group-data-*`、`peer-data-*`、`group-aria-*`、`peer-aria-*`。
- 伪元素：`before:`、`after:`、`placeholder:`、`selection:`、`marker:`、`file:`、`first-line:`、`first-letter:`、`backdrop:`。
- 滚动条：`scrollbar:`、`scrollbar-track:`、`scrollbar-thumb:`、`scrollbar-corner:`。
- 扩展：shortcuts、plugins、custom utilities、semantic themes、safelist、debug/diagnose。
- 项目动效：在 `theme.extend.keyframes` 定义关键帧，在 `theme.extend.animation` 注册 `animate-*`，不为关键帧单独创建 CSS。
- 生产工具：CLI 静态提取、Vite、PostCSS、SSR critical CSS、W3C Design Tokens。
- 性能基准：修改扫描器、解析器、规则排序、缓存、Observer、Constructable Stylesheet 或构建提取后运行 `npm run benchmark:core`；发布候选运行 `npm run check:core-performance`。报告覆盖小页面、2500 节点、暖缓存、160 项变更、100 个 ShadowRoot 和构建提取，并写入 `reports/core-performance.json`。
- 迁移审计：面对存量 CSS，先运行 `jquan-migrate` 区分语义类、任意值候选和人工项；报告仅用于迁移决策，不机械删除复杂 CSS。

## 变体组合

从环境到状态再到工具排列，保持可读：

```html
<button class="px-4 py-2 bg-primary text-white hover:bg-primary/90 focus-visible:ring-2 disabled:opacity-50 md:px-6">
  保存
</button>

<div data-state="open" class="hidden data-[state=open]:block"></div>
<i class="transition-transform group-data-[state=open]:rotate-180"></i>
```

项目断点、语言和复杂祖先状态仍应写在 class 中：

```html
<div class="max-md:px-4 lang-en:tracking-wide [.scrolled_&]:bg-black/90"></div>
<div class="pointer-fine:hover:scale-105 supports-[backdrop-filter:blur(1px)]:backdrop-blur-md"></div>
```

任意选择器中 `_` 表示空格，`&` 表示当前元素。优先使用语义变体；只有不存在等价语义时才使用任意选择器或任意 at-rule。

多语言排版使用 `lang-*` 做最小差异修正，例如 `text-xl lang-en:text-lg`。`lang-en:` 基于原生 `:lang(en)`，会继承 `<html lang="en">`，同时匹配 `en-US` / `en-GB` 和局部 `lang` 子树。不要为每种语言复制整套 class，也不要用 JavaScript 切换字号类。

Dialog、Popover 和表单优先使用原生状态，不用 JavaScript 切换视觉类：

```html
<dialog class="opacity-100 starting:opacity-0 modal:grid"></dialog>
<div popover class="opacity-0 popover-open:opacity-100"></div>
<input class="user-invalid:border-red-500 user-valid:border-green-500">
```

全屏移动界面必须考虑安全区。直接使用 `pt-safe` / `pb-safe`；需要保留设计间距时使用 `pt-safe-4` / `pb-safe-2`，它们会把设备 inset 与语义间距相加。

使用变体组减少重复：

```html
<button class="hover:(bg-primary text-white shadow-lg) focus-visible:(ring-2 ring-primary/30)"></button>
```

## 伪元素规则

`before:` 和 `after:` 会自动生成空 `content`，装饰层不需要 CSS 文件：

```html
<div class="relative before:absolute before:inset-0 before:-z-10 before:rounded-lg before:bg-primary/10">
  内容
</div>

<span class="after:content-['NEW'] after:ml-2 after:text-primary">Inbox</span>
```

使用 `content-none` 禁用内容，使用 `content-[attr(data-label)]` 读取属性。父元素有定位需求时显式添加 `relative`；需要独立层叠上下文时添加 `isolate`。

## 主题与颜色

优先使用项目语义色：`primary`、`secondary`、`success`、`warning`、`danger` 或项目配置名。使用透明度后缀，例如 `bg-primary/10`、`border-primary/20`。

不得把品牌色重复写成 `bg-[#6366f1]`。应配置一次：

```js
window.JQUAN_CONFIG = {
  theme: {
    extend: {
      colors: {
        primary: '#6366f1',
        surface: '#ffffff'
      }
    }
  }
};
```

使用 `dark:` 处理深色模式。保持 class 优先、系统 media 兜底语义。

重复出现的跨视口尺度应配置为流体令牌，而不是反复写任意值：

```js
window.JQUAN_CONFIG = {
  theme: {
    extend: {
      fluid: {
        spacing: {
          section: ['3rem', '6vw', '6rem'],
          frame: { min: '18rem', preferred: '80vw', max: '72rem' }
        },
        fontSize: {
          display: { min: '2.25rem', preferred: '6vw', max: '4.5rem', lineHeight: '1.05' }
        }
      }
    }
  }
};
```

使用 `py-fluid-section`、`max-w-fluid-frame`、`text-fluid-display`。流体间距可用于间距、尺寸、布局和 Safe Area 附加间距。只有确实需要在最小值与最大值之间连续变化、并且会复用的设计尺度才应成为流体令牌；普通固定间距继续使用 `p-4`、`gap-6` 等基础令牌。

## 响应式与容器优先

先让 DOM 结构自然流动，再添加断点。移动端从单列开始：

```html
<section class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"></section>
```

组件内部优先使用容器查询，页面骨架使用 viewport 断点。不要用大量固定宽度修补响应式问题。

容器查询使用 `container-type-inline-size` 声明参照容器，组件后代使用 `@sm:`。命名容器推荐尺寸在前：`@sm/sidebar:grid-cols-2`；旧式 `@sidebar/sm:grid-cols-2` 同样兼容。`@[min-width:400px]:` 表示匿名任意条件，`@sidebar/[min-width:400px]:` 表示命名任意条件。多个 `@...:` 变体可以嵌套，保持书写顺序。重复的自定义阈值应配置为 `theme.extend.containers`，不要在多个模板复制任意值。

标准断点的上界使用 `max-{断点}:`，例如 `max-md:hidden`。项目可以在配置中增加自己的断点名，引擎会自动支持对应的正向与 `max-*` 变体；一次性精确边界可写 `max-[760px]:hidden`。不要把某个客户或页面的断点名称硬编码进通用组件，也不要为了单个最大宽度媒体查询新建 CSS 文件。

## 重复样式

重复的 5 个以上原子类组合应考虑 shortcut：

```js
window.JQUAN_CONFIG = {
  shortcuts: {
    'btn-primary': 'inline-flex items-center justify-center px-4 py-2 rounded-lg bg-primary text-white hover:bg-primary/90 focus-visible:ring-2'
  }
};
```

shortcut 表达视觉组合，语义和可访问属性仍写在 HTML 中。

## 存量 CSS 迁移

不要让 AI 一次性把整份 CSS 替换成中括号类。先运行：

```bash
npx jquan-migrate --input ./css --format markdown --output ./reports/jquan-migration.md --config ./jquan.config.cjs
```

按报告类别处理：

1. `semantic`：优先迁移，可接受 `15px -> text-md`、`15px -> p-4` 这类无感知近似。
2. `arbitrary`：先判断是否重复；重复两次以上应升级为主题令牌、流体令牌或 shortcut。
3. `manual`：保留并人工检查，尤其是复杂选择器、渐变、mask、shadow、transform 和 keyframes。

迁移后使用 `jquan-extract --doctor` 验证类名解析。只有完成视觉回归后才能删除对应 CSS；`jquan-migrate` 本身不会改写业务文件。

迁移工具的完整审计方式：

```bash
npx jquan-migrate --input ./css --source ./src --format markdown --output ./reports/jquan-migration.md --config ./tailwind.config.cjs
npx jquan-migrate --source ./src --max-order 0 --output ./reports/class-order.json
```

`--source` 会审计 HTML、JS/JSX/TS/TSX、Vue、Svelte、Astro、Markdown/MDX 中可静态发现的类字符串，给出 `original -> sorted`，只建议顺序，不直接改源码。顺序遵循布局 -> 定位 -> 尺寸 -> 间距 -> 排版 -> 颜色/边框 -> 效果 -> 状态/变体。`--min-semantic`、`--min-expressible`、`--max-manual`、`--max-order` 可作为 CI 阈值，失败统一返回状态码 `2`。

暗色迁移候选使用独立的只读审计：

```bash
npx jquan-migrate --source ./src --dark-audit --format markdown --output ./reports/dark-audit.md
npx jquan-migrate --source ./src --dark-audit --max-dark-missing 0 --output ./reports/dark-audit.json
```

它列出硬编码白/灰/彩色原子类、固定阴影、已使用的语义角色和缺少 `dark:` 的候选，报告保留源文件、行号和 class 字符串。`semantic-role` 只说明迁移方向，不证明七个角色已在 `theme.semantic` 中配置；`shadow` 仍需人工判断。工具不会自动改写、自动添加 `dark:` 或重解释 `bg-white/90`，阈值失败返回 `2`。优先把候选迁移到 `componentPresets.ui = 'semantic'` 使用的角色令牌，再做视觉回归。

`--dark-audit` 必须有 `--source`；`--max-dark-missing` 必须同时启用审计并传非负整数。参数错误或无源文件退出 `1`。同文件相同 class 字符串去重并记录首次位置；行号定位失败为 null。按属性、important 和移除 dark 后的有序变体链配对：`dark:hover:bg-*` 不覆盖普通 `bg-*`，不同断点也不互相覆盖。支持 dark/dark-class/dark-media、变体组和显式任意颜色；不展开 shortcut、不执行动态拼接或条件分支、不做 CSS 层叠与对比度判断。自定义角色名通过 `--config` 的 `theme.semantic` 识别；标准角色名只是提示，仍需确认配色。

API：`migrate.auditDarkFiles(inputs, { root, config })` 返回 `{ summary, candidates, files }`；`migrate.auditDarkSource(source, { source: 'card.html', config })` 还返回 `findings`。CJS 使用 `require('jquanui').migrate`，ESM 可从 `jquanui/migrate` 导入同名函数。都是同步只读调用，无销毁资源；完整参数和报告字段见 `dist/cli/README.md`。

复用任务提示：`运行 jquan-migrate --source ./src --dark-audit 生成报告，按文件列出缺少暗色处理的候选；核对 semantic 角色和设计意图后迁移，并执行文档、类型及视觉回归。`

Tailwind 配置只作为令牌和断点上下文读取：支持 `theme.extend.colors`、`spacing`、`screens`、`borderRadius`、`fontSize`、`fontWeight`、`lineHeight`；插件、`corePlugins`、`variants` 只进入 `configWarnings`/`unsupportedTailwindTokens`，不会被执行，也不会假装已经迁移。报告中的 `before`/`after`、`reason` 和 `migrationSuggestions` 是人工迁移依据；复杂选择器、渐变、mask、shadow、transform、keyframes 继续人工处理。

项目专属动画应进入主题配置：

```js
window.JQUAN_CONFIG = {
  theme: {
    extend: {
      keyframes: {
        reveal: {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to: { opacity: '1', transform: 'translateY(0)' }
        }
      },
      animation: { reveal: 'reveal 600ms ease both' }
    }
  }
};
```

HTML 使用 `animate-reveal motion-reduce:animate-none`。只有关键帧需要复杂选择器联动或不能用声明对象表达时才保留 CSS。

## 允许独立 CSS 的边界

仅以下四类允许落独立样式表，且每条规则上方用注释注明属于哪一类：

1. 项目专属 `@keyframes`，内置 animation 无法表达。
2. 一条规则必须作用于全部实例的结构选择器，例如 `td:first-child` 的统一装饰；逐元素加类反而更难维护。
3. 运行时注入、无法提前写类的节点。
4. 需要整块 `@supports` / `@layer` / `@scope` 包裹的规则，大段打印排版，第三方库只能深层覆盖。

伪元素不是理由。`before:` / `after:` 会自动补 `content`，装饰层（渐变遮罩、描边、圆点、角标、分隔线）一律用变体加原子类：

```html
<div class="relative before:absolute before:inset-0 before:-z-10 before:bg-gradient-to-r before:from-slate-900/60 before:to-transparent">…</div>
```

`--jquan-content` 会继承，只写在宿主元素上；宿主须自带 `relative`，`before:absolute` 的 `inset-*` 才相对它定位；同一元素不要与 `border-gradient` / `ring-gradient` 抢伪元素。

即使需要 CSS，也先把布局、间距、颜色和响应式保留为原子类，只把不可表达部分放入 CSS。
