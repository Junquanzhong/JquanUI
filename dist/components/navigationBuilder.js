(function (global) {
    const JquanUIComponents = global.JquanUIComponents || (global.JquanUIComponents = {});
    const uiPreset = JquanUIComponents.uiPreset || { classes: {} };
    const defaultClasses = {
            root: 'grid gap-4',
            surface: 'grid gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm',
            toolbar: 'flex flex-wrap gap-2',
            list: 'grid gap-3',
            row: 'grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_160px_auto]',
            control: uiPreset.classes.control || 'h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700',
            action: uiPreset.classes.action || 'inline-flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700',
            danger: 'inline-flex h-9 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 px-3 text-sm text-rose-700',
            help: 'text-xs text-slate-500'
        };
    function resolveTarget(target) {
        const resolve = JquanUIComponents.domApi?.resolveElement;
        if (typeof resolve === 'function') return resolve(target);
        // Compatibility for existing manual script entries and older DOM versions.
        if (!target) return null;
        if (typeof target === 'string') return document.querySelector(target);
        return target.nodeType === 1 ? target : null;
    }
    const marker = 'data-navigation-builder-id';
    const instances = new WeakMap();
    const views = new WeakMap();
    let seed = 0;
    const defaultLabels = {
        add: 'Add item', label: 'Menu label', path: '/path', icon: 'icon',
        up: 'Up', down: 'Down', remove: 'Remove',
        help: 'Use items() or state() to output menu configs for sidebar, top nav or CMS navigation settings.'
    };
    function clone(value) { return JSON.parse(JSON.stringify(value)); }
    function normalize(value, offset, used) {
        const items = Array.from(value, (item, index) => ({
            label: 'Menu ' + (offset + index + 1), path: '/', icon: 'folder', ...clone(item || {})
        }));
        const reserved = new Set([...used, ...items.map(item => String(item.id ?? ''))]);
        let seed = 0;
        for (const item of items) {
            if (item.id != null && item.id !== '') continue;
            do { item.id = 'nav-' + seed++; } while (reserved.has(item.id));
            reserved.add(item.id);
        }
        return items;
    }

    function mount(target, options) {
        const root = resolveTarget(target);
        if (!root) return null;
        if (instances.has(root)) return instances.get(root);
        const id = root.id || 'jq-navigation-builder-' + ++seed;
        const classes = { ...defaultClasses, ...options?.classes };
        const labels = { ...defaultLabels, ...options?.labels };
        const initial = normalize(Array.isArray(options?.items) ? options.items : [], 0, []);
        if (instances.has(root)) return instances.get(root);
        const controls = new WeakMap();
        const fields = ['label', 'path', 'icon'];
        const actions = ['up', 'down', 'remove'];
        let rows = [], revision = 0;
        const live = () => instances.get(root) === handle;
        const current = operation => live() && revision === operation;

        function element(tag, className, text) {
            const node = root.ownerDocument.createElement(tag);
            node.className = className;
            if (text != null) node.textContent = text;
            return node;
        }
        function button(action, style) {
            const node = element('button', style, labels[action]);
            node.type = 'button';
            node.setAttribute('jq-navigation-builder-' + action, '');
            return node;
        }
        const surface = element('section', classes.surface);
        const toolbar = element('div', classes.toolbar);
        const add = button('add', classes.action);
        toolbar.append(add);
        const list = element('div', classes.list);
        surface.append(toolbar, list, element('div', classes.help, labels.help));

        function createRow() {
            const row = { node: element('div', classes.row), inputs: {}, buttons: {} };
            for (const field of fields) {
                const input = element('input', classes.control + ' min-w-0');
                input.placeholder = labels[field];
                input.setAttribute('aria-label', labels[field]);
                input.setAttribute('jq-navigation-builder-' + field, '');
                row.inputs[field] = input;
                row.node.append(input);
                controls.set(input, { row, field });
            }
            const group = element('div', 'flex flex-wrap gap-2');
            for (const action of actions) {
                const node = button(action, action === 'remove' ? classes.danger : classes.action);
                row.buttons[action] = node;
                controls.set(node, { row, action });
                group.append(node);
            }
            row.node.append(group);
            return row;
        }
        function updateRow(row, item) {
            row.item = item;
            row.node.dataset.itemId = item.id;
            for (const field of fields) {
                const input = row.inputs[field];
                input.dataset.itemId = item.id;
                const value = String(item[field] ?? '');
                if (input.value !== value) input.value = value;
            }
            for (const action of actions) row.buttons[action].dataset.itemId = item.id;
            return row;
        }
        function render(next, operation, focusFallback) {
            const active = root.ownerDocument.activeElement;
            const focused = rows.find(row => row.node.contains(active));
            const position = rows.indexOf(focused);
            const keep = new Set(next);
            const removed = rows.filter(row => !keep.has(row));
            rows = next;
            for (const row of removed) {
                row.node.remove();
                if (!current(operation)) return;
            }
            let before = null;
            for (let i = rows.length - 1; i >= 0; i--) {
                const row = rows[i];
                if (row !== focused && (row.node.parentNode !== list || row.node.nextSibling !== before)) {
                    list.insertBefore(row.node, before);
                    if (!current(operation)) return;
                }
                row.buttons.up.setAttribute('aria-disabled', String(i === 0));
                row.buttons.down.setAttribute('aria-disabled', String(i === rows.length - 1));
                before = row.node;
            }
            if (focused && !keep.has(focused) && current(operation)) {
                const neighbor = rows[Math.min(position, rows.length - 1)];
                const fallback = focusFallback ? neighbor?.buttons.remove : neighbor?.inputs.label;
                (fallback || add).focus();
            }
        }
        function snapshot() {
            const items = rows.map(row => row.item);
            return { id, items: clone(items), tree: clone(items) };
        }
        function notify(operation, action, itemId) {
            if (!current(operation)) return null;
            const detail = { ...snapshot(), action };
            if (itemId !== undefined) detail.itemId = String(itemId);
            root.dispatchEvent(new CustomEvent('jquan:navigation-builder:change', { bubbles: true, detail }));
            return current(operation) ? snapshot() : null;
        }
        function onClick(event) {
            const node = event.target.closest?.('button');
            if (!live() || surface.parentNode !== root || !surface.contains(node)) return;
            if (node === add) return handle.appendItem();
            const control = controls.get(node);
            if (!control || control.row.node.parentNode !== list || !control.row.node.contains(node)) return;
            const { row, action } = control;
            if (action === 'remove') return handle.removeItem(row.item.id);
            const index = rows.indexOf(row);
            const target = index + (action === 'up' ? -1 : 1);
            if (index < 0 || target < 0 || target >= rows.length) return;
            const operation = ++revision;
            const next = rows.slice();
            [next[index], next[target]] = [next[target], next[index]];
            render(next, operation, false);
            notify(operation, action === 'up' ? 'moveUp' : 'moveDown');
        }
        function onInput(event) {
            const node = event.target;
            const control = controls.get(node);
            if (!live() || !control?.field || surface.parentNode !== root || control.row.node.parentNode !== list ||
                node.parentNode !== control.row.node) return;
            control.row.item[control.field] = node.value;
            notify(++revision, 'edit', control.row.item.id);
        }
        const handle = {
            id,
            appendItem(value) {
                if (!live()) return null;
                const operation = ++revision;
                const [item] = normalize([value], rows.length, rows.map(row => String(row.item.id)));
                if (!current(operation)) return null;
                render([...rows, updateRow(createRow(), item)], operation, false);
                return notify(operation, 'appendItem');
            },
            removeItem(value) {
                if (!live()) return null;
                const operation = ++revision;
                const key = String(value);
                if (!current(operation)) return null;
                render(rows.filter(row => String(row.item.id) !== key), operation, true);
                return notify(operation, 'removeItem', key);
            },
            setItems(value) {
                if (!live()) return null;
                const operation = ++revision;
                const items = normalize(Array.isArray(value) ? value : [], 0, []);
                if (!current(operation)) return null;
                const available = new Map();
                for (const row of rows.slice().reverse()) {
                    const key = String(row.item.id);
                    if (!available.has(key)) available.set(key, []);
                    available.get(key).push(row);
                }
                const next = items.map(item => updateRow(available.get(String(item.id))?.pop() || createRow(), item));
                render(next, operation, false);
                return notify(operation, 'setItems');
            },
            items() { return live() ? clone(rows.map(row => row.item)) : null; },
            state() { return live() ? snapshot() : null; },
            destroy() {
                if (!live()) return false;
                instances.delete(root);
                root.removeEventListener('click', onClick);
                root.removeEventListener('input', onInput);
                rows = [];
                if (root.getAttribute(marker) === id) root.removeAttribute(marker);
                return true;
            }
        };

        const previous = views.get(root);
        const tokens = new Set(classes.root.match(/[^\t\n\f\r ]+/g) || []);
        const added = Array.from(tokens).filter(token => !root.classList.contains(token));
        const retained = (previous?.tokens || []).filter(token => tokens.has(token));
        instances.set(root, handle);
        views.set(root, { surface, tokens: [...retained, ...added] });
        render(initial.map(item => updateRow(createRow(), item)), 0, false);
        if (previous?.surface.parentNode === root) previous.surface.remove();
        if (live()) root.classList.remove(...(previous?.tokens || []).filter(token => !tokens.has(token)));
        if (live()) root.classList.add(...added);
        if (live()) root.setAttribute(marker, id);
        if (live()) root.append(surface);
        if (live()) {
            root.addEventListener('click', onClick);
            root.addEventListener('input', onInput);
        }
        return live() ? handle : null;
    }

    JquanUIComponents.navigationBuilderApi = {
        mount,
        destroy(target) { return instances.get(resolveTarget(target))?.destroy() || false; }
    };
    JquanUIComponents.navigationBuilder = {
        name: 'jquanui-navigation-builder',
        version: '1.1.0',
        requires: [],
        install(api) {
            api.addBehaviors({
                selector: '[jq-navigation-builder]',
                setup(node) {
                    const handle = node.isConnected ? mount(node) : null;
                    return () => handle?.destroy();
                }
            });
        }
    };
})(window);
