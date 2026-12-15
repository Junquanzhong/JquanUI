(function (global) {
    const styleOptions = (window.JquanUI?.config || window.JQUAN_CONFIG || {}).componentPresets;
    const semanticStyle = styleOptions?.ui === 'semantic';
    const components = global.JquanUIComponents || (global.JquanUIComponents = {});
    const instances = new WeakMap();
    const marker = 'data-asset-folder-tree-id';
    let seed = 0;
    const classes = {
        root: 'grid gap-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm',
        item: 'grid gap-1',
        row: 'flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2',
        button: 'min-w-0 flex-1 break-words text-left text-sm font-medium text-slate-800',
        meta: 'text-xs text-slate-500',
        children: 'grid gap-2 pl-4',
        toggle: ((semanticStyle ? "h-8 px-2 rounded-md border border-border bg-surface text-text" : "h-8 px-2 rounded-md border border-slate-200 bg-white text-slate-700")) + ' w-8 shrink-0 text-sm'
    };
    function resolveTarget(target) {
        const resolve = components.domApi?.resolveElement;
        if (typeof resolve === 'function') return resolve(target);
        if (!target) return null;
        if (typeof target === 'string') return document.querySelector(target);
        return target.nodeType === 1 ? target : null;
    }
    function clone(value) { return JSON.parse(JSON.stringify(value)); }
    function normalize(value) {
        const items = Array.isArray(value) ? clone(value) : [];
        const reserved = new Set();
        const index = new Map();
        let nextId = 0;
        function reserve(entries) {
            for (const entry of entries) {
                const key = String(entry?.id ?? '');
                if (key) reserved.add(key);
                if (Array.isArray(entry?.children)) reserve(entry.children);
            }
        }
        function visit(entries, parent) {
            return entries.map((entry, position) => {
                const item = { title: 'Folder', meta: '', ...entry };
                let key = String(item.id ?? '');
                if (!key || index.has(key)) {
                    key = 'folder-' + position;
                    if (reserved.has(key)) {
                        do { key = 'folder-' + nextId++; } while (reserved.has(key));
                    }
                    reserved.add(key);
                }
                item.id = key;
                const record = { item, parent };
                index.set(key, record);
                item.children = Array.isArray(item.children) ? visit(item.children, record) : [];
                return item;
            });
        }
        reserve(items);
        return { items: visit(items, null), index };
    }

    function mount(target, options) {
        const root = resolveTarget(target);
        if (!root) return null;
        if (instances.has(root)) return instances.get(root);
        const id = root.id || 'jq-asset-folder-tree-' + ++seed;
        const style = { ...classes, ...options?.classes };
        const labels = { expand: 'Expand', collapse: 'Collapse', ...options?.labels };
        const addedClasses = (style.root.match(/[^\t\n\f\r ]+/g) || []).filter(token => !root.classList.contains(token));
        let { items, index } = normalize(options?.items);
        let active = String(options?.active ?? items[0]?.id ?? '');
        if (active && !index.has(active)) active = items[0]?.id ?? '';
        let expanded = new Set(Array.isArray(options?.expanded) ? options.expanded.map(String).filter(isBranch) : []);
        const controls = new WeakMap();
        let revision = 0;
        const live = () => instances.get(root) === handle;

        function element(tag, className, text) {
            const node = root.ownerDocument.createElement(tag);
            node.className = className;
            if (text != null) node.textContent = text;
            return node;
        }
        const content = element('div', 'grid gap-2');
        function isBranch(key) {
            return Boolean(index.get(key)?.item.children.length);
        }
        function showActive(record) {
            if (!record?.button) return;
            const selected = active === record.item.id;
            record.row.className = style.row + (selected ? ' border-primary/20 bg-primary/10' : '');
            if (selected) record.button.setAttribute('aria-current', 'true');
            else record.button.removeAttribute('aria-current');
        }
        function showExpanded(record) {
            if (!record.toggle) return;
            const open = expanded.has(record.item.id);
            record.toggle.setAttribute('aria-expanded', String(open));
            record.toggle.setAttribute('aria-label', (open ? labels.collapse : labels.expand) + ' ' + record.item.title);
            record.toggle.textContent = open ? '−' : '+';
            if (open) {
                if (!record.group) {
                    record.group = element('div', style.children);
                    for (const item of record.item.children) record.group.append(buildItem(index.get(item.id)));
                }
                record.node.append(record.group);
            } else {
                record.group?.remove();
            }
        }
        function buildItem(record) {
            const { item } = record;
            record.node = element('div', style.item);
            record.row = element('div', style.row);
            record.button = element('button', style.button, item.title);
            record.button.type = 'button';
            record.button.setAttribute('jq-asset-folder-item', '');
            record.button.setAttribute('data-folder-id', item.id);
            controls.set(record.button, { action: 'activate', id: item.id });
            record.row.append(record.button, element('div', style.meta, item.meta));
            if (item.children.length) {
                record.toggle = element('button', style.toggle);
                record.toggle.type = 'button';
                record.toggle.setAttribute('jq-asset-folder-toggle', '');
                controls.set(record.toggle, { action: 'toggle', id: item.id });
                record.row.append(record.toggle);
            }
            record.node.append(record.row);
            showActive(record);
            showExpanded(record);
            return record.node;
        }
        function expandPath(record, includeSelf) {
            for (let branch = includeSelf ? record : record?.parent; branch; branch = branch.parent) {
                if (branch.item.children.length) expanded.add(branch.item.id);
            }
        }
        function openPath(record) {
            const path = [];
            for (let branch = record; branch; branch = branch.parent) {
                if (branch.item.children.length && !expanded.has(branch.item.id)) path.push(branch);
            }
            for (const branch of path.reverse()) {
                expanded.add(branch.item.id);
                showExpanded(branch);
            }
        }
        function render() {
            content.replaceChildren();
            for (const item of items) content.append(buildItem(index.get(item.id)));
        }
        function snapshot() {
            return { id, active, expanded: Array.from(expanded), items: clone(items) };
        }
        function notify(operation, action, detail) {
            if (!live() || revision !== operation) return null;
            root.dispatchEvent(new CustomEvent('jquan:asset-folder-tree:change', {
                bubbles: true, detail: { ...snapshot(), action, ...detail }
            }));
            return live() && revision === operation ? snapshot() : null;
        }
        const onClick = event => {
            const button = event.target.closest?.('button');
            const control = controls.get(button);
            if (control && content.parentNode === root && content.contains(button)) {
                handle[control.action](control.id);
            }
        };
        const handle = {
            id,
            activate(value) {
                if (!live()) return null;
                const operation = ++revision;
                const key = String(value ?? '');
                if (!live() || revision !== operation) return null;
                const record = index.get(key);
                if (!record) return snapshot();
                const before = index.get(active);
                active = key;
                openPath(record);
                showActive(before);
                showActive(record);
                return notify(operation, 'activate', { itemId: key });
            },
            toggle(value) {
                if (!live()) return null;
                const operation = ++revision;
                const key = String(value ?? '');
                if (!live() || revision !== operation) return null;
                if (!isBranch(key)) return snapshot();
                const record = index.get(key);
                if (expanded.delete(key)) {
                    const moveFocus = record.group?.contains(root.ownerDocument.activeElement);
                    showExpanded(record);
                    if (moveFocus && live() && revision === operation) record.toggle.focus();
                } else {
                    expanded.add(key);
                    showExpanded(record);
                }
                return notify(operation, 'toggle', { itemId: key });
            },
            setItems(value) {
                if (!live()) return null;
                const operation = ++revision;
                const next = normalize(value);
                if (!live() || revision !== operation) return null;
                items = next.items;
                index = next.index;
                expanded = new Set(Array.from(expanded).filter(isBranch));
                if (active && !index.has(active)) active = items[0]?.id ?? '';
                expandPath(index.get(active), false);
                render();
                return notify(operation, 'setItems');
            },
            state() { return live() ? snapshot() : null; },
            destroy() {
                if (!live()) return false;
                instances.delete(root);
                root.removeEventListener('click', onClick);
                if (content.parentNode === root) content.remove();
                content.replaceChildren();
                index.clear();
                items = [];
                expanded.clear();
                root.classList.remove(...addedClasses);
                if (root.getAttribute(marker) === id) root.removeAttribute(marker);
                return true;
            }
        };
        if (instances.has(root)) return instances.get(root);
        expandPath(index.get(active), false);
        render();
        instances.set(root, handle);
        root.addEventListener('click', onClick);
        root.classList.add(...addedClasses);
        if (live()) root.setAttribute(marker, id);
        if (live()) root.append(content);
        return live() ? handle : null;
    }

    components.assetFolderTreeApi = {
        mount,
        destroy(target) { return instances.get(resolveTarget(target))?.destroy() || false; }
    };
    components.assetFolderTree = {
        name: 'jquanui-asset-folder-tree',
        version: '1.1.0',
        requires: [],
        install(api) {
            api.addBehaviors({
                selector: '[jq-asset-folder-tree]',
                setup(node) {
                    const handle = node.isConnected ? mount(node) : null;
                    return () => handle?.destroy();
                }
            });
        }
    };
})(window);
