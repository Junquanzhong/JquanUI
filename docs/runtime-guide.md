# Runtime variants

## Container queries

Use `container-type-inline-size` on the query container, then use the `@size:` variant on descendants. Container thresholds are independent from viewport breakpoints, so a reusable component responds to its own available width:

```html
<article class="container-type-inline-size">
  <div class="grid grid-cols-1 gap-4 @sm:grid-cols-2 @lg:grid-cols-3">
    ...
  </div>
</article>
```

Named containers accept both readable orders: `@sidebar/lg:` and `@lg/sidebar:` mean the same thing. The latter follows the usual size-first variant flow and is recommended for new code. Nested container variants are composed in the order written:

```html
<aside class="container-type-inline-size container-name-sidebar">
  <div class="@sm/sidebar:p-4 @md/sidebar:grid @md/sidebar:grid-cols-2">
    ...
  </div>
</aside>
```

For a one-off threshold, use an arbitrary condition such as `@[min-width:400px]:grid-cols-2`; for a named one-off condition, use `@sidebar/[min-width:400px]:grid-cols-2`. Configure repeated project thresholds once instead of scattering values:

```js
window.JQUAN_CONFIG = {
  theme: {
    extend: {
      containers: { sidebar: '30rem', wide: '48rem' }
    }
  }
};
```

Then `@wide:grid-cols-2` uses the configured threshold. Keep threshold aliases and container names distinct where possible; if both sides are custom names, the recommended size-first form `@wide/sidebar:` wins deterministically. Invalid names and conditions are ignored, and nested `@...:` variants are emitted through the same runtime and build-time ordering pipeline.

## Pseudo-elements and state variants

`before:` and `after:` create an empty pseudo-element automatically, so common decorations do not need a separate CSS file:

```html
<div class="relative before:absolute before:inset-0 before:rounded-lg before:bg-brand-500/10">
  Atomic decoration
</div>

<button class="after:content-['New'] after:ml-2 after:text-xs after:text-brand-500">
  Inbox
</button>
```

Use `content-none` to suppress generated content. Attribute and scrollbar variants cover common component states and browser chrome:

```html
<button aria-expanded="true" class="aria-expanded:bg-brand-500 aria-expanded:text-white">Menu</button>
<div data-state="open" class="hidden data-[state=open]:block">Panel</div>
<div class="overflow-auto scrollbar:w-2 scrollbar-thumb:bg-brand-500/40 scrollbar-thumb:rounded-full">...</div>
```

Range, language, input capability, arbitrary selector, and feature-query variants keep responsive and compound states atomic:

```html
<nav class="max-md:hidden pointer-fine:hover:bg-brand-500"></nav>
<span class="lang-en:tracking-wider not-lang-en:font-serif"></span>
<header class="[.scrolled_&]:bg-black/90"></header>
<div class="supports-[backdrop-filter:blur(1px)]:backdrop-blur-md"></div>
<div class="[@media(max-width:760px)]:hidden"></div>
```

`lang-en:` uses native `:lang(en)`, so it matches `<html lang="en">`, regional tags such as `en-US`, and inherited language from a localized subtree. Keep the default typography first and add only the language-specific correction, for example `class="text-xl lang-en:text-lg"`.

Native dialog, popover, validation, and entry-transition states are available as variants:

```html
<dialog class="opacity-100 starting:opacity-0 modal:flex"></dialog>
<div popover class="opacity-0 popover-open:opacity-100 starting:opacity-0"></div>
<input class="border-gray-300 user-invalid:border-red-500 user-valid:border-green-500">
<main inert class="inert:opacity-50 inert:pointer-events-none"></main>
```

Safe-area utilities support both the raw device inset and an additional semantic offset:

```html
<header class="pt-safe px-safe-4"></header>
<nav class="fixed bottom-safe pb-safe-2"></nav>
<main class="min-h-dvh"></main>
```

Large projects can opt into deterministic cascade layers without changing the compatibility default:

```js
window.JQUAN_CONFIG = {
  cascadeLayers: true
};
```

The engine then emits `jquan-reset`, `jquan-theme`, `jquan-components`, and `jquan-utilities` in a fixed order. Runtime rules, cached rules, static extraction, SSR output, themes, and plugins use the same layer model. Enable this at the start of a project or validate existing overrides before adopting it in an established codebase.

Theme colors accept modern CSS color spaces and functions:

```js
window.JQUAN_CONFIG = {
  theme: {
    extend: {
      colors: {
        brand: 'oklch(62% 0.2 250)',
        wide: 'color(display-p3 0.9 0.2 0.4)',
        adaptive: 'light-dark(#ffffff, #030303)'
      }
    }
  }
};
```

They work with the normal color surface and opacity suffixes:

```html
<div class="bg-brand/20 text-wide border-adaptive/30 ring-brand shadow-brand shadow-lg"></div>
```

Anchor Positioning and View Transitions also have semantic utility entry points:

```html
<button class="anchor-name-[--tooltip]">Anchor</button>
<div class="position-fixed position-anchor-[--tooltip] position-area-top">Tooltip</div>
<article class="view-transition-name-card view-transition-group-nearest">Card</article>
<html class="view-transition-types-[--route]">
```

Use `anchor-scope-*`, `position-try-*`, `position-try-order-*`, and `position-visibility-*` for fallback and visibility policy. Use `position-area-[...]` only for a project-specific area; common top, bottom, left, right, and span combinations have semantic mappings. These properties are progressive enhancement: preserve a normal-flow or fixed-position fallback for browsers without Anchor Positioning or View Transitions.

RGB channel themes continue to emit compatible `rgb()` / `rgba()` values. Modern colors use `color-mix()` only when an opacity suffix or shadow alpha is required.

## Budgeted runtime prefetch

Use `JquanUI.prefetch()` to warm styles for an upcoming route, dialog, async block, or component before it becomes visible. It accepts only explicit class names, never scans the DOM, and reuses the same parser, canonical rule ordering, CSSOM sheet, and cache as normal runtime compilation.

```js
const result = JquanUI.prefetch([
  'grid',
  'gap-4',
  'hover:bg-primary/90',
  'before:block'
], {
  maxClasses: 40,
  maxBytes: 32000,
  timeoutMs: 16
});

console.log(result.accepted);
console.table(result.skipped);
```

`maxClasses` limits the number of unique expanded tokens considered in one call. `maxBytes` limits the UTF-8 bytes of new CSS prepared for insertion, and `timeoutMs` limits synchronous work. Defaults are `100`, `100000`, and `50`. The result contains `requested`, `accepted`, `skipped`, `ruleCount`, `bytes`, `durationMs`, the effective budgets, `reason`, and `truncated`. Each skipped item reports `max-classes`, `max-bytes`, or `timeout`. Already processed classes remain accepted without duplicate rules or byte cost; unresolved explicit classes follow the normal runtime diagnostic path and can be inspected with `JquanUI.debug()`.

Pass complete class names such as `md:grid` or `hover:bg-primary/90`. Do not pass unbounded patterns such as `hover:*` or `bg-*`. Use `compile()` for an awaitable known batch; use `prefetch()` when warming optional UI requires a bounded, observable result.

## Core performance benchmark

Run the cross-platform Chromium benchmark when changing the scanner, parser, rule ordering, cache, observer, Constructable Stylesheet, or build extractor:

```bash
npm run benchmark:core
npm run check:core-performance
```

`benchmark:core` records three samples and writes `reports/core-performance.json`. It covers a 32-node cold page, a 2500-node cold page, cache hydration of the same large page, a 160-item MutationObserver batch, adoption into 100 ShadowRoots, and static extraction of 2500 source nodes. The report includes min/median/max durations, browser and hardware identity, cache state, rule counts, source/minified/gzip bytes, configured budgets, and per-budget results.

`check:core-performance` runs the same workload and exits non-zero when a median exceeds its conservative regression budget or a correctness check fails. Set `JQUAN_BROWSER` when Edge, Chrome, or Chromium is not installed in a standard location. Use `--samples N` and `--output FILE` for controlled local experiments. Compare reports from the same machine and browser; do not publish one workstation's timing as a universal speed claim, and do not treat a single faster sample as proof of an optimization.

## Dynamic compilation completion

`npm run build:bundles` formats both Core and components in Full with the locked Terser formatter (`compress: false`, `mangle: false`, license comments retained); standalone sources keep development comments. Use `npm run check:bundles` to detect generated drift. The public archive export remains available.

Core alone provides `compile(classes, { sync: false })` and `flush({ maxMs: Infinity })`, both returning `Promise<CompileResult>`. Inputs may be a string or iterable; variant groups expand and duplicate tokens collapse. Default cold queues of at most 20 classes run synchronously; larger queues use idle chunks of at most 40. `await compile()` waits for the requested classes, including already processed ones, rather than unrelated future work. `{ sync: true }` synchronously drains the shared queue and may block the main thread.

```js
const done = await JquanUI.compile(['grid', 'gap-4', 'hover:(bg-primary/90 text-white)']);
if (done.complete && !done.cancelled && !done.unresolved.length && !done.failed.length) {
  showPreparedContent();
}

const pending = JquanUI.compile(dynamicClasses);
const partial = await JquanUI.flush({ maxMs: 8 });
console.log(partial.pending, partial.reason);
const completed = await pending;
```

Results contain `requested`, `processed`, `unresolved`, `failed`, `pending`, `complete`, `cancelled`, `reason`, `remaining` and `durationMs`. `processed` means an attempt finished; `complete` means none of this request remains pending. Check unresolved and failed separately: failed classes may have partially inserted rules, and browsers can silently ignore invalid declarations. `remaining` is the shared queue snapshot, while compile duration includes scheduling wait. Results are detached arrays; diagnostic sample limits do not truncate them.

`flush()` performs cooperative synchronous work before returning its Promise. A nonnegative numeric `maxMs` is checked before each class; `0` processes none, omission drains the queue. One resolver/CSSOM operation is indivisible and can overrun the budget. Invalid budgets throw `RangeError`. Partial results use `reason: 'budget'`; a reentrant flush uses `'busy'` and cannot recursively drain. It neither scans DOM nor runs plugin scan hooks, and it does not consume undelivered MutationObserver records. Insert DOM before using `enhance(root)`, or compile explicit classes before revealing content. `isReady()`/`jquan:ready` only covers initial readiness.

`destroy()` and supported first late configuration settle pending requests with `cancelled: true` and `reason: 'destroyed'`/`'config-changed'`. Missing stylesheets settle with `'stylesheet-unavailable'` and pending classes; restore the sheet and retry compile/flush. Normal completion uses null reason. Ignore stale async UI results after view teardown. Processed outcomes, including unresolved/failed attempts, are reused and preserved by cache format 5; earlier cache formats invalidate. Repeated compile is not a retry for an already processed failure after token changes. See [the runnable example](../examples/core-compile-completion.html), `content/jit-syntax.js`, and `npm run check:core-compile`.

## Read-only batch class diagnostics

Core provides `checkClasses(classNames, options?)` to query current resolution without inserting CSS, draining queues, scanning DOM or updating Core's processed classes, diagnostics, metrics or cache. It accepts a string or finite iterable, expands groups and deduplicates like compile. Custom/plugin resolvers still execute and must themselves be pure. `resolve(className)` remains a single query whose exceptions propagate; checkClasses isolates each resolver error.

```js
const report = JquanUI.checkClasses(
  ['grid', 'hover:(p-2 m-2)', 'business-marker'],
  { maxClasses: 1000, timeoutMs: 50 }
);
console.table(report.results);
```

`requested` contains normalized tokens; `results` contains the same number of ordered entries with `className`, `status`, `css`, `error`, `reason`, and `runtime`. `status` is `resolved` (CSS string), `unresolved` (no match), `error` (detached `{name,message}`), `ignored` (reserved `jquan-ready` marker) or `skipped` (budget). Null fields stay null when inapplicable. `runtime` is the snapshot at entry: `unprocessed`, `pending`, `processed`, `unresolved`, `resolve-error`, or `insert-error`. Current resolution can succeed even when historical compilation failed. The latter states are preserved by cache format 5; previous caches invalidate. Scanning/compiling `jquan-ready` no longer records an unresolved sample; direct resolve still returns null.

`maxClasses` defaults to 1000 (nonnegative safe integer or Infinity); `timeoutMs` defaults to 50 (nonnegative number or Infinity). Invalid budgets throw RangeError. Zero skips every requested token; the count limit wins when both are zero. Budgets check before each class, exclude enumeration/normalization and cannot interrupt a resolver. `complete` means no skips; `ok` additionally requires all entries resolved/ignored. An empty request has both true. Top-level `reason` is `max-classes`, `timeout` or null; `maxClasses`, `timeoutMs` and `durationMs` report effective limits and query time. A final resolver can overrun the soft time limit while complete remains true. Results are detached and uncapped by debug's 80-item sample limit.

Resolution follows existing tolerant parser behavior; it is not browser CSS validation. A business marker can legitimately be unresolved, and browser-ignored declarations may still resolve. Use compile's `failed` and checkClasses runtime phases to diagnose actual previous attempts. A skipped query neither compiles nor records failure. `debug()/diagnose()` without options remain snapshots; `{track:true}` enables conflict tracking and scans, so keep it out of query purity checks. No listeners or handles require disposal.

For screenshots, wait for initial `isReady()`/`jquan:ready`, finish the current data/template update, then `await JquanUI.compile(dynamicClasses)` and check complete/pending/cancelled/unresolved/failed. Wait separately for required fonts, images and layout. Query success or initial ready does not finish later dynamic work; flush does not collect undelivered observer records. See [the runnable example](../examples/core-class-diagnostics.html), `content/architecture.js`, and `npm run check:core-diagnostics`.

## Runtime performance metrics

The browser Core exposes a low-cost, read-only `JquanUI.getMetrics()` snapshot for development diagnostics. It does not trigger a new DOM scan or enable conflict tracking. The snapshot includes `totalResolves`, processed and injected rule counts, queue state, cache hydration status and hit rate, scan/queue timing averages, budget warnings, and the slowest resolved class.

```js
const metrics = JquanUI.getMetrics();
console.table({
  classes: metrics.processedClassCount,
  rules: metrics.dynamicRuleCount,
  resolves: metrics.totalResolves,
  cacheHitRate: metrics.cacheHitRate,
  lastScanMs: metrics.performance.lastScanMs,
  slowest: metrics.slowestResolve?.className || 'none'
});
```

## Opt-in dark mapping for legacy color classes

Existing pages can map selected legacy colors to semantic dark roles without changing markup. Configure this before loading Core; the default is disabled.

```html
<script>
window.JQUAN_CONFIG = {
  darkMapping: {
    enabled: true,
    map: { white: 'surface', 'slate-700': 'text', 'slate-200': 'border' }
  },
  theme: { semantic: {
    surface: { light: 'white', dark: 'slate-900' },
    text: { light: 'slate-700', dark: 'slate-100' },
    border: { light: 'slate-200', dark: 'slate-700' }
  } }
};
</script>
```

Classes such as `bg-white/90`, `text-slate-700`, `border-slate-200`, `ring-*`, and `placeholder:text-*` keep their light rule and receive `.dark` plus system-dark overrides. Opacity suffixes are preserved. Explicit `dark:` variants take precedence; unmapped classes keep their existing behavior. Mapping includes the theme element itself. Explicit overrides assume equal importance and comparable states: `!bg-white` still wins over a normal `dark:bg-*`. Keys omit opacity suffixes and targets must exist in `theme.semantic`; font sizes, widths, arbitrary values and shadows are excluded. The token map applies across color properties, so review white text before mapping `white` to a surface role. Use `placeholder:text-slate-700` for placeholders. Run `npm run check:dark-mapping` for runtime/static and cold/warm browser coverage, and `npm run check:semantic-theme` for Table role colors and DOM/focus preservation.

Use `JquanUI.debug()` or `JquanUI.diagnose()` when unresolved classes, failed rules, conflicts, plugin state, or cache limits are needed. Keep metrics and conflict tracking out of production telemetry unless explicitly required.

## Stable cascade and Shadow DOM

Runtime and build-time rules use the same canonical cascade topology. Shorthand utilities are emitted before their longhand refinements, so `p-4 pt-2` and `pt-2 p-4` produce the same result. `cascadeLayers: true` still controls the outer reset/theme/components/utilities layers; it is not required for stable utility ordering.

Modern browsers use Constructable Stylesheets by default when supported. Set `constructableStylesheets: false` to force the `<style>` fallback. A constructable runtime can be adopted into a ShadowRoot:

```js
const shadowRoot = host.attachShadow({ mode: 'open' });
JquanUI.adopt(shadowRoot);
// Existing classes are compiled now; later class/state/child changes are observed.
shadowRoot.innerHTML = '<section class="p-4 text-primary">Web Component</section>';
JquanUI.getAdoptionStatus(shadowRoot);
JquanUI.detach(shadowRoot);
```

`adopt()` is idempotent and defaults to `{ scan: true, observe: true }`. Use `{ scan: false }` only when a build-time stylesheet already contains every class; use `{ observe: false }` for immutable roots. `detach()` disconnects the root observer, cancels queued work, tears down plugin behaviors, and removes only JquanUI's theme/runtime sheets. It never removes third-party adopted sheets. `getAdoptionStatus(root)` returns `{ adopted, observed, styleMode, sheetCount }` without retaining or exposing a root list.

CSS custom properties inherit from the light-DOM host into its ShadowRoot. A `.dark` or `.light` scope inside the ShadowRoot also works because the shared theme sheet is adopted with the utility sheet. The normal `<style>` fallback remains available for document styling in older browsers and test environments, but ShadowRoot adoption requires Constructable Stylesheets and returns `false` when they are unavailable. `JquanUI.getStyleSheet()` exposes the active utility sheet for diagnostics and advanced integration.

## Theme configuration and diagnostics

Core now supports ordinary `theme` / `theme.extend` tokens: `borderRadius` (`radius` alias), `boxShadow` and `fontSize`. For example, configure `borderRadius: {card:'18px'}`, `boxShadow: {soft:'0 16px 40px rgba(86,103,214,0.12)'}` and `fontSize: {headline:['37px',{lineHeight:'1.25',fontWeight:650}]}` before loading Core, then use `rounded-card shadow-soft text-headline`. Extend merges built-ins and overrides matching base theme names; explicit customUtilities take priority. A string font size emits only font-size. See [the runnable example](../examples/core-config-tokens.html) and the theme documentation for default names, reserved tokens and options.

`JquanUI.debug().configWarnings` / `diagnose().configWarnings` return detached `{path,code,message}` entries for theme configuration errors; invalid entries are skipped while valid siblings initialize. This covers theme keys and token structures, not every CSS property's grammar or component/plugin configuration. Extraction exposes the same `report.configWarnings`, includes them in `report.warnings`, and doctor reports their paths. CLI `--fail-on-warn` and Vite/PostCSS `failOnWarn` include configuration warnings; otherwise valid CSS still emits with diagnostics in the report. Configuration objects are not mutated; frozen configs work. The runtime cache format changes to invalidate rules generated before these token semantics. Run `npm run check:core-config` and `npm run check:core-performance`.

## Runtime deployment

| Deployment | Core entry | On-demand components |
| --- | --- | --- |
| Complete repository | `./js/JquanUI@core.min.js` or `./dist/core/JquanUI@Core.js` | `./dist/components/` is inferred |
| Copy only dist | `./dist/core/JquanUI@Core.js` | Keep `dist/core` and `dist/components`, including the `dist` directory name |
| npm + browser bundler | `import 'jquanui/core'` | Copy required component files and dependencies to public assets; configure `componentLoader.baseURL` |

The repository's `js/JquanUI@core.min.js` is outside dist and is not in the npm package. If dist is renamed/flattened or Core is bundled/renamed, configure the URL explicitly. Bundler builds do not copy dynamically requested component files. For example, copy required files from `node_modules/jquanui/dist/components/` to `public/assets/jquan-components/`:

```js
window.JQUAN_CONFIG = {
  componentLoader: { baseURL: '/assets/jquan-components/' }
};
await import('jquanui/core');
const dom = await window.JquanUI.import('dom');
```

Configuration must execute before Core. Static imports run before the module body; use a preceding HTML configuration script or the dynamic import sequence above. Serve via HTTP(S). Load one Core entry per page. In Node/SSR, browser subpaths intentionally do nothing and do not create `window.JquanUI`; use the root or `jquanui/extract` for extraction.

## Browser bundles

Use the browser runtime directly:

```html
<script src="./dist/core/JquanUI@Core.js"></script>
```

CDN entry (Core and components from the same release):

```html
<script src="https://cdn.jsdelivr.net/npm/jquanui@4.75.0/dist/core/JquanUI@Core.min.js"></script>
<script type="module">await JquanUI.import("tabs");</script>
```

Package subpath:

```js
import 'jquanui/core';
```

Browser bundle subpaths:

```js
import 'jquanui/core.min';
import 'jquanui/components/button';
```

These browser subpaths register globals such as `window.JquanUI` and `window.JquanUIComponents`.

`jquanui/components` contains the manifest's bundled components, excluding entries marked `onDemandOnly` (including Review Mode). Since 4.75, Full is available from GitHub only, not via npm or its CDN mirrors. Use individual `jquanui/components/*` subpaths when bundle size or explicit dependencies matter.

## Browser data layer

The optional `jquanui/data` module (0.2.0, pre-1.0) provides client-side collections, queries, drafts and offline view models independently of Core. Browser loading uses `dist/data/JquanUI@Data.js`, exposing `window.JquanUIData` and, when Core is present, `JquanUI.data`. CJS, ESM and browser builds share the same implementation and 17 public APIs. Keep authorization and the source of truth on the server.

```js
import { createCollection, createIndexedDBAdapter } from 'jquanui/data';
const contacts = createCollection('contacts', {
  primaryKey: 'id', indexes: ['status'], unique: ['email']
});
contacts.insert({ id: 1, name: 'Ada', status: 'active', email: 'ada@example.com' });
const page = contacts.query({ status: 'active' }).orderBy({ name: 'asc' }).paginate(1, 20);
const persistence = await contacts.persist(
  createIndexedDBAdapter({ name: 'crm', store: 'snapshots', key: 'contacts' }),
  { debounce: 100, onError: console.error }
);
await persistence.flush(); // Commit pending writes without stopping observation.
await persistence.close(); // Flush and stop at lifecycle end.
```

Public API: `createCollection` / `createDatabase` manage collections; `matches` / `clone` / `liveQuery` provide query helpers; `createMemoryAdapter` / `createStorageAdapter` / `createIndexedDBAdapter` persist state; `createHttpSyncAdapter` / `createBroadcastAdapter` synchronize it; `createDataInspector` diagnoses it. `createTableDataSource`, `createCrudDataSource` and `createFilterBuilderMatcher` connect existing UI. Errors use `DataSyncError`, `DataStorageError` and `DataValidationError`.

Use `collection.changes` / `collection.applyChanges` for incremental replay and `collection.sync` for transport-driven synchronization. Pass query pagination results to `paginationApi.updatePage`; Data computes rows while Pagination renders controls.

See the packaged [Data guide](../skills/jquanui/DATA.md) for schemas/migrations, versioned snapshots and silent restore, serialized saves and corruption backups, relations/live queries, HTTP synchronization, Outbox acknowledgements, gap recovery and multi-tab teardown. It also shows composition with Table, CRUD, FilterBuilder, Pagination, Storage and HTTP. Runtime signatures live in [Data types](../dist/data/jquan-data.d.ts); developer documentation is in [content/components/data.js](../content/components/data.js).

Run `npm run check:data`, `npm run check:data:surface` and `npm run check:data:browser` for implementation, entry/type parity and real IndexedDB/broadcast coverage. Use `npm run benchmark:data` for 10k/100k records or `npm run benchmark:data:large` for 1M records.
