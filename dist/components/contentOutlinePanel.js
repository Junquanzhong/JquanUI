(function (global) {
    const styleOptions = (window.JquanUI?.config || window.JQUAN_CONFIG || {}).componentPresets;
    const semanticStyle = styleOptions?.ui === 'semantic';
    const JquanUIComponents = global.JquanUIComponents || (global.JquanUIComponents = {});
    const runtime = { seed: 0, instances: new Map() };
    const defaults = {
        items: [],
        active: '',
        classes: {
            root: 'grid gap-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm',
            item: (semanticStyle ? "inline-flex items-center justify-center h-9 px-3 rounded-lg border border-border bg-surface text-text hover:bg-surface-muted transition-colors motion-reduce:transition-none duration-200" : "inline-flex items-center justify-center h-9 px-3 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors motion-reduce:transition-none duration-200"),
            itemActive: 'border-primary/20 bg-primary/10 text-primary font-semibold ring-1 ring-current',
            meta: 'text-xs text-slate-500'
        }
    };
    function nextId() { runtime.seed += 1; return 'jq-content-outline-panel-' + runtime.seed; }
    function resolveTarget(target) {
        const resolve = JquanUIComponents.domApi?.resolveElement;
        if (typeof resolve === 'function') return resolve(target);
        if (!target) return null;
        if (typeof target === 'string') return document.querySelector(target);
        return target.nodeType === 1 ? target : null;
    }
    function clone(value) { return JSON.parse(JSON.stringify(value)); }
    function normalizeItem(item, index) {
        const next = clone(item || {});
        next.id = String(next.id ?? 'outline-' + index);
        next.title = String(next.title || next.text || 'Heading ' + (index + 1));
        next.level = Math.min(6, Math.max(1, Number(next.level) || 2));
        return next;
    }
    function dispatch(instance, eventName, detail) { instance.root.dispatchEvent(new CustomEvent('jquan:content-outline-panel:' + eventName, { bubbles: true, detail: Object.assign({}, instance.state(), detail || {}) })); }
    function track(instance, options) {
        const { root, content = document.body, offset = 0, levels } = options;
        const viewport = root || global;
        const scroller = root || document.scrollingElement;
        const controller = new AbortController();
        const { signal } = controller;
        let frame, marks, unlock, locked = false;
        const measure = () => {
            const origin = root ? root.getBoundingClientRect().top + root.clientTop : 0;
            const base = scroller.scrollTop - origin;
            marks = Array.from(content.querySelectorAll('h1,h2,h3,h4,h5,h6'))
                .filter(h => instance.buttons.has(h.id) && h.getClientRects().length)
                .map(h => ({ id: h.id, top: h.getBoundingClientRect().top + base }));
        };
        function refresh() {
            frame = 0;
            if (locked || signal.aborted) return;
            if (!marks) measure();
            if (!marks.length) return;
            const y = scroller.scrollTop;
            let lo = 0, hi = marks.length;
            while (lo < hi) {
                const mid = (lo + hi) >> 1;
                if (marks[mid].top <= y + offset + 1) lo = mid + 1;
                else hi = mid;
            }
            const end = y > 0 && y + scroller.clientHeight >= scroller.scrollHeight - 2;
            const id = marks[end ? marks.length - 1 : Math.max(0, lo - 1)].id;
            if (instance.active !== id) instance.select(id, 'scroll');
        }
        const schedule = () => { if (!signal.aborted && !frame) frame = requestAnimationFrame(refresh); };
        const invalidate = () => { marks = null; schedule(); };
        const release = () => { locked = false; clearTimeout(unlock); schedule(); };
        viewport.addEventListener('scroll', schedule, { signal, passive: true });
        viewport.addEventListener('scrollend', release, { signal });
        global.addEventListener('resize', invalidate, { signal });
        content.addEventListener('load', invalidate, { capture: true, signal });
        document.fonts?.ready.then(invalidate);
        const observer = global.ResizeObserver && new ResizeObserver(invalidate);
        observer?.observe(content);
        if (root) observer?.observe(root);
        schedule();
        return {
            levels, invalidate() { release(); invalidate(); },
            jump(id) {
                measure();
                const mark = marks.find(item => item.id === id);
                if (!mark) return;
                clearTimeout(unlock);
                locked = true;
                unlock = setTimeout(release, 650);
                viewport.scrollTo({ top: mark.top - offset, behavior: global.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
            },
            stop() {
                controller.abort();
                observer?.disconnect();
                cancelAnimationFrame(frame);
                clearTimeout(unlock);
            }
        };
    }
    function highlight(instance, id, active) {
        const button = instance.buttons.get(id);
        if (!button) return;
        const { item, itemActive } = instance.options.classes;
        button.className = active ? item + ' ' + itemActive : item;
        if (active) button.setAttribute('aria-current', 'true');
        else button.removeAttribute('aria-current');
    }
    function render(instance) {
        const classes = instance.options.classes;
        instance.buttons.clear();
        const levels = instance.spy?.levels;
        const items = levels ? instance.items.filter(item => levels.includes(item.level)) : instance.items;
        if (!items.some(item => item.id === instance.active)) instance.active = items[0]?.id || '';
        instance.root.innerHTML = '';
        items.forEach(function (item) {
            const button = document.createElement('button');
            button.type = 'button';
            instance.buttons.set(item.id, button);
            highlight(instance, item.id, instance.active === item.id);
            button.style.paddingLeft = (12 + (Math.max(0, Number(item.level || 2) - 2) * 16)) + 'px';
            button.setAttribute('jq-outline-item', '');
            button.setAttribute('data-id', item.id);
            button.innerHTML = '<span class="flex-1 min-w-0 break-words text-left"></span><span></span>';
            button.firstChild.textContent = item.title;
            button.lastChild.className = classes.meta;
            button.lastChild.textContent = item.meta || ('H' + item.level);
            instance.root.appendChild(button);
        });
    }
    function mount(target, options) {
        const root = resolveTarget(target);
        if (!root) return null;
        if (runtime.instances.has(root)) return runtime.instances.get(root).handle;
        const id = root.getAttribute('data-content-outline-panel-id') || root.id || nextId();
        const merged = Object.assign({}, defaults, options || {});
        merged.classes = Object.assign({}, defaults.classes, options?.classes || {});
        const items = Array.isArray(merged.items) ? merged.items.map(normalizeItem) : [];
        const instance = {
            id,
            root,
            options: merged,
            buttons: new Map(),
            select(id, action) {
                highlight(instance, instance.active, false);
                instance.active = id;
                highlight(instance, id, true);
                const button = instance.buttons.get(id);
                if (button && root.scrollHeight > root.clientHeight) {
                    const bounds = root.getBoundingClientRect(), rect = button.getBoundingClientRect();
                    root.scrollTop += Math.min(0, rect.top - bounds.top) || Math.max(0, rect.bottom - bounds.bottom);
                }
                dispatch(instance, 'change', { action, itemId: id });
            },
            items,
            active: merged.active || items[0]?.id || '',
            state() { return { id, active: instance.active, items: clone(instance.items) }; }
        };
        const onClick = function (event) {
            const item = event.target.closest('[jq-outline-item]');
            if (!item || !root.contains(item)) return;
            const key = item.getAttribute('data-id');
            instance.spy?.jump(key);
            handle.activate(key);
        };
        const live = () => runtime.instances.get(root) === instance;
        const handle = {
            id,
            activate(itemId) {
                if (!live()) return null;
                instance.select(String(itemId ?? ''), 'activate');
                return instance.state();
            },
            element() { return live() ? root : null; },
            observe(options = {}) {
                if (!live() || !options || (options.root != null && !(options.root instanceof HTMLElement)) ||
                    (options.content !== undefined && !(options.content instanceof HTMLElement)) ||
                    (options.offset !== undefined && !Number.isFinite(options.offset)) ||
                    (options.levels != null && !Array.isArray(options.levels))) return false;
                instance.spy?.stop();
                instance.spy = track(instance, options);
                render(instance);
                return true;
            },
            unobserve() {
                if (!live() || !instance.spy) return false;
                instance.spy.stop();
                instance.spy = null;
                render(instance);
                return true;
            },
            setItems(itemsValue) {
                if (!live()) return null;
                instance.items = Array.isArray(itemsValue) ? itemsValue.map(normalizeItem) : [];
                instance.spy?.invalidate();
                render(instance);
                dispatch(instance, 'change', { action: 'setItems' });
                return instance.state();
            },
            state() { return instance.state(); },
            destroy() {
                if (!live()) return false;
                instance.spy?.stop();
                root.removeEventListener('click', onClick);
                root.removeAttribute('data-content-outline-panel-id');
                runtime.instances.delete(root);
                return true;
            }
        };
        instance.handle = handle;
        root.setAttribute('data-content-outline-panel-id', id);
        root.addEventListener('click', onClick);
        runtime.instances.set(root, instance);
        root.classList.add(...(merged.classes.root || '').split(/\s+/).filter(Boolean));
        if (!root.hasAttribute('role')) root.setAttribute('role', 'navigation');
        if (!root.hasAttribute('aria-label') && !root.hasAttribute('aria-labelledby')) root.setAttribute('aria-label', '目录');
        render(instance);
        return handle;
    }
    const contentOutlinePanelApi = {
        mount,
        destroy(target) {
            const root = resolveTarget(target);
            if (!root) return false;
            return runtime.instances.get(root)?.handle.destroy() || false;
        }
    };
    JquanUIComponents.contentOutlinePanelApi = contentOutlinePanelApi;
    JquanUIComponents.contentOutlinePanel = {
        name: 'jquanui-content-outline-panel',
        version: '1.1.0',
        requires: [],
        install(api) {
            api.addBehaviors({
                selector: '[jq-content-outline-panel]',
                setup(node) {
                    const handle = mount(node);
                    return function cleanup() { handle?.destroy?.(); };
                }
            });
        }
    };
})(window);
