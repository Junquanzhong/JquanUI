# Build integrations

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

The preview lists the planned files. `--write` generates source, types, a documentation module and a smoke test, then registers the component in the manifest, documentation index and policy tables. Omit `--ui` to generate the service skeleton. Names use lower camel case. Preview and successful writes exit with code 0. Invalid arguments, incompatible checkouts and collisions exit with code 2. `jquan-gen --help` and `jquan-gen --version` work from any directory.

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

## Release Checks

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

Documentation styles import the retained legacy CSS into `layer(legacy)`. The code block's `pre` owns its background. The CSS docs renderer and highlighter add `bg-transparent` to block `code` elements and preserve inline code styles. Run `npm run check:styles` for the style stack and rendered code blocks.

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

## Browser component importer

只引入 Core 后，可以按名称加载 `dist/components` 下的本地组件；导入器会去重并先装依赖：

```html
<script src="./dist/core/JquanUI@Core.js"></script>
<script type="module">
  const dom = await JquanUI.import('dom');
  const [table, select] = await JquanUI.import(['table', 'select']);
  await JquanUI.import('drawer', { install: false }); // 只加载
</script>
```

`JquanUI.import(name | names, { baseURL, timeout, install, nonce })` 接受组件名或数组，也接受带 `.js` 后缀的名称。`baseURL` 默认根据 Core/Full/压缩入口推导；成功脚本与并发请求只执行一次，批量结果保持输入顺序。失败会抛出带 `code`、`component`、`url` 的 `JquanComponentImportError`，修正路径或网络后可重试。组件 API 的 mount、句柄和 destroy 仍按各自文档使用。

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
