(function (global) {
    const JquanUIComponents = global.JquanUIComponents || (global.JquanUIComponents = {});
    const uiPreset = JquanUIComponents.uiPreset || { classes: {} };
    const instances = new WeakMap();
    let seed = 0;
    const defaults = {
        labels: { members: 'Members', assign: 'Assign', remove: 'Remove' },
        classes: {
            root: 'grid gap-4 xl:grid-cols-[220px_minmax(0,1fr)]',
            sidebar: 'grid gap-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm',
            role: uiPreset.classes.action || 'inline-flex h-9 items-center justify-start rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700',
            roleActive: 'border-primary/20 bg-primary/10 text-primary',
            panel: 'grid gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm',
            grid: 'grid gap-3 sm:grid-cols-2 xl:grid-cols-3',
            member: 'grid gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-3',
            memberActive: 'border-primary/20 bg-primary/5',
            title: 'text-sm font-semibold text-slate-800',
            meta: 'text-xs text-slate-500',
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
    function normalizeEntries(value, field, prefix, makeDefaults) {
        const entries = new Map();
        if (!Array.isArray(value)) return entries;
        value.forEach((item, index) => {
            const entry = { ...makeDefaults(index), ...clone(item || {}) };
            entry[field] = String(entry[field] ?? '') || prefix + index;
            if (!entries.has(entry[field])) entries.set(entry[field], entry);
        });
        return entries;
    }

    function normalizeAssignments(value) {
        const result = new Map();
        for (const [role, members] of Object.entries(value || {})) {
            if (!Array.isArray(members)) continue;
            result.set(role, new Set(members.filter(id => typeof id === 'string' || typeof id === 'number').map(String)));
        }
        return result;
    }

    function mount(target, options) {
        const root = resolveTarget(target);
        if (!root) return null;
        if (instances.has(root)) return instances.get(root);
        const marker = 'data-role-member-assigner-id';
        const id = root.id || 'jq-role-member-assigner-' + ++seed;
        const classes = { ...defaults.classes, ...options?.classes };
        const labels = { ...defaults.labels, ...options?.labels };
        const roles = normalizeEntries(options?.roles, 'key', 'role-', index => ({ label: 'Role ' + (index + 1) }));
        const members = normalizeEntries(options?.members, 'id', 'member-', index => ({ name: 'Member ' + (index + 1), meta: '' }));
        let assignments = normalizeAssignments(options?.assignments);
        if (instances.has(root)) return instances.get(root);
        let activeRole = roles.keys().next().value ?? '';
        let revision = 0;
        const roleButtons = new Map();
        const memberViews = new Map();
        const live = () => instances.get(root) === handle;

        function element(tag, className, value) {
            const node = root.ownerDocument.createElement(tag);
            if (className) node.className = className;
            if (value != null) node.textContent = value;
            return node;
        }

        function button(className, hook, text) {
            const control = element('button', className, text);
            control.type = 'button';
            control.setAttribute(hook, '');
            return control;
        }

        const sidebar = element('div', classes.sidebar);
        for (const [key, role] of roles) {
            const control = button(classes.role, 'jq-role-member-role', role.label);
            control.dataset.key = key;
            roleButtons.set(key, control);
            sidebar.appendChild(control);
        }
        const panel = element('div', classes.panel);
        const title = element('div', classes.title);
        const grid = element('div', classes.grid);
        for (const [id, member] of members) {
            const card = element('div', classes.member);
            const control = button(classes.action, 'jq-role-member-toggle');
            control.dataset.id = id;
            if (!activeRole) control.setAttribute('aria-disabled', 'true');
            card.append(element('div', classes.title, member.name), element('div', classes.meta, member.meta), control);
            grid.appendChild(card);
            memberViews.set(id, { card, control });
        }
        panel.append(title, grid);

        function refresh() {
            title.textContent = roles.get(activeRole)?.label || labels.members;
            for (const [key, control] of roleButtons) {
                const selected = key === activeRole;
                control.className = selected ? classes.role + ' ' + classes.roleActive : classes.role;
                control.setAttribute('aria-pressed', String(selected));
            }
            const assigned = assignments.get(activeRole);
            for (const [id, { card, control }] of memberViews) {
                const selected = assigned?.has(id);
                card.className = selected ? classes.member + ' ' + classes.memberActive : classes.member;
                control.textContent = selected ? labels.remove : labels.assign;
            }
        }

        function notify(detail, operation) {
            root.dispatchEvent(new CustomEvent('jquan:role-member-assigner:change', {
                bubbles: true,
                detail: { ...handle.state(), ...detail }
            }));
            return live() && revision === operation ? handle.state() : null;
        }

        const onClick = event => {
            const control = event.target.closest?.('[jq-role-member-role],[jq-role-member-toggle]');
            if (!control) return;
            if (sidebar.parentNode === root && control.parentNode === sidebar && roleButtons.get(control.dataset.key) === control) {
                handle.setRole(control.dataset.key);
            } else if (panel.parentNode === root && panel.contains(control) && memberViews.get(control.dataset.id)?.control === control) {
                handle.toggle(control.dataset.id);
            }
        };
        const handle = {
            id,
            setRole(value) {
                if (!live()) return null;
                const operation = revision;
                const key = String(value);
                if (!live() || revision !== operation || !roles.has(key)) return null;
                if (key === activeRole) return handle.state();
                activeRole = key;
                refresh();
                return notify({ action: 'setRole', key }, ++revision);
            },
            toggle(value) {
                if (!live() || !activeRole) return null;
                const operation = revision;
                const memberId = String(value);
                if (!live() || revision !== operation || !members.has(memberId)) return null;
                let assigned = assignments.get(activeRole);
                if (!assigned) assignments.set(activeRole, assigned = new Set());
                if (!assigned.delete(memberId)) assigned.add(memberId);
                refresh();
                return notify({ action: 'toggle', memberId, role: activeRole }, ++revision);
            },
            setAssignments(value) {
                if (!live()) return null;
                const operation = ++revision;
                const next = normalizeAssignments(value);
                if (!live() || revision !== operation) return null;
                assignments = next;
                refresh();
                return notify({ action: 'setAssignments' }, operation);
            },
            state() {
                if (!live()) return null;
                return {
                    id, activeRole,
                    assignments: Object.fromEntries(Array.from(assignments, ([role, ids]) => [role, [...ids]])),
                    roles: clone([...roles.values()]),
                    members: clone([...members.values()])
                };
            },
            destroy() {
                if (!live()) return false;
                instances.delete(root);
                root.removeEventListener('click', onClick);
                if (root.getAttribute(marker) === id) root.removeAttribute(marker);
                return true;
            }
        };
        refresh();
        instances.set(root, handle);
        root.className = classes.root;
        root.setAttribute(marker, id);
        root.addEventListener('click', onClick);
        root.replaceChildren(sidebar, panel);
        return live() ? handle : null;
    }

    const roleMemberAssignerApi = {
        mount,
        destroy(target) { return instances.get(resolveTarget(target))?.destroy() || false; }
    };
    JquanUIComponents.roleMemberAssignerApi = roleMemberAssignerApi;
    JquanUIComponents.roleMemberAssigner = {
        name: 'jquanui-role-member-assigner',
        version: '1.1.0',
        requires: [],
        install(api) {
            api.addBehaviors({
                selector: '[jq-role-member-assigner]',
                setup(node) {
                    const handle = node.isConnected ? mount(node) : null;
                    return () => (handle || instances.get(node))?.destroy();
                }
            });
        }
    };
})(window);
