# Build integrations

## Review source

在 JquanUI 源码仓库运行 `npm ci`。浏览器按需导入 `reviewMode` 后，选中带唯一 `data-jq-review-key` 或 `id` 的元素，完成编辑，把 `review.exportPlan('json')` 返回的 JSON 字符串保存为 UTF-8 的 `review.json`。

```sh
node scripts/review-source.cjs review.json index.html sections/header.html
```

第一个参数是 ReviewPlan 文件，其余参数是该预览页对应的静态 HTML 源文件。由调用方指定页面与文件的对应关系。工具在这些文件里查找稳定键，按 HTML 解析后的值核对原值。成功退出 0，输出文件、从 1 开始的行列、字段与前后值。例如，客户将首页标题从 `text-md` 改为 `text-lg` 时会看到如下差异。

```text
…/index.html:8:5 [data-jq-review-key="hero"] utility:font-size
- ["text-md"]
+ ["text-lg"]
```

支持已有直接文本节点、`title`、`aria-label`、`aria-description`、图片和热区的 `alt`，以及默认主题下的字号、字重、文字色和背景色原子类。检查这些字段时会跳过简单变体类。项目自定义令牌和复杂类需人工核对。

### 核对从 HTML 模板生成的内容

在 `examples/review-mode-tabs.html` 打开标签页配置审查。切换到“交付说明”，选择文案并调整文字或外观，也可以修改 Tabs 的首尾循环。将 `exportPlan('json')` 返回的方案保存为 review.json，在仓库根目录运行下面的命令。

```sh
node scripts/review-source.cjs --templates --mount review.json examples/review-mode-tabs.html examples/review-mode-tabs.js
```

`--templates` 将原生 `<template>` 内容加入查找范围。克隆节点需保留唯一的审查键或 id，字段原值需与模板一致。报告列出模板开始行、文本或属性的行列，以及修改前后的值。四种外观字段定位到 `class` 属性。若页面和模板中出现同一个定位键，整批报告 `target-ambiguous`。修改共享模板会影响以后从它创建的实例。

同一命令也能定位“项目介绍”里的文案。外部脚本用模板字符串引用文案常量，再调用 `insertAdjacentHTML()` 插入页面。报告把文案定位到 `summaryText` 定义，把文字颜色定位到模板中的 `class` 属性。只检查这类内容时，用 `--templates` 并列出 HTML 和相关的 JS/MJS 文件即可。

```js
const summaryText = '本周交付首页和组件清单。';
const projectSummary = `<p data-jq-review-key="project-summary" class="text-slate-600">${summaryText}</p>`;
document.getElementById('tab-a').insertAdjacentHTML('beforeend', projectSummary);
```

报告以 `[innerHTML]` 或 `[insertAdjacentHTML]` 标出写入方式。后者的位置参数支持 `beforebegin`、`afterbegin`、`beforeend`、`afterend` 四种字符串字面量。两种写法都支持字符串拼接和嵌套模板字符串。每个插值都需能追溯到字符串字面量或同一脚本中先声明的 `const` 字符串。同名常量按使用处的作用域解析。

工具跳过包含运行时表达式、可变绑定、反斜杠转义的整段 HTML。遇到 `target-not-found` 时，请核对这些写法以及文件清单。定位键在所有候选来源中应当唯一。

含组件编辑的方案使用 `schemaVersion: 2`。工具可以定位下列显式 HTML 属性，输出属性所在的行列以及选项修改前后的值。

| 组件 | 可定位的源码属性 |
| --- | --- |
| Carousel | `data-carousel-autoplay`、`data-carousel-indicators`、`data-carousel-progress`、`data-carousel-interval` |
| Tabs | `data-tabs-autoplay`、`data-tabs-loop`、`data-tabs-interval` |
| Select | 原生 `<select>` 的 `disabled`、`data-select-searchable`、`data-select-clearable` |

在 `examples/review-mode-carousel-controls.html` 点击“打开轮播审查”按钮后，开启进度条并导出方案。以上命令的 HTML 参数换为该示例，报告会指出 `data-carousel-progress` 从 `false` 变成 `true` 的位置。

布尔型 `data-*` 属性使用字面值 `true` 或 `false`，间隔使用至少 1200 毫秒的数值。原生 `disabled` 只要存在就代表禁用，恢复可用时应移除整个属性。缺少显式属性时报告 `component-attribute-missing`。若应用在 `mount()` 里覆盖同一选项，即使值恰好相同，也要同时核对挂载代码。Popover 的打开状态由运行时管理。

配置写在 HTML 内联 JavaScript 时，加上 `--mount` 来定位组件字段。在轮播示例中点击“打开轮播配置审查”，修改间隔，把导出的 JSON 保存为 review.json，再运行下面的命令。

```sh
node scripts/review-source.cjs --mount review.json examples/review-mode-components.html
```

工具读取形如 `const api = await JquanUI.import('carousel')` 和 `api.mount('#sample-carousel', { interval: 4000 })` 的调用，核对变量绑定、唯一元素和数值原值，输出配置值所在文件的行列。挂载选择器与导出方案可分别使用该元素的唯一 id 和审查键。组件字段按此模式查找挂载参数，其他字段仍按 HTML 核对。支持上表中的布尔值和间隔。选项来自表达式、对象展开或存在多个候选挂载时，整批转人工核对。

对于外部脚本，在命令中列出该页实际使用的本地 `.js` 或 `.mjs` 文件。以 Tabs 为例，打开标签页配置审查，关闭“首尾循环”，保存导出的 JSON 后运行下面的命令。

```sh
node scripts/review-source.cjs --mount review.json examples/review-mode-tabs.html examples/review-mode-tabs.js
```

报告指向外部脚本中 `loop: true` 的值，并显示从 `true` 到 `false` 的修改。组件 API 可以通过相对路径具名导入，也可以经过多个模块逐级改名。把挂载脚本、中间模块和原始导出模块都列入命令。

```js
// handles.mjs
export const tabs = await JquanUI.import('tabs');
// bridge.mjs
export { tabs as middle } from './handles.mjs';
// entry.mjs
export { middle as uiTabs } from './bridge.mjs';
// app.mjs
import { uiTabs as api } from './entry.mjs';
api.mount('#tabs', { loop: true });
```

```sh
node scripts/review-source.cjs --mount review.json index.html app.mjs entry.mjs bridge.mjs handles.mjs
```

工具按文件和导出名追踪绑定，最终报告值在 `app.mjs` 中的行列。遇到 `mount-module-missing` 时按报告路径补上文件，遇到 `mount-export-cycle` 时核对报告中的文件和导出名。这两种情况均以状态码 2 结束。

中间模块也支持 `export * from './handles.mjs'`。把参与查找的模块都列入命令。多条路径指向同一个原始声明时，工具合并结果。同一名称指向不同声明时，工具以状态码 2 结束，并在 `mount-export-ambiguous` 后列出来源文件和导出名。若该模块显式写有 `export { tabs } from './handles.mjs'`，则按这个声明解析。星号只转发具名导出。

该命令只读。目标缺失、同键多处匹配、标签或原值变化、字段重复时，整批退出 2，标准错误给出原因，标准输出为空。文件读取和 JSON 格式错误退出 1。

## SSR Framework Adapters

`jquanui/ssr` is a dependency-free thin bridge for server rendering. It never imports React, Vue, Svelte, Next, or Nuxt; provide the renderer from the framework already used by the application. Every adapter reuses the same `injectCriticalCss()` extraction and CSP options.

```js
// React (sync)
const { createReactSSRAdapter } = require('jquanui/ssr');
const { renderToString } = require('react-dom/server');

const ssr = createReactSSRAdapter({ renderToString }, {
  critical: { id: 'jquan-critical', nonce: res.locals.cspNonce, minify: true }
});
const page = ssr.renderPage(App, { url: req.url }, { document: true });
res.send(page.html);
```

```js
// Vue (async), Svelte ({ html, head, css }), and pre-rendered Next/Nuxt HTML
const { createVueSSRAdapter, createSvelteSSRAdapter, createNextSSRAdapter } = require('jquanui/ssr');

const vue = createVueSSRAdapter({ renderToString });
const vuePage = await vue.renderPage(app, context, { document: true });

const svelte = createSvelteSSRAdapter({ render });
const sveltePage = svelte.renderPage(Page, { title: 'Docs' }, { document: true });

const next = createNextSSRAdapter({ critical: { nonce: cspNonce } });
const nextPage = next.inject(renderedHtml); // HTML already contains <head>
```

`renderPage()` accepts a string or `{ html, head, css }`; Svelte `head` and `css.code` are preserved when `{ document: true }` creates a document. `inject()` transforms an existing complete response, which is the normal Next/Nuxt integration point. `createSSRAdapter()` is available for any other renderer. The result always contains `html`, `css`, `styleTag`, `classes`, `framework`, `frameworkHead`, and `frameworkCss`.

When the application owns a document shell, pass `document(rendered, options)` in the adapter options. The same factory is used by both `renderPage(..., { document: true })` and `adapter.createDocument(...)`, so the two server entry points cannot drift:

```js
const ssr = createSSRAdapter({
  document({ html, head }) {
    return `<!doctype html><html lang="zh-CN"><head>${head}</head><body>${html}</body></html>`;
  }
});
const page = ssr.renderPage('<main class="p-4">Hello</main>', null, { document: true });
```

## Vite

```js
const jquanUI = require('jquanui/vite');

module.exports = {
  plugins: [
    jquanUI({
      configFile: './jquan.config.cjs',
      report: 'assets/jquan.report.json',
      failOnWarn: true,
      templateInput: './templates',
      templateRoot: './templates',
      templateBundle: 'assets/jquan.templates.js'
    })
  ]
};
```

## PostCSS

```js
const jquanUI = require('jquanui/postcss');

module.exports = {
  plugins: [
    jquanUI({ configFile: './jquan.config.cjs' })
  ]
};
```

PostCSS supports explicit split output:

```js
jquanUI({
  split: true,
  baselineOutput: 'dist/jquan.base.css',
  utilitiesOutput: 'dist/jquan.utilities.css'
});
```

```css
@jquanui baseline;
@jquanui utilities;
```

```css
@jquanui utilities;
```

PostCSS projects that keep client-rendered templates can opt into the same prebundling path:

```js
jquanUI({
  input: ['index.html', 'src'],
  templateInput: 'templates',
  templateRoot: 'templates',
  templateBundle: 'dist/jquan.templates.js'
});
```

<a id="mini-program-wxss"></a>

### 独立微信小程序：预生成 WXSS（4.75.0）

继续使用 `jquanui/postcss`，在 Node 构建期运行，不在小程序内加载 Core 或组件。把 Web 已用的 `theme`（含 `theme.extend`）放在共享的 `jquan.config.cjs` 中。小程序可单独指定 WXML 扫描入口和动态类名：

```js
// postcss.config.cjs
const jquanUI = require('jquanui/postcss');
const shared = require('./jquan.config.cjs');

module.exports = {
  plugins: [jquanUI({
    target: 'wxss',
    root: __dirname,
    input: ['miniprogram/**/*.wxml'],
    config: { ...shared, safelist: ['text-white', 'text-slate-800'] },
    failOnWarn: true
  })]
};
```

```css
/* src/jquan.wxss */
@jquanui utilities;
```

安装开发依赖 `npm i -D postcss postcss-cli` 后，运行 `npx postcss src/jquan.wxss -o miniprogram/jquan.wxss`。在 `miniprogram/app.wxss` 中写 `@import "./jquan.wxss";`。例如共享配置声明 `theme.extend.colors.brand = '#0f766e'` 后，可在页面中使用：

```xml
<view class="flex p-4 bg-brand">
  <text class="{{active ? 'text-white' : 'text-slate-800'}}">你好，小程序</text>
</view>
```

| 选项 | 行为 |
| --- | --- |
| `target: 'wxss'` | 只扫描 WXML，识别静态 `class`；不执行插值、WXS 或拼接表达式。动态类的每个完整值必须进入 `safelist`。默认 Web 目标不变。 |
| `input` | 相对 `root` 的文件、目录或 glob；如未指定，取 `config.content`，未配置时扫描 `**/*.wxml`。没有匹配文件会报错。 |
| `wxssRemBase` / `wxssRemUnit` | 默认每 `1rem` 输出 `16px`。例如设为 `32` 和 `'rpx'` 时输出 `32rpx`。原有 `px` 不转换。 |
| `failOnWarn` | 设为 `true` 时，未知原子类、配置警告、生成失败、跳过规则会阻止输出。也可用 `import { buildExtraction } from 'jquanui/postcss'` 读取 `report.wxssSkippedRules`。 |
| `utilitiesOutput` | 可选，直接写单独的 WXSS 文件。使用上面的 PostCSS CLI 命令时不需要同时设置。 |

实验版只输出简单类选择器及一组基础声明，例如 Flex、间距、尺寸、边框和部分文本、颜色。没有 Web reset、主题变量、状态变体、复杂选择器、Grid 或依赖基线的阴影。暂不支持 `@jquanui baseline`、`split` 和 `templateBundle`。原生组件的跨组件样式隔离仍由宿主小程序管理。构建不持有运行时资源，无需销毁。

本地用 `npm run check:postcss` 验证扫描、输出和诊断。发布前还需导入微信开发者工具，验证全局导入、自定义组件样式隔离，以及 iOS / Android 的实际渲染。浏览器和 Node 检查不能替代这一验收。

## Config

```js
module.exports = {
  content: ['index.html', 'src/**/*.{html,js,jsx,ts,tsx,vue,svelte,astro}', '!src/legacy/**'],
  safelist: [
    { class: 'bg-brand-500', variants: ['hover', 'dark'] }
  ],
  blocklist: [/^debug-/],
  shortcuts: {
    'btn-primary': 'inline-flex items-center justify-center px-4 py-2 rounded-md bg-blue-500 text-white hover:bg-blue-600'
  },
  theme: {
    extend: {
      colors: {
        brand: { 500: '#3366ff' }
      },
      fluid: {
        spacing: { section: ['3rem', '6vw', '6rem'] },
        fontSize: {
          display: { min: '2.25rem', preferred: '6vw', max: '4.5rem', lineHeight: '1.05' }
        }
      }
    }
  }
};
```

## Component scaffold

`jquan-gen` is a separate Node.js 18+ development package. From the JquanUI source root, build and run the local package with npm.

```powershell
npm pack ./packages/jquan-gen
npm exec --yes --offline --package=./jquan-gen-0.1.0.tgz -- jquan-gen component examplePanel --ui
npm exec --yes --offline --package=./jquan-gen-0.1.0.tgz -- jquan-gen component examplePanel --ui --write
```

After npm publication, run `npx jquan-gen@0.1.0 component examplePanel --ui`. The checkout script uses the same generator.

```powershell
node scripts/scaffold-component.cjs examplePanel --ui
node scripts/scaffold-component.cjs examplePanel --ui --write
```

The preview lists the planned files. `--write` generates source, a standalone `.d.ts`, a documentation module and a smoke test. It updates the manifest, documentation index, npm exports, runtime import types and policy tables. `npm run check:component-contract` enforces these assets for new components. The legacy list records existing components for incremental migration. Omit `--ui` to generate the service skeleton. Names use lower camel case. Preview and successful writes exit with code 0. Invalid arguments, incompatible checkouts and collisions exit with code 2. `jquan-gen --help` and `jquan-gen --version` work from any directory.

The UI example declares `jq-example-panel` and optional `data-text` on its host, or calls `api.mount(host, { text })` after `await JquanUI.import('examplePanel', { install: false })`. The importer loads DOM automatically. `mount()` returns `null` for a missing host or a handle for a matched host. `destroy()` removes only the content created by the component. The example renders plain text with atomic classes. The declared host is cleaned up when removed from the page.

Refresh the importer and build outputs after writing a scaffold.

```powershell
node scripts/build-component-import.cjs
npm run build:core
npm run build:bundles
npm run build:component-deps
npm run build:dom-boundary
npm run manifest
```

`npm run check:scaffold` packs and installs the CLI offline in an isolated fixture, generates both templates via the installed command and runs the UI smoke test in a browser. Add the new component's actual behavior and regression tests before release. New components count toward the package file and size limits.


<a id="component-anti-patterns"></a>
## Component anti-pattern checks

在源码根目录执行 `npm ci` 后运行 `npm run check:anti-patterns`。检查读取组件清单及其独立源码，使用 Acorn 分析 JavaScript，无需启动页面或加载运行时。通过时退出 `0`，有新增命中、过期豁免或配置错误时退出 `1`。诊断包含组件文件、行号、规则与匹配内容。快检和完整检查都会执行扫描及正反夹具。

| 规则 | 检查范围 | 调整方式 |
| --- | --- | --- |
| 全局 DOM 查询 | 复用 DOM 边界，按组件限制可识别的 `document.querySelector` 等原生调用 | 公共目标解析用 `domApi.query`，组件根节点内可用原生查询 |
| 浮层坐标 | 同一函数读取元素矩形并写入 `left` 和 `top`，包括简单的本地写入助手 | 栈、焦点与销毁接入 OverlayManager，定位优先复用现有组件的实现或采用 CSS Anchor Positioning |
| 硬编码颜色 | 样式声明、内联写入与常见颜色任意值中的十六进制或数值颜色函数 | 使用语义原子类、CSS 变量或主题令牌 |
| 重复模板 | 跨组件的相同静态模板骨架，至少四个常见 HTML 开始标签和 120 字符，忽略插值表达式和部分空白 | 对照交互与销毁契约，复用原组件或共享渲染助手 |
| 固定断点 | 字面量视口宽度媒体查询、`matchMedia` 和直接比较 `innerWidth` 的数值 | 优先使用容器查询变体，视口级行为读取项目断点配置 |
| 大层级 | CSS、内联写入和 `z-[…]` 中绝对值至少为 1000 的整数字面量 | 使用现有层级配置或 OverlayManager 的栈 |

全局 DOM 调用的豁免沿用 `config/dom-boundary.json`。其余规则按文件、规则、匹配内容及出现次数登记在 `config/component-anti-patterns.json`，每条记录保留理由。移除历史实现时同步删减对应记录。动态样式、跨函数的数据流和形状不同的模板仍需代码审查。

## Release Checks

Install the public release with `npm install jquanui`. To test changes from source, run `npm ci` and `npm pack` in the source checkout, then `npm install /path/to/jquanui-4.72.0.tgz` in the consuming project. `npm run smoke:pack` packs and tests that installation with CommonJS, ESM, Edge and strict TypeScript. `dist/manifest.json` tracks release metadata and `components.manifest.json` drives source builds. The browser loader uses a catalog embedded in Core, so neither file is required by the installed runtime. Regenerate the catalog from the source checkout.

```bash
npm run check -- --only quick --jobs 3
npm run check -- --only browser --shard 1/3 --retry-browser
npm run check:dist
npm run check:component-contract
```

`--only` accepts a named group, `quick` or `browser`. `--shard INDEX/TOTAL` assigns checks in round-robin order to isolated CI jobs. `--jobs` accepts 1–32 and values above 1 apply to `quick` and `syntax`. `--retry-browser` retries each failed browser command once. Persistent failures retain the original check exit behavior. A plain `npm run check` stays serial and stops at the first failure. `check:dist` recomputes the importer catalog, compressed Core, Components and Full in memory and fails on drift.

The CI workflow runs a quick job and three Edge shards on Windows. The release workflow runs `npm run verify` and uploads a tarball on `v*` tags or manual dispatch; it does not publish to npm or produce npm provenance. Before publishing, check the tarball's `homepage`, `author`, `repository` and `bugs` fields against the public project. These identifiers make it easier to verify the project and report bugs, but do not guarantee a third-party score. Evaluate npm Trusted Publishing and provenance separately when wiring up a publish workflow. A clean checkout does not need a pre-existing `verification/` directory; generated screenshots stay out of the repository.

For typed browser components, load `jquanui/core` in browser code and use `await JquanUI.import('table')`. Types can be imported separately, for example `import type { TableApi } from 'jquanui/components/table'`. The 20 high-frequency component subpaths support type-only imports and inference for both bare names and names ending in .js.
Select, Table, Modal, Tabs, Dropdown, TagInput, DateTimePicker, Upload, Tree, FormValidator, SchemaForm, CRUD, Pagination, Review Mode, MediaPicker, RelationPicker, FilterBuilder, QueryToolbar, Toast and i18n are covered.

~~~ts
import 'jquanui/core';
import type { UploadOptions } from 'jquanui/components/upload';
const options: UploadOptions = { url: '/api/upload', autoUpload: false };
const upload = await JquanUI.import('upload', { install: false });
const handle = upload.mount('#upload', options);
handle?.destroy();
~~~

Dropdown resolves to its declarative plugin descriptor. Its open, close and select events expose typed detail. Upload responses, custom field values and relation records use unknown where the application supplies the data.
Run npm run check:types-surface for strict NodeNext checking and npm run smoke:pack to verify the installed subpaths.

仓库的 skills/jquanui/SKILL.md 是正式 Skill。npm run build:skill 从 package.json 同步生成区块，其他内容原样保留。npm run manifest 会先同步版本。npm run check:docs 检查副本和版本漂移。

Run checks from the repository root. The full suite runs every group in order and stops at the first failing check. Each group can run by itself.

```bash
npm run check
npm run check -- --list
npm run check -- dom-resolver
npm run check -- --list syntax
```

| Group | Coverage |
| --- | --- |
| `component-lifecycle` | Browser component lifecycles, date controls, overlays and data views |
| `dom-resolver` | Shared DOM resolver batches and Router lifecycle |
| `contracts` | Release metadata, package budgets, documentation, dependency and build checks |
| `runtime` | Template, Core and type surface regressions |
| `syntax` | Node syntax checks for scripts and distribution entry points |

Each check runs in its own Node process. The runner prints each command and returns the exit code of the first failed check. An unknown group or extra argument exits with code 2. The named npm checks still work independently. Use the full suite when accepting a change.

Only `ex.html` imports CSS Extras into `layer(extras)`. Shared documentation styles do not import the extension. The code block's `pre` owns its background. The CSS docs renderer and highlighter add `bg-transparent` to block `code` elements and preserve inline code styles. Run `npm run check:styles` for the style stack and rendered code blocks.

```bash
npm run verify
```

`npm run check:version` checks current runtimes, CLI, manifest, summary and doc labels against package.json; success exits 0, drift/missing/invalid input exits 2. Historical Core exports stay independent. `verify` refreshes metadata, runs checks and pack/install smoke. See the build-toolchain docs.

Template runtime behavior has an independent regression gate:

```bash
npm run check:template-runtime
```

It covers syntax and loops, compiled-cache limits, asynchronous external includes and request deduplication, safe rendering, include-cycle errors, and DOM mount/update/destroy behavior. The same gate runs as part of `npm run check`.

The developer component catalog has a structural and browser gate:

```bash
npm run check:component-docs
npm run check:component-docs:browser
```

The browser gate opens `components.html` in an isolated Edge session and verifies all 76 modules, the Select and Data previews, iframeBridge handshake/request flow, console errors, and 390px horizontal overflow.

This README contains the detailed CLI, Vite, PostCSS, SSR, report, and token bridge documentation. The repository also keeps a modular copy at [dist/cli/README.md](../dist/cli/README.md); that duplicate developer file is excluded from the npm tarball.

The repository keeps two minimal visual QA fixtures, `qa-smoke.html` and `qa-regression-4.html`. They load the current Core and provide responsive atomic-class surfaces for `npm run check:visual`.

## CLI

Create a starter config:

```bash
npx jquan-extract --init
```

Extract static CSS:

```bash
npx jquan-extract --input ./src --output ./dist/jquan.css --report ./dist/jquan.report.json --fail-on-warn
npx jquan-extract --doctor --json
```

For long-lived sites, generated CSS can be split into a reusable baseline and page-specific utilities. The default `jquan.css` output is unchanged:

```bash
npx jquan-extract --input ./src \
  --baseline-output ./dist/jquan.base.css \
  --utilities-output ./dist/jquan.utilities.css --minify
```

The Node API exposes the same coordinated parts without a second parser:

```js
const build = extractFromFiles(['index.html', 'src'], { minify: true });
console.log(build.baselineCss, build.utilityCss, build.css);
```

Load the baseline before the utilities. Reuse the baseline only while the Core version, theme, and plugin configuration remain the same.

Render static HTML pages with shared templates:

```bash
npx jquan-extract --render-html ./pages --html-output ./dist --templates ./templates --data ./site.json
npx jquan-extract --bundle-templates ./templates --template-bundle-output ./dist/jquan.templates.js --templates ./templates
```

## Core workflow

`dist/core/JquanUI@Core.js` is the readable, canonical runtime source. Use it when debugging or inspecting the engine. `js/JquanUI@core.min.js` is the minified browser artifact for local static pages and production prototypes; generate it from the current Core source instead of editing it manually.

```bash
npm run build:core
npm run build:bundles
npm run check:core
npm run check:bundles
```

`build:core` compresses the latest Core with Terser. `build:bundles` uses the locked Terser formatter (no compression transforms or mangling) to compact component code in Components and Full; install development dependencies with `npm ci`. It deterministically rebuilds the bundles from `dist/components/components.manifest.json`. `check:core` validates minified syntax and runs the Core regression suite; `check:bundles` rejects missing, duplicated, or stale component bundles. The package browser entry remains `dist/core/JquanUI@Core.js`; the minified file is provided as a convenient standalone browser artifact.

## Arbitrary values and typography

Arbitrary values keep nested `calc()`, `env()`, `image-set()`, and safe data URLs, while rejecting unbalanced delimiters, legacy `expression()` / binding / behavior declarations, escaped at-rules, and JavaScript URLs. Prefer theme tokens and semantic utilities before using bracket syntax.

Core typography mappings include `text-shadow-none`, `text-shadow-sm`, `text-shadow-md`, and `text-shadow-lg`. Use `text-shadow-[...]` only for a genuinely custom text shadow. For a composite native CSS `font` declaration, use `font-[700_1rem/1.5_sans-serif]`; for ordinary typography, prefer composing semantic classes such as `font-bold text-md leading-normal font-sans`.

## Review Mode plan and example pages

Review Mode 0.18.1 edits text, 35 utility fields, allowed attributes and mounted options; Carousel 1.8+ supports no-loss `indicators` / `progress` switches. Import with `JquanUI.import('reviewMode')`, then `configure({enabled:true,root})` and `open()`. It reuses Copy; `onDemandOnly` excludes it from Core/min/Full/Components but retains its importer catalog entry. URL/config alone do not load it: application entries handle loading/retries. Plans support copy, drafts, undo/redo and application; source mapping remains application work.

`applyPlan(plan)` dry-runs page, unique locator, schema and original-value checks. Use `{dryRun:false}` in an open, clean session with no issues. Changes support undo/reset/destroy; external updates and interrupted callbacks remain conflicts. Ctrl/Cmd+Z and Shift+Z/Y undo/redo applied history; text fields keep native undo. Refresh preserves focused dirty text/attribute/number input and caret; clean fields follow source. Selection, explicit edits and closing discard unsubmitted input, excluded from saved/exported plans. Examples: [live input](../examples/review-mode-input-drafts.html), [manual-copy fallback](../examples/review-mode-manual-copy.html), [plan application](../examples/review-mode-apply.html). Copy failure exposes a selectable read-only plan.

## Existing component integrations

Dialog, Modal, Drawer, Popover and Select consume OverlayManager for ordered dismissal and focus restoration. Load with `await JquanUI.import('popover')` or `await JquanUI.import('drawer')`; the local importer loads dependencies. Popover mount returns a stable handle and preserves the boolean state API; Drawer exposes Modal lifecycle state. See the component pages for options, teardown and limitations.

i18n now documents nested/flat messages, initialization, persistent switching, dynamic roots and structured text. Carousel/Tabs pages include complete declarative and imperative examples plus API summaries; mount options before automatic enhancement. Project skill examples follow the same lifecycle.

Carousel/Tabs expose stable handles, cancel stale callbacks on update/destroy and isolate replacements. Carousel update restores its original content snapshot. See component API pages and run `npm run check:highfreq-lifecycle` for four-entry regression.

## Favicon integration

The standalone `favicon` component manages the browser tab icon without adding a favicon library. Load `dist/components/favicon.js` after Core, then install it:

```html
<script src="./dist/core/JquanUI@Core.js"></script>
<script src="./dist/components/favicon.js"></script>
<script>
JquanUI.use(JquanUIComponents.favicon);
JquanUIComponents.faviconApi.set('/assets/brand.svg');
JquanUIComponents.faviconApi.badge(12, { color: '#dc2626' });
JquanUIComponents.faviconApi.status('success');
</script>
```

Use `create()` for an independently managed handle, `watch({ light, dark })` for a theme-aware icon, `clear()` to return to the instance base icon, and `restore()` or `destroy()` to return the original `<link rel="icon">`. Sources may be a safe image URL, a sanitized SVG string, or a canvas. Badge text is capped and SVG input rejects scripts, event attributes, and unsafe resource protocols.

## Typed CSS token properties

Run `jquan-tokens properties --input ./jquan.config.json --output ./tokens.css` and load the generated file with `<link rel="stylesheet" href="./tokens.css">`. JavaScript build scripts can call `exportProperties(config)` from `jquanui/tokens` to get the CSS string.

The exporter reads `theme` and `theme.extend` and supports flat hex colors, one level of color shades, and literal pixel values or the string `"0"` for spacing, radius, and font size. Font-size tuples contribute their first value. Token names may contain ASCII letters, digits, underscores, and hyphens. Unsupported values or conflicting names fail before the output file is written.

Use `var(--jq-token-color-accent, #3070a0)` in CSS or JquanUI arbitrary values. The generated CSS registers each token with `inherits: true` and its configured initial value. The accompanying `:root` declarations keep the tokens available when the browser ignores registration. A registered token can interpolate between typed values. See `npm run check:property-registration` for the browser contract.

## Browser component importer

手动用 script 标签加载时，先加载并注册依赖，例如 Select 和 Popover 都需要 OverlayManager。使用导入器可以自动处理这些依赖。

只引入 Core 后，即可按名称加载本地或 CDN 上的组件。默认从标准的 `dist/core/` 或 `dist/full/` 入口定位相邻的 `dist/components/`。旧版 `js/` 入口指向上一级的 `dist/components/`，其他路径回退到相对页面的 `./dist/components/`。

```html
<script src="./dist/core/JquanUI@Core.js"></script>
<script type="module">
  const dom = await JquanUI.import('dom');
  const [table, select] = await JquanUI.import(['table', 'select']);
  await JquanUI.import('drawer', { install: false }); // 只加载
</script>
```

`JquanUI.import(name | names, { source, baseURL, timeout, install, nonce })` 接受组件名或数组，也接受带 `.js` 后缀的名称。Promise 返回 API 或插件，批量结果保持输入顺序。默认超时 15000 毫秒，自动安装并继承入口的 CSP nonce。失败抛出带 `code`、`component`、`url` 的 `JquanComponentImportError`。实例挂载与销毁按各组件文档执行。

### 组件来源与加载方案（4.75.0）

在 Core 前设置全局默认值。4.73.0 已支持自动推导和自定义 baseURL，显式 source 需使用新版入口。

```html
<script>
  window.JQUAN_CONFIG = { componentLoader: { source: 'jsdelivr' } };
</script>
<script src="./dist/core/JquanUI@Core.min.js"></script>
<script type="module">
  const modal = await JquanUI.import('modal');
  const tabs = await JquanUI.import('tabs', { source: 'local' });
</script>
```

| source | 目录 |
| --- | --- |
| auto（默认） | 根据入口推导，单次指定可恢复自动模式 |
| local | 相对 document.baseURI 的 ./dist/components/，受 HTML base 标签影响 |
| jsdelivr | https://cdn.jsdelivr.net/npm/jquanui@{engineVersion}/dist/components/ |
| unpkg | https://unpkg.com/jquanui@{engineVersion}/dist/components/ |

优先级从高到低为单次 baseURL、单次 source、全局 baseURL、全局 source、auto。自建地址用 baseURL。内置 CDN 使用引擎版本，需对应 npm 包已发布。无效来源在请求前报 COMPONENT_INVALID_OPTIONS。必需依赖使用同一配置，Full 内置和已注册组件直接复用。同名并发共享第一个脚本请求的地址、nonce 和超时，各调用保留自己的 install 选项。下载失败不会自动访问其他源，可显式换源重试。

在 CSS 文档的「介绍与安装 → 组件加载方案」搜索并勾选组件，选择 Core 后复制 HTML。npm 和 CDN 不提供 Full；仅使用 GitHub 本地文件时可选 Full。估算按本地构建的 gzip 字节数累加，包含入口、去重后的必需依赖及 Full 未内置的脚本，忽略缓存、可选协作和网络开销。混合部署示例的配置需合并到已有 JQUAN_CONFIG。页面卸载时自动移除监听。

更新导入目录用 `node scripts/build-component-import.cjs`，再依次执行 `npm run build:core`、`npm run build:components`。后者读取依赖矩阵和发行脚本生成文档专用的 `content/load-sizes.mjs`。用 `npm run check:dist` 检查漂移，运行 `node scripts/check-load-plan.mjs` 校验计算及示例，退出 0 表示通过。

## Documentation conventions

JquanUI follows **reuse first, evolve existing components, then add independent components**. If an existing component lacks a general capability, extend it with backward-compatible API, types, documentation, and regression coverage; new components consume the extension instead of duplicating HTTP, storage, state, table, pagination, validation, or template logic.

Every new component, feature, public API, configuration option, variant, or atomic utility requires accompanying documentation. Extensions update the existing documentation. Each entry should state its purpose, import/install path, minimum example, parameters or class names, return/state behavior, dependencies, limitations, and composition with existing JquanUI components. Run `npm run check:docs` before accepting a change.

## Runtime metadata

Runtime metadata has no arguments, component dependencies or cleanup:

| Property | Type / current value | Contract |
| --- | --- | --- |
| `JquanUI.engineVersion` | string / `4.72.0` | Pure semver, equal to debug/metrics/ready version |
| `JquanUI.versionLabel` | string / `Enterprise Plugin Lifecycle` | Descriptive label |
| `JquanUI.version` | string / `4.72.0 (Enterprise Plugin Lifecycle)` | Historical display value, retained for compatibility |

```js
console.log(JquanUI.engineVersion, JquanUI.versionLabel);
```

The public `jquanui/core-archive-v4.5` entry remains available for historical projects; current development uses `jquanui/core`.

## 组件更新与卸载

各组件完整用法见 content/components/。命令式实例卸载时调用 destroy。

- ApprovalFlow / ReviewQueuePanel：approve/reject 保留焦点。labels 只配置显示文案，业务应用处理审批。
- CommentThread：replyMode:request 交给应用表单，再调用 reply。
- NavigationBuilder / DashboardStats：用稳定 ID/key 保留输入框或指标卡。
- AuditTimeline / RecentActivityFeed：prepend 保留已有卡片。
- AssetFolderTree：activate 展开祖先，toggle 单独控制分支。
- QuickActionLauncher：labels.search/empty 本地化，监听 execute 执行业务。
- RoleMemberAssigner：change 返回关系快照，labels.assign/remove/members 本地化。
- TaskInbox：labels.done/snooze/status 本地化，到期提醒由应用调度。
- NotificationCenterPanel：labels.markRead/read 本地化，change 返回 unreadCount。
- DataFilterPresetBar：用 detail.preset?.filters 更新列表，activate('') 清空。
- WorkspaceSwitcher：activate 保留焦点，空字符串清空。
- TagInput：chip-keyboard/native-form。Pagination：stable-lifecycle。
