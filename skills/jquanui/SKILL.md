---
name: jquanui
description: 用 JquanUI 原子引擎构建、重构或审查 HTML、JavaScript 与前端界面。Use when an AI writes or reviews JquanUI pages, picks atomic classes, configures theme tokens, variants, pseudo-elements, shortcuts or motion, mounts JquanUI components, or migrates existing CSS and inline styles. Enforces semantic HTML, atomic classes first, no page-level CSS, no invented APIs.
---

# JquanUI AI 开发规范

JquanUI 是原子 CSS 引擎加组件运行时。本文件只回答一件事：怎么写出不需要返工的界面。细节按下面路由进入子文件，不要凭记忆猜类名或 API。

## 先读哪个文件

| 要做的事 | 读 |
|---|---|
| 选类、定尺度、判断能不能写任意值或 CSS | [ATOMS.md](./ATOMS.md) |
| 装组件、查 API、处理生命周期与销毁 | [COMPONENTS.md](./COMPONENTS.md) |
| 写动效、过渡、轮播切换、开关反馈 | [MOTION.md](./MOTION.md) |
| 写 meta、JSON-LD、结构化内容 | [SEO-GEO.md](./SEO-GEO.md) |
| 起一个完整页面 | [RECIPES.md](./RECIPES.md) |
| 自查"这样写是不是很脏" | [ANTI-PATTERNS.md](./ANTI-PATTERNS.md) |
| 交付前逐项核对 | [ACCEPTANCE.md](./ACCEPTANCE.md) |
| 使用 `jquanui/data` | [DATA.md](./DATA.md) |

## 核心目标

语义 HTML 加原子类。默认只引 Core，不创建页面级 CSS，不写 `style=""`。

```html
<script>
  window.JQUAN_CONFIG = { theme: { extend: { colors: { primary: '#6366f1' } } } };
</script>
<script src="./js/JquanUI@core.min.js"></script>
```

配置必须在 Core 之前执行。npm 项目用 `import 'jquanui/core'`。

## 路由决策树

1. 这是页面、组件，还是纯样式？页面走 RECIPES，交互组件走 COMPONENTS，样式走 ATOMS。
2. 需要构建吗？不需要就直接引 runtime；需要就看下面的"构建与分发"。
3. 要的组件在清单里吗？在，按依赖顺序 `JquanUI.import()`；不在，**停下说明缺口**，不许自己拼一套页面级 CSS 顶上。
4. 有现成原子类能表达吗？有就用；没有才允许写 CSS，并在交付说明里写清楚是哪一类。

## 强制优先级

按以下顺序解决样式需求，只有上一层不足时才进入下一层：

1. 使用正确的语义 HTML 元素和原生属性。
2. 使用现有语义原子类。
3. 使用响应式、状态、关系、属性或伪元素变体。
4. 使用最接近的设计令牌，不追求无视觉价值的像素级一致。
5. 仅对不可替代的值使用 `[...]` 任意值。
6. 对重复组合使用 `shortcuts`，对项目级令牌使用主题配置。
7. 对可复用新能力使用 `customUtilities` 或插件。
8. 只有原子系统确实无法表达时才创建 CSS。

不得因为"不记得类名"直接写 CSS。先查本 Skill、项目文档，或用 `JquanUI.resolve()` 验证候选类。

## 硬规则

生成或修改代码时逐条满足，验收按条打回。

1. 结构用 `header` / `nav` / `main` / `aside` / `footer`，一页一个 `h1`，标题层级不跳。
2. 所有可点击、可输入的东西用原生可聚焦标签，不用 `div` 冒充 `button` 或 `a`。
3. 数据区同时给出 `loading`、`empty`、`error`，必要时加 `disabled`。
4. 动效只用 [MOTION.md](./MOTION.md) 的白名单属性和语义时长，不用 `width` / `height` / `top` / `left` 做动画。
5. 字号、间距、圆角、阴影只从 [ATOMS.md](./ATOMS.md) 的尺度表取值，一个区块只用一档。
6. `img` 必须有 `width` / `height` / `alt`，首屏图加 `fetchpriority="high"`。
7. 表单控件必须有 `label`，错误提示用 `aria-describedby` 关联。
8. 组件用完调 `destroy()`；卸载视图先移除 `jq-*` 声明属性再销毁，否则排队的自动增强会重新匹配。
9. 颜色只用语义角色（`surface` / `text` / `border` / `accent` / `focus`），不散落品牌色十六进制。
10. 长文用 `jq-prose`，标题 `text-balance`，段落 `text-pretty`，数字列 `tabular-nums`。
11. 交付前跑 `npx jquan-lint`（4.76 起随包提供；未安装时按 [ACCEPTANCE.md](./ACCEPTANCE.md) 手工核对），error 清零。
12. 交付附三行说明：用了什么、为什么这样选、缺什么。

反例（错/对两段代码，含 lint 规则号）见 [ANTI-PATTERNS.md](./ANTI-PATTERNS.md)。

不得做的事：

1. 页面内 `<style>`、`style=""`（CSS 变量注入除外）。
2. 自定义 CSS 和原子类争同一属性。
3. `!important` 修样式。
4. 用绝对定位做常规布局。
5. 同一区块两套字号、圆角或阴影。
6. 一页两套主色。
7. 卡片套三层以上。
8. 组件内写死业务文案，走 `i18n`。
9. 用 `setTimeout` 假装动画结束。
10. 纯 JS 渲染正文（SEO 与 GEO 都会丢）。
11. 未经确认新增公共 API，或使用 skill 里没写、manifest 里没有的类名。
12. 用 `!` 前缀或内联样式覆盖组件内部私有结构。

## 构建与分发

- 静态页或原型：直接引 Core，不构建。
- 生产多页站：`jquan-extract` 静态提取，或用 `jquanui/vite`、`jquanui/postcss` 在构建期提取。
- SSR：`renderCriticalCss` / `injectCriticalCss` 注入首屏 CSS；React / Vue / Svelte / Next / Nuxt 用 `jquanui/ssr` 适配器，不要自建第二套服务端 CSS 生成器。
- 动态拼接的类名：进 `safelist`，或用 `JquanUI.addSafelist()`。
- 组件按需引入，不要因为省一次请求就把整包塞进首屏。

## 执行工作流

1. 读现有 HTML、主题配置和组件约定，确认项目已用的令牌名。
2. 先写语义结构，补齐 `label`、`button type`、`aria-*`、`alt`。
3. 用原子类完成布局、排版、颜色和状态。
4. 逐个把任意值换成最近的语义令牌，只保留确有意义的精确值。
5. 重复三次以上的类组合提成 `shortcut`，重复的尺度提成主题令牌。
6. 检查 `before` / `after`、`dark`、`hover`、`focus-visible`、`disabled` 和动态状态。
7. 390px 与 1280px 各看一遍，确认无溢出、无遮挡、无孤字换行。
8. 看控制台，用 `JquanUI.debug()` 查未解析类和失败规则。
9. 构建项目跑提取，交付前按 [ACCEPTANCE.md](./ACCEPTANCE.md) 过一遍。

## 版本可用性

[MOTION.md](./MOTION.md) 的语义时长令牌与 [SEO-GEO.md](./SEO-GEO.md) 的 `seo` 组件自 4.76 起提供。项目里先读 `JquanUI.version`：低于 4.76 时改用数字时长刻度（`duration-150` / `duration-200`）和手写 `meta`，不要引用尚不存在的类与 API。伪元素、打印、容器查询、现代 CSS 变体在 4.75 已可用。

## 输出要求

- 输出可直接运行的代码，不只描述方案。
- 默认不创建 CSS 文件，不写 inline style。
- 用了任意值或 CSS，必须写明原因。
- 不虚构类名：不确定就用 `JquanUI.resolve('候选')` 或在项目里验证。
- class 顺序保持稳定：布局 → 尺寸 → 间距 → 排版 → 颜色/边框 → 效果 → 状态 → 响应式。
