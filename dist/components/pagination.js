(function (global) {
    const JquanUIComponents = global.JquanUIComponents || (global.JquanUIComponents = {});

    const runtime = {
        seed: 0,
        instances: new Map()
    };

    const legacyClasses = {
        root: 'jq-pagination flex flex-wrap items-center gap-3 text-sm text-slate-700',
        total: 'jq-pagination-total text-slate-500',
        pages: 'jq-pagination-pages flex flex-wrap items-center gap-1',
        button: 'jq-pagination-button inline-flex items-center justify-center min-w-9 h-9 px-3 rounded-lg border transition-colors motion-reduce:transition-none duration-200',
        buttonDefault: 'border-slate-200 bg-white text-slate-700',
        buttonHover: 'hover:bg-slate-50',
        buttonActive: 'bg-blue-500 border-blue-500 text-white',
        buttonDisabled: 'opacity-50 cursor-not-allowed',
        ellipsis: 'jq-pagination-ellipsis inline-flex items-center justify-center min-w-9 h-9 px-2 text-slate-400',
        sizer: 'jq-pagination-sizer min-w-32',
        jumper: 'jq-pagination-jumper flex items-center gap-2 text-slate-500',
        jumperInput: 'jq-pagination-jumper-input w-18 h-9 px-2 border-0 bg-transparent text-slate-700'
    };

    const config = global.JquanUI?.config || global.JQUAN_CONFIG || {};
    const semantic = config.componentPresets?.ui === 'semantic';
    const defaultClasses = Object.assign({}, legacyClasses, semantic ? {
        root: 'jq-pagination flex flex-wrap items-center gap-3 text-sm text-text',
        total: 'jq-pagination-total text-text-muted',
        button: `${legacyClasses.button} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus`,
        buttonDefault: 'border-border bg-surface text-text',
        buttonHover: 'hover:bg-surface-muted',
        buttonActive: 'bg-accent/10 border-accent/30 text-accent',
        ellipsis: 'jq-pagination-ellipsis inline-flex items-center justify-center min-w-9 h-9 px-2 text-text-muted',
        sizer: 'jq-pagination-sizer min-w-32 border border-border bg-surface text-text',
        jumper: 'jq-pagination-jumper flex items-center gap-2 text-text-muted',
        jumperInput: 'jq-pagination-jumper-input w-18 h-9 px-2 border-0 bg-transparent text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus'
    } : {});

    const defaults = {
        total: 0,
        page: 1,
        pageSize: 10,
        pageSizes: [10, 20, 50, 100],
        maxButtons: 7,
        showJumper: true,
        showSizer: true,
        showTotal: true,
        showPrevNext: true,
        simple: false,
        disabled: false,
        labels: {},
        classes: {},
        onChange: null
    };

    function nextId() {
        let id;
        do { id = `jq-pagination-${++runtime.seed}`; } while (runtime.instances.has(id) || document.getElementById(id));
        return id;
    }

    function live(record) { return runtime.instances.get(record.id) === record; }
    function current(record, revision) { return live(record) && record.revision === revision; }
    function byElement(element) { return Array.from(runtime.instances.values()).find(record => record.element === element); }
    const renderCancelled = {};

    function mergeClasses() {
        return Array.from(arguments)
            .flatMap(value => String(value || '').split(/\s+/).filter(Boolean))
            .join(' ');
    }

    function finiteNumber(value) {
        if (typeof value === 'string' && value.trim()) value = Number(value);
        return Number.isFinite(value) ? value : null;
    }

    function integer(value, fallback, min, max = Number.MAX_SAFE_INTEGER) {
        return Math.min(max, Math.max(min, Math.trunc(finiteNumber(value) ?? fallback)));
    }

    function normalizeOptions(input) {
        const merged = Object.assign({}, defaults, input || {});
        merged.total = integer(merged.total, 0, 0);
        merged.pageSize = integer(finiteNumber(merged.pageSize) || 10, 10, 1);
        merged.page = integer(merged.page, 1, 1);
        merged.maxButtons = integer(finiteNumber(merged.maxButtons) || 7, 7, 5, 100);
        const sizes = Array.isArray(merged.pageSizes) ? merged.pageSizes.map(finiteNumber).filter(size => size >= 1) : [];
        merged.pageSizes = sizes.length ? [...new Set(sizes.map(size => integer(size, 10, 1)))] : defaults.pageSizes.slice();
        merged.labels = Object.assign({}, input?.labels || {});
        merged.classes = Object.assign({}, defaultClasses, input?.classes || {});
        return merged;
    }

    function formatLabel(value, params = {}) {
        const raw = typeof value === 'function' ? value(params) : value;
        return String(raw == null ? '' : raw).replace(/\{\{\s*(\w+)\s*\}\}/g, (_, key) => params[key] == null ? '' : String(params[key]));
    }

    function getI18nLabel(name, params) {
        const i18n = global.JquanUIComponents?.i18nApi;
        const key = `pagination.${name}`;
        if (!i18n || typeof i18n.has !== 'function' || !i18n.has(key, { namespace: 'common' })) return null;
        return i18n.t(key, params, { namespace: 'common' });
    }

    function getLabel(options, name, fallback, params = {}) {
        if (options.labels && options.labels[name] != null) return formatLabel(options.labels[name], params);
        const localized = getI18nLabel(name, params);
        return localized == null ? formatLabel(fallback, params) : localized;
    }

    function getPageCount(options) {
        return Math.max(1, Math.ceil(options.total / options.pageSize));
    }

    function clampPage(page, options) {
        return Math.min(page, getPageCount(options));
    }

    function getPageItems(options) {
        const pageCount = getPageCount(options);
        const current = clampPage(options.page, options);
        if (pageCount <= options.maxButtons) {
            return Array.from({ length: pageCount }, (_, index) => index + 1);
        }
        const items = [1];
        const innerCount = options.maxButtons - 2;
        let start = Math.max(2, current - Math.floor(innerCount / 2));
        let end = start + innerCount - 1;
        if (end >= pageCount) {
            end = pageCount - 1;
            start = end - innerCount + 1;
        }
        if (start > 2) items.push('...');
        for (let i = start; i <= end; i += 1) items.push(i);
        if (end < pageCount - 1) items.push('...');
        items.push(pageCount);
        return items;
    }

    function resolveElement(target) {
        if (typeof target === 'string') {
            const query = JquanUIComponents.domApi?.query;
            return (typeof query === 'function' ? query(target) : document.querySelector(target)) || document.getElementById(target.replace(/^#/, ''));
        }
        return target instanceof HTMLElement ? target : null;
    }

    function readOptionsFromElement(element) {
        return {
            total: element.getAttribute('data-total'),
            page: element.getAttribute('data-page'),
            pageSize: element.getAttribute('data-page-size'),
            simple: element.getAttribute('data-simple') === 'true'
        };
    }

    function buttonClass(options, active, disabled) {
        return mergeClasses(
            options.classes.button,
            !active && !disabled && options.classes.buttonHover,
            active ? options.classes.buttonActive : options.classes.buttonDefault,
            disabled && options.classes.buttonDisabled
        );
    }

    function findRecord(target, selectors = false) {
        if (target && typeof target === 'object' && runtime.instances.get(target.id)?.handle === target) return runtime.instances.get(target.id);
        if (!selectors && typeof target === 'string') return runtime.instances.get(target) || null;
        const element = resolveElement(target);
        return element ? byElement(element) || null : typeof target === 'string' ? runtime.instances.get(target) || null : null;
    }

    function disposeView(view) {
        if (!view) return;
        let failure;
        try { view.cleanup?.(); } catch (error) { failure = error; }
        const children = view.children.splice(0);
        for (const [source, api, marker] of [[view.sizer, JquanUIComponents.selectApi, 'jq-select'], [view.jumper, JquanUIComponents.numberInputApi, 'jq-number-input']]) {
            if (!source || !view.root.contains(source)) continue;
            source.removeAttribute(marker);
            const child = api?.get(source);
            if (child && !children.includes(child)) children.push(child);
        }
        for (const child of children) {
            try { child.destroy(); } catch (error) { failure ||= error; }
        }
        view.root.remove();
        if (failure) throw failure;
    }

    function mountChild(record, view, source, api, options, revision) {
        if (!source || !api) return true;
        let child;
        try { child = api.mount(source, options); }
        catch (error) {
            if (view.root.contains(source)) api.get?.(source)?.destroy();
            throw error;
        }
        if (!current(record, revision) || record.view !== view) {
            if (view.root.contains(source)) (api.get?.(source) || child)?.destroy();
            return false;
        }
        if (child) view.children.push(child);
        return true;
    }

    function sizeControl(view) {
        return view.sizer && (JquanUIComponents.selectApi?.get(view.sizer)?.control?.() || view.sizer);
    }

    function focusKey(view, active) {
        if (!active || !view?.root.contains(active)) return null;
        if (active === view.jumper) return 'jumper';
        if (active === sizeControl(view)) return 'sizer';
        const { page, action } = active.dataset;
        return page ? `[data-page="${Number(page)}"]` : action === 'prev' || action === 'next' ? `[data-action="${action}"]` : null;
    }

    function restoreFocus(record, view, key) {
        const scope = view.root.getRootNode();
        if (!key || !view.root.isConnected || (scope.activeElement && scope.activeElement !== scope.body)) return;
        const matching = key === 'jumper' ? view.jumper : key === 'sizer' ? sizeControl(view) : view.root.querySelector(key);
        const candidates = [matching, view.root.querySelector('[aria-current="page"]'), ...view.root.querySelectorAll('button[data-action]')];
        const target = candidates.find(node => node && !node.matches(':disabled,[aria-disabled="true"]'));
        if (!target) return;
        record.restoringFocus = true;
        try { target.focus({ preventScroll: true }); }
        finally { record.restoringFocus = false; }
    }

    function render(record, revision = record.revision) {
        let pendingView;
        const ensure = () => { if (!current(record, revision)) throw renderCancelled; };
        try {
            ensure();
            const element = record.element, options = record.options;
            const pageCount = getPageCount(options);
            options.page = clampPage(options.page, options);
            const label = (...args) => { ensure(); const value = getLabel(options, ...args); ensure(); return value; };
            const style = (...args) => { ensure(); const value = buttonClass(options, ...args); ensure(); return value; };
            const name = (...args) => label(...args).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
            const total = options.showTotal ? `<div class="${options.classes.total}">${label('total', 'Total {{total}}', { total: options.total })}</div>` : '';
            const prevDisabled = options.disabled || options.page <= 1;
            const nextDisabled = options.disabled || options.page >= pageCount;
            const prev = options.showPrevNext ? `<button type="button" class="${style(false, prevDisabled)}" data-action="prev" ${prevDisabled ? 'disabled' : ''}>${label('prev', 'Prev')}</button>` : '';
            const next = options.showPrevNext ? `<button type="button" class="${style(false, nextDisabled)}" data-action="next" ${nextDisabled ? 'disabled' : ''}>${label('next', 'Next')}</button>` : '';
            const pages = options.simple
                ? `<div class="${options.classes.pages}">${prev}<span>${options.page} / ${pageCount}</span>${next}</div>`
                : `<div class="${options.classes.pages}">${prev}${getPageItems(options).map(item => item === '...'
                    ? `<span aria-hidden="true" class="${options.classes.ellipsis}">...</span>`
                    : `<button type="button" class="${style(item === options.page, options.disabled)}" aria-label="${name('page', 'Page {{page}}', { page: item })}" data-page="${item}" ${options.disabled ? 'disabled' : ''} ${item === options.page ? 'aria-current="page"' : ''}>${item}</button>`).join('')}${next}</div>`;
            const sizes = options.pageSizes.includes(options.pageSize) ? options.pageSizes : [...options.pageSizes, options.pageSize];
            const sizer = options.showSizer
                ? `<select jq-select class="${options.classes.sizer}" aria-label="${name('sizeControl', 'Items per page')}" data-role="page-size" data-select-searchable="false" data-select-clearable="false" ${options.disabled ? 'disabled' : ''}>${sizes.map(size => `<option value="${size}" ${size === options.pageSize ? 'selected' : ''}>${label('pageSize', '{{size}} / page', { size })}</option>`).join('')}</select>`
                : '';
            const jumper = options.showJumper
                ? `<div class="${options.classes.jumper}"><span>${label('go', 'Go')}</span><input jq-number-input class="${options.classes.jumperInput}" aria-label="${name('jumpControl', 'Go to page')}" type="number" min="1" max="${pageCount}" step="1" data-number-large-step="10" value="${options.page}" data-role="jumper" ${options.disabled ? 'disabled' : ''}></div>`
                : '';

            const root = document.createElement('div');
            root.className = options.classes.root;
            root.setAttribute('data-jq-pagination-root', '');
            root.setAttribute('role', 'navigation');
            root.setAttribute('aria-label', label('navigation', 'Pagination'));
            root.innerHTML = `${total}${pages}${sizer}${jumper}`;
            ensure();
            const previous = record.view, anchor = previous?.root.parentNode === element ? previous.root.nextSibling : null;
            const focus = record.restoringFocus ? null : focusKey(previous, element.getRootNode().activeElement);
            record.view = null;
            disposeView(previous);
            ensure();
            const view = pendingView = { root, children: [], sizer: root.querySelector('select[data-role="page-size"]'), jumper: root.querySelector('input[data-role="jumper"]'), cleanup: null };
            record.view = view;
            bind(record, view);
            element.setAttribute('jq-pagination', '');
            if (!record.started) { record.started = true; element.replaceChildren(root); }
            else element.insertBefore(root, anchor?.parentNode === element ? anchor : null);
            ensure();
            if (!mountChild(record, view, view.sizer, JquanUIComponents.selectApi, { searchable: false, clearable: false, classes: { trigger: 'jq-select-trigger min-h-9' } }, revision)) return null;
            ensure();
            if (!mountChild(record, view, view.jumper, JquanUIComponents.numberInputApi, undefined, revision)) return null;
            ensure();
            restoreFocus(record, view, focus);
            ensure();
            return record;
        } catch (error) {
            if (error === renderCancelled) return null;
            if (pendingView && record.view === pendingView) {
                record.view = null;
                try { disposeView(pendingView); } catch (_) { /* Preserve the original render failure. */ }
            }
            throw error;
        }
    }

    function bind(record, view) {
        const active = () => live(record) && record.view === view && !record.options.disabled;
        const jump = () => {
            const page = finiteNumber(view.jumper.value);
            if (page === null) view.jumper.value = record.options.page;
            else updateRecord(record, { page }, 'jump');
        };
        const onClick = event => {
            const button = event.target.closest('button[data-page],button[data-action]');
            if (!active() || !button || button.closest('[data-jq-pagination-root]') !== view.root || button.matches(':disabled')) return;
            if (button.dataset.page) updateRecord(record, { page: Number(button.dataset.page) }, 'page');
            else if (button.dataset.action === 'prev') updateRecord(record, { page: record.options.page - 1 }, 'prev');
            else if (button.dataset.action === 'next') updateRecord(record, { page: record.options.page + 1 }, 'next');
        };
        const onChange = event => {
            if (!active() || event.target.matches(':disabled') || event.target.readOnly) return;
            if (event.target === view.sizer) updateRecord(record, { pageSize: Number(view.sizer.value), page: 1 }, 'pageSize');
            else if (event.target === view.jumper) jump();
        };
        const onKeyDown = event => {
            if (!active() || event.target !== view.jumper || event.key !== 'Enter' || event.defaultPrevented || event.isComposing || event.keyCode === 229 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || view.jumper.matches(':disabled') || view.jumper.readOnly) return;
            event.preventDefault();
            jump();
        };
        view.root.addEventListener('click', onClick);
        view.root.addEventListener('change', onChange);
        view.root.addEventListener('keydown', onKeyDown);
        view.cleanup = () => {
            view.root.removeEventListener('click', onClick);
            view.root.removeEventListener('change', onChange);
            view.root.removeEventListener('keydown', onKeyDown);
        };
    }

    function destroyRecord(record) {
        if (!live(record)) return false;
        runtime.instances.delete(record.id);
        ++record.revision;
        const view = record.view;
        record.view = null;
        disposeView(view);
        return true;
    }

    function mount(target, inputOptions = {}) {
        const element = resolveElement(target);
        if (!element) throw new Error('[JquanUI pagination] Container not found.');
        const previous = byElement(element), idOwner = runtime.instances.get(element.id);
        const options = normalizeOptions(Object.assign({}, readOptionsFromElement(element), inputOptions));
        if (byElement(element) !== previous || runtime.instances.get(element.id) !== idOwner) return byElement(element)?.handle || null;
        for (const owner of new Set([previous, idOwner])) {
            if (owner && live(owner)) destroyRecord(owner);
            const winner = byElement(element);
            if (winner) return winner.handle;
        }
        const id = element.id || nextId();
        if (runtime.instances.has(id)) return null;
        element.id = id;
        options.page = clampPage(options.page, options);
        const record = { id, element, options, revision: 0, view: null, started: false, handle: null };
        runtime.instances.set(id, record);
        createHandle(record);
        try { return render(record) ? record.handle : null; }
        catch (error) { if (live(record)) destroyRecord(record); throw error; }
    }

    function updateRecord(record, patch = {}, reason = 'update') {
        if (!record || !live(record)) return null;
        const revision = ++record.revision;
        const options = normalizeOptions(Object.assign({}, record.options, patch));
        if (!current(record, revision)) return null;
        record.options = options;
        if (!render(record, revision) || !current(record, revision)) return null;
        const payload = { page: options.page, pageSize: options.pageSize, total: options.total, pageCount: getPageCount(options), reason };
        if (typeof options.onChange === 'function') options.onChange(payload);
        return current(record, revision) ? record.handle : null;
    }

    function updatePage(target, pageResult, reason = 'data') {
        const record = findRecord(target);
        if (!record || !pageResult || typeof pageResult !== 'object') return null;
        const revision = record.revision;
        const patch = {};
        for (const key of ['page', 'pageSize', 'total']) {
            const value = pageResult[key];
            if (value !== undefined) patch[key] = value;
        }
        return current(record, revision) ? updateRecord(record, patch, reason) : null;
    }

    function createHandle(record) {
        if (record.handle) return record.handle;
        return record.handle = {
            id: record.id,
            state() {
                return live(record) ? Object.assign({}, record.options, { pageSizes: record.options.pageSizes.slice(), labels: Object.assign({}, record.options.labels), classes: Object.assign({}, record.options.classes), pageCount: getPageCount(record.options) }) : null;
            },
            update(patch = {}, reason = 'update') { return updateRecord(record, patch, reason); },
            destroy() { return destroyRecord(record); }
        };
    }

    const paginationApi = {
        mount(target, options = {}) { return mount(target, options); },
        get(target) { return findRecord(target, true)?.handle || null; },
        update(target, patch = {}, reason = 'update') { return updateRecord(findRecord(target), patch, reason); },
        updatePage(target, pageResult, reason = 'data') { return updatePage(target, pageResult, reason); },
        destroy(target) { const record = findRecord(target, true); return record ? destroyRecord(record) : false; }
    };

    JquanUIComponents.paginationApi = paginationApi;
    JquanUIComponents.pagination = {
        name: 'jquanui-pagination', version: '1.3.0', requires: [],
        install(api) {
            api.addBehaviors({
                selector: '[jq-pagination], [data-jq-pagination]',
                setup(node) {
                    if (!node.isConnected) return;
                    const handle = byElement(node)?.handle || mount(node);
                    return () => handle && handle.destroy();
                }
            });
        }
    };
})(window);
