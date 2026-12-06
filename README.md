# JquanUI

Runtime atomic CSS and build-time extraction for static sites, Vite, PostCSS and SSR.

## Install

```bash
npm install jquanui
```

## Runtime

```html
<script src="./dist/core/JquanUI@Core.js"></script>
<script type="module">
  const dom = await JquanUI.import('dom');
</script>
```

See [runtime deployment](docs/runtime-guide.md#runtime-deployment) for `componentLoader.baseURL` and browser bundles.

| Property | Type / current value |
| --- | --- |
| `JquanUI.engineVersion` | string / `4.72.0` |

## Browser component importer

Use `JquanUI.import(name, { install: false })` for explicit mounting. See [import options and examples](docs/build-integrations.md#browser-component-importer) and [component docs](components.html).

Review Mode 0.18.1 uses `JquanUI.import('reviewMode')` and remains `onDemandOnly`. See [setup and plan examples](docs/build-integrations.md#review-mode-plan-and-example-pages).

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

[PostCSS setup](docs/build-integrations.md#postcss)

## Config

[Build config](docs/build-integrations.md#config) and [theme tokens](docs/runtime-guide.md#theme-configuration-and-diagnostics)

## Design Tokens

[Import and export tokens](dist/cli/README.md)

## Ecosystem design rule

Reuse components. Update docs, types and [skill](skills/jquanui/SKILL.md). See the [build and favicon guide](docs/build-integrations.md) and [roadmap](ROADMAP.md).

## Release Checks

Run `npm run verify`. See [build and release commands](docs/build-integrations.md#release-checks).
