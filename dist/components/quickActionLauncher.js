(function (global) {
    const styleOptions = (window.JquanUI?.config || window.JQUAN_CONFIG || {}).componentPresets;
    const semanticStyle = styleOptions?.ui === 'semantic';
    const JquanUIComponents = global.JquanUIComponents || (global.JquanUIComponents = {});
    const instances = new WeakMap();
    let seed = 0;
    const defaults = {
        labels: { search: 'Search actions', empty: 'No matched actions' },
        classes: {
            root: 'grid gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm',
            search: (semanticStyle ? "h-9 px-3 rounded-lg border border-border bg-surface text-text" : "h-9 px-3 rounded-lg border border-slate-200 bg-white text-slate-700"),
            grid: 'grid gap-3 sm:grid-cols-2',
            item: 'grid gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left transition-colors motion-reduce:transition-none duration-150 hover:border-primary/30 hover:bg-primary/5',
            title: 'text-sm font-semibold text-slate-800',
            meta: 'text-xs text-slate-500',
            body: 'text-sm text-slate-600',
            empty: 'rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-500'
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
        const entries = Array.isArray(value) ? value.map(item => ({
            title: 'Action', meta: '', description: '', ...clone(item || {})
        })) : [];
        const reserved = new Set(entries.map(item => String(item.id ?? '')));
        const items = new Map();
        entries.forEach((item, index) => {
            item.id = String(item.id ?? '');
            if (!item.id) {
                do { item.id = 'action-' + index++; } while (reserved.has(item.id));
                reserved.add(item.id);
            }
            if (!items.has(item.id)) items.set(item.id, item);
        });
        return items;
    }

    function mount(target, options) {
        const root = resolveTarget(target);
        if (!root) return null;
        if (instances.has(root)) return instances.get(root);
        const marker = 'data-quick-action-launcher-id';
        const id = root.id || 'jq-quick-action-launcher-' + ++seed;
        const classes = { ...defaults.classes, ...options?.classes };
        const labels = { ...defaults.labels, ...options?.labels };
        let items = normalizeItems(options?.items);
        let keyword = String(options?.keyword ?? '');
        if (instances.has(root)) return instances.get(root);
        let lastAction = '';
        let revision = 0;
        const live = () => instances.get(root) === handle;

        function element(tag, className, text) {
            const node = root.ownerDocument.createElement(tag);
            node.className = className;
            if (text != null) node.textContent = text;
            return node;
        }

        const input = element('input', classes.search);
        input.type = 'search';
        input.placeholder = labels.search;
        input.setAttribute('aria-label', labels.search);
        input.setAttribute('jq-quick-action-search', '');
        input.value = keyword;
        const results = element('div', classes.grid);
        const buttons = new Map();
        let visible = [];

        function render() {
            const query = keyword.trim().toLowerCase();
            visible = [...items.values()].filter(item => !query || [item.id,item.title,item.meta,item.description]
                .some(value => String(value ?? '').toLowerCase().includes(query)));
            buttons.clear();
            const children = visible.map(item => {
                const button = element('button', classes.item);
                button.type = 'button';
                button.setAttribute('jq-quick-action-item', '');
                button.dataset.actionId = item.id;
                button.append(element('span', classes.title, item.title), element('span', classes.meta, item.meta),
                    element('span', classes.body, item.description));
                buttons.set(item.id, button);
                return button;
            });
            results.className = children.length ? classes.grid : classes.empty;
            if (children.length) results.replaceChildren(...children);
            else results.textContent = labels.empty;
        }

        function notify(event, detail, operation) {
            root.dispatchEvent(new CustomEvent('jquan:quick-action-launcher:' + event, {
                bubbles: true,
                detail: { ...handle.state(), ...detail }
            }));
            return live() && revision === operation ? handle.state() : null;
        }

        const onInput = event => {
            if (event.target === input && input.parentNode === root) handle.search(input.value);
        };
        const onClick = event => {
            const button = event.target.closest?.('[jq-quick-action-item]');
            if (button && results.parentNode === root && button.parentNode === results && buttons.get(button.dataset.actionId) === button) {
                handle.execute(button.dataset.actionId);
            }
        };
        const handle = {
            id,
            execute(value) {
                if (!live()) return null;
                const operation = revision;
                const key = String(value ?? '');
                if (!live() || revision !== operation || !items.has(key)) return null;
                lastAction = key;
                return notify('execute', { actionId: key }, ++revision);
            },
            search(value) {
                if (!live()) return null;
                const operation = ++revision;
                const next = String(value ?? '');
                if (!live() || revision !== operation) return null;
                keyword = next;
                if (input.value !== next) input.value = next;
                render();
                return notify('search', { keyword }, operation);
            },
            setItems(value) {
                if (!live()) return null;
                const operation = ++revision;
                const next = normalizeItems(value);
                if (!live() || revision !== operation) return null;
                items = next;
                render();
                return notify('change', { action: 'setItems' }, operation);
            },
            state() {
                if (!live()) return null;
                return { id, keyword, lastAction, visible: visible.map(item => item.id), items: clone([...items.values()]) };
            },
            destroy() {
                if (!live()) return false;
                instances.delete(root);
                root.removeEventListener('input', onInput);
                root.removeEventListener('click', onClick);
                if (root.getAttribute(marker) === id) root.removeAttribute(marker);
                buttons.clear();
                return true;
            }
        };
        render();
        instances.set(root, handle);
        root.className = classes.root;
        root.setAttribute(marker, id);
        root.addEventListener('input', onInput);
        root.addEventListener('click', onClick);
        root.replaceChildren(input, results);
        return live() ? handle : null;
    }

    const quickActionLauncherApi = {
        mount,
        destroy(target) { return instances.get(resolveTarget(target))?.destroy() || false; }
    };
    JquanUIComponents.quickActionLauncherApi = quickActionLauncherApi;
    JquanUIComponents.quickActionLauncher = {
        name: 'jquanui-quick-action-launcher',
        version: '1.1.0',
        requires: [],
        install(api) {
            api.addBehaviors({
                selector: '[jq-quick-action-launcher]',
                setup(node) {
                    const handle = node.isConnected ? mount(node) : null;
                    return () => (handle || instances.get(node))?.destroy();
                }
            });
        }
    };
})(window);
