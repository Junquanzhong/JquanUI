(function (global) {
    const components = global.JquanUIComponents || (global.JquanUIComponents = {});
    const instances = new WeakMap();
    const views = new WeakMap();
    const marker = 'data-dashboard-stats-id';
    let seed = 0;
    const classes = {
        root: 'grid gap-4 sm:grid-cols-2 xl:grid-cols-4',
        card: 'grid gap-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm',
        label: 'text-xs font-medium uppercase tracking-[0.12em] text-slate-500',
        value: 'text-2xl font-semibold text-slate-900',
        deltaUp: 'text-xs font-medium text-emerald-600',
        deltaDown: 'text-xs font-medium text-rose-600',
        desc: 'text-xs text-slate-500'
    };
    function resolveTarget(target) {
        const resolve = components.domApi?.resolveElement;
        if (typeof resolve === 'function') return resolve(target);
        // Compatibility for existing manual script entries and older DOM versions.
        if (!target) return null;
        if (typeof target === 'string') return document.querySelector(target);
        return target.nodeType === 1 ? target : null;
    }
    function clone(value) { return JSON.parse(JSON.stringify(value)); }
    function normalize(value) {
        if (!Array.isArray(value)) return [];
        return Array.from(value, (item, index) => ({
            key: 'stat-' + index, label: 'Metric', value: '0', delta: '', trend: 'up', description: '',
            ...clone(item || {})
        }));
    }
    function writeText(node, value) {
        const text = String(value ?? '');
        if (node.textContent !== text) node.textContent = text;
    }

    function mount(target, options) {
        const root = resolveTarget(target);
        if (!root) return null;
        if (instances.has(root)) return instances.get(root);
        const id = root.id || 'jq-dashboard-stats-' + ++seed;
        const style = { ...classes, ...options?.classes };
        const tokens = new Set(style.root.match(/[^\t\n\f\r ]+/g) || []);
        const view = views.get(root) || { rows: [], classes: [] };
        let items = [], revision = 0;
        const live = () => instances.get(root) === handle;
        const current = operation => live() && revision === operation;

        function element(tag, className) {
            const node = root.ownerDocument.createElement(tag);
            node.className = className;
            return node;
        }
        function createCard(key) {
            const card = element('section', style.card);
            const label = element('div', style.label);
            const value = element('div', style.value);
            const delta = element('div', '');
            const desc = element('div', style.desc);
            card.append(label, value, delta, desc);
            return { key, card, label, value, delta, desc };
        }
        function updateCard(row, item) {
            writeText(row.label, item.label);
            writeText(row.value, String(item.value));
            writeText(row.delta, item.delta);
            writeText(row.desc, item.description);
            row.delta.className = item.trend === 'down' ? style.deltaDown : style.deltaUp;
        }
        function render(next, operation, reuse) {
            const previous = view.rows;
            const available = new Map();
            if (reuse) {
                for (const row of previous.slice().reverse()) {
                    if (row.card.parentNode !== root) continue;
                    if (!available.has(row.key)) available.set(row.key, []);
                    available.get(row.key).push(row);
                }
            }
            const rows = next.map(item => available.get(item.key)?.pop() || createCard(item.key));
            const retained = new Set(rows);
            const focusedElement = root.ownerDocument.activeElement;
            const focusedRow = rows.find(row => row.card.parentNode === root && row.card.contains(focusedElement));
            for (const [position, row] of rows.entries()) {
                updateCard(row, next[position]);
                if (!current(operation)) return;
            }
            for (const row of previous) {
                if (!retained.has(row) && row.card.parentNode === root) row.card.remove();
                if (!current(operation)) return;
            }
            items = next;
            view.rows = rows;
            let before = null;
            for (const row of rows.slice().reverse()) {
                // Arrange the other cards around the focused card without moving it.
                if (row !== focusedRow && (row.card.parentNode !== root || row.card.nextSibling !== before)) {
                    root.insertBefore(row.card, before);
                }
                if (!current(operation)) return;
                before = row.card;
            }
        }
        function snapshot() { return { id, items: clone(items) }; }

        const handle = {
            id,
            state() { return live() ? snapshot() : null; },
            setItems(value) {
                if (!live()) return null;
                const operation = ++revision;
                const next = normalize(value);
                if (!current(operation)) return null;
                render(next, operation, true);
                if (!current(operation)) return null;
                root.dispatchEvent(new CustomEvent('jquan:dashboard-stats:change', {
                    bubbles: true, detail: { ...snapshot(), action: 'setItems' }
                }));
                return current(operation) ? snapshot() : null;
            },
            destroy() {
                if (!live()) return false;
                instances.delete(root);
                items = [];
                if (root.getAttribute(marker) === id) root.removeAttribute(marker);
                return true;
            }
        };

        const initial = normalize(options?.items);
        if (instances.has(root)) return instances.get(root);
        views.set(root, view);
        instances.set(root, handle);
        render(initial, 0, false);
        if (live()) {
            const retained = view.classes.filter(token => tokens.has(token));
            const unused = view.classes.filter(token => !tokens.has(token));
            const added = Array.from(tokens).filter(token => !root.classList.contains(token));
            view.classes = [...retained, ...added];
            root.classList.remove(...unused);
            if (live()) root.classList.add(...added);
        }
        if (live()) root.setAttribute(marker, id);
        return live() ? handle : null;
    }

    components.dashboardStatsApi = {
        mount,
        destroy(target) { return instances.get(resolveTarget(target))?.destroy() || false; }
    };
    components.dashboardStats = {
        name: 'jquanui-dashboard-stats',
        version: '1.1.0',
        requires: [],
        install(api) {
            api.addBehaviors({
                selector: '[jq-dashboard-stats]',
                setup(node) {
                    const handle = node.isConnected ? mount(node) : null;
                    return () => handle?.destroy();
                }
            });
        }
    };
})(window);
