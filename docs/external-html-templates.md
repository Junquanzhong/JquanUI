# External HTML templates

The optional Template component can share `header.html`, `footer.html`, and other fragments across static multi-page sites. Register the file loader before installing the component:

```html
<script src="./js/JquanUI@core.min.js"></script>
<script src="./dist/components/template.js"></script>
<script>
  JquanUIComponents.templateApi.useLoader({
    base: './templates/',
    extensions: ['.html'],
    cache: {
      maxEntries: 64,
      ttl: 300000,
      version: 'site-v1'
    }
  });
  JquanUI.use(JquanUIComponents.template);
</script>
```

```html
{% include 'header.html' %}
<main>{{ title }}</main>
{% include 'footer.html' %}
```

External files use the asynchronous renderer and require an HTTP server. `file://` pages cannot reliably fetch sibling template files. Registered templates and DOM `<template>` sources keep their existing priority and synchronous behavior. External cache entries use bounded LRU eviction; `ttl` is expressed in milliseconds and `0` disables expiry. Template compilation defaults to 500 cached AST entries and accepts `cacheLimit` per render or compile call.

Use `await templateApi.dependencyGraph('page.html')` to inspect recursive static include/layout dependencies before rendering. Dynamic dependency expressions are reported separately and are never treated as filenames. Nested errors expose `templateName`, `includeChain`, `position`, and `snippet`; `templateApi.inspect(name)` reports the same loader metadata as `inspectTemplate(name)`.

With the JquanUI Vite plugin, `.html/.htm` fragment changes automatically invalidate matching template caches and rerender mounted Template instances during development. Production builds do not inject the HMR client. Set `templateHmr: false` in the Vite plugin options to disable this behavior; use `templateApi.invalidate(name)` or `await templateApi.refresh(name)` for custom development servers.

For production static sites, render page entries at build time so the browser does not fetch templates:

```bash
npx jquan-extract --render-html ./pages --html-output ./dist --templates ./templates --data ./site.json
```

Every `.html/.htm` entry under `pages` is rendered with the same include/layout syntax, and its relative path is preserved under `dist`. `site.json` must contain an object and is optional. Template paths stay inside the configured template root.

When pages must remain client-rendered, prebundle fragments instead of fetching them one by one:

```bash
npx jquan-extract --bundle-templates ./templates --template-bundle-output ./dist/jquan.templates.js --templates ./templates
```

Load the generated script before or after `template.js`; both orders are supported:

```html
<script src="./dist/jquan.templates.js"></script>
<script src="./dist/components/template.js"></script>
```

The bundle fills `window.JQUAN_TEMPLATES` and registers immediately when `templateApi` already exists. Runtime includes resolve from memory without `fetch()`.

For untrusted template/data input, use the unified safe preset:

```js
const html = templateApi.render(source, data, {
  safe: true,
  safeFilters: ['upper', 'lower', 'default']
});
```

`safe: true` enables safe expressions, HTML sanitization, resource protocol validation, and a filter allowlist. The CLI equivalent is `--safe`. Advanced integrations may set `safeResourceProtocols`, `safeDataImages: false`, or provide `safeSanitizer(html, context)` for post-sanitization normalization; the built-in sanitizer always runs first.

SSR consumers can use the explicit string API:

```js
const html = templateApi.renderToString(source, data, { safe: true });
const asyncHtml = await templateApi.renderToStringAsync(source, data, { safe: true });
```

大模板频繁更新时可显式启用 DOM Patch，尽量复用已有节点；默认仍使用更快的 `innerHTML`：

```js
templateApi.mount('#view', {
  template: source,
  data,
  patch: true
});
```

