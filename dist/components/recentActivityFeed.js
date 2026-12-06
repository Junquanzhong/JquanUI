(function (global) {
    const JquanUIComponents = global.JquanUIComponents || (global.JquanUIComponents = {});
    const uiPreset = JquanUIComponents.uiPreset || { classes: {} };
    const instances = new WeakMap();
    const marker = 'data-recent-activity-feed-id';
    let seed = 0;
    const defaultClasses = {
        root: 'grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm',
        item: 'grid gap-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3',
        head: 'flex items-start justify-between gap-3',
        title: 'text-sm font-semibold text-slate-800',
        meta: 'text-xs text-slate-500',
        body: 'text-sm leading-6 text-slate-600',
        badge: uiPreset.classes.badge || 'inline-flex h-6 items-center rounded-full border border-slate-200 bg-white px-2 text-[11px] font-medium text-slate-600'
    };
    function resolveTarget(target) {
        const resolve = JquanUIComponents.domApi?.resolveElement;
        if (typeof resolve === 'function') return resolve(target);
        // Compatibility for manual script entries and older DOM versions.
        if (!target) return null;
        if (typeof target === 'string') return document.querySelector(target);
        return target.nodeType === 1 ? target : null;
    }
    function clone(value) { return JSON.parse(JSON.stringify(value)); }
    function normalize(item) {
        return { title: 'Activity', meta: '', body: '', type: 'update', ...clone(item || {}) };
    }

    function mount(target, options) {
        const root = resolveTarget(target);
        if (!root) return null;
        if (instances.has(root)) return instances.get(root);
        const id = root.id || 'jq-recent-activity-feed-' + ++seed;
        const classes = { ...defaultClasses, ...options?.classes };
        const owner = root.ownerDocument;
        const addedClasses = (classes.root.match(/[^\t\n\f\r ]+/g) || []).filter(token => !root.classList.contains(token));
        let items = [], cards = [], ids = new Set(), sequence = 0, revision = 0;
        const live = () => instances.get(root) === handle;

        function allocate(item, reserved) {
            if (item.id == null || item.id === '') {
                do { item.id = 'activity-' + sequence++; } while (reserved.has(item.id));
            }
            reserved.add(String(item.id));
        }
        function makeCard(item) {
            function element(tag, style, text) {
                const node = owner.createElement(tag);
                node.className = classes[style];
                if (text != null) node.textContent = text;
                return node;
            }
            const card = element('article', 'item');
            card.setAttribute('data-activity-id', item.id);
            const head = element('div', 'head');
            head.append(element('div', 'title', item.title), element('span', 'badge', item.type));
            card.append(head, element('div', 'meta', item.meta), element('div', 'body', item.body));
            return card;
        }
        function removeCards() {
            for (const card of cards) if (card?.parentNode === root) card.remove();
        }
        function replace(next) {
            const reserved = new Set(next.map(item => String(item.id ?? '')));
            const nextCards = next.map(item => {
                allocate(item, reserved);
                const card = makeCard(item);
                return card;
            });
            removeCards();
            items = next;
            cards = nextCards;
            ids = reserved;
            for (const card of cards) if (card) root.append(card);
        }
        function notify(action, operation) {
            root.dispatchEvent(new CustomEvent('jquan:recent-activity-feed:change', {
                bubbles: true,
                detail: { ...handle.state(), action }
            }));
            return live() && revision === operation ? handle.state() : null;
        }
        function insert(item, action) {
            if (!live()) return null;
            const operation = ++revision;
            const next = normalize(item);
            if (!live() || revision !== operation) return null;
            allocate(next, ids);
            const card = makeCard(next);
            if (action === 'prepend') {
                root.insertBefore(card, cards.find(node => node?.parentNode === root) || null);
                items.unshift(next);
                cards.unshift(card);
            } else {
                root.append(card);
                items.push(next);
                cards.push(card);
            }
            return notify(action, operation);
        }
        function setItems(value, action) {
            if (!live()) return null;
            const operation = ++revision;
            const next = Array.isArray(value) ? value.map(normalize) : [];
            if (!live() || revision !== operation) return null;
            replace(next);
            return notify(action, operation);
        }

        const handle = {
            id,
            setItems(value) { return setItems(value, 'setItems'); },
            prepend(item) { return insert(item, 'prepend'); },
            append(item) { return insert(item, 'append'); },
            clear() { return setItems([], 'clear'); },
            state() { return live() ? { id, items: clone(items) } : null; },
            destroy() {
                if (!live()) return false;
                instances.delete(root);
                removeCards();
                items = [];
                cards = [];
                ids.clear();
                root.classList.remove(...addedClasses);
                if (root.getAttribute(marker) === id) root.removeAttribute(marker);
                return true;
            }
        };
        const initial = Array.isArray(options?.items) ? options.items.map(normalize) : [];
        if (instances.has(root)) return instances.get(root);
        replace(initial);
        instances.set(root, handle);
        root.classList.add(...addedClasses);
        root.setAttribute(marker, id);
        return live() ? handle : null;
    }

    JquanUIComponents.recentActivityFeedApi = {
        mount,
        destroy(target) { return instances.get(resolveTarget(target))?.destroy() || false; }
    };
    JquanUIComponents.recentActivityFeed = {
        name: 'jquanui-recent-activity-feed',
        version: '1.1.0',
        requires: [],
        install(api) {
            api.addBehaviors({
                selector: '[jq-recent-activity-feed]',
                setup(node) {
                    const handle = node.isConnected ? mount(node) : null;
                    return () => handle?.destroy();
                }
            });
        }
    };
})(window);
