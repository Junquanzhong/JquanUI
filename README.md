# JquanUI

Atomic CSS runtime and build-time extraction.

**4.75.0** · Core + on-demand components. See [print, modern CSS and font assets](docs/4.75-css.md).

## 4.75.0 migration

**Breaking change for Full users:** npm no longer ships `dist/full/`, `jquanui/full` or `jquanui/full.min`. Replace Full with Core and await `JquanUI.import()` for the components you use. If you need time to migrate, pin `jquanui@4.73.0` or download [Full from GitHub](https://github.com/Junquanzhong/JquanUI/tree/v4.75.0/dist/full).

**升级前检查依赖**。4.73.0 移除了 27 个组件入口，4.75.0 另移除 siteLocaleSwitcher.js。已有站点请改用 i18n 的 data-i18n-switcher 按钮或 await i18n.setLocale(locale)，通过 i18n.on('change', handler) 监听；仅筛选内容时使用原生 select。请先替换对应的 import、脚本路径和组件调用。静态布局可从 UI 展示页复制 HTML，数据和事件由业务页面接入。暂未迁移的项目请运行 `npm install --save-exact jquanui@4.72.0`，避免版本范围自动升级。 [完整迁移清单](CHANGELOG.md#4730---2026-12-15)

## Install

```bash
npm install jquanui
```

For source builds, run `npm ci` and `npm pack` in the checkout, then install the generated tarball.

## Minified browser builds

Start with `jquanui/core.min` or the explicit versioned CDN script below. For compatibility, `jquanui/components.min` can still be loaded after Core.

- `https://unpkg.com/jquanui@4.75.0/dist/core/JquanUI@Core.min.js`
- `https://unpkg.com/jquanui@4.75.0/dist/components/JquanUI@components.min.js`
- `https://cdn.jsdelivr.net/npm/jquanui@4.75.0/dist/core/JquanUI@Core.min.js`

## Runtime

```html
<script src="./dist/core/JquanUI@Core.js"></script>
<script type="module">
  const dom = await JquanUI.import('dom');
</script>
```

For local hosting, copy `dist/core/` and `dist/components/` from the package, preserving their layout. A standard CDN Core URL loads components from that same version. For bundled or rewritten URLs set `window.JQUAN_CONFIG = { componentLoader: { source: "jsdelivr" } }` before loading Core, or use `unpkg`, `local` or a custom `baseURL`.

[Browser deployment and componentLoader.baseURL](docs/runtime-guide.md#runtime-deployment)

| Property | Type / current value |
| --- | --- |
| `JquanUI.engineVersion` | string / `4.75.0` |

## Browser component importer

Use `JquanUI.import(name, { install: false })` for explicit mounting. See [import options and examples](docs/build-integrations.md#browser-component-importer) and [component docs](components.html).

Review Mode 0.18.1 uses `JquanUI.import('reviewMode')` and remains `onDemandOnly`. [Examples](docs/build-integrations.md#review-mode-plan-and-example-pages).

## Runtime variants

[Runtime guide](docs/runtime-guide.md) covers container queries, `position-area-top`, `view-transition-group-nearest`, and state variants.

- `JquanUI.getMetrics()` for counts and timings. Run `npm run benchmark:core` or `npm run check:core-performance` for the 2500-node suite.
- `JquanUI.prefetch()` uses `maxClasses`, `maxBytes`, and `timeoutMs`.
- `JquanUI.compile` and `JquanUI.flush` report processed, unresolved, failed, pending and cancelled work. See `stylesheet-unavailable`, `config-changed`, and `check:core-compile` in the runtime guide.
- `checkClasses` reports resolved, unresolved, ignored (`jquan-ready`), skipped, `resolve-error` and `insert-error`. Run `npm run check:core-diagnostics`.
- Shadow DOM adoption defaults to `scan: true, observe: true`. See `getAdoptionStatus` and how detach preserves third-party adopted sheets.

## Browser data layer

See the [Data guide](skills/jquanui/DATA.md) and [examples](docs/runtime-guide.md#browser-data-layer) for `createCollection`, `createDatabase`, `createMemoryAdapter`, `createStorageAdapter`, `createIndexedDBAdapter`, `createHttpSyncAdapter`, `createTableDataSource`, `createCrudDataSource`, `createFilterBuilderMatcher`, `liveQuery`, `collection.sync`, `collection.changes`, `collection.applyChanges` and `paginationApi.updatePage`.

## CLI

[Extraction and template commands](docs/build-integrations.md#cli) · [`jquan-gen` component scaffolds](docs/build-integrations.md#component-scaffold)

## CSS Migration Audit

[Migration reports](docs/css-migration-and-node-api.md#css-migration-audit)

## Node API

[Extraction and critical CSS](docs/css-migration-and-node-api.md#node-api)

## SSR Framework Adapters

[SSR setup and adapters `createReactSSRAdapter` / `createNextSSRAdapter`](docs/build-integrations.md#ssr-framework-adapters)

## Vite

[Vite setup](docs/build-integrations.md#vite)

## PostCSS

[PostCSS setup](docs/build-integrations.md#postcss) · [Mini Program WXSS (experimental, 4.74 development)](docs/build-integrations.md#mini-program-wxss)

## Config

[Build config](docs/build-integrations.md#config) and [theme tokens](docs/runtime-guide.md#theme-configuration-and-diagnostics)

## Design Tokens

[Import and export tokens](dist/cli/README.md)

## Ecosystem design rule

Reuse components. Update docs, types and [skill](skills/jquanui/SKILL.md). See the [build and favicon guide](docs/build-integrations.md) and [roadmap](ROADMAP.md).

## Release Checks

Run `npm run verify`. See [build and release commands](docs/build-integrations.md#release-checks).

