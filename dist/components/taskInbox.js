(function (global) {
    const JquanUIComponents = global.JquanUIComponents || (global.JquanUIComponents = {});
    const uiPreset = JquanUIComponents.uiPreset || { classes: {} };
    const instances = new WeakMap();
    let seed = 0;
    const defaults = {
        labels: { done: 'Done', snooze: 'Snooze', status: {} },
        classes: {
            root: 'grid gap-3',
            item: 'grid gap-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm',
            head: 'flex flex-wrap items-center justify-between gap-3',
            title: 'text-sm font-semibold text-slate-800',
            meta: 'text-xs text-slate-500',
            desc: 'text-sm text-slate-600',
            actions: 'flex flex-wrap gap-2',
            action: uiPreset.classes.action || 'inline-flex h-8 items-center justify-center rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700'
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
        const item = { title: 'Task', meta: '', description: '', status: 'pending', ...clone(value || {}) };
        item.id = String(item.id ?? '');
        item.status = String(item.status ?? 'pending');
        return item;
    }

    function assignId(item, used, index = 0) {
        if (item.id) return;
        do { item.id = 'task-' + index++; } while (used.has(item.id));
    }

    function normalizeItems(value) {
        const entries = Array.isArray(value) ? value.map(normalizeItem) : [];
        const reserved = new Set(entries.map(item => item.id));
        const normalized = new Map();
        entries.forEach((item, index) => {
            assignId(item, reserved, index);
            reserved.add(item.id);
            if (!normalized.has(item.id)) normalized.set(item.id, item);
        });
        return normalized;
    }

    function mount(target, options) {
        const root = resolveTarget(target);
        if (!root) return null;
        if (instances.has(root)) return instances.get(root);
        const marker = 'data-task-inbox-id';
        const id = root.id || 'jq-task-inbox-' + ++seed;
        const classes = { ...defaults.classes, ...options?.classes };
        const labels = { ...defaults.labels, ...options?.labels };
        const statuses = { ...labels.status };
        let items = normalizeItems(options?.items);
        if (instances.has(root)) return instances.get(root);
        const cards = new Map();
        let revision = 0;
        const live = () => instances.get(root) === handle;

        function element(tag, className, value) {
            const node = root.ownerDocument.createElement(tag);
            if (className) node.className = className;
            if (value != null) node.textContent = value;
            return node;
        }

        function updateCard(item, view) {
            const status = Object.hasOwn(statuses, item.status) ? statuses[item.status] : item.status;
            view.meta.textContent = [item.meta, status].filter(Boolean).join(' · ');
            view.done.setAttribute('aria-disabled', String(item.status === 'done'));
            view.snooze.setAttribute('aria-disabled', String(item.status === 'snoozed'));
        }

        function createCard(item) {
            const card = element('article', classes.item);
            card.dataset.taskId = item.id;
            const head = element('div', classes.head);
            const meta = element('div', classes.meta);
            head.append(element('div', classes.title, item.title), meta);
            const actions = element('div', classes.actions);
            const button = (label, name) => {
                const control = element('button', classes.action, label);
                control.type = 'button';
                control.dataset.taskId = item.id;
                control.setAttribute(name, '');
                actions.append(control);
                return control;
            };
            const done = button(labels.done, 'jq-task-inbox-done');
            const snooze = button(labels.snooze, 'jq-task-inbox-snooze');
            card.append(head, element('div', classes.desc, item.description), actions);
            const view = { card, meta, done, snooze };
            updateCard(item, view);
            cards.set(item.id, view);
            return card;
        }

        function notify(detail, operation) {
            root.dispatchEvent(new CustomEvent('jquan:task-inbox:change', {
                bubbles: true,
                detail: { ...handle.state(), ...detail }
            }));
            return live() && revision === operation ? handle.state() : null;
        }

        function changeStatus(taskId, status, action) {
            if (!live()) return null;
            const operation = revision;
            const key = String(taskId);
            if (!live() || revision !== operation) return null;
            const item = items.get(key);
            if (!item || item.status === status) return handle.state();
            item.status = status;
            updateCard(item, cards.get(key));
            return notify({ action, taskId: key }, ++revision);
        }

        const onClick = event => {
            const button = event.target.closest?.('[jq-task-inbox-done],[jq-task-inbox-snooze]');
            const view = button && cards.get(button.dataset.taskId);
            if (!view || view.card.parentNode !== root || !view.card.contains(button)) return;
            if (button === view.done) handle.markDone(button.dataset.taskId);
            else if (button === view.snooze) handle.snooze(button.dataset.taskId);
        };

        const handle = {
            id,
            setItems(value) {
                if (!live()) return null;
                const operation = ++revision;
                const next = normalizeItems(value);
                if (!live() || revision !== operation) return null;
                items = next;
                for (const view of cards.values()) view.card.remove();
                cards.clear();
                for (const item of items.values()) root.appendChild(createCard(item));
                return notify({ action: 'setItems' }, operation);
            },
            markDone(taskId) { return changeStatus(taskId, 'done', 'markDone'); },
            snooze(taskId) { return changeStatus(taskId, 'snoozed', 'snooze'); },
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
                return live() ? { id, items: clone([...items.values()]) } : null;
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
        const initialCards = [...items.values()].map(createCard);
        instances.set(root, handle);
        root.className = classes.root;
        root.setAttribute(marker, id);
        root.addEventListener('click', onClick);
        root.replaceChildren(...initialCards);
        return live() ? handle : null;
    }

    const taskInboxApi = {
        mount,
        destroy(target) { return instances.get(resolveTarget(target))?.destroy() || false; }
    };
    JquanUIComponents.taskInboxApi = taskInboxApi;
    JquanUIComponents.taskInbox = {
        name: 'jquanui-task-inbox',
        version: '1.1.0',
        requires: [],
        install(api) {
            api.addBehaviors({
                selector: '[jq-task-inbox]',
                setup(node) {
                    const handle = node.isConnected ? mount(node) : null;
                    return () => (handle || instances.get(node))?.destroy();
                }
            });
        }
    };
})(window);
