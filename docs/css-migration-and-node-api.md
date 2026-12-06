# CSS migration and Node API

## CSS Migration Audit

Audit an existing stylesheet before moving declarations into JquanUI classes:

```bash
npx jquan-migrate --input ./css --output ./reports/jquan-migration.json --config ./jquan.config.cjs
npx jquan-migrate --input ./css --format markdown --output ./reports/jquan-migration.md
npx jquan-migrate --input ./css --source ./src --format markdown --output ./reports/jquan-migration.md
npx jquan-migrate --source ./src --max-order 0 --output ./reports/class-order.json
```

The report keeps three categories separate:

- `semantic`: use an existing semantic class, including visually equivalent tokens such as `font-size: 15px` -> `text-md` and `padding: 15px` -> `p-4`.
- `arbitrary`: JquanUI can express the declaration, but a project token should be considered before using the suggested bracket class.
- `manual`: complex selectors, gradients, masks, transforms, shadows, keyframes, and other declarations that should not be rewritten mechanically.

Use `--semantic-only` to suppress bracket suggestions. The optional `--source` input audits HTML/JS/JSX/TS/Vue/Svelte/Astro class strings and reports a stable utility order without changing source files. Reports include `before`/`after` pairs, manual-review reasons, `configWarnings`, and `unsupportedTailwindTokens`.

Tailwind configuration is accepted as migration context, including `theme.extend.colors`, `spacing`, `screens`, `borderRadius`, `fontSize`, `fontWeight`, and `lineHeight`. Tailwind plugins, `corePlugins`, and `variants` are reported as review items; they are not executed or silently treated as JquanUI mappings.

CI can enforce a minimum semantic ratio with `--min-semantic 60`, a total expressible ratio with `--min-expressible 80`, a maximum manual ratio with `--max-manual 20`, and a maximum number of unsorted class strings with `--max-order 0`. Any failed threshold exits with status `2`. The tool only writes reports and never modifies source CSS, templates, or application files.

暗色迁移候选可以单独审计：

```bash
npx jquan-migrate --source ./src --dark-audit --format markdown --output ./reports/dark-audit.md
npx jquan-migrate --source ./src --dark-audit --max-dark-missing 0 --output ./reports/dark-audit.json
```

报告只列硬编码颜色、阴影、语义角色和缺少 `dark:` 的类，并保留文件、行号和 class 字符串。历史 `bg-white/90` 等类不会被默认重解释；确认角色映射和视觉回归后再人工迁移。

`--dark-audit` 必须配 `--source`；CI 阈值必须为非负整数。API 为 `migrate.auditDarkSource(source, { source, config })` 与 `migrate.auditDarkFiles(inputs, { root, config })`，返回 summary、候选及文件上下文。配对区分状态、断点、属性和 important；不展开 shortcut 或执行动态拼接，报告不代表最终对比度。完整参数、计数与限制见[README CLI](../README.md#cli) 章节；仓库内的 [CLI README](../dist/cli/README.md#css-migration-audit) 提供同内容的模块化阅读版本。

Node and ESM consumers can use the same API:

```js
const { migrate } = require('jquanui');
const report = migrate.auditCssFiles(['./css'], { config });
const order = migrate.auditClassFiles(['./src'], { root: process.cwd() });
console.log(report.migrationSuggestions, order.files);
```

## Node API

```js
const { extractFromFiles, renderCriticalCss, injectCriticalCss, createCriticalStyleTag, diagnoseProject, buildTemplatePages } = require('jquanui');

const build = extractFromFiles(['index.html', 'src'], { minify: true });
console.log(build.css);
console.log(build.report);

const doctor = diagnoseProject({ inputs: ['index.html', 'src'] });
console.log(doctor.ok, doctor.warnings);

const critical = renderCriticalCss('<main class="container dark:bg-slate-900"></main>', { minify: true });
const styleTag = createCriticalStyleTag(critical.css, {
  id: 'jquan-critical',
  nonce: res.locals.cspNonce
});

const page = injectCriticalCss('<html><head></head><body><main class="container"></main></body></html>', {
  minify: true,
  id: 'jquan-critical',
  nonce: res.locals.cspNonce,
  replaceExisting: true
});

await buildTemplatePages('./pages', {
  output: './dist',
  templates: './templates',
  data: { siteName: 'JquanUI' }
});
```

ESM is supported too:

```js
import { extractFromFiles } from 'jquanui';
import jquanUI from 'jquanui/vite';
```

