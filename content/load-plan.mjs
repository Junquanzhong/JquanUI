import sizes from './load-sizes.mjs';
import { initCodeHighlighter } from '../js/code-block.mjs';

const bundled = new Set(sizes.bundled);
const names = Object.keys(sizes.components);
const defaults = ['tabs', 'carousel', 'modal'];
const origins = { local: '.', jsdelivr: 'https://cdn.jsdelivr.net/npm', unpkg: 'https://unpkg.com' };

export function planImports(selected) {
    const direct = [...new Set(selected)];
    const required = new Set();
    function visit(name) {
        if (required.has(name)) return;
        required.add(name);
        sizes.components[name].dependencies.forEach(visit);
    }
    direct.forEach(visit);
    const all = [...required];
    const extra = all.filter(name => !bundled.has(name));
    const measure = (base, files) => ({
        requests: 1 + files.length,
        bytes: files.reduce((sum, name) => sum + sizes.components[name].bytes, base)
    });
    return {
        direct, dependencies: all.filter(name => !direct.includes(name)), extra,
        core: measure(sizes.core, all), full: measure(sizes.full, extra)
    };
}

export function entryCode(direct, profile, source, localEntry) {
    const mixed = localEntry && source !== 'local' && direct.length > 0;
    const base = source === 'local' || mixed ? '.' : origins[source] + '/jquanui@' + sizes.version;
    const file = profile === 'full' && source === 'local' ? 'full/JquanUI@full.min.js' : 'core/JquanUI@Core.min.js';
    const lines = [];
    if (mixed) lines.push('<script>', "  window.JQUAN_CONFIG = { componentLoader: { source: '" + source + "' } };", '</script>');
    lines.push('<script src="' + base + '/dist/' + file + '"></script>');
    if (direct.length) lines.push('<script type="module">',
        '  const apis = await JquanUI.import(' + JSON.stringify(direct) + ');', '</script>');
    return lines.join('\n');
}

export function renderLoadPlan() {
    return `<section data-load-plan class="my-6 rounded-2xl border border-slate-200 p-5 dark:border-slate-700">
        <h3 class="text-xl font-bold">组件加载方案</h3>
        <p class="mt-2 text-sm text-slate-600 dark:text-slate-300">勾选页面需要的组件，比较同一组功能的首屏脚本。切换方案可复制对应的 HTML。</p>
        <div class="my-4 flex flex-wrap items-center gap-3">
            <input type="search" aria-label="搜索组件" placeholder="搜索组件" class="min-w-0 flex-1 rounded-lg border border-slate-300 bg-transparent px-3 py-2">
            <button type="button" data-clear class="rounded-lg px-3 py-2 text-blue-700 hover:bg-blue-50 dark:text-blue-300">清空选择</button>
        </div>
        <fieldset class="min-w-0"><legend class="sr-only">需要的组件</legend>
            <div class="grid max-h-48 grid-cols-1 gap-1 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">
            ${names.map(name => `<label><span class="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-slate-100 dark:hover:bg-slate-800">
                <input type="checkbox" name="component" value="${name}" ${defaults.includes(name) ? 'checked' : ''}>${name}</span></label>`).join('')}
            </div>
            <p data-empty hidden>没有匹配的组件</p>
        </fieldset>
        <div class="mt-4 space-y-1 text-sm break-words" aria-live="polite">
            <p>已选组件　<span data-direct></span></p>
            <p>自动依赖　<span data-deps></span></p>
            <p>Full 需另载　<span data-extra></span></p>
        </div>
        <fieldset class="my-4 grid min-w-0 gap-3 sm:grid-cols-2"><legend class="sr-only">选择入口</legend>
            ${['core', 'full'].map(key => `<label class="cursor-pointer rounded-xl border border-slate-300 p-4">
                <input type="radio" name="jq-load-profile" value="${key}" ${key === 'core' ? 'checked' : ''}>
                <strong>${key === 'core' ? 'Core 按需' : 'Full 精选（仅 GitHub 本地）'}</strong>
                <span class="mt-2 block text-lg font-semibold tabular-nums" data-${key}></span></label>`).join('')}
        </fieldset>
        <p class="text-xs text-slate-500 dark:text-slate-400">按本地构建逐文件 gzip 估算，包含入口与必需依赖。未计缓存、可选资源和网络开销。</p>
        <div class="mt-4 flex flex-wrap items-center gap-4 text-sm">
            <label>脚本来源 <select data-source class="rounded-lg border border-slate-300 bg-transparent px-3 py-2">
                <option value="local">本地 dist</option><option value="jsdelivr">jsDelivr</option><option value="unpkg">UNPKG</option>
            </select></label>
            <label data-mixed hidden><input type="checkbox"> 入口保留在本地，组件走 CDN</label>
        </div>
        <div data-snippet></div>
    </section>`;
}

export function mountLoadPlan(root) {
    const find = selector => root.querySelector(selector);
    const inputs = [...root.querySelectorAll('[name="component"]')];
    const search = find('input[type="search"]');
    function filter() {
        const query = search.value.trim().toLowerCase();
        for (const input of inputs) input.closest('label').hidden = !input.value.toLowerCase().includes(query);
        find('[data-empty]').hidden = inputs.some(input => !input.closest('label').hidden);
    }
    function update() {
        const plan = planImports(inputs.filter(input => input.checked).map(input => input.value));
        find('[data-direct]').textContent = plan.direct.join('、') || '无';
        find('[data-deps]').textContent = plan.dependencies.join('、') || '无';
        find('[data-extra]').textContent = plan.extra.join('、') || '无';
        for (const key of ['core', 'full']) {
            const { bytes, requests } = plan[key];
            find('[data-' + key + ']').textContent = (bytes / 1024).toFixed(1) + ' KiB · ' + requests + ' 个请求';
        }
        const source = find('[data-source]').value;
        const full = find('[name="jq-load-profile"][value="full"]');
        full.disabled = source !== 'local';
        if (full.disabled) find('[name="jq-load-profile"][value="core"]').checked = true;
        find('[data-mixed]').hidden = source === 'local' || !plan.direct.length;
        const profile = find('[name="jq-load-profile"]:checked').value;
        const pre = document.createElement('pre');
        const code = document.createElement('code');
        code.className = 'language-html bg-transparent';
        code.textContent = entryCode(plan.direct, profile, source, find('[data-mixed] input').checked);
        pre.append(code);
        find('[data-snippet]').replaceChildren(pre);
        initCodeHighlighter({ selector: '[data-snippet] pre code', langLabel: true });
    }
    const controller = new AbortController();
    const options = { signal: controller.signal };
    search.addEventListener('input', filter, options);
    root.addEventListener('change', event => { if (event.target !== search) update(); }, options);
    find('[data-clear]').addEventListener('click', () => {
        inputs.forEach(input => { input.checked = false; });
        search.value = '';
        filter();
        update();
    }, options);
    update();
    return () => controller.abort();
}
