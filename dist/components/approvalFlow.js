(function (global) {
    const JquanUIComponents = global.JquanUIComponents || (global.JquanUIComponents = {});
    const uiPreset = JquanUIComponents.uiPreset || { classes: {} };
    const defaults = {
        classes: {
            root: 'grid gap-4',
            surface: 'grid gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm',
            list: 'grid gap-3',
            step: 'grid gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-4',
            head: 'flex flex-wrap items-center justify-between gap-3',
            title: 'text-sm font-semibold text-slate-800',
            badge: 'inline-flex h-7 items-center rounded-full border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600',
            badgeDone: 'inline-flex h-7 items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 text-xs font-medium text-emerald-700',
            badgeWarn: 'inline-flex h-7 items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 text-xs font-medium text-amber-700',
            badgeDanger: 'inline-flex h-7 items-center rounded-full border border-rose-200 bg-rose-50 px-2.5 text-xs font-medium text-rose-700',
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
    function badgeClass(classes, status) {
        if (status === 'completed') return classes.badgeDone;
        if (status === 'current') return classes.badgeWarn;
        if (status === 'rejected') return classes.badgeDanger;
        return classes.badge;
    }
    const instances = new WeakMap();
    const surfaces = new WeakMap();
    const marker = 'data-approval-flow-id';
    let seed = 0;

    function clone(value) { return JSON.parse(JSON.stringify(value)); }
    function normalize(value) {
        if (!Array.isArray(value)) return [];
        const steps = Array.from(value, (step, index) => ({
            title: 'Step ' + (index + 1), actor: '', time: '', description: '',
            status: index === 0 ? 'current' : 'pending', ...clone(step || {})
        }));
        const reserved = new Set(steps.map(step => String(step.id ?? '')));
        steps.forEach((step, index) => {
            if (step.id != null && step.id !== '') return;
            do { step.id = 'step-' + index++; } while (reserved.has(step.id));
            reserved.add(step.id);
        });
        return steps;
    }

    function mount(target, options) {
        const root = resolveTarget(target);
        if (!root) return null;
        if (instances.has(root)) return instances.get(root);
        const id = root.id || 'jq-approval-flow-' + ++seed;
        const classes = { ...defaults.classes, ...options?.classes };
        const labels = { approve: 'Approve', reject: 'Reject', ...options?.labels };
        const statusLabels = { ...labels.status };
        const initial = normalize(options?.steps);
        if (instances.has(root)) return instances.get(root);
        let rows = [], controls = new WeakMap(), revision = 0;
        const live = () => instances.get(root) === handle;
        const current = operation => live() && revision === operation;
        const snapshot = () => ({ id, steps: clone(rows.map(row => row.step)) });

        function element(tag, className, text) {
            const node = root.ownerDocument.createElement(tag);
            node.className = className;
            if (text != null) node.textContent = text;
            return node;
        }
        const surface = element('section', classes.surface);
        const list = element('div', classes.list);
        surface.append(list);

        function updateStatus(row) {
            const status = row.step.status;
            row.badge.className = badgeClass(classes, status);
            row.badge.textContent = Object.hasOwn(statusLabels, status) ? statusLabels[status] : status;
            if (status === 'current') row.card.setAttribute('aria-current', 'step');
            else row.card.removeAttribute('aria-current');
        }
        function createRow(step, buttons) {
            const card = element('article', classes.step);
            card.dataset.stepId = step.id;
            const head = element('div', classes.head);
            const badge = element('div', classes.badge);
            head.append(element('div', classes.title, step.title), badge);
            const actions = element('div', classes.actions);
            for (const action of ['approve', 'reject']) {
                const button = element('button', classes.action, labels[action]);
                button.type = 'button';
                button.setAttribute('jq-approval-' + action, '');
                button.dataset.stepId = step.id;
                buttons.set(button, { card, action, id: step.id });
                actions.append(button);
            }
            card.append(head, element('div', classes.meta, [step.actor, step.time].filter(Boolean).join(' · ')),
                element('div', classes.desc, step.description), actions);
            const row = { step, card, badge };
            updateStatus(row);
            return row;
        }
        function replace(steps) {
            const buttons = new WeakMap();
            rows = steps.map(step => createRow(step, buttons));
            controls = buttons;
            list.replaceChildren(...rows.map(row => row.card));
        }
        function notify(operation, action, stepId) {
            if (!current(operation)) return null;
            const detail = { ...snapshot(), action };
            if (stepId !== undefined) detail.stepId = stepId;
            root.dispatchEvent(new CustomEvent('jquan:approval-flow:change', { bubbles: true, detail }));
            return current(operation) ? snapshot() : null;
        }
        function decide(action, value) {
            if (!live()) return null;
            const operation = ++revision;
            const key = String(value);
            if (!current(operation)) return null;
            const index = rows.findIndex(row => String(row.step.id) === key);
            if (index < 0) return snapshot();
            const row = rows[index];
            row.step.status = action === 'approve' ? 'completed' : 'rejected';
            updateStatus(row);
            const next = rows[index + 1];
            if (action === 'approve' && next?.step.status === 'pending') {
                next.step.status = 'current';
                updateStatus(next);
            }
            return notify(operation, action, key);
        }
        function onClick(event) {
            const button = event.target.closest?.('button');
            const control = controls.get(button);
            if (control && surface.parentNode === root && control.card.parentNode === list && control.card.contains(button)) {
                decide(control.action, control.id);
            }
        }
        const handle = {
            id,
            setSteps(value) {
                if (!live()) return null;
                const operation = ++revision;
                const steps = normalize(value);
                if (!current(operation)) return null;
                replace(steps);
                return notify(operation, 'setSteps');
            },
            approve(value) { return decide('approve', value); },
            reject(value) { return decide('reject', value); },
            state() { return live() ? snapshot() : null; },
            destroy() {
                if (!live()) return false;
                instances.delete(root);
                root.removeEventListener('click', onClick);
                rows = [];
                controls = new WeakMap();
                if (root.getAttribute(marker) === id) root.removeAttribute(marker);
                return true;
            }
        };

        const previous = surfaces.get(root);
        const tokens = new Set(classes.root.match(/[^\t\n\f\r ]+/g) || []);
        const added = [...tokens].filter(token => !root.classList.contains(token));
        const retained = (previous?.tokens || []).filter(token => tokens.has(token));
        replace(initial);
        instances.set(root, handle);
        surfaces.set(root, { surface, tokens: [...retained, ...added] });
        if (previous?.surface.parentNode === root) previous.surface.remove();
        if (live()) root.classList.remove(...(previous?.tokens || []).filter(token => !tokens.has(token)));
        if (live()) root.classList.add(...added);
        if (live()) root.setAttribute(marker, id);
        if (live()) {
            root.addEventListener('click', onClick);
            root.append(surface);
        }
        return live() ? handle : null;
    }

    JquanUIComponents.approvalFlowApi = {
        mount,
        destroy(target) { return instances.get(resolveTarget(target))?.destroy() || false; }
    };
    JquanUIComponents.approvalFlow = {
        name: 'jquanui-approval-flow',
        version: '1.1.0',
        requires: [],
        install(api) {
            api.addBehaviors({
                selector: '[jq-approval-flow]',
                setup(node) {
                    const handle = node.isConnected ? mount(node) : null;
                    return () => handle?.destroy();
                }
            });
        }
    };
})(window);
