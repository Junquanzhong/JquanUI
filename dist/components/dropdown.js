(function (global) {
    const styleOptions = (window.JquanUI?.config || window.JQUAN_CONFIG || {}).componentPresets;
    const semanticStyle = styleOptions?.ui === 'semantic';
    const JquanUIComponents = global.JquanUIComponents || (global.JquanUIComponents = {});
    const runtimeState = global.__JquanUIComponentRuntime || (global.__JquanUIComponentRuntime = { uid: 0, dialogOpenCount: 0 });
    const owners = new WeakMap();

    const defaultClasses = {
        root: 'jq-dropdown relative inline-block text-left',
        menu: `jq-dropdown-menu absolute min-w-48 p-1.5 ${(semanticStyle ? "border border-border bg-surface text-text shadow-sm rounded-2xl" : "border border-slate-200 bg-white text-slate-900 shadow-sm rounded-2xl")} z-50`,
        menuClosed: 'pointer-events-none',
        menuOpen: 'pointer-events-auto',
        item: `jq-dropdown-item flex items-center w-full min-h-9 px-3 py-2 rounded-lg border-0 bg-transparent text-left text-[14px] text-slate-700 cursor-pointer transition-colors motion-reduce:transition-none duration-200 ${(semanticStyle ? "focus:outline-none focus:ring-2 focus:ring-focus" : "focus:outline-none focus:ring-2 focus:ring-blue-200")}`,
        itemHighlight: (semanticStyle ? "bg-surface-muted" : "bg-slate-50"),
        itemFocus: (semanticStyle ? "focus:outline-none focus:ring-2 focus:ring-focus" : "focus:outline-none focus:ring-2 focus:ring-blue-200")
    };

    function nextId(prefix) {
        runtimeState.uid += 1;
        return `${prefix}-${runtimeState.uid}`;
    }

    function mergeClasses() {
        return Array.from(arguments).flatMap(value => String(value || '').split(/\s+/).filter(Boolean)).join(' ');
    }

    JquanUIComponents.dropdown = {
        name: 'jquanui-dropdown',
        version: '1.6.2',
        requires: [],
        install(api) {
            api.addComponents?.(["[jq-dropdown-menu][data-jq-dropdown-motion]{opacity:1;clip-path:inset(-28px -28px -28px);visibility:visible;transition:clip-path 240ms cubic-bezier(.16,1,.3,1),opacity 180ms ease-out,visibility 0s}\n[jq-dropdown-menu][data-jq-dropdown-motion=closed]{opacity:0;clip-path:inset(0 -28px 100%);visibility:hidden;transition:clip-path 200ms cubic-bezier(.4,0,.7,1),opacity 180ms ease-in,visibility 0s 200ms}\n@media(prefers-reduced-motion:reduce){[jq-dropdown-menu][data-jq-dropdown-motion]{transition:none}}"]);
            api.addBehaviors({
                selector: '[jq-dropdown]',
                setup(node) {
                    if (!node.isConnected) return;
                    owners.get(node)?.cleanup();
                    const classes = Object.assign({}, defaultClasses, global.JquanUIComponents.dropdownClasses || {});
                    const triggerMode = node.getAttribute('data-dropdown-trigger') || 'click';
                    const own = selector => Array.from(node.querySelectorAll(selector)).filter(item => item.closest('[jq-dropdown]') === node);
                    const trigger = own('[jq-dropdown-trigger]')[0] || (triggerMode === 'contextmenu' ? node : null);
                    const menu = own('[jq-dropdown-menu]')[0];
                    const allItems = () => own('[jq-dropdown-item]').filter(item => menu.contains(item));
                    const enabled = item => !item.matches(':disabled,[disabled],[aria-disabled="true"]') && !item.closest('[hidden],[inert]') && getComputedStyle(item).display !== 'none';
                    const items = () => allItems().filter(enabled);
                    if (!trigger || !menu) return;
                    const record = { destroyed: false, revision: 0, cleanup: null };
                    owners.set(node, record);
                    const live = () => !record.destroyed && owners.get(node) === record && node.isConnected;
                    const current = revision => live() && revision === record.revision;
                    const attributes = new Map(), bases = new Map();
                    const edit = (element, name, change) => {
                        if (!attributes.has(element)) attributes.set(element, new Map());
                        const saved = attributes.get(element);
                        if (!saved.has(name)) saved.set(name, { before: element.getAttribute(name), after: null });
                        change(); saved.get(name).after = element.getAttribute(name);
                    };
                    const set = (element, name, value) => edit(element, name, () => value === null ? element.removeAttribute(name) : element.setAttribute(name, value));

                    const pos = node.getAttribute('data-dropdown-pos') || 'bottom';
                    const align = node.getAttribute('data-dropdown-align') || 'start';
                    const posClasses = pos === 'top' ? 'bottom-full mb-2' : 'top-full mt-2';
                    const alignClasses = align === 'end' ? 'right-0' : 'left-0';
                    const menuClosedClasses = classes.menuClosed;

                    set(node, 'class', mergeClasses(classes.root, node.className));
                    if (menu.hasAttribute('hidden')) set(menu, 'hidden', null);
                    set(menu, 'class', mergeClasses(
                        classes.menu,
                        triggerMode === 'contextmenu' ? 'fixed' : `${posClasses} ${alignClasses}`,
                        menu.className.replace(/\bhidden\b/g, '')
                    ));

                    if (!node.hasAttribute('data-state')) set(node, 'data-state', 'closed');
                    if (!trigger.hasAttribute('aria-haspopup')) set(trigger, 'aria-haspopup', 'menu');
                    if (!trigger.hasAttribute('type') && trigger.tagName === 'BUTTON') set(trigger, 'type', 'button');
                    if (triggerMode === 'contextmenu' && trigger === node && !trigger.hasAttribute('tabindex')) set(trigger, 'tabindex', '0');
                    set(menu, 'role', 'menu');
                    if (!menu.id) { let id; do { id = nextId('jq-dropdown-menu'); } while (document.getElementById(id)); set(menu, 'id', id); }
                    set(trigger, 'aria-controls', menu.id);

                    let highlightedIndex = -1;
                    let hoverTimeout = null;
                    let lastContextPoint = null;
                    const cancelHover = () => { if (hoverTimeout !== null) clearTimeout(hoverTimeout); hoverTimeout = null; };

                    const applyState = isOpen => {
                        const addClasses = (isOpen ? classes.menuOpen : menuClosedClasses).split(/\s+/).filter(Boolean);
                        const removeClasses = (isOpen ? menuClosedClasses : classes.menuOpen).split(/\s+/).filter(Boolean);
                        const current = menu.className.split(/\s+/).filter(Boolean);
                        set(menu, 'class', Array.from(new Set(current.filter(name => !removeClasses.includes(name)).concat(addClasses))).join(' '));
                        set(menu, 'data-jq-dropdown-motion', isOpen ? 'open' : 'closed');
                        set(menu, 'aria-hidden', String(!isOpen));
                        set(menu, 'inert', isOpen ? null : '');
                    };

                    const dispatch = (eventName, detail) => {
                        node.dispatchEvent(new CustomEvent(`jquan:dropdown:${eventName}`, {
                            bubbles: true,
                            detail: detail || {}
                        }));
                    };

                    const properties = ['position', 'top', 'left', 'bottom', 'right', 'margin-top', 'margin-right', 'margin-bottom', 'margin-left'];
                    let releasePosition = null;
                    let leaveTimer = null;
                    const motion = global.matchMedia?.('(prefers-reduced-motion: reduce)');
                    const cancelLeave = () => { if (leaveTimer !== null) global.clearTimeout(leaveTimer); leaveTimer = null; };
                    const finishLeave = () => { cancelLeave(); releasePosition?.(); };
                    const onMotionChange = () => { if (motion.matches && leaveTimer !== null) finishLeave(); };
                    const leavePosition = () => {
                        if (!releasePosition) return;
                        const style = global.getComputedStyle(menu);
                        const ms = token => (parseFloat(token) || 0) * (token.trim().endsWith('ms') ? 1 : 1000);
                        const duration = style.transitionDuration.split(',').map(ms);
                        const delay = style.transitionDelay.split(',').map(ms);
                        const wait = style.transitionProperty === 'none' ? 0 : Math.max(...style.transitionProperty.split(',').map((_, i) => duration[i % duration.length] + delay[i % delay.length]));
                        if (!wait || motion?.matches) finishLeave();
                        else leaveTimer = global.setTimeout(finishLeave, wait + 20);
                    };
                    motion?.addEventListener?.('change', onMotionChange);
                    const trackPosition = () => {
                        const view = global.visualViewport;
                        const saved = properties.map(key => [key, menu.style.getPropertyValue(key), menu.style.getPropertyPriority(key)]);
                        const written = new Map();
                        let frame = null;
                        const write = (key, value) => {
                            menu.style.setProperty(key, value);
                            written.set(key, menu.style.getPropertyValue(key));
                        };
                        const position = () => {
                            const padding = 8;
                            const leftEdge = (view?.offsetLeft || 0) + padding;
                            const topEdge = (view?.offsetTop || 0) + padding;
                            const rightEdge = leftEdge + (view?.width || global.innerWidth) - 2 * padding;
                            const bottomEdge = topEdge + (view?.height || global.innerHeight) - 2 * padding;
                            const anchor = node.getBoundingClientRect();
                            const width = menu.offsetWidth;
                            const height = menu.offsetHeight;
                            let left = align === 'end' ? anchor.right - width : anchor.left;
                            let top;
                            if (triggerMode === 'contextmenu' && lastContextPoint) {
                                ({ x: left, y: top } = lastContextPoint);
                            } else {
                                const above = anchor.top - topEdge - padding;
                                const below = bottomEdge - anchor.bottom - padding;
                                const useTop = pos === 'top' ? above >= height || above >= below : below < height && above > below;
                                top = useTop ? anchor.top - height - padding : anchor.bottom + padding;
                            }
                            write('left', Math.round(Math.max(leftEdge, Math.min(left, rightEdge - width))) + 'px');
                            write('top', Math.round(Math.max(topEdge, Math.min(top, bottomEdge - height))) + 'px');
                        };
                        const schedule = () => {
                            if (frame !== null) return;
                            frame = global.requestAnimationFrame(() => {
                                frame = null;
                                if (live() && node.getAttribute('data-state') === 'open') position();
                            });
                        };
                        const originalStyle = menu.getAttribute('style');
                        const originalCss = menu.style.cssText;
                        write('position', 'fixed');
                        write('right', 'auto');
                        write('bottom', 'auto');
                        // Edge offsets already account for the legacy spacing classes.
                        for (const side of ['top', 'right', 'bottom', 'left']) write('margin-' + side, '0px');
                        global.addEventListener('resize', schedule);
                        global.addEventListener('scroll', schedule, true);
                        view?.addEventListener('resize', schedule);
                        view?.addEventListener('scroll', schedule);
                        const observer = typeof global.ResizeObserver === 'function' ? new global.ResizeObserver(schedule) : null;
                        observer?.observe(node);
                        observer?.observe(menu);
                        position();
                        return () => {
                            global.removeEventListener('resize', schedule);
                            global.removeEventListener('scroll', schedule, true);
                            view?.removeEventListener('resize', schedule);
                            view?.removeEventListener('scroll', schedule);
                            observer?.disconnect();
                            if (frame !== null) global.cancelAnimationFrame(frame);
                            for (const [key,value,priority] of saved) {
                                if (menu.style.getPropertyValue(key) === written.get(key) && !menu.style.getPropertyPriority(key)) {
                                    menu.style.setProperty(key, value, priority);
                                }
                            }
                            const currentStyle = menu.getAttribute('style');
                            if (menu.style.cssText === originalCss && currentStyle !== originalStyle) {
                                // Preserve the original attribute serialization when no other style changed.
                                if (originalStyle === null) menu.removeAttribute('style');
                                else menu.setAttribute('style', originalStyle);
                            }
                            releasePosition = null;
                        };
                    };


                    const syncItems = () => {
                        const list = items();
                        allItems().forEach(item => {
                            const index = list.indexOf(item), highlighted = index >= 0 && index === highlightedIndex;
                            if (!bases.has(item)) bases.set(item, item.className);
                            set(item, 'class', mergeClasses(classes.item, classes.itemFocus, highlighted && classes.itemHighlight, bases.get(item)));
                            set(item, 'role', 'menuitem');
                            if (item.tagName === 'BUTTON' && !item.hasAttribute('type')) set(item, 'type', 'button');
                            set(item, 'tabindex', '-1');
                            set(item, 'data-index', String(index));
                            set(item, 'data-highlighted', String(highlighted));
                        });
                    };

                    const close = (restoreFocus = true) => {
                        if (!live() || node.getAttribute('data-state') === 'closed') return false;
                        cancelHover(); const revision = ++record.revision;
                        set(node, 'data-state', 'closed');
                        set(trigger, 'aria-expanded', 'false');
                        applyState(false);
                        highlightedIndex = -1;
                        syncItems();
                        leavePosition();
                        const beforeFocus = document.activeElement;
                        dispatch('close');
                        if (!current(revision)) return false;
                        if (restoreFocus && document.activeElement === beforeFocus && typeof trigger.focus === 'function') trigger.focus();
                        return current(revision);
                    };

                    const open = detail => {
                        if (!live() || trigger.matches(':disabled,[disabled],[aria-disabled="true"]')) return false;
                        cancelHover(); cancelLeave();
                        if (node.getAttribute('data-state') === 'open' && triggerMode !== 'contextmenu') return true;
                        const revision = ++record.revision;
                        set(node, 'data-state', 'open');
                        set(trigger, 'aria-expanded', 'true');
                        applyState(true);
                        syncItems();
                        global.JquanUI?.compile(menu.className, { sync: true });
                        releasePosition?.();
                        releasePosition = trackPosition();
                        dispatch('open', detail);
                        return current(revision) && node.getAttribute('data-state') === 'open';
                    };

                    const highlight = index => {
                        if (!live() || node.getAttribute('data-state') !== 'open' || trigger.matches(':disabled,[disabled],[aria-disabled="true"]')) return;
                        const list = items();
                        if (list.length === 0) return;
                        highlightedIndex = (index + list.length) % list.length;
                        syncItems();
                        list[highlightedIndex].focus();
                    };

                    syncItems();
                    set(trigger, 'aria-expanded', node.getAttribute('data-state') === 'open' ? 'true' : 'false');
                    applyState(node.getAttribute('data-state') === 'open');

                    const onTriggerClick = () => {
                        if (!live() || trigger.matches(':disabled,[disabled],[aria-disabled="true"]')) return;
                        if (triggerMode !== 'click') return;
                        if (node.getAttribute('data-state') === 'open') close(false);
                        else open();
                    };

                    const onTriggerContextMenu = event => {
                        if (!live() || triggerMode !== 'contextmenu' || event.target.closest('[jq-dropdown]') !== node || menu.contains(event.target)) return;
                        event.preventDefault();
                        lastContextPoint = {
                            x: event.clientX,
                            y: event.clientY
                        };
                        open({
                            trigger: 'contextmenu',
                            x: event.clientX,
                            y: event.clientY
                        });
                    };

                    const onDocumentClick = event => {
                        if (live() && !node.contains(event.target) && node.getAttribute('data-state') === 'open') {
                            close(false);
                        }
                    };

                    const onMouseEnter = () => {
                        if (triggerMode !== 'hover') return;
                        cancelHover();
                        open();
                    };

                    const onMouseLeave = () => {
                        if (triggerMode !== 'hover') return;
                        cancelHover(); const revision = record.revision;
                        hoverTimeout = setTimeout(() => {
                            hoverTimeout = null;
                            if (current(revision) && !node.contains(document.activeElement)) close(false);
                        }, 150);
                    };

                    const onTriggerKeydown = event => {
                        if (!live() || event.target !== trigger || event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey || trigger.matches(':disabled,[disabled],[aria-disabled="true"]')) return;
                        if (triggerMode === 'contextmenu' && (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10'))) {
                            event.preventDefault();
                            const rect = trigger.getBoundingClientRect();
                            lastContextPoint = {
                                x: rect.left + Math.min(24, rect.width / 2),
                                y: rect.top + Math.min(24, rect.height / 2)
                            };
                            const opened = open({
                                trigger: 'keyboard',
                                x: lastContextPoint.x,
                                y: lastContextPoint.y
                            });
                            if (opened) highlight(0);
                        } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                            event.preventDefault();
                            if (open()) highlight(event.key === 'ArrowUp' ? -1 : 0);
                        } else if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault();
                            if (node.getAttribute('data-state') !== 'open') {
                                if (open()) highlight(0);
                            } else {
                                close(false);
                            }
                        } else if (event.key === 'Escape' && node.getAttribute('data-state') === 'open') {
                            event.preventDefault();
                            event.stopPropagation();
                            close();
                        }
                    };

                    const onMenuKeydown = event => {
                        if (!live() || event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.target.closest('[jq-dropdown]') !== node || node.getAttribute('data-state') !== 'open') return;
                        const list = items();
                        const focusedIndex = list.indexOf(event.target.closest('[jq-dropdown-item]'));
                        highlightedIndex = focusedIndex;
                        if (event.key === 'ArrowDown') {
                            event.preventDefault();
                            highlight(highlightedIndex < 0 ? 0 : highlightedIndex + 1);
                        } else if (event.key === 'ArrowUp') {
                            event.preventDefault();
                            highlight(highlightedIndex < 0 ? list.length - 1 : highlightedIndex - 1);
                        } else if (event.key === 'Home') {
                            event.preventDefault();
                            highlight(0);
                        } else if (event.key === 'End') {
                            event.preventDefault();
                            highlight(list.length - 1);
                        } else if (event.key === 'Escape') {
                            event.preventDefault();
                            event.stopPropagation();
                            close();
                        } else if ((event.key === 'Enter' || event.key === ' ') && focusedIndex >= 0) {
                            event.preventDefault(); list[focusedIndex].click();
                        }
                    };

                    const onMenuClick = event => {
                        const item = event.target.closest('[jq-dropdown-item]');
                        if (!live() || !item || item.closest('[jq-dropdown]') !== node || !enabled(item) || node.getAttribute('data-state') !== 'open') return;
                        const revision = record.revision;
                        dispatch('select', {
                            item,
                            action: item.getAttribute('data-action') || item.textContent.trim()
                        });
                        if (current(revision)) close(event.detail === 0);
                    };
                    const onFocusOut = event => {
                        if (node.contains(event.relatedTarget)) return;
                        const revision = record.revision;
                        queueMicrotask(() => { if (current(revision) && !node.contains(document.activeElement)) close(false); });
                    };

                    trigger.addEventListener('click', onTriggerClick);
                    trigger.addEventListener('contextmenu', onTriggerContextMenu);
                    trigger.addEventListener('keydown', onTriggerKeydown);
                    menu.addEventListener('keydown', onMenuKeydown);
                    menu.addEventListener('click', onMenuClick);
                    node.addEventListener('focusout', onFocusOut);
                    if (triggerMode === 'hover') {
                        node.addEventListener('mouseenter', onMouseEnter);
                        node.addEventListener('mouseleave', onMouseLeave);
                    }
                    document.addEventListener('click', onDocumentClick);

                    const cleanup = record.cleanup = () => {
                        if (record.destroyed) return;
                        record.destroyed = true; record.revision += 1;
                        if (owners.get(node) === record) owners.delete(node);
                        trigger.removeEventListener('click', onTriggerClick);
                        trigger.removeEventListener('contextmenu', onTriggerContextMenu);
                        trigger.removeEventListener('keydown', onTriggerKeydown);
                        menu.removeEventListener('keydown', onMenuKeydown);
                        menu.removeEventListener('click', onMenuClick);
                        node.removeEventListener('focusout', onFocusOut);
                        if (triggerMode === 'hover') {
                            node.removeEventListener('mouseenter', onMouseEnter);
                            node.removeEventListener('mouseleave', onMouseLeave);
                        }
                        document.removeEventListener('click', onDocumentClick);
                        cancelHover();
                        finishLeave();
                        motion?.removeEventListener?.('change', onMotionChange);
                        for (const [element, saved] of attributes) for (const [name, values] of saved) {
                            if (element.getAttribute(name) !== values.after) continue;
                            if (values.before === null) element.removeAttribute(name); else element.setAttribute(name, values.before);
                        }
                    };
                    return cleanup;
                }
            });
        }
    };
})(window);
