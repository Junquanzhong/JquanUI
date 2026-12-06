(function (global) {
    const JquanUIComponents = global.JquanUIComponents || (global.JquanUIComponents = {});
    const uiPreset = JquanUIComponents.uiPreset || { classes: {} };
    const instances = new WeakMap();
    let seed = 0;
    const defaultClasses = {
        root: 'flex flex-wrap gap-2',
        item: uiPreset.classes.action || 'inline-flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700',
        itemActive: 'border-primary/20 bg-primary/10 text-primary'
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
    function normalizePresets(value) {
        const presets = new Map();
        if (!Array.isArray(value)) return presets;
        value.forEach((item, index) => {
            const preset = { label: 'Preset ' + (index + 1), filters: {}, ...clone(item || {}) };
            preset.key = String(preset.key ?? '') || 'preset-' + index;
            if (!presets.has(preset.key)) presets.set(preset.key, preset);
        });
        return presets;
    }

    function mount(target, options) {
        const root = resolveTarget(target);
        if (!root) return null;
        if (instances.has(root)) return instances.get(root);
        const marker = 'data-filter-preset-bar-id';
        const id = root.id || 'jq-data-filter-preset-bar-' + ++seed;
        const classes = { ...defaultClasses, ...options?.classes };
        let presets = normalizePresets(options?.presets);
        const requested = String(options?.active ?? '');
        if (instances.has(root)) return instances.get(root);
        let active = presets.has(requested) ? requested : '';
        let revision = 0;
        const buttons = new Map();
        const live = () => instances.get(root) === handle;
        const syncSelection = () => {
            for (const [key, button] of buttons) {
                const selected = key === active;
                button.className = selected ? classes.item + ' ' + classes.itemActive : classes.item;
                button.setAttribute('aria-pressed', String(selected));
            }
        };
        const render = () => {
            for (const button of buttons.values()) button.remove();
            buttons.clear();
            for (const preset of presets.values()) {
                const button = root.ownerDocument.createElement('button');
                button.type = 'button';
                button.setAttribute('jq-filter-preset-item', '');
                button.dataset.key = preset.key;
                button.textContent = preset.label;
                buttons.set(preset.key, button);
                root.appendChild(button);
            }
            syncSelection();
        };
        const notify = (detail, operation) => {
            root.dispatchEvent(new CustomEvent('jquan:data-filter-preset-bar:change', {
                bubbles: true,
                detail: { ...handle.state(), ...detail }
            }));
            return live() && revision === operation ? handle.state() : null;
        };
        const onClick = event => {
            const button = event.target.closest?.('[jq-filter-preset-item]');
            if (button?.parentNode === root && buttons.get(button.dataset.key) === button) handle.activate(button.dataset.key);
        };
        const handle = {
            id,
            activate(key) {
                if (!live()) return null;
                const operation = revision;
                const next = String(key ?? '');
                if (!live() || revision !== operation || (next && !presets.has(next))) return null;
                active = next;
                syncSelection();
                return notify({ action: 'activate', key: active }, ++revision);
            },
            setPresets(value) {
                if (!live()) return null;
                const operation = ++revision;
                const next = normalizePresets(value);
                if (!live() || revision !== operation) return null;
                presets = next;
                if (!presets.has(active)) active = '';
                render();
                return notify({ action: 'setPresets' }, operation);
            },
            state() {
                if (!live()) return null;
                const snapshot = clone([...presets.values()]);
                return { id, active, preset: snapshot.find(item => item.key === active) || null, presets: snapshot };
            },
            destroy() {
                if (!live()) return false;
                instances.delete(root);
                root.removeEventListener('click', onClick);
                if (root.getAttribute(marker) === id) root.removeAttribute(marker);
                buttons.clear();
                return true;
            }
        };
        instances.set(root, handle);
        root.addEventListener('click', onClick);
        root.className = classes.root;
        root.setAttribute(marker, id);
        root.replaceChildren();
        if (!live()) return null;
        render();
        return handle;
    }
    const dataFilterPresetBarApi = {
        mount,
        destroy(target) {
            return instances.get(resolveTarget(target))?.destroy() || false;
        }
    };
    JquanUIComponents.dataFilterPresetBarApi = dataFilterPresetBarApi;
    JquanUIComponents.dataFilterPresetBar = {
        name: 'jquanui-data-filter-preset-bar',
        version: '1.1.0',
        requires: [],
        install(api) {
            api.addBehaviors({
                selector: '[jq-data-filter-preset-bar]',
                setup(node) {
                    // Core can scan a queued addition after its removal.
                    const handle = node.isConnected ? mount(node) : null;
                    return () => (handle || instances.get(node))?.destroy();
                }
            });
        }
    };
})(window);
