(function (global) {
    const JquanUIComponents = global.JquanUIComponents || (global.JquanUIComponents = {});
    const uiPreset = JquanUIComponents.uiPreset || { classes: {} };
    const instances = new WeakMap();
    let seed = 0;
    const defaults = {
        items: [],
        active: '',
        classes: {
            root: 'grid gap-3',
            list: 'grid gap-2',
            item: uiPreset.classes.action || 'inline-flex h-auto items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700',
            itemActive: 'border-primary/20 bg-primary/10 text-primary',
            meta: 'text-xs text-slate-500'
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
        const items = new Map();
        if (!Array.isArray(value)) return items;
        value.forEach((item, index) => {
            const entry = { title: 'Workspace ' + (index + 1), meta: '', ...clone(item || {}) };
            entry.id = String(entry.id ?? '') || 'workspace-' + index;
            entry.title = String(entry.title ?? '');
            entry.meta = String(entry.meta ?? '');
            if (!items.has(entry.id)) items.set(entry.id, entry);
        });
        return items;
    }

    function mount(target, options) {
        const root = resolveTarget(target);
        if (!root) return null;
        if (instances.has(root)) return instances.get(root);
        const id = root.id || 'jq-workspace-switcher-' + ++seed;
        const merged = Object.assign({}, defaults, options || {});
        const classes = { ...defaults.classes, ...merged.classes };
        let items = normalizeItems(merged.items);
        const requested = String(merged.active ?? '');
        if (instances.has(root)) return instances.get(root);
        let active = items.has(requested) ? requested : items.keys().next().value ?? '';
        const marker = 'data-workspace-switcher-id';
        const originalClass = root.getAttribute('class');
        const originalMarker = root.getAttribute(marker);
        const create = (tag, className, text) => {
            const node = root.ownerDocument.createElement(tag);
            if (className) node.className = className;
            if (text != null) node.textContent = text;
            return node;
        };
        const list = create('div', classes.list);
        const buttons = new Map();
        let revision = 0;
        const live = () => instances.get(root) === handle;
        const syncSelection = () => {
            for (const [key, button] of buttons) {
                const current = key === active;
                button.className = current ? classes.item + ' ' + classes.itemActive : classes.item;
                if (current) button.setAttribute('aria-current', 'true');
                else button.removeAttribute('aria-current');
            }
        };
        const render = () => {
            buttons.clear();
            for (const item of items.values()) {
                const button = create('button');
                button.type = 'button';
                button.setAttribute('jq-workspace-switcher-item', '');
                button.dataset.id = item.id;
                button.append(create('span', 'text-left', item.title), create('span', classes.meta, item.meta));
                buttons.set(item.id, button);
            }
            syncSelection();
            list.replaceChildren(...buttons.values());
        };
        const notify = (detail, operation) => {
            root.dispatchEvent(new CustomEvent('jquan:workspace-switcher:change', {
                bubbles: true,
                detail: { ...handle.state(), ...detail }
            }));
            return live() && revision === operation ? handle.state() : null;
        };
        const onClick = event => {
            const button = event.target.closest?.('[jq-workspace-switcher-item]');
            if (button && list.parentNode === root && button.parentNode === list && buttons.get(button.dataset.id) === button) {
                handle.activate(button.dataset.id);
            }
        };
        const handle = {
            id,
            activate(itemId) {
                if (!live()) return null;
                const operation = revision;
                const next = String(itemId ?? '');
                if (!live() || operation !== revision || (next && !items.has(next))) return null;
                active = next;
                syncSelection();
                return notify({ action: 'activate', itemId: next }, ++revision);
            },
            setItems(itemsValue) {
                if (!live()) return null;
                const operation = ++revision;
                const next = normalizeItems(itemsValue);
                if (!live() || operation !== revision) return null;
                items = next;
                if (!items.has(active)) active = items.keys().next().value ?? '';
                render();
                return notify({ action: 'setItems' }, operation);
            },
            state() {
                if (!live()) return null;
                const snapshot = clone([...items.values()]);
                return { id, active, current: snapshot.find(item => item.id === active) || null, items: snapshot };
            },
            destroy() {
                if (!live()) return false;
                instances.delete(root);
                root.removeEventListener('click', onClick);
                for (const [name, owned, original] of [[marker, id, originalMarker], ['class', classes.root, originalClass]]) {
                    if (root.getAttribute(name) !== owned) continue;
                    if (original === null) root.removeAttribute(name);
                    else root.setAttribute(name, original);
                }
                list.remove();
                return true;
            }
        };
        render();
        instances.set(root, handle);
        root.addEventListener('click', onClick);
        root.className = classes.root;
        root.setAttribute(marker, id);
        root.replaceChildren(list);
        return live() ? handle : null;
    }
    const workspaceSwitcherApi = {
        mount,
        destroy(target) {
            return instances.get(resolveTarget(target))?.destroy() || false;
        }
    };
    JquanUIComponents.workspaceSwitcherApi = workspaceSwitcherApi;
    JquanUIComponents.workspaceSwitcher = {
        name: 'jquanui-workspace-switcher',
        version: '1.1.0',
        requires: [],
        install(api) {
            api.addBehaviors({
                selector: '[jq-workspace-switcher]',
                setup(node) {
                    // Core can scan an added node after it has already been removed.
                    const handle = node.isConnected ? mount(node) : null;
                    return () => (handle || instances.get(node))?.destroy();
                }
            });
        }
    };
})(window);
