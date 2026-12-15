# Changelog

## Unreleased

- CRUD1.1: stable ownership, abortable requests, retired hooks, owned modal cleanup and single form validation.

- Upload2.1: stable instance handles; AbortSignal through custom/HTTP/fetch/chunk requests; cancel on remove/clear/destroy/replacement/retry; stale callbacks suppressed.
- Table2.3: stable handles and cancelled stale loads.
- MdViewer1.1: stable ownership; cancel stale source/render tasks; isolate late callbacks/TOC/extensions; prevent observer loops/late attachment.
- DateTimePicker1.1: silent form sync, retired/duplicate owners, callback reentry, source restoration.
- DOM1.3 and 45 resolver consumers (35 automatic,10 optional); Router1.1.1/1.2 and AppShell navigation/ownership fixes; Select1.5.1/Pagination1.1.1 optional DOM.
- NumberInput1.0.1 repeat/listener cleanup and single commits; SchemaForm replacement validation and stale-result isolation.
- Legacy CSS layer, version drift checks (18 faults), verified skill/sync archives and historical Core export retained.
- Review0.18.1 latest-copy wins; Review0.17 manual fallback; Review0.16.1 dirty-input retention; Tabs loop; Review0.15 typography; Review0.14 theme candidates.
- engineVersion/versionLabel; Core checkClasses/compile completion/cache diagnostics; locked non-transforming Full formatter; radius/shadow/font-size tokens and configWarnings.
- Review Popover getHandle isolation; Review applyPlan dry-run/atomic apply/conflicts; Review drafts localStorage plans; accessible navigation/search/revert remain on-demand.
- Carousel/Tabs lifecycle and precise types; Select/Modal OverlayManager integration; semantic controls and pending lifecycle docs.
- Dark mapping/theme root overrides/media variants; semantic Overlay/Pagination/Popover presets; unified local importer and dependency ordering.
- 4.72.0 metadata/View Transition updates and responsive fixtures; package excludes development artifacts while retaining exports/usage docs and budgets.
- Matching docs/skill/types/examples/regressions accompany current runtime changes.

## 4.72.0 - 2026-09-07

- Anchor Positioning scope/area/try/order/visibility and View Transition group/types retain arbitrary names. Copyable layout/color/spacing/effects/transform playgrounds share highlighting and Theme/Size examples. Escaped Flex/Grid/Background HTML; Gradient/Opacity shims and Border writing-mode styles replaced by atoms; duplicate Transform classes removed. Metadata/docs/skill/browser regressions synchronized.

## 4.71.0 - 2026-09-06

- Dependency-free generic/React/Vue/Svelte/Next/Nuxt SSR adapters reuse critical CSS/CSP and retain framework HTML/head/CSS. Escaped languages/custom factories/sync+async renderPage with CJS/ESM/types/subpaths/docs/skill/checks; browser docs wait for dynamic content/styles.

## 4.70.0 - 2026-09-05

- ShadowRoot adoption compiles existing classes synchronously and observes class/state/children; idempotent adopt/detach/read-only status. Third-party sheets retained, observers isolated and plugin lifecycle integrated; theme/local dark checked with100 roots. Runtime/types/docs/skill/evidence synchronized.

## 4.69.0 - 2026-09-04

- Container Queries2.0 deterministic @size/name: and compatible @name/size:, named arbitrary conditions/nesting/theme.containers or theme.extend.containers thresholds; invalid names rejected. Core/Full/types/docs/skill/checks synchronized.

## 4.68.0 - 2026-09-04

- jquan-migrate audits Tailwind screens/colors/spacing/radius/font size+weight/line-height tokens; before/after comparisons/manual reasons/config warnings/untranslated tokens. Read-only class-order/source audits cover HTML/JS/TS/Vue/Svelte/Astro/Markdown/MDX, with semantic/expressible/manual/unsorted CI thresholds. ESM/CJS/types/docs/check:migrate added.

## 4.67.0 - 2026-09-01

- Cross-platform Chromium benchmark covers cold/warm starts, mutations, ShadowRoot and extraction; reports timings, environment, rules/cache and sizes. check:core-performance uses conservative median budgets; compare on the same machine, without universal speed claims.

## 4.66.0 - 2026-08-31

- Budgeted JquanUI.prefetch(classes, options) warms explicit classes without scanning DOM. Class-count/CSS-byte/time limits report accepted/skipped work and metrics; reuses resolver, ordering, CSSOM and cache. Types, docs, skill and tests updated.

## 4.65.0 - 2026-08-31

- Extraction adds baselineCss/utilityCss alongside css; CLI --baseline-output/--utilities-output, Vite split:true and PostCSS @jquanui baseline/utilities emit separate assets. Reports include byte counts; load baseline before utilities.

## 4.64.0 - 2026-08-31

- Read-only JquanUI.getMetrics() exposes resolution/rules/queue/cache/timing/budget/slowest-class snapshots. debug()/diagnose() share fields without another DOM scan or conflict tracking. Types, bundles, docs and tests synchronized.

## 4.63.1 - 2026-08-30

- Fixed cascade topology across variants and extraction. Template-first shared chrome retains no-fetch fallbacks. Split76 component docs; restored catalogs/Select/TagInput extras, Data/iframeBridge previews and390px cleanup checks. Expanded service examples/signature/error/persistence guidance; unified badges and synchronous first-paint enhancement.

## 4.63.0 - 2026-08-29

- Canonical cascade topology makes runtime/extraction insertion deterministic. Constructable Stylesheets fall back to style; adopt/detach/getStyleSheet support ShadowRoot. Arbitrary CSS validation rejects malformed/unsafe declarations while retaining data URLs/nested functions. Added8-digit HEX channels and modern-space opacity; ordering/cache/value/color/ShadowRoot checks updated.

## 4.61.0 - 2026-08-27

- Standalone favicon manages href/SVG/Canvas sources, bounded badges, status/loading frames, original restoration, theme watching and cleanup. Bundles, globals/types, docs/skill and regression coverage added.

## 4.60.0 - 2026-08-26

- Standalone iframeBridge provides origin allowlists, namespaces, handshake retries, MessageChannel/postMessage, timed requests, events and cleanup. Added bundles, typed globals, docs/skill, protocol/real-Edge checks and package-presence assertion.

## 4.59.0 - 2026-08-26

- Data0.2.0 adds durable Outbox with cursor/accepted-event pruning; callable persistence close plus flush/status; Memory/Storage/IndexedDB primary/backup recovery and onCorrupt. Format1 remains compatible; lifecycle/types/docs/browser/package checks expanded.

## 4.58.2 - 2026-08-26

- Serialized persistence/IndexedDB saves prevent stale writes. persist() adds background onError diagnostics and concurrency regression checks.

## 4.58.1 - 2026-08-25

- Persistence restores revision/history/pending/acknowledged sync/dedup IDs/generated sequence without events; reads legacy arrays and saves versioned jquanui-data-state. LiveQueryOptions<T> exposes debounce/cache. Package checks cover Data CJS/ESM, durable state and types.

## 4.58.0 - 2026-08-25

- Added text-shadow-none/sm/md/lg, text-shadow-[...] and composite font-[...] with Core regression coverage.

## 4.57.0 - 2026-08-24

- Added check:template-runtime for syntax/loops/cache/includes/rendering/cycles/mounts. Fixed IndexedDB higher-version/store upgrades, transactional metadata rollback and17-export ESM parity; added API surface manifest/checks, DataValidationError, opt-in createDataInspector and Edge IndexedDB/BroadcastChannel checks. skills/jquanui/DATA.md documents schemas/migrations/snapshots/persistence/joins/sync, changesSince, snapshot recovery, resolveConflict/onConflict and10k/100k benchmarks. createFilterBuilderMatcher reuses UI/operators with AND/OR/comparison checks.

## 4.56.0 - 2026-08-24

- createCrudDataSource adapts Data collections to CRUD requests, reusing CRUD/Table/Pagination for local/offline create/update/remove/list; docs and integration checks added.

## 4.55.0 - 2026-08-24

- createTableDataSource adapts Data collections to Table remote.load, reusing filtering/sorting/pagination/rendering; docs and integration checks added.

## 4.54.0 - 2026-08-24

- createStorageAdapter persists Data through storageApi.get/set/remove; docs and adapter checks added.

## 4.53.0 - 2026-08-23

- createHttpSyncAdapter reuses HTTP for collection sync pull/replay/incremental push/cursors; HTTP retains retries/timeouts/auth/interceptors.

## 4.52.0 - 2026-08-23

- Bounded collection logs use monotonic revisions; changes(since)/applyChanges support replay/custom REST/WebSocket synchronization. Transport remains external.

## 4.51.0 - 2026-08-23

- paginationApi.updatePage connects Data paginate metadata to Pagination UI while keeping calculation/rendering separate.

## 4.50.0 - 2026-08-23

- Added paginate(page,pageSize) metadata and average/min/max/pluck/distinct; browser/subpath types updated.

## 4.49.0 - 2026-08-23

- Query first() no longer mutates later count/all; transactions roll back on throw and notify only committed batches.

## 4.48.0 - 2026-08-23

- Optional unique fields and record validators reject duplicate keys/values before mutation; upsert explicitly replaces/inserts.

## 4.47.0 - 2026-08-23

- Equality planning uses declared indexes; collection.explain reports indexed candidates versus scans. Complex/logical predicates retain scans.

## 4.46.0 - 2026-08-23

- Data0.1.0 adds result-sensitive live queries and optional debounced Memory/IndexedDB persistence; default stays synchronous/dependency-free.

## 4.45.0 - 2026-08-23

- Independent jquanui/data adds queries/operators/sorting/pagination/grouping/batches/subscriptions/indexes/snapshots; JquanUI@Data.js exposes its browser global outside Core.

## 4.44.0 - 2026-08-23

- Introduced independent jquanui/data collections and query/mutation/subscription/index/snapshot APIs, with a separate browser global outside Core.

## 4.32.0 - 2026-08-21

- Added stable wrapping/text-box trim/edge typography, interpolate-size and box-decoration-slice/clone; Core/duplicate-map checks updated.

## 4.31.0 - 2026-08-21

- Added field-sizing-content/fixed, color-scheme normal/light/dark/only variants and caret auto/current/transparent/inherit; Core/duplicate-map checks updated.

## 4.30.0 - 2026-08-21

- Template patch:true reconciles compatible nodes and replaces mismatched subtrees; innerHTML remains default. Docs explain selection.

## 4.29.0 - 2026-08-21

- Template renderToString/renderToStringAsync SSR aliases and optional dependency reports include names/paths/bytes/counts. CLI --template-bundle-report and Vite/PostCSS templateBundleReport share regression coverage.

## 4.28.0 - 2026-08-21

- Template safe:true combines expression checks, HTML sanitization, URL validation and filter allowlists; CLI --safe/runtime safeFilters and DOM-free Node sanitizer added with tests.

## 4.27.0 - 2026-08-21

- PostCSS templateInput/templateRoot/templateBundle opt into bundle scanning/output; asset messages and regression checks added.

## 4.26.0 - 2026-08-21

- Template1.5.0 registerTemplates/global startup registration preloads fragments via JQUAN_TEMPLATES. CLI --bundle-templates/--template-bundle-output and Node createTemplateBundle/writeTemplateBundle added. Vite templateBundle/templateInput/templateRoot/templateBundleInject support watch/injection. Relative names, script escaping and either load order verified.

## 4.25.0 - 2026-08-20

- Static Template include/layout/slot rendering supports file/directory/glob pages, output paths, template roots and JSON data. createNodeTemplateRuntime/renderTemplateFile/resolveTemplateEntries/buildTemplatePages share browser parser/errors across CJS/ESM/types. Tests cover nested/multipage/data/output/reuse/errors.

## 4.24.0 - 2026-08-20

- Development template HMR adds invalidate/refresh, loader-race isolation and teardown. Vite templateHmr/TEMPLATE_HMR_EVENT, types and hook checks added; production excludes client, explicit opt-out supported.

## 4.23.0 - 2026-08-20

- Template1.3.0 dependency graphs report static/dynamic/ordered/cyclic edges; nested errors retain templateName/includeChain and local location/snippet. inspect aliases metadata; async traversal/cycle/syntax checks expanded.

## 4.22.0 - 2026-08-20

- Template1.2.0 adds external LRU/TTL/version/hit/limit metadata and compiled AST cacheLimit. Superseded loaders cannot contaminate replacement caches; expiry/eviction/disabled/race tests added.

## 4.21.0 - 2026-08-20

- Manifest generates deterministic Components(71) and curated Full(33) bundles with shared presets. Removed duplicate presets/overlapping synchronizers; checks reject missing/duplicate/stale/Core-drift artifacts.

## 4.20.2 - 2026-08-20

- Excluded stale unreferenced components.min artifact; synchronized migration version and added actual tarball size gate.

## 4.20.1 - 2026-08-20

- Replaced Full embedded3.4.1 with canonical Core and deterministic drift checks; retained components/Template1.1.0.

## 4.20.0 - 2026-08-20

- JQFileLoader adds async external includes/layouts through useLoader/createFileLoader/preload/cache controls/dedup/inspection. Validation covers extensions/paths/URLs/fetch/cycles. Sync/registered/DOM rendering stays unchanged; external files explicitly use renderAsync/mountAsync. Bundles/tests updated.

## 4.19.3 - 2026-08-20

- Cache trimming reuses one config hash per cycle; format/limits/hydration/LRU behavior preserved.

## 4.19.2 - 2026-08-19

- Observer skips irrelevant attributes without plugin hooks; class/data/ARIA/lang/dir/native-state rescans retained and tested.

## 4.19.1 - 2026-08-19

- Gradient borders/rings use exact rules, retain variants and remove stale width variable. Duplicate variant/utility checks added.

## 4.19.0 - 2026-08-18

- Read-only jquan-migrate CLI/jquanui/migrate API audits CSS with semantic-first suggestions and separate semantic/arbitrary/manual coverage. JSON/Markdown, recursive inputs, configured tokens/breakpoints, semantic-only and CI thresholds added. Retains eligible pseudo/media/supports/important context; package/API/type/exit/resolution checks added.

## 4.18.0 - 2026-08-18

- theme.extend.fluid spacing/fontSize tokens support tuples/objects/clamp with line-height; reject invalid names/ranges/declarations. Runtime/CLI/Vite/PostCSS/SSR share parsing.

## 4.17.0 - 2026-08-18

- Theme modern colors/alpha/light-dark/color-mix support opacity and complete-color variables across backgrounds/text/borders/gradients/rings/shadows. Dual shadow declarations retain RGB fallback; fixed ring color routing and arbitrary shadow composition.

## 4.16.0 - 2026-08-18

- Opt-in cascadeLayers:true orders reset/theme/components/utilities across runtime/cache/extraction/SSR/config/theme/plugins. Default specificity/order remains unchanged.

## 4.15.0 - 2026-08-18

- Added open/details-open/popover-open/modal/inert/user-valid/user-invalid and starting-style variants. Safe-area padding/position utilities accept semantic offsets using env plus spacing.

## 4.14.1 - 2026-08-18

- lang/not-lang use inherited native :lang matching, localized subtrees and regional tags; BCP47 validation/tests added.

## 4.14.0 - 2026-08-18

- Added configured/arbitrary min/max ranges, language, pointer/hover/forced-colors/reduced-transparency and supports/media/at-rule variants. theme.extend keyframes/animation works across runtime/extraction/SSR. Ancestor selectors tested; CSS audit distinguishes migration debt/engine gaps/project visuals.

## 4.13.0 - 2026-08-17

- Packaged atomic-first AI skill; added text-md16px, automatic before/after content, content-none/empty/arbitrary, data/ARIA/group/peer states and scrollbar variants. Preserved arbitrary data-URL semicolons; fixed HTTP doc loader and responsive/version labels.

## 4.12.6 - 2026-08-17

- One-time late-config bridge restores post-Core JQUAN_CONFIG and rebuilds tokens/rules. Docs prefer pre-Core config; archived runtime advanced4.5.3.

## 4.12.5 - 2026-08-17

- container max-width uses viewport breakpoints; containers remains query-specific. Archive advanced4.5.2.

## 4.12.4 - 2026-07-22

- Cached CSS hydrates in head to prevent FOUC; parser-time observer synchronously compiles before paint and drains all rules, retaining post-load idle chunks. Added jquan-ready/data-jquan-ready/jquan:ready/JquanUI.isReady(); archived v4.5 advanced4.5.1 with same fix.

## 4.12.3 - 2026-06-19

- Aligned PostCSS ESM declarations/named exports; type-surface checks added.

## 4.12.2 - 2026-06-19

- Fixed cold-start multi-rule insertion; aligned extract declarations and missing root constants/Vite exports.

## 4.12.1 - 2026-06-19

- Fixed multi-rule shortcut composition; conflict collection opt-in via debug({track:true}), debug.trackConflicts or diagnostics.trackConflicts.

## 4.12.0 - 2026-06-19

- CLI --doctor/--doctor --json and Node diagnoseProject()/formatDoctorReport() audit discovered config/content, Core version, output files/classes/rules, warnings and recommendations.

## 4.11.0 - 2026-06-19

- SSR createCriticalStyleTag() supports CSP nonce/stable id/custom attributes/replacement; types and package smoke checks added.

## 4.10.0 - 2026-06-19

- Runtime shortcuts/@apply; static extraction CLI with config discovery/init/content/safelist/blocklist/globs; SSR renderCriticalCss()/injectCriticalCss(); Vite/PostCSS; diagnostic reports/CI failOnWarn; W3C tokens bridge; exports/bins/types.

## 4.5.0 - 2026-06-19

- Archived formal runtime at dist/core/JquanUI@Core v4.5.js; stabilized runtime bugs/architecture.

## 4.33.0 - 2026-08-21

- Semantic scrollbar-gutter/content-visibility/containment/intrinsic sizing, image-rendering/text-size-adjust, anchor positioning (including arbitrary names), View Transitions, forced/print colors. Regression and duplicate-map audits retain single-source containment/print mappings.

## 4.34.0 - 2026-08-21

- Scroll anchoring, scroll/view timelines, shapes/motion paths and text-decoration-skip-ink; regression covers arbitrary timelines, axes, offset rotation and ink skipping.

## 4.35.0 - 2026-08-22

- International text autospace/spacing trim/hyphen character/ruby placement; font kerning/optical sizing/palettes/synthesis; mask composite/mode/type/origin/position, SVG paint order/fill/clip/vector effects. Duplicate-map coverage expanded.

## 4.36.0 - 2026-08-22

- Ligatures/East Asian/ruby/rendering/vertical orientation/white-space collapse; scrollbar color, image orientation, border image, empty cells and tab size. Regression coverage added.

## 4.37.0 - 2026-08-22

- Legacy page-break-* alongside modern break-*, plus orphans-*/widows-*; page-break and line-count regression coverage.

## 4.38.0 - 2026-08-22

- Logical is/bs/min-is/max-is/min-bs/max-bs sizing, modern line breaking/decoration positioning and logical resize; CJK/logical-layout regression coverage.

## 4.39.0 - 2026-08-22

- SVG shape/color rendering/interpolation, text anchoring, dominant baselines/shifts and markers; Core presentation-property checks.

## 4.40.0 - 2026-08-22

- font-size-adjust-* fallback metrics and overflow-clip-margin-*; semantic/arbitrary clip-margin checks.

## 4.41.0 - 2026-08-22

- Logical scroll margins/padding and East Asian emphasis (dot/circle/sesame/triangle/color/placement); regression coverage.

## 4.42.0 - 2026-08-23

- Logical border-bs/border-be color/width/style and image-resolution-from-image/snap; regression coverage.

## 4.43.0 - 2026-08-23

- debug()/diagnose() scan/queue/cache-hydration/resolution metrics and budget warnings; Core diagnostics checks and independent Template benchmark (1,000 string renders/opt-in DOM patch invariants).

## 4.44.0 - 2026-08-23

- Safe Preset configurable resource protocols/data-image blocking/post-sanitize hook preserves built-in sanitizer; Template reports static/dynamic dependencies and totals; structural QA checks cover viewport/Core/atomic classes.

## Unreleased

- Added read-only dark-mode migration audit to `jquan-migrate`: `--dark-audit --source` reports hardcoded colors, shadows, semantic roles and missing dark variants with source locations; `--max-dark-missing` provides a CI threshold. Added `auditDarkSource()` / `auditDarkFiles()` types and runtime coverage without rewriting historical color classes.
- Completed CJS/ESM/root/subpath audit exports and consumer types; matched dark overrides by property, importance and ordered variant context, handled groups/arbitrary colors/configured roles, validated integer thresholds and missing inputs, and documented unique-string counting and static-analysis limits.

- 统一 CSS 文档的高频能力演示规范：说明、最小示例、可视预览、交互控制、实时状态和可复制代码。
- 为“现代 CSS 与迁移”新增原生状态、语言、深色主题和表单校验实验室，帮助开发者直接验证变体效果。
- 为“文本对齐”和“显示类型”新增 Playground、方向切换、display 行为反馈和实时 class 展示。
- 修复“字体粗细”文档路由大小写错误，并将模板构建阶段的路线图状态更新为已完成。


