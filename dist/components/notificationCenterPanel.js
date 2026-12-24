(function (global) {
    const styleOptions = (window.JquanUI?.config || window.JQUAN_CONFIG || {}).componentPresets;
    const semanticStyle = styleOptions?.ui === 'semantic';
    const JquanUIComponents = global.JquanUIComponents || (global.JquanUIComponents = {});
    const instances = new WeakMap();
    let seed = 0;
    const defaults = {
        labels: { markRead: 'Mark read', read: 'Read' },
        classes: {
            root: 'grid gap-3',
            item: 'grid gap-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm',
            itemUnread: 'border-primary/20 bg-primary/5',
            head: 'flex flex-wrap items-center justify-between gap-3',
            title: 'text-sm font-semibold text-slate-800',
            meta: 'text-xs text-slate-500',
            body: 'text-sm text-slate-600',
            actions: 'flex flex-wrap gap-2',
            action: (semanticStyle ? "inline-flex items-center justify-center h-9 px-3 rounded-lg border border-border bg-surface text-text hover:bg-surface-muted transition-colors motion-reduce:transition-none duration-200" : "inline-flex items-center justify-center h-9 px-3 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors motion-reduce:transition-none duration-200")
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
    function normalizeItem(value) {
        const item = { title: 'Notification', meta: '', body: '', unread: true, ...clone(value || {}) };
        item.id = String(item.id ?? '');
        return item;
    }

    function assignId(item, used, index = 0) {
        if (item.id) return;
        do {
            item.id = 'notice-' + index++;
        } while (used.has(item.id));
    }

    function mount(target, options) {
        const root = resolveTarget(target);
        if (!root) return null;
        if (instances.has(root)) return instances.get(root);
        const marker = 'data-notification-center-panel-id';
        const id = root.id || 'jq-notification-center-panel-' + ++seed;
        const classes = { ...defaults.classes, ...options?.classes };
        const labels = { ...defaults.labels, ...options?.labels };
        let items = new Map();
        const cards = new Map();
        let revision = 0;
        const live = () => instances.get(root) === handle;

        function element(tag, className, value) {
            const node = root.ownerDocument.createElement(tag);
            if (className) node.className = className;
            if (value != null) node.textContent = value;
            return node;
        }

        function refresh(item, view) {
            view.card.className = item.unread ? classes.item + ' ' + classes.itemUnread : classes.item;
            view.button.textContent = item.unread ? labels.markRead : labels.read;
            view.button.setAttribute('aria-disabled', String(!item.unread));
        }

        function createCard(item) {
            const card = element('article', classes.item);
            card.dataset.noticeId = item.id;
            const head = element('div', classes.head);
            head.append(element('div', classes.title, item.title), element('div', classes.meta, item.meta));
            const actions = element('div', classes.actions);
            const button = element('button', classes.action);
            button.type = 'button';
            button.setAttribute('jq-notice-read', '');
            button.dataset.noticeId = item.id;
            actions.append(button);
            card.append(head, element('div', classes.body, item.body), actions);
            const view = { card, button };
            refresh(item, view);
            cards.set(item.id, view);
            return card;
        }

        function normalizeItems(value) {
            const entries = Array.isArray(value) ? value.map(normalizeItem) : [];
            const reserved = new Set(entries.map(item => item.id));
            const next = new Map();
            entries.forEach((item, index) => {
                assignId(item, reserved, index);
                reserved.add(item.id);
                if (!next.has(item.id)) next.set(item.id, item);
            });
            return next;
        }

        function render() {
            for (const view of cards.values()) view.card.remove();
            cards.clear();
            for (const item of items.values()) root.appendChild(createCard(item));
        }

        function notify(detail, operation) {
            root.dispatchEvent(new CustomEvent('jquan:notification-center-panel:change', {
                bubbles: true,
                detail: { ...handle.state(), ...detail }
            }));
            return live() && revision === operation ? handle.state() : null;
        }

        const onClick = event => {
            const button = event.target.closest?.('[jq-notice-read]');
            const view = button && cards.get(button.dataset.noticeId);
            if (view && view.button === button && view.card.parentNode === root && view.card.contains(button)) {
                handle.markRead(button.dataset.noticeId);
            }
        };
        const handle = {
            id,
            setItems(value) {
                if (!live()) return null;
                const operation = ++revision;
                const next = normalizeItems(value);
                if (!live() || revision !== operation) return null;
                items = next;
                render();
                return notify({ action: 'setItems' }, operation);
            },
            markRead(noticeId) {
                if (!live()) return null;
                const operation = revision;
                const key = String(noticeId);
                if (!live() || revision !== operation) return null;
                const item = items.get(key);
                if (!item?.unread) return handle.state();
                item.unread = false;
                refresh(item, cards.get(key));
                return notify({ action: 'markRead', noticeId: key }, ++revision);
            },
            prepend(value) {
                if (!live()) return null;
                const operation = revision;
                const item = normalizeItem(value);
                if (!live() || revision !== operation) return null;
                assignId(item, items);
                if (items.has(item.id)) return handle.state();
                items = new Map([[item.id, item], ...items]);
                root.prepend(createCard(item));
                return notify({ action: 'prepend' }, ++revision);
            },
            state() {
                if (!live()) return null;
                const snapshot = clone([...items.values()]);
                return { id, unreadCount: snapshot.filter(item => item.unread).length, items: snapshot };
            },
            destroy() {
                if (!live()) return false;
                instances.delete(root);
                root.removeEventListener('click', onClick);
                if (root.getAttribute(marker) === id) root.removeAttribute(marker);
                cards.clear();
                return true;
            }
        };
        items = normalizeItems(options?.items);
        if (instances.has(root)) return instances.get(root);
        instances.set(root, handle);
        root.className = classes.root;
        root.setAttribute(marker, id);
        root.addEventListener('click', onClick);
        root.replaceChildren();
        if (!live()) return null;
        render();
        return handle;
    }

    const notificationCenterPanelApi = {
        mount,
        destroy(target) {
            return instances.get(resolveTarget(target))?.destroy() || false;
        }
    };
    JquanUIComponents.notificationCenterPanelApi = notificationCenterPanelApi;
    JquanUIComponents.notificationCenterPanel = {
        name: 'jquanui-notification-center-panel',
        version: '1.1.0',
        requires: [],
        install(api) {
            api.addBehaviors({
                selector: '[jq-notification-center-panel]',
                setup(node) {
                    const handle = node.isConnected ? mount(node) : null;
                    return () => (handle || instances.get(node))?.destroy();
                }
            });
        }
    };
})(window);
