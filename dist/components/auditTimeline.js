(function (global) {
    const components = global.JquanUIComponents || (global.JquanUIComponents = {});
    const instances = new WeakMap();
    // Retain the identity of displayed cards so a remount can replace them.
    const views = new WeakMap();
    const marker = 'data-audit-timeline-id';
    let seed = 0;
    const classes = {
        root: 'grid gap-3',
        item: 'grid gap-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm',
        head: 'flex flex-wrap items-center justify-between gap-3',
        title: 'text-sm font-semibold text-slate-800',
        time: 'text-xs text-slate-500',
        meta: 'text-xs text-slate-600',
        desc: 'text-sm text-slate-600'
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
    function normalize(item) {
        return { title: 'Action', actor: 'system', time: '', description: '', target: '', ...clone(item || {}) };
    }

    function mount(target, options) {
        const root = resolveTarget(target);
        if (!root) return null;
        if (instances.has(root)) return instances.get(root);
        const id = root.id || 'jq-audit-timeline-' + ++seed;
        const style = { ...classes, ...options?.classes };
        const tokens = style.root.match(/[^\t\n\f\r ]+/g) || [];
        const view = views.get(root) || { cards: [], classes: [] };
        let items = [], ids = new Set(), sequence = 0, revision = 0;
        const live = () => instances.get(root) === handle;
        const current = operation => live() && revision === operation;

        function createCard(item) {
            function element(tag, className, text) {
                const node = root.ownerDocument.createElement(tag);
                node.className = className;
                if (text != null) node.textContent = text;
                return node;
            }
            const card = element('section', style.item);
            const head = element('div', style.head);
            head.append(element('div', style.title, item.title), element('div', style.time, item.time));
            card.append(head, element('div', style.meta, [item.actor, item.target].filter(Boolean).join(' · ')),
                element('div', style.desc, item.description));
            return card;
        }
        function allocate(item, reserved) {
            if (item.id == null || item.id === '') {
                do { item.id = 'audit-' + sequence++; } while (reserved.has(item.id));
            }
            reserved.add(String(item.id));
        }
        function replace(next, operation) {
            const reserved = new Set(next.map(item => String(item.id ?? '')));
            const previous = view.cards;
            const cards = next.map(item => {
                allocate(item, reserved);
                return createCard(item);
            });
            if (!current(operation)) return;
            items = next;
            ids = reserved;
            // Keep the previous cards in the ownership set while removing them so
            // a nested update can still clean up cards that remain in the host.
            for (const card of previous) {
                if (card.parentNode === root) card.remove();
                if (!current(operation)) return;
            }
            view.cards = cards;
            for (const card of cards) {
                root.append(card);
                if (!current(operation)) return;
            }
        }
        function snapshot() { return { id, items: clone(items) }; }
        function notify(action, operation) {
            if (!current(operation)) return null;
            root.dispatchEvent(new CustomEvent('jquan:audit-timeline:change', {
                bubbles: true, detail: { ...snapshot(), action }
            }));
            return current(operation) ? snapshot() : null;
        }
        const handle = {
            id,
            setItems(value) {
                if (!live()) return null;
                const operation = ++revision;
                const next = Array.isArray(value) ? Array.from(value, normalize) : [];
                if (!current(operation)) return null;
                replace(next, operation);
                return notify('setItems', operation);
            },
            prepend(value) {
                if (!live()) return null;
                const operation = ++revision;
                const item = normalize(value);
                if (!current(operation)) return null;
                allocate(item, ids);
                const card = createCard(item);
                const cards = view.cards;
                const first = cards.find(node => node.parentNode === root) || null;
                items.unshift(item);
                cards.unshift(card);
                root.insertBefore(card, first);
                return notify('prepend', operation);
            },
            state() { return live() ? snapshot() : null; },
            destroy() {
                if (!live()) return false;
                instances.delete(root);
                items = [];
                ids.clear();
                if (root.getAttribute(marker) === id) root.removeAttribute(marker);
                return true;
            }
        };
        const initial = Array.isArray(options?.items) ? Array.from(options.items, normalize) : [];
        if (instances.has(root)) return instances.get(root);
        views.set(root, view);
        instances.set(root, handle);
        replace(initial, 0);
        if (live()) {
            const wanted = new Set(tokens);
            const retained = view.classes.filter(token => wanted.has(token));
            const unused = view.classes.filter(token => !wanted.has(token));
            const added = tokens.filter(token => !root.classList.contains(token));
            view.classes = [...retained, ...added];
            root.classList.remove(...unused);
            if (live()) root.classList.add(...added);
        }
        if (live()) root.setAttribute(marker, id);
        return live() ? handle : null;
    }

    components.auditTimelineApi = {
        mount,
        destroy(target) { return instances.get(resolveTarget(target))?.destroy() || false; }
    };
    components.auditTimeline = {
        name: 'jquanui-audit-timeline',
        version: '1.1.0',
        requires: [],
        install(api) {
            api.addBehaviors({
                selector: '[jq-audit-timeline]',
                setup(node) {
                    const handle = node.isConnected ? mount(node) : null;
                    return () => handle?.destroy();
                }
            });
        }
    };
})(window);
