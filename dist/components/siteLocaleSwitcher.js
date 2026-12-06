(function (global) {
    const JquanUIComponents = global.JquanUIComponents || (global.JquanUIComponents = {});
    const uiPreset = JquanUIComponents.uiPreset || { classes: {} };
    let seed = 0;
    const instances = new WeakMap();
    const defaults = {
        items: [],
        active: '',
        classes: {
            root: 'grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm',
            item: 'flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-left transition-colors duration-150',
            itemActive: 'border-primary/20 bg-primary/10',
            title: 'text-sm font-semibold text-slate-800',
            meta: 'text-xs text-slate-500',
            status: uiPreset.classes.badge || 'inline-flex h-6 items-center rounded-full border border-slate-200 bg-white px-2 text-[11px] font-medium text-slate-600'
        }
    };
    function resolveTarget(target) {
        const resolve = JquanUIComponents.domApi?.resolveElement;
        if (typeof resolve === 'function') return resolve(target);
        // Compatibility for existing manual script entries and older DOM versions.
        if (!target) return null;
        if (typeof target === 'string') return document.querySelector(target);
        return target.nodeType === 1 ? target : null;
    }
    function clone(value) { return JSON.parse(JSON.stringify(value)); }
    function normalizeItems(value) {
        const seen = new Set();
        return (Array.isArray(value) ? value : []).map((item, index) => {
            const normalized = { title: 'Locale', meta: '', status: 'draft', ...clone(item || {}) };
            normalized.id = String(normalized.id ?? '') || 'locale-' + index;
            return normalized;
        }).filter(item => {
            if (seen.has(item.id)) return false;
            seen.add(item.id);
            return true;
        });
    }
    function dispatch(instance, eventName, detail) {
        instance.root.dispatchEvent(new CustomEvent('jquan:site-locale-switcher:' + eventName, {
            bubbles: true,
            detail: Object.assign({}, instance.state(), detail || {})
        }));
    }
    function syncSelection(instance) {
        const { classes, active, buttons } = instance;
        for (const [id, button] of buttons) {
            const current = id === active;
            button.className = current ? classes.item + ' ' + classes.itemActive : classes.item;
            if (current) button.setAttribute('aria-current', 'true');
            else button.removeAttribute('aria-current');
        }
    }
    function clearButtons(instance) {
        for (const button of instance.buttons.values()) button.remove();
        instance.buttons.clear();
    }
    function render(instance) {
        const { classes, root } = instance;
        const create = (tag, className, value) => {
            const node = document.createElement(tag);
            if (className) node.className = className;
            if (value != null) node.textContent = String(value);
            return node;
        };
        clearButtons(instance);
        for (const item of instance.items) {
            const button = create('button');
            button.type = 'button';
            button.setAttribute('jq-site-locale-item', '');
            button.setAttribute('data-locale-id', item.id);
            const label = create('span', 'min-w-0');
            label.append(create('span', classes.title, item.title), create('span', 'mt-1 block ' + classes.meta, item.meta));
            button.append(label, create('span', classes.status, item.status));
            instance.buttons.set(item.id, button);
        }
        syncSelection(instance);
        for (const button of instance.buttons.values()) root.appendChild(button);
    }
    function mount(target, options) {
        const root = resolveTarget(target);
        if (!root) return null;
        if (instances.has(root)) return instances.get(root).handle;
        const id = root.id || 'jq-site-locale-switcher-' + ++seed;
        const merged = Object.assign({}, defaults, options || {});
        const classes = Object.assign({}, defaults.classes, merged.classes);
        const items = normalizeItems(merged.items);
        const requested = String(merged.active ?? '');
        if (instances.has(root)) return instances.get(root).handle;
        const originalClass = root.getAttribute('class');
        const instance = {
            id, root, classes, items, buttons: new Map(), revision: 0,
            active: items.some(item => item.id === requested) ? requested : items[0]?.id || '',
            state() { return { id, active: instance.active, items: clone(instance.items) }; }
        };
        const live = () => instances.get(root) === instance;
        const notify = (detail, revision) => {
            dispatch(instance, 'change', detail);
            return live() && instance.revision === revision ? instance.state() : null;
        };
        const onClick = function (event) {
            const button = event.target.closest?.('[jq-site-locale-item]');
            const id = button?.getAttribute('data-locale-id');
            if (button && instance.buttons.get(id) === button) handle.activate(id);
        };
        const handle = {
            id,
            activate(itemId) {
                if (!live()) return null;
                const revision = instance.revision;
                const next = String(itemId ?? '');
                if (!live() || instance.revision !== revision || !instance.buttons.has(next)) return null;
                instance.active = next;
                syncSelection(instance);
                return notify({ action: 'activate', itemId: next }, ++instance.revision);
            },
            setItems(itemsValue) {
                if (!live()) return null;
                const revision = ++instance.revision;
                const items = normalizeItems(itemsValue);
                if (!live() || instance.revision !== revision) return null;
                instance.items = items;
                if (!items.some(item => item.id === instance.active)) instance.active = items[0]?.id || '';
                render(instance);
                return notify({ action: 'setItems' }, revision);
            },
            state() { return live() ? instance.state() : null; },
            destroy() {
                if (!live()) return false;
                instances.delete(root);
                root.removeEventListener('click', onClick);
                if (root.getAttribute('data-site-locale-switcher-id') === id) root.removeAttribute('data-site-locale-switcher-id');
                if (root.getAttribute('class') === classes.root) {
                    if (originalClass === null) root.removeAttribute('class');
                    else root.setAttribute('class', originalClass);
                }
                clearButtons(instance);
                return true;
            }
        };
        instance.handle = handle;
        instances.set(root, instance);
        root.setAttribute('data-site-locale-switcher-id', id);
        root.addEventListener('click', onClick);
        root.className = classes.root;
        root.replaceChildren();
        if (!live()) return null;
        render(instance);
        return handle;
    }
    const siteLocaleSwitcherApi = {
        mount,
        destroy(target) {
            const root = resolveTarget(target);
            return instances.get(root)?.handle.destroy() || false;
        }
    };
    JquanUIComponents.siteLocaleSwitcherApi = siteLocaleSwitcherApi;
    JquanUIComponents.siteLocaleSwitcher = {
        name: 'jquanui-site-locale-switcher',
        version: '1.1.0',
        requires: [],
        install(api) {
            api.addBehaviors({
                selector: '[jq-site-locale-switcher]',
                setup(node) {
                    const handle = mount(node);
                    return function cleanup() { handle?.destroy?.(); };
                }
            });
        }
    };
})(window);
