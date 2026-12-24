(function (global) {
    const JquanUIComponents = global.JquanUIComponents || (global.JquanUIComponents = {});

    const runtime = {
        seed: 0,
        parserPromise: null,
        parserAttempt: 0,
        parser: null,
        purifier: null,
        mermaidPromise: null,
        mermaidAttempt: 0,
        mermaid: null,
        mathPromise: null,
        mathAttempt: 0,
        failedMathScripts: new WeakSet(),
        instances: new Map(),
        stylesInjected: false
    };

    const defaults = {
        selector: '[jq-md], [data-jq-md]',
        source: '',
        src: '',
        sanitize: true,
        blocks: false,
        breaks: true,
        gfm: true,
        autoRender: true,
        autoObserve: false,
        highlight: true,
        toc: false,
        tocSelector: '',
        anchor: true,
        anchorPrefix: 'md-heading',
        mermaid: true,
        math: false,
        baseUrl: '',
        targetBlank: true,
        loadingClass: 'is-loading',
        errorClass: 'is-error',
        renderClass: 'is-rendered',
        emptyClass: 'is-empty',
        onRender: null,
        onError: null
    };

    function nextId() {
        do { runtime.seed += 1; } while (runtime.instances.has(`jq-md-${runtime.seed}`));
        return `jq-md-${runtime.seed}`;
    }

    function normalizeBoolean(value, fallback) {
        if (value == null || value === '') return fallback;
        if (typeof value === 'boolean') return value;
        const normalized = String(value).trim().toLowerCase();
        if (['1', 'true', 'yes', 'on'].includes(normalized)) return true;
        if (['0', 'false', 'no', 'off'].includes(normalized)) return false;
        return fallback;
    }

    function normalizeOptions(input) {
        const merged = Object.assign({}, defaults, input || {});
        for (const key of ['sanitize','breaks','gfm','autoRender','highlight','anchor','mermaid']) merged[key] = merged[key] !== false;
        for (const key of ['autoObserve','toc','math']) merged[key] = merged[key] === true;
        return merged;
    }

    function injectStyles() {
        if (runtime.stylesInjected) return;
        runtime.stylesInjected = true;

        const style = document.createElement('style');
        style.id = 'jquanui-md-viewer-styles';
        style.textContent = `
[jq-md],[data-jq-md]{
  display:block;
  width:100%;
}
[jq-md].is-loading,[data-jq-md].is-loading{
  opacity:.72;
}
[jq-md].is-error,[data-jq-md].is-error{
  color:rgb(185 28 28 / 1);
}
[jq-md].is-empty,[data-jq-md].is-empty{
  min-height:48px;
}
[jq-md-content]{
  color:rgb(var(--gray-800, 31 41 55) / 1);
  line-height:1.8;
  word-break:break-word;
}
[jq-md-content] > :first-child{
  margin-top:0;
}
[jq-md-content] > :last-child{
  margin-bottom:0;
}
[jq-md-content] :is(h1,h2,h3,h4,h5,h6){
  position:relative;
  margin:1.5em 0 .65em;
  line-height:1.3;
  color:rgb(var(--gray-950, 3 7 18) / 1);
}
[jq-md-content] h1{font-size:2rem;}
[jq-md-content] h2{font-size:1.625rem;}
[jq-md-content] h3{font-size:1.375rem;}
[jq-md-content] h4{font-size:1.125rem;}
[jq-md-content] h5{font-size:1rem;}
[jq-md-content] h6{font-size:.875rem;}
[jq-md-content] :is(p,ul,ol,blockquote,table,pre,figure){
  margin:1em 0;
}
[jq-md-content] :is(ul,ol){
  padding-left:1.4em;
}
[jq-md-content] blockquote{
  margin-left:0;
  padding:.875rem 1rem;
  border-left:4px solid rgb(var(--primary-hue-500, 59 130 246) / 1);
  background:rgb(248 250 252 / 1);
  border-radius:0 12px 12px 0;
}
[jq-md-content] table{
  width:100%;
  border-collapse:collapse;
  overflow:hidden;
}
[jq-md-content] th,
[jq-md-content] td{
  padding:.75rem .875rem;
  border:1px solid rgb(226 232 240 / 1);
  text-align:left;
  vertical-align:top;
}
[jq-md-content] thead th{
  background:rgb(248 250 252 / 1);
}
[jq-md-content] a{
  color:rgb(var(--primary-hue-600, 37 99 235) / 1);
  text-decoration:none;
}
[jq-md-content] a:hover{
  text-decoration:underline;
}
[jq-md-content] img{
  max-width:100%;
  height:auto;
  border-radius:12px;
}
[jq-md-content] hr{
  border:0;
  border-top:1px solid rgb(226 232 240 / 1);
  margin:1.5rem 0;
}
[jq-md-content] code:not(pre code){
  padding:.15rem .35rem;
  border-radius:6px;
  background:rgb(241 245 249 / 1);
  font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,"Liberation Mono",monospace;
  font-size:.92em;
}
[data-jq-md-heading-anchor]{
  margin-left:.45rem;
  color:rgb(148 163 184 / 1);
  font-size:.9em;
  opacity:0;
  transition:opacity .2s ease;
}
@media(prefers-reduced-motion:reduce){[data-jq-md-heading-anchor]{transition:none}}
[jq-md-content] :is(h1,h2,h3,h4,h5,h6):hover [data-jq-md-heading-anchor],
[data-jq-md-heading-anchor]:focus{
  opacity:1;
}
[data-jq-md-mermaid]{
  overflow:auto;
  padding:1rem;
  border:1px solid rgb(226 232 240 / 1);
  border-radius:16px;
  background:rgb(255 255 255 / 1);
}
[jq-md-toc]{
  display:flex;
  flex-direction:column;
  gap:.5rem;
}
[jq-md-toc] a{
  color:rgb(71 85 105 / 1);
  text-decoration:none;
}
[jq-md-toc] a:hover{
  color:rgb(var(--primary-hue-600, 37 99 235) / 1);
}
        `;
        document.head.appendChild(style);
    }

    function slugify(text) {
        return String(text || '')
            .trim()
            .toLowerCase()
            .replace(/<[^>]+>/g, '')
            .replace(/[^\w\u4e00-\u9fa5-]+/g, '-')
            .replace(/^-+|-+$/g, '')
            .replace(/-{2,}/g, '-');
    }

    function escapeHtml(text) {
        return String(text)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function cleanMarkdown(raw) {
        if (!raw) return '';
        const normalized = String(raw).replace(/\r\n/g, '\n').replace(/\r/g, '\n');
        const lines = normalized.split('\n');
        while (lines.length && lines[0].trim() === '') lines.shift();
        while (lines.length && lines[lines.length - 1].trim() === '') lines.pop();
        if (!lines.length) return '';

        let minIndent = Infinity;
        let inFence = false;
        lines.forEach(line => {
            if (/^\s*```/.test(line)) {
                inFence = !inFence;
                return;
            }
            if (inFence) return;
            if (!line.trim()) return;
            const match = line.match(/^[ \t]*/);
            const indent = match ? match[0].replace(/\t/g, '    ').length : 0;
            if (indent < minIndent) minIndent = indent;
        });
        if (!Number.isFinite(minIndent) || minIndent <= 0) return lines.join('\n');
        inFence = false;
        return lines.map(line => {
            if (/^\s*```/.test(line)) {
                inFence = !inFence;
                return line;
            }
            if (inFence || !line.trim()) return line;
            const expanded = line.replace(/\t/g, '    ');
            return expanded.slice(Math.min(minIndent, expanded.length));
        }).join('\n');
    }

    function decodeHtml(html) {
        const textarea = document.createElement('textarea');
        textarea.innerHTML = html;
        return textarea.value;
    }

    function resolveElement(target) {
        if (typeof target === 'string') {
            const dom = JquanUIComponents.domApi;
            const element = typeof dom?.query === 'function' ? dom.query(target) : document.querySelector(target);
            return element || document.getElementById(target.replace(/^#/, ''));
        }
        return target instanceof HTMLElement ? target : null;
    }

    async function ensureParser() {
        if (runtime.parser && runtime.purifier) return runtime;
        if (!runtime.parserPromise) {
            const retry = runtime.parserAttempt ? `?jq-retry=${runtime.parserAttempt}` : '';
            runtime.parserPromise = Promise.all([
                import('https://unpkg.com/marked@12.0.2/lib/marked.esm.js' + retry),
                import('https://unpkg.com/dompurify@3.1.6/dist/purify.es.mjs' + retry)
            ]).then(([markedModule, purifierModule]) => {
                runtime.Marked = markedModule.Marked;
                runtime.parser = markedModule.marked || markedModule.default || markedModule;
                runtime.purifier = purifierModule.default || purifierModule;
                return runtime;
            }).catch(error => { runtime.parserPromise = null; runtime.parserAttempt += 1; throw error; });
        }
        return runtime.parserPromise;
    }

    async function ensureMermaid() {
        if (runtime.mermaid) return runtime.mermaid;
        if (!runtime.mermaidPromise) {
            runtime.mermaidPromise = import('https://unpkg.com/mermaid@10.9.1/dist/mermaid.esm.min.mjs' + (runtime.mermaidAttempt ? `?jq-retry=${runtime.mermaidAttempt}` : '')).then(module => {
                const mermaid = module.default || module;
                mermaid.initialize({
                    startOnLoad: false,
                    theme: 'base',
                    securityLevel: 'loose',
                    themeVariables: {
                        fontFamily: 'ui-sans-serif, system-ui, sans-serif',
                        primaryColor: '#dbeafe',
                        primaryTextColor: '#0f172a',
                        lineColor: '#475569'
                    }
                });
                runtime.mermaid = mermaid;
                return mermaid;
            }).catch(() => { runtime.mermaidPromise = null; runtime.mermaidAttempt += 1; return null; });
        }
        return runtime.mermaidPromise;
    }

    async function ensureMath() {
        if (runtime.mathPromise) return runtime.mathPromise;
        if (global.MathJax?.typesetPromise) return global.MathJax;
        if (!runtime.mathPromise) {
            let script, owned = false, cleanup = () => {};
            runtime.mathPromise = new Promise((resolve, reject) => {
                const ready = () => Promise.resolve(global.MathJax?.startup?.promise).then(() => {
                    if (typeof global.MathJax?.typesetPromise !== 'function') throw new Error('MathJax did not initialize.');
                    resolve(global.MathJax);
                }).catch(reject);
                if (!global.MathJax) {
                    global.MathJax = {
                        tex: {
                            inlineMath: [['$', '$'], ['\\(', '\\)']],
                            displayMath: [['$$', '$$'], ['\\[', '\\]']]
                        },
                        svg: { fontCache: 'global' },
                        startup: {
                            typeset: false,
                            ready() {
                                global.MathJax.startup.defaultReady();
                                ready();
                            }
                        }
                    };
                }
                script = Array.from(document.scripts).find(node => node.src && node.src.includes('mathjax') && !runtime.failedMathScripts.has(node));
                if (script && global.MathJax?.startup?.promise) { ready(); return; }
                if (!script) {
                    script = document.createElement('script'); owned = true;
                    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/mathjax/3.2.2/es5/tex-svg.min.js' + (runtime.mathAttempt ? `?jq-retry=${runtime.mathAttempt}` : '');
                    script.async = true;
                }
                const failed = () => { runtime.failedMathScripts.add(script); reject(new Error('MathJax load failed.')); };
                script.addEventListener('load', ready, { once: true });
                script.addEventListener('error', failed, { once: true });
                cleanup = () => { script.removeEventListener('load', ready); script.removeEventListener('error', failed); };
                if (owned) document.head.appendChild(script);
            }).catch(() => {
                if (owned) script?.remove();
                runtime.mathPromise = null; runtime.mathAttempt += 1;
                return null;
            }).finally(() => cleanup());
        }
        return runtime.mathPromise;
    }

    function createRenderer(options, tocItems) {
        const headingIds = new Map();
        const renderer = new runtime.parser.Renderer();

        renderer.heading = function (text, level) {
            const plain = String(text).replace(/<[^>]*>/g, '').trim();
            const baseSlug = slugify(plain) || `${slugify(options.anchorPrefix) || 'md-heading'}-${level}`;
            let anchorId = baseSlug, count = headingIds.get(baseSlug) || 1;
            while (headingIds.has(anchorId)) anchorId = baseSlug + '-' + ++count;
            headingIds.set(baseSlug, count);
            if (anchorId !== baseSlug) headingIds.set(anchorId, 1);
            tocItems.push({ level, text: plain, id: anchorId });
            const anchor = options.anchor
                ? `<a data-jq-md-heading-anchor href="#${anchorId}" aria-label="Anchor">#</a>`
                : '';
            return `<h${level} id="${anchorId}">${text}${anchor}</h${level}>`;
        };

        renderer.link = function (href, title, text) {
            const attributes = [];
            attributes.push(`href="${escapeHtml(resolveHref(href, options.baseUrl))}"`);
            if (title) attributes.push(`title="${escapeHtml(title)}"`);
            if (options.targetBlank) {
                attributes.push('target="_blank"');
                attributes.push('rel="noopener noreferrer"');
            }
            return `<a ${attributes.join(' ')}>${text}</a>`;
        };

        renderer.image = function (href, title, text) {
            const src = escapeHtml(resolveHref(href, options.baseUrl));
            const alt = escapeHtml(text || '');
            const caption = text ? `<figcaption>${escapeHtml(text)}</figcaption>` : '';
            const titleAttr = title ? ` title="${escapeHtml(title)}"` : '';
            return `<figure><img src="${src}" alt="${alt}"${titleAttr}>${caption}</figure>`;
        };

        renderer.code = function (code, language) {
            const lang = String(language || '').trim().toLowerCase();
            const safeCode = escapeHtml(code || '');
            if (lang === 'mermaid') {
                return `<div data-jq-md-mermaid class="mermaid">${safeCode}</div>`;
            }
            const className = lang ? `language-${lang}` : 'language-plaintext';
            return `<pre><code class="${escapeHtml(className)}" data-language="${escapeHtml(lang || 'plaintext')}">${safeCode}</code></pre>`;
        };

        renderer.table = function (header, body) {
            return `<div style="overflow:auto;"><table><thead>${header}</thead><tbody>${body}</tbody></table></div>`;
        };

        return renderer;
    }

    function resolveHref(href, baseUrl) {
        if (!href) return '';
        if (!baseUrl) return href;
        try {
            return new URL(href, baseUrl).toString();
        } catch (error) {
            return href;
        }
    }

    async function parseMarkdown(markdown, options) {
        await ensureParser();
        const tocItems = [];
        const renderer = createRenderer(options, tocItems);
        let parser = runtime.parser;
        if (options.blocks === true) {
            const blocks = await global.JquanUI.import('mdBlocks', { install: false });
            parser = new runtime.Marked({ extensions: [blocks.extension()] });
        }
        const html = parser.parse(cleanMarkdown(markdown || ''), {
            gfm: options.gfm,
            breaks: options.breaks,
            renderer
        });
        if (!options.sanitize) return { html, toc: tocItems };
        const sanitized = runtime.purifier.sanitize(html, {
            ADD_TAGS: ['mjx-container', 'svg', 'g', 'path', 'rect', 'circle', 'line', 'text', 'marker', 'defs', 'foreignObject'],
            ADD_ATTR: ['viewBox', 'width', 'height', 'd', 'fill', 'stroke', 'transform', 'style', 'xmlns', 'marker-end', 'marker-start', 'target', 'rel']
        });
        return { html: sanitized, toc: tocItems };
    }

    async function renderMermaid(container, current) {
        const nodes = Array.from(container.querySelectorAll('.mermaid'));
        if (!nodes.length) return;
        const mermaid = await ensureMermaid();
        if (!mermaid || !current()) return;
        try {
            await mermaid.run({ nodes });
        } catch (error) {}
    }

    async function renderMath(container, current, resources) {
        const math = await ensureMath();
        if (!math?.typesetPromise || !current()) return;
        const clear = () => { try { math.typesetClear?.([container]); } catch (error) {} };
        resources.add(clear);
        try {
            await math.typesetPromise([container]);
        } catch (error) {}
        if (!current()) clear();
    }

    function renderTOC(target, tocItems) {
        if (!target) return null;
        const container = resolveElement(target);
        if (!container) return null;
        if (container.hasAttribute('data-content-outline-panel-id')) return null;
        container.setAttribute('jq-md-toc', '');
        container.innerHTML = tocItems.map(item => {
            const indent = Math.max(0, item.level - 1) * 12;
            return `<a href="#${item.id}" style="padding-left:${indent}px;">${escapeHtml(item.text)}</a>`;
        }).join('');
        return container;
    }

    async function highlightCode(container, current, resources) {
        const api = JquanUIComponents.codeBlockApi;
        const mount = typeof api?.mount === 'function' ? api.mount.bind(api) : api?.render?.bind(api);
        if (!mount) return;
        const nodes = Array.from(container.querySelectorAll('pre code'));
        for (let i = 0; i < nodes.length; i += 1) {
            if (!current()) return;
            const target = nodes[i].closest('pre');
            if (target) target.setAttribute('data-language', nodes[i].getAttribute('data-language') || 'plaintext');
            const handle = await mount(target || nodes[i], {
                selector: null,
                autoDetect: true,
                lineNumbers: true,
                copyButton: true,
                langLabel: true
            });
            if (handle?.destroy) {
                if (current()) resources.add(() => handle.destroy());
                else handle.destroy();
            }
        }
    }

    async function readSource(options, element, signal) {
        if (options.source) return options.source;
        if (options.src) {
            const response = await fetch(options.src, {
                headers: { Accept: 'text/markdown,text/plain;q=0.9,*/*;q=0.8' }, signal
            });
            if (!response.ok) {
                throw new Error(`[JquanUI mdViewer] Failed to load markdown: ${options.src} (${response.status})`);
            }
            return response.text();
        }
        if (element) {
            const scriptId = element.getAttribute('data-md-script');
            if (scriptId) {
                const script = document.getElementById(scriptId);
                if (script) return script.textContent || '';
            }
            const sourceSelector = element.getAttribute('data-md-source');
            if (sourceSelector) {
                const sourceNode = document.querySelector(sourceSelector);
                if (sourceNode) return sourceNode.textContent || sourceNode.innerText || '';
            }
            const inline = element.querySelector('script[type="text/markdown"]');
            if (inline) return inline.textContent || '';
            return decodeHtml(element.innerHTML);
        }
        return '';
    }

    function isLive(record) {
        return !record.destroyed && runtime.instances.get(record.id) === record;
    }

    function isCurrent(record, task) {
        return isLive(record) && record.task === task;
    }

    function cancelTask(record) {
        const revision = ++record.revision;
        const task = record.task;
        record.task = null;
        record.__rendering = false;
        if (task) {
            record.element.classList.remove(task.options.loadingClass);
            task.cancel();
            task.controller.abort();
            releaseResources(task.resources);
        }
        return revision;
    }

    function releaseResources(resources) {
        if (!resources) return;
        const cleanups = Array.from(resources); resources.clear();
        for (const cleanup of cleanups) { try { cleanup(); } catch (error) {} }
    }

    function observe(record) {
        if (record.observer) record.observer.disconnect();
        if (!isLive(record) || record.task || !record.options.autoObserve) return;
        if (!record.observer) record.observer = new MutationObserver(() => {
            if (isLive(record) && !record.task) renderRecord(record).catch(() => {});
        });
        record.observer.observe(record.element, { childList: true, subtree: true, characterData: true });
    }

    function destroyRecord(record) {
        if (!isLive(record)) return false;
        record.destroyed = true;
        record.outline?.destroy();
        runtime.instances.delete(record.id);
        if (record.observer) record.observer.disconnect();
        cancelTask(record);
        releaseResources(record.resources);
        return true;
    }

    async function mount(target, inputOptions = {}) {
        injectStyles();
        const element = resolveElement(target);
        if (!element) throw new Error(`[JquanUI mdViewer] Container not found: ${target}`);
        const options = normalizeOptions(Object.assign({}, readOptionsFromElement(element), inputOptions));
        const id = element.id || nextId();
        element.id = id;
        const previous = runtime.instances.get(id);
        if (previous) destroyRecord(previous);
        const record = { id, element, options, observer: null, toc: [], markdown: '', html: '',
            handle: null, destroyed: false, revision: 0, task: null, resources: new Set(), __rendering: false };
        runtime.instances.set(id, record);
        if (options.autoRender) await renderRecord(record);
        if (!isLive(record)) return null;
        observe(record);
        return createHandle(record);
    }

    async function render(target, override = {}) {
        const record = resolveRecord(target);
        if (!record) throw new Error('[JquanUI mdViewer] Instance not found.');
        return renderRecord(record, override);
    }

    async function renderRecord(record, override = {}) {
        if (!isLive(record)) return null;
        const revision = cancelTask(record);
        if (!isLive(record) || record.revision !== revision) return null;
        if (record.observer) record.observer.disconnect();
        const options = normalizeOptions(Object.assign({}, record.options, override));
        record.options = options;
        const element = record.element;
        const task = { options, controller: new AbortController(), cancel: null, resources: new Set() };
        const cancelled = new Promise(resolve => { task.cancel = () => resolve(null); });
        record.task = task;
        record.__rendering = true;
        const current = () => isCurrent(record, task);
        element.classList.add(options.loadingClass);
        element.classList.remove(options.errorClass, options.emptyClass);
        const work = (async () => {
            try {
                const markdown = override.source != null ? override.source : await readSource(options, element, task.controller.signal);
                if (!current()) return null;
                const parsed = await parseMarkdown(markdown, options);
                if (!current()) return null;
                record.markdown = markdown || '';
                record.html = parsed.html;
                record.toc = parsed.toc;
                releaseResources(record.resources);
                record.resources = task.resources;
                element.innerHTML = `<div jq-md-content>${parsed.html}</div>`;
                const content = element.firstElementChild;
                if (!cleanMarkdown(markdown)) element.classList.add(options.emptyClass);
                if (options.highlight) await highlightCode(content, current, task.resources);
                if (!current()) return null;
                if (options.mermaid) await renderMermaid(content, current);
                if (!current()) return null;
                if (options.math) await renderMath(content, current, task.resources);
                if (!current()) return null;
                if (record.outline && !record.outline.setItems(parsed.toc)) record.outline = null;
                if (!current()) return null;
                if (options.toc && options.tocSelector) renderTOC(options.tocSelector, parsed.toc);
                element.classList.remove(options.loadingClass, options.errorClass);
                element.classList.add(options.renderClass);
                if (typeof options.onRender === 'function') options.onRender({
                    id: record.id, element, html: record.html, markdown: record.markdown, toc: record.toc
                });
                return current() ? createHandle(record) : null;
            } catch (error) {
                if (!current()) return null;
                element.classList.remove(options.loadingClass);
                element.classList.add(options.errorClass);
                if (typeof options.onError === 'function') options.onError(error);
                if (current()) throw error;
                return null;
            } finally {
                if (current()) {
                    record.task = null;
                    record.__rendering = false;
                    observe(record);
                }
            }
        })();
        return Promise.race([work, cancelled]);
    }

    function updateRecord(record, patch) {
        if (!isLive(record)) return null;
        const revision = cancelTask(record);
        if (!isLive(record) || record.revision !== revision) return null;
        record.options = normalizeOptions(Object.assign({}, record.options, patch));
        observe(record);
        return createHandle(record);
    }

    function update(target, patch = {}) {
        const record = resolveRecord(target);
        return record ? updateRecord(record, patch) : null;
    }

    function resolveRecord(target) {
        if (!target) return null;
        if (typeof target === 'string') {
            if (runtime.instances.has(target)) return runtime.instances.get(target);
            const element = resolveElement(target);
            const record = element?.id ? runtime.instances.get(element.id) : null;
            return record?.element === element ? record : null;
        }
        if (target instanceof HTMLElement) {
            const record = runtime.instances.get(target.id);
            return record?.element === target ? record : null;
        }
        return null;
    }

    function destroy(target) {
        const record = resolveRecord(target);
        return record ? destroyRecord(record) : false;
    }

    function createHandle(record) {
        if (record.handle) return record.handle;
        return record.handle = {
            id: record.id,
            element() { return isLive(record) ? record.element : null; },
            options() { return isLive(record) ? Object.assign({}, record.options) : null; },
            html() { return isLive(record) ? record.html : ''; },
            markdown() { return isLive(record) ? record.markdown : ''; },
            toc() { return isLive(record) ? record.toc.slice() : []; },
            render(override = {}) { return renderRecord(record, override); },
            update(patch = {}) { return updateRecord(record, patch); },
            destroy() { return destroyRecord(record); }
        };
    }

    function readOptionsFromElement(element) {
        return {
            src: element.getAttribute('data-md-src') || '',
            toc: normalizeBoolean(element.getAttribute('data-md-toc'), false),
            tocSelector: element.getAttribute('data-md-toc-target') || '',
            highlight: normalizeBoolean(element.getAttribute('data-md-highlight'), true),
            mermaid: normalizeBoolean(element.getAttribute('data-md-mermaid'), true),
            math: normalizeBoolean(element.getAttribute('data-md-math'), false),
            sanitize: normalizeBoolean(element.getAttribute('data-md-sanitize'), true),
            autoObserve: normalizeBoolean(element.getAttribute('data-md-observe'), false),
            baseUrl: element.getAttribute('data-md-base-url') || '',
            source: element.getAttribute('data-md-source-text') || ''
        };
    }

    const mdViewerApi = {
        async mountToc(target, handle, options = {}) {
            const record = runtime.instances.get(handle?.id);
            const root = resolveElement(target);
            if (!record || !handle || record.handle !== handle || !root || root.contains(record.element) || record.element.contains(root)) return null;
            const request = record.tocRequest = {};
            const api = await global.JquanUI.import('contentOutlinePanel', { install: false });
            if (!isLive(record) || request !== record.tocRequest || !root.isConnected) return null;
            if (root.hasAttribute('data-content-outline-panel-id') && (record.tocRoot !== root || !record.outline?.element?.())) return null;
            record.outline?.destroy();
            const panel = api.mount(root, { items: record.toc });
            record.outline = panel;
            record.tocRoot = root;
            if (!panel.observe({ ...options, content: record.element })) { panel.destroy(); record.outline = null; return null; }
            return panel;
        },
        mount(target, options = {}) {
            return mount(target, options);
        },
        render(target, override = {}) {
            return render(target, override);
        },
        update(target, patch = {}) {
            return update(target, patch);
        },
        get(target) {
            const record = resolveRecord(target);
            return record ? createHandle(record) : null;
        },
        destroy(target) {
            return destroy(target);
        },
        parse(markdown, options = {}) {
            return parseMarkdown(markdown, normalizeOptions(options));
        }
    };

    JquanUIComponents.mdViewerApi = mdViewerApi;

    JquanUIComponents.mdViewer = {
        name: 'jquanui-md-viewer',
        version: '1.4.0',
        requires: [],
        install(api) {
            api.addBehaviors({
                selector: '[jq-md], [data-jq-md]',
                setup(node) {
                    const mounting = mount(node);
                    const record = resolveRecord(node);
                    mounting.catch(() => {});
                    return () => { if (record) destroyRecord(record); };
                }
            });
        }
    };
})(window);
