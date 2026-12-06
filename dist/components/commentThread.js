(function (global) {
    const JquanUIComponents = global.JquanUIComponents || (global.JquanUIComponents = {});
    const uiPreset = JquanUIComponents.uiPreset || { classes: {} };
    const defaults = {
        classes: {
            root: 'grid gap-3',
            item: 'grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm',
            head: 'flex flex-wrap items-center justify-between gap-3',
            author: 'text-sm font-semibold text-slate-800',
            time: 'text-xs text-slate-500',
            body: 'text-sm leading-7 text-slate-600',
            replies: 'ml-6 grid gap-3 border-l border-slate-200 pl-4',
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
    const marker = 'data-comment-thread-id';
    const instances = new WeakMap();
    const views = new WeakMap();
    const demoReply = { author: 'You', time: 'just now', content: 'Follow-up note from runtime action.' };
    let seed = 0;

    function clone(value) { return JSON.parse(JSON.stringify(value)); }
    function normalize(value, reserved) {
        const entries = clone(value);
        function walk(list, visit) {
            for (const item of list) {
                visit(item);
                if (Array.isArray(item?.replies)) walk(item.replies, visit);
            }
        }
        walk(entries, item => {
            if (item?.id != null && item.id !== '') reserved.add(String(item.id));
        });
        let sequence = 0;
        function format(list) {
            return list.map(entry => {
                const item = { author: 'User', time: '', content: '', ...entry };
                if (item.id == null || item.id === '') {
                    do { item.id = 'comment-' + sequence++; } while (reserved.has(item.id));
                    reserved.add(item.id);
                }
                item.replies = Array.isArray(item.replies) ? format(item.replies) : [];
                return item;
            });
        }
        return format(entries);
    }

    function mount(target, options) {
        const root = resolveTarget(target);
        if (!root) return null;
        if (instances.has(root)) return instances.get(root);
        const id = root.id || 'jq-comment-thread-' + ++seed;
        const style = { ...defaults.classes, ...options?.classes };
        const label = options?.labels?.reply ?? 'Reply';
        const requestMode = options?.replyMode === 'request';
        const tokens = new Set(style.root.split(/\s+/).filter(Boolean));
        const view = views.get(root) || { cards: [], tokens: [] };
        let controls = new WeakMap();
        let entries = [], reserved = new Set(), revision = 0;
        const current = operation => instances.get(root) === handle && revision === operation;

        function element(tag, className, text) {
            const node = root.ownerDocument.createElement(tag);
            node.className = className;
            if (text != null) node.textContent = text;
            return node;
        }
        function createEntry(item, buttons = controls) {
            const card = element('article', style.item);
            card.dataset.commentId = item.id;
            const head = element('div', style.head);
            head.append(element('div', style.author, item.author), element('div', style.time, item.time));
            const actions = element('div', style.actions);
            const button = element('button', style.action, label);
            button.type = 'button';
            button.setAttribute('jq-comment-reply', '');
            button.dataset.commentId = item.id;
            actions.append(button);
            card.append(head, element('div', style.body, item.content), actions);
            const children = item.replies.map(reply => createEntry(reply, buttons));
            const entry = { card, item, children, group: null };
            buttons.set(button, entry);
            if (children.length) appendCards(entry, children);
            return entry;
        }
        function appendCards(entry, children) {
            if (!entry.group) {
                entry.group = element('div', style.replies);
                entry.card.append(entry.group);
            }
            for (const child of children) entry.group.append(child.card);
        }
        function find(list, key) {
            for (const entry of list) {
                if (String(entry.item.id) === key) return entry;
                const child = find(entry.children, key);
                if (child) return child;
            }
            return null;
        }
        function replace(items, keys, operation) {
            const buttons = new WeakMap();
            const next = items.map(item => createEntry(item, buttons));
            controls = buttons;
            entries = next;
            reserved = keys;
            for (const card of view.cards) {
                if (card.parentNode === root) card.remove();
                if (!current(operation)) return;
            }
            view.cards = next.map(entry => entry.card);
            for (const card of view.cards) {
                root.append(card);
                if (!current(operation)) return;
            }
        }
        function snapshot() {
            return { id, items: clone(entries.map(entry => entry.item)) };
        }
        function notify(operation, action, commentId) {
            if (!current(operation)) return null;
            const detail = { ...snapshot(), action };
            if (commentId !== undefined) detail.commentId = commentId;
            root.dispatchEvent(new CustomEvent('jquan:comment-thread:change', { bubbles: true, detail }));
            return current(operation) ? snapshot() : null;
        }
        function addReply(entry, value, operation) {
            const keys = new Set(reserved);
            const [item] = normalize([value ?? null], keys);
            if (!current(operation)) return null;
            const child = createEntry(item);
            reserved = keys;
            entry.children.push(child);
            entry.item.replies.push(item);
            appendCards(entry, [child]);
            return notify(operation, 'reply', String(entry.item.id));
        }
        function onClick(event) {
            const button = event.target.closest?.('[jq-comment-reply]');
            const entry = controls.get(button);
            if (!entry || !root.contains(button) || !entry.card.contains(button) || instances.get(root) !== handle) return;
            if (requestMode) {
                root.dispatchEvent(new CustomEvent('jquan:comment-thread:reply-request', {
                    bubbles: true, detail: { id, commentId: String(entry.item.id) }
                }));
            } else {
                addReply(entry, demoReply, ++revision);
            }
        }
        const handle = {
            id,
            setItems(value) {
                if (instances.get(root) !== handle) return null;
                const operation = ++revision;
                const keys = new Set();
                const items = normalize(Array.isArray(value) ? value : [], keys);
                if (!current(operation)) return null;
                replace(items, keys, operation);
                return notify(operation, 'setItems');
            },
            appendComment(value) {
                if (instances.get(root) !== handle) return null;
                const operation = ++revision;
                const keys = new Set(reserved);
                const [item] = normalize([value ?? null], keys);
                if (!current(operation)) return null;
                const entry = createEntry(item);
                reserved = keys;
                entries.push(entry);
                view.cards.push(entry.card);
                root.append(entry.card);
                return notify(operation, 'appendComment');
            },
            reply(value, comment) {
                if (instances.get(root) !== handle) return null;
                const operation = ++revision;
                const key = String(value);
                if (!current(operation)) return null;
                const entry = find(entries, key);
                return entry ? addReply(entry, comment, operation) : snapshot();
            },
            state() { return instances.get(root) === handle ? snapshot() : null; },
            destroy() {
                if (instances.get(root) !== handle) return false;
                instances.delete(root);
                root.removeEventListener('click', onClick);
                entries = [];
                reserved.clear();
                if (root.getAttribute(marker) === id) root.removeAttribute(marker);
                return true;
            }
        };
        const keys = new Set();
        const items = normalize(Array.isArray(options?.items) ? options.items : [], keys);
        if (instances.has(root)) return instances.get(root);
        instances.set(root, handle);
        views.set(root, view);
        replace(items, keys, 0);
        if (instances.get(root) === handle) {
            const kept = view.tokens.filter(token => tokens.has(token));
            const removed = view.tokens.filter(token => !tokens.has(token));
            const added = [...tokens].filter(token => !root.classList.contains(token));
            view.tokens = [...kept, ...added];
            root.classList.remove(...removed);
            if (instances.get(root) === handle) root.classList.add(...added);
        }
        if (instances.get(root) !== handle) return null;
        root.setAttribute(marker, id);
        if (instances.get(root) !== handle) return null;
        root.addEventListener('click', onClick);
        return handle;
    }

    JquanUIComponents.commentThreadApi = {
        mount,
        destroy(target) { return instances.get(resolveTarget(target))?.destroy() || false; }
    };
    JquanUIComponents.commentThread = {
        name: 'jquanui-comment-thread',
        version: '1.1.0',
        requires: [],
        install(api) {
            api.addBehaviors({
                selector: '[jq-comment-thread]',
                setup(node) {
                    const handle = node.isConnected ? mount(node) : null;
                    return () => handle?.destroy();
                }
            });
        }
    };
})(window);
