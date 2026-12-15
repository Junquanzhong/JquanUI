(function (global) {
    const JquanUIComponents = global.JquanUIComponents || (global.JquanUIComponents = {});

    const runtime = {
        seed: 0,
        instances: new Map()
    };

    const defaults = {
        multiple: false,
        collapsible: true,
        duration: 220,
        defaultOpen: [],
        keyboard: true,
        onChange: null
    };

    function nextId(prefix) {
        let id;
        do { runtime.seed += 1; id = `${prefix}-${runtime.seed}`; } while (runtime.instances.has(id) || document.getElementById(id));
        return id;
    }

    function live(instance) {
        return !!instance && !instance.destroyed && runtime.instances.get(instance.id) === instance;
    }

    function disabled(item) {
        return item.item.getAttribute('data-disabled') === 'true' || item.trigger.matches(':disabled,[disabled],[aria-disabled="true"]');
    }

    function normalizeOptions(input) {
        const merged = Object.assign({}, defaults, input || {});
        merged.multiple = merged.multiple === true;
        merged.collapsible = merged.collapsible !== false;
        merged.keyboard = merged.keyboard !== false;
        merged.duration = Math.max(0, Number(merged.duration) || 220);
        if (!Array.isArray(merged.defaultOpen)) {
            if (merged.defaultOpen === '' || merged.defaultOpen == null) merged.defaultOpen = [];
            else merged.defaultOpen = [merged.defaultOpen];
        }
        return merged;
    }

    function parseNodeOptions(node) {
        const defaultOpen = (node.getAttribute('data-default-open') || '')
            .split(',')
            .map(value => value.trim())
            .filter(Boolean);

        return normalizeOptions({
            multiple: node.getAttribute('data-multiple') === 'true',
            collapsible: node.getAttribute('data-collapsible') !== 'false',
            duration: node.getAttribute('data-duration'),
            keyboard: node.getAttribute('data-keyboard') !== 'false',
            defaultOpen
        });
    }

    function resolveInstance(target) {
        if (!target) return null;
        if (typeof target === 'string') {
            if (runtime.instances.has(target)) return runtime.instances.get(target);
            for (const instance of runtime.instances.values()) {
                if (instance.root.matches(target)) return instance;
            }
            const found = document.querySelector(target);
            return found ? resolveInstance(found) : null;
        }
        for (const instance of runtime.instances.values()) {
            if (instance.root === target) return instance;
        }
        const root = target.closest?.('[jq-accordion]');
        return Array.from(runtime.instances.values()).find(instance => instance.root === root) || null;
    }

    function createHandle(instance) {
        if (instance.handle) return instance.handle;
        return instance.handle = {
            id: instance.id,
            open(target) { return openItem(instance, target); },
            close(target) { return closeItem(instance, target); },
            toggle(target) { return toggleItem(instance, target); },
            openAll() { return openAll(instance); },
            closeAll() { return closeAll(instance); },
            update(options) { return updateInstance(instance, options); },
            destroy() { return destroyInstance(instance); },
            state() {
                return live(instance) ? getState(instance) : null;
            },
            element() {
                return live(instance) ? instance.root : null;
            }
        };
    }

    function getState(instance) {
        return {
            openIndexes: instance.items
                .map((item, index) => item.trigger.getAttribute('aria-expanded') === 'true' ? index : null)
                .filter(index => index !== null),
            total: instance.items.length,
            multiple: instance.options.multiple,
            collapsible: instance.options.collapsible
        };
    }

    function resolveItem(instance, target) {
        if (typeof target === 'number') {
            return instance.items[target] || null;
        }
        if (typeof target === 'string') {
            const num = Number(target);
            if (Number.isFinite(num)) return instance.items[num] || null;
            return instance.items.find(item =>
                item.trigger.id === target ||
                item.panel.id === target ||
                item.item.id === target ||
                item.trigger.matches(target) ||
                item.panel.matches(target) ||
                item.item.matches(target)
            ) || null;
        }
        return instance.items.find(item =>
            item.item === target ||
            item.trigger === target ||
            item.panel === target ||
            item.item.contains(target) ||
            item.trigger.contains(target) ||
            item.panel.contains(target)
        ) || null;
    }

    function syncAria(item, expanded) {
        item.trigger.setAttribute('aria-expanded', expanded ? 'true' : 'false');
        item.trigger.setAttribute('data-state', expanded ? 'open' : 'closed');
        item.item.setAttribute('data-state', expanded ? 'open' : 'closed');
        item.panel.setAttribute('data-state', expanded ? 'open' : 'closed');
        item.panel.inert = !expanded;
    }

    function animateOpen(instance, item) {
        const panel = item.panel;
        panel.removeAttribute('hidden');
        panel.setAttribute('aria-hidden', 'false');
        panel.classList.remove('hidden');
    }

    function animateClose(instance, item) {
        const panel = item.panel;
        panel.setAttribute('aria-hidden', 'true');
        panel.classList.add('hidden');
    }

    function applyExpanded(instance, item, expanded, emit) {
        if (!live(instance) || (expanded && disabled(item))) return false;
        const isOpen = item.trigger.getAttribute('aria-expanded') === 'true';
        if (isOpen === expanded) return true;

        syncAria(item, expanded);
        if (expanded) animateOpen(instance, item);
        else animateClose(instance, item);

        return emit === false ? true : emitChange(instance);
    }

    function emitChange(instance) {
        const revision = instance.revision;
        const state = getState(instance);
        if (typeof instance.options.onChange === 'function') {
            instance.options.onChange(state, createHandle(instance));
        }
        if (!live(instance) || instance.revision !== revision) return false;
        instance.root.dispatchEvent(new CustomEvent('jquan:accordion:change', {
            bubbles: true,
            detail: {
                state,
                instance: createHandle(instance)
            }
        }));
        return live(instance) && instance.revision === revision;
    }

    function openItem(instance, target) {
        if (!live(instance)) return false;
        const item = resolveItem(instance, target);
        if (!item || disabled(item)) return false;
        instance.revision += 1;

        if (!instance.options.multiple) {
            instance.items.forEach(entry => {
                if (entry !== item) applyExpanded(instance, entry, false, false);
            });
        }

        return applyExpanded(instance, item, true, true);
    }

    function closeItem(instance, target) {
        if (!live(instance)) return false;
        const item = resolveItem(instance, target);
        if (!item || disabled(item)) return false;

        const openItems = instance.items.filter(entry => entry.trigger.getAttribute('aria-expanded') === 'true');
        if (!instance.options.collapsible && openItems.length <= 1 && openItems.includes(item)) {
            return false;
        }

        instance.revision += 1;
        return applyExpanded(instance, item, false, true);
    }

    function toggleItem(instance, target) {
        if (!live(instance)) return false;
        const item = resolveItem(instance, target);
        if (!item) return false;
        const expanded = item.trigger.getAttribute('aria-expanded') === 'true';
        return expanded ? closeItem(instance, target) : openItem(instance, target);
    }

    function openAll(instance) {
        if (!live(instance)) return false;
        const first = instance.items.findIndex(item => !disabled(item));
        if (first < 0) return false;
        if (!instance.options.multiple) {
            return openItem(instance, first);
        }
        instance.revision += 1;
        instance.items.forEach(item => applyExpanded(instance, item, true, false));
        return emitChange(instance);
    }

    function closeAll(instance) {
        if (!live(instance)) return false;
        if (!instance.options.collapsible) return false;
        instance.revision += 1;
        instance.items.forEach(item => applyExpanded(instance, item, false, false));
        return emitChange(instance);
    }

    function setupStructure(instance) {
        const root = instance.root;
        const itemNodes = Array.from(root.querySelectorAll('[jq-accordion-item]')).filter(node => node.closest('[jq-accordion]') === root);
        instance.items = [];
        if (itemNodes.length === 0) return false;

        const items = itemNodes.map((itemNode, index) => {
            const trigger = itemNode.querySelector('[jq-accordion-trigger]');
            const panel = itemNode.querySelector('[jq-accordion-panel]');
            if (!trigger || !panel || trigger.closest('[jq-accordion-item]') !== itemNode || panel.closest('[jq-accordion-item]') !== itemNode) return null;

            if (!trigger.id) trigger.id = nextId('jq-accordion-trigger');
            if (!panel.id) panel.id = nextId('jq-accordion-panel');
            if (trigger.tagName === 'BUTTON' && !trigger.hasAttribute('type')) {
                trigger.setAttribute('type', 'button');
            }

            trigger.setAttribute('role', 'button');
            if (trigger.tagName !== 'BUTTON' && !trigger.hasAttribute('tabindex')) trigger.setAttribute('tabindex', '0');
            trigger.setAttribute('aria-controls', panel.id);
            trigger.dataset.index = String(index);

            panel.setAttribute('role', 'region');
            panel.setAttribute('aria-labelledby', trigger.id);

            const isDisabled = disabled({ item: itemNode, trigger });
            if (isDisabled) {
                trigger.disabled = true;
                itemNode.setAttribute('data-disabled', 'true');
            }

            return {
                index,
                item: itemNode,
                trigger,
                panel,
                disabled: isDisabled
            };
        }).filter(Boolean);

        if (items.length === 0) return false;
        items.forEach((item, index) => { item.index = index; item.trigger.dataset.index = String(index); });
        instance.items = items;
        return true;
    }

    function applyInitialState(instance) {
        const requested = new Set(instance.options.defaultOpen.map(value => String(value)));
        let openedAny = false;

        instance.items.forEach(item => {
            const shouldOpen =
                requested.has(String(item.index)) ||
                requested.has(item.trigger.id) ||
                requested.has(item.panel.id) ||
                item.item.getAttribute('data-open') === 'true' ||
                item.trigger.getAttribute('aria-expanded') === 'true';

            const expanded = !disabled(item) && shouldOpen && (instance.options.multiple || !openedAny);
            syncAria(item, expanded);
            item.panel.removeAttribute('hidden');
            item.panel.setAttribute('aria-hidden', expanded ? 'false' : 'true');
            item.panel.classList.toggle('hidden', !expanded);
            if (expanded) openedAny = true;
        });

        const first = instance.items.find(item => !disabled(item));
        if (!openedAny && first) {
            syncAria(first, true);
            animateOpen(instance, first);
        }
    }

    function bindEvents(instance) {
        const cleanups = [];

        const onClick = event => {
            if (!live(instance)) return;
            const trigger = event.target.closest('[jq-accordion-trigger]');
            const index = instance.items.findIndex(item => item.trigger === trigger);
            if (index < 0) return;
            toggleItem(instance, index);
        };

        instance.root.addEventListener('click', onClick);
        cleanups.push(() => instance.root.removeEventListener('click', onClick));

        if (instance.options.keyboard) {
            const onKeyDown = event => {
                if (!live(instance) || event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
                const trigger = event.target.closest('[jq-accordion-trigger]');
                if (!trigger || !instance.root.contains(trigger)) return;
                const enabled = instance.items.filter(item => !disabled(item));
                const currentIndex = enabled.findIndex(item => item.trigger === trigger);
                if (currentIndex === -1) return;

                let nextIndex = currentIndex;
                if (event.key === 'ArrowDown') nextIndex = (currentIndex + 1) % enabled.length;
                else if (event.key === 'ArrowUp') nextIndex = (currentIndex - 1 + enabled.length) % enabled.length;
                else if (event.key === 'Home') nextIndex = 0;
                else if (event.key === 'End') nextIndex = enabled.length - 1;
                else if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    toggleItem(instance, enabled[currentIndex].index);
                    return;
                } else {
                    return;
                }

                event.preventDefault();
                enabled[nextIndex].trigger.focus();
            };

            instance.root.addEventListener('keydown', onKeyDown);
            cleanups.push(() => instance.root.removeEventListener('keydown', onKeyDown));
        }

        instance.cleanup = () => cleanups.forEach(fn => fn());
    }

    function mount(root, options) {
        if (!(root instanceof HTMLElement)) return null;
        const existing = Array.from(runtime.instances.values()).find(instance => instance.root === root);
        if (existing) return createHandle(existing);

        const instance = {
            id: root.id || nextId('jq-accordion'),
            root,
            options: normalizeOptions(Object.assign({}, parseNodeOptions(root), options || {})),
            items: [],
            cleanup: null, handle: null, destroyed: false, revision: 0
        };
        if (!setupStructure(instance)) {
            return null;
        }
        const previous = runtime.instances.get(instance.id);
        if (previous) destroyInstance(previous);
        root.id = instance.id;
        runtime.instances.set(instance.id, instance);

        applyInitialState(instance);
        bindEvents(instance);
        return createHandle(instance);
    }

    function updateInstance(instance, options) {
        if (!live(instance)) return null;
        instance.revision += 1;
        if (instance.cleanup) instance.cleanup();
        instance.options = normalizeOptions(Object.assign({}, instance.options, options || {}));
        if (!setupStructure(instance)) { destroyInstance(instance); return null; }
        applyInitialState(instance);
        bindEvents(instance);
        return createHandle(instance);
    }

    function destroyInstance(target) {
        const instance = target?.root ? target : typeof target === 'string' ? runtime.instances.get(target) : resolveInstance(target);
        if (!live(instance)) return false;
        instance.destroyed = true; instance.revision += 1;
        runtime.instances.delete(instance.id);
        if (instance.cleanup) instance.cleanup();
        return true;
    }

    const accordionApi = {
        mount(target, options) {
            if (typeof target === 'string') {
                const node = document.querySelector(target);
                return node ? mount(node, options) : null;
            }
            return mount(target, options);
        },
        open(target, item) {
            const instance = resolveInstance(target);
            return instance ? openItem(instance, item) : false;
        },
        close(target, item) {
            const instance = resolveInstance(target);
            return instance ? closeItem(instance, item) : false;
        },
        toggle(target, item) {
            const instance = resolveInstance(target);
            return instance ? toggleItem(instance, item) : false;
        },
        openAll(target) {
            const instance = resolveInstance(target);
            return instance ? openAll(instance) : false;
        },
        closeAll(target) {
            const instance = resolveInstance(target);
            return instance ? closeAll(instance) : false;
        },
        update(target, options) {
            const instance = resolveInstance(target);
            return instance ? updateInstance(instance, options) : null;
        },
        destroy(target) {
            return destroyInstance(target);
        },
        getState(target) {
            const instance = resolveInstance(target);
            return instance ? getState(instance) : null;
        }
    };

    JquanUIComponents.accordionApi = accordionApi;

    JquanUIComponents.accordion = {
        name: 'jquanui-accordion',
        version: '2.1.1',
        requires: [],
        install(api) {
            api.addComponents([
                `
[jq-accordion]{
  display:grid;
  gap:.75rem;
}
[jq-accordion-item]{
  border:1px solid rgb(var(--color-border, 226 232 240) / 1);
  border-radius:.875rem;
  background:rgb(var(--color-surface, 255 255 255) / 1);
  overflow:hidden;
}
[jq-accordion-item][data-state="open"]{
  box-shadow:0 10px 24px rgb(15 23 42 / .04);
}
[jq-accordion-item][data-disabled="true"]{
  opacity:.62;
}
[jq-accordion-trigger]{
  width:100%;
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:1rem;
  padding:1rem 1.125rem;
  border:0;
  background:transparent;
  color:rgb(var(--color-text, 15 23 42) / 1);
  cursor:pointer;
  font-weight:600;
  text-align:left;
}
[jq-accordion-trigger]::after{
  content:"+";
  font-size:18px;
  line-height:1;
  color:rgb(var(--color-text-muted, 100 116 139) / 1);
  transition:transform .2s ease;
}
[jq-accordion-trigger][data-state="open"]::after{
  transform:rotate(45deg);
}
[jq-accordion-trigger]:focus-visible{
  outline:none;
  box-shadow:inset 0 0 0 2px rgb(var(--color-primary, 59 130 246) / .22);
}
[jq-accordion-trigger][disabled]{
  cursor:not-allowed;
}
[jq-accordion-panel]{
  display:grid;
  grid-template-rows:1fr;
  overflow:hidden;
  border-top:1px solid rgb(var(--color-border, 226 232 240) / 1);
  opacity:1;
  padding:0 1.125rem 1rem;
  transition:grid-template-rows .22s ease, opacity .22s ease, border-color .22s ease, padding-bottom .22s ease;
}
@media (prefers-reduced-motion: reduce){
  [jq-accordion-trigger]::after,
  [jq-accordion-panel]{transition:none}
}
[jq-accordion-panel] > *{
  min-height:0;
  overflow:hidden;
}
[jq-accordion-panel].hidden{
  display:grid;
  height:0;
  grid-template-rows:0fr;
  opacity:0;
  border-top-color:transparent;
  padding-bottom:0;
  pointer-events:none;
}
                `
            ]);

            api.addBehaviors({
                selector: '[jq-accordion]',
                setup(node) {
                    if (!node.isConnected) return;
                    const handle = mount(node);
                    return () => {
                        if (handle) handle.destroy();
                    };
                }
            });
        }
    };
})(window);
