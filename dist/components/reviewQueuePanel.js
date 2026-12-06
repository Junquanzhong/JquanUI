(function (global) {
    const JquanUIComponents = global.JquanUIComponents || (global.JquanUIComponents = {});
    const uiPreset = JquanUIComponents.uiPreset || { classes: {} };
    const instances = new WeakMap();
    const marker = 'data-review-queue-panel-id';
    let seed = 0;
    const defaults = {
        root: 'grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm',
        item: 'grid gap-3 rounded-2xl border border-slate-200 bg-white p-4',
        head: 'flex items-start justify-between gap-3',
        title: 'text-sm font-semibold text-slate-800',
        meta: 'text-xs text-slate-500',
        body: 'text-sm text-slate-600',
        actions: 'flex flex-wrap gap-2',
        action: uiPreset.classes.action || 'inline-flex h-8 items-center justify-center rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700'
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
    function normalizeItems(value) {
        if (!Array.isArray(value)) return [];
        const items = Array.from(value, entry => ({
            title: 'Review Item', meta: '', body: '', status: 'pending', ...clone(entry || {})
        }));
        const reserved = new Set(items.map(item => String(item.id ?? '')));
        items.forEach((item, index) => {
            if (item.id != null && item.id !== '') return;
            do { item.id = 'review-' + index++; } while (reserved.has(item.id));
            reserved.add(item.id);
        });
        return items;
    }

    function mount(target, options) {
        const root = resolveTarget(target);
        if (!root) return null;
        if (instances.has(root)) return instances.get(root);
        const id = root.id || 'jq-review-queue-panel-' + ++seed;
        const owner = root.ownerDocument;
        const classes = { ...defaults, ...options?.classes };
        const labels = { approve: 'approve', reject: 'reject', ...options?.labels };
        const statusLabels = { ...labels.status };
        const addedClasses = (classes.root.match(/[^\t\n\f\r ]+/g) || []).filter(token => !root.classList.contains(token));
        let rows = [], focused = '', revision = 0;
        let controls = new WeakMap();
        const live = () => instances.get(root) === handle;
        const snapshot = () => ({ id, focused, items: clone(rows.map(row => row.item)) });

        function showStatus({ item, meta }) {
            const status = Object.hasOwn(statusLabels, item.status) ? statusLabels[item.status] : item.status;
            meta.textContent = [item.meta, status].filter(Boolean).join(' · ');
        }
        function makeRow(item, buttons) {
            function element(tag, style, text) {
                const node = owner.createElement(tag);
                node.className = classes[style];
                if (text != null) node.textContent = text;
                return node;
            }
            const card = element('article', 'item');
            const head = element('div', 'head');
            const meta = element('div', 'meta');
            const actions = element('div', 'actions');
            card.setAttribute('data-review-id', item.id);
            head.append(element('div', 'title', item.title), meta);
            for (const action of ['approve', 'reject']) {
                const button = element('button', 'action', labels[action]);
                button.type = 'button';
                button.setAttribute('jq-review-action', action);
                button.setAttribute('data-review-id', item.id);
                buttons.set(button, { card, actions, action, id: item.id });
                actions.append(button);
            }
            card.append(head, element('div', 'body', item.body), actions);
            const row = { item, card, meta };
            showStatus(row);
            return row;
        }
        function removeCards() {
            for (const row of rows) if (row.card.parentNode === root) row.card.remove();
        }
        function replace(items) {
            const buttons = new WeakMap();
            const next = items.map(item => makeRow(item, buttons));
            removeCards();
            rows = next;
            controls = buttons;
            for (const { card } of rows) root.append(card);
        }
        function notify(operation, detail) {
            root.dispatchEvent(new CustomEvent('jquan:review-queue-panel:change', {
                bubbles: true, detail: { ...snapshot(), ...detail }
            }));
            return live() && revision === operation ? snapshot() : null;
        }
        function decide(value, status, action) {
            if (!live()) return null;
            const previous = revision;
            const key = String(value);
            if (!live() || revision !== previous) return null;
            const row = rows.find(({ item }) => String(item.id) === key);
            if (!row || (row.item.status === status && focused === row.item.id)) return snapshot();
            const operation = ++revision;
            row.item.status = status;
            focused = row.item.id;
            showStatus(row);
            return notify(operation, { action, reviewId: focused });
        }
        const onClick = event => {
            const button = event.target.closest?.('[jq-review-action]');
            const control = controls.get(button);
            if (!control || control.card.parentNode !== root || button.parentNode !== control.actions
                || control.actions.parentNode !== control.card) return;
            handle[control.action](control.id);
        };
        const handle = {
            id,
            approve(value) { return decide(value, 'approved', 'approve'); },
            reject(value) { return decide(value, 'rejected', 'reject'); },
            focus(value) {
                if (!live()) return null;
                const operation = ++revision;
                const next = String(value ?? '');
                if (!live() || revision !== operation) return null;
                focused = next;
                return notify(operation, { action: 'focus', reviewId: focused });
            },
            setItems(value) {
                if (!live()) return null;
                const operation = ++revision;
                const items = normalizeItems(value);
                if (!live() || revision !== operation) return null;
                replace(items);
                return notify(operation, { action: 'setItems' });
            },
            state() { return live() ? snapshot() : null; },
            destroy() {
                if (!live()) return false;
                instances.delete(root);
                root.removeEventListener('click', onClick);
                removeCards();
                rows = [];
                controls = new WeakMap();
                root.classList.remove(...addedClasses);
                if (root.getAttribute(marker) === id) root.removeAttribute(marker);
                return true;
            }
        };
        const items = normalizeItems(options?.items);
        if (instances.has(root)) return instances.get(root);
        replace(items);
        instances.set(root, handle);
        root.addEventListener('click', onClick);
        root.classList.add(...addedClasses);
        if (live()) root.setAttribute(marker, id);
        return live() ? handle : null;
    }

    JquanUIComponents.reviewQueuePanelApi = {
        mount,
        destroy(target) { return instances.get(resolveTarget(target))?.destroy() || false; }
    };
    JquanUIComponents.reviewQueuePanel = {
        name: 'jquanui-review-queue-panel',
        version: '1.1.0',
        requires: [],
        install(api) {
            api.addBehaviors({
                selector: '[jq-review-queue-panel]',
                setup(node) {
                    const handle = node.isConnected ? mount(node) : null;
                    return () => handle?.destroy();
                }
            });
        }
    };
})(window);
