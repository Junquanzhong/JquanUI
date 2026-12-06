(function (global) {
    const JquanUIComponents = global.JquanUIComponents || (global.JquanUIComponents = {});
    const overlayPreset = JquanUIComponents.overlayPreset || { classes: {} };

    const runtime = {
        tooltip: null,
        arrow: null,
        active: null,
        owners: new Map(), frame: null, timer: null, revision: 0, seed: 0
    };

    const defaultClasses = {
        tooltip: `jq-tooltip fixed z-[2147483000] px-3 py-2 rounded-lg bg-slate-950 text-white ${overlayPreset.classes.description || 'text-[13px] leading-5 text-slate-500 break-words'} shadow-xl opacity-0 pointer-events-none transition duration-200 hidden max-w-[min(280px,calc(100vw-24px))] whitespace-pre-wrap`.replace(/\btext-(?:slate-500|text-muted)\b/g, 'text-white'),
        tooltipOpen: 'block',
        arrow: 'jq-tooltip-arrow fixed z-[2147483001] w-2.5 h-2.5 bg-slate-950 rotate-45 opacity-0 pointer-events-none transition duration-200 hidden'
    };

    function mergeClasses() {
        return Array.from(arguments).flatMap(value => String(value || '').split(/\s+/).filter(Boolean)).join(' ');
    }

    function ensureTooltip() {
        if (runtime.tooltip?.isConnected && runtime.arrow?.isConnected) return runtime;
        if (runtime.active) describe(runtime.active, false);
        runtime.tooltip?.remove(); runtime.arrow?.remove();
        runtime.tooltip = document.createElement('div');
        runtime.arrow = document.createElement('div');
        runtime.tooltip.className = defaultClasses.tooltip;
        runtime.arrow.className = defaultClasses.arrow;
        do { runtime.seed += 1; runtime.tooltip.id = 'jq-tooltip-' + runtime.seed; } while (document.getElementById(runtime.tooltip.id));
        runtime.tooltip.setAttribute('role', 'tooltip');
        runtime.arrow.setAttribute('aria-hidden', 'true');
        document.body.appendChild(runtime.tooltip);
        document.body.appendChild(runtime.arrow);
        return runtime;
    }

    function getPlacement(node) {
        return node.getAttribute('data-tips-pos') || (node.classList.contains('tips--bottom') ? 'bottom' : node.classList.contains('tips--left') ? 'left' : node.classList.contains('tips--right') ? 'right' : 'top');
    }

    function getWidth(node) {
        const length = node.getAttribute('data-tips-length');
        if (length === 'small') return 80;
        if (length === 'medium') return 150;
        if (length === 'large') return 260;
        return null;
    }

    function cancelTasks() {
        runtime.revision += 1;
        if (runtime.frame !== null) cancelAnimationFrame(runtime.frame);
        if (runtime.timer !== null) clearTimeout(runtime.timer);
        runtime.frame = runtime.timer = null;
    }

    function describe(record, add) {
        const id = runtime.tooltip?.id;
        if (!id) return;
        const tokens = (record.node.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
        if (add) {
            if (!tokens.includes(id)) { tokens.push(id); record.described = id; }
        } else if (record.described) {
            const index = tokens.indexOf(record.described);
            if (index >= 0) tokens.splice(index, 1);
            record.described = null;
        } else return;
        if (tokens.length) record.node.setAttribute('aria-describedby', tokens.join(' '));
        else record.node.removeAttribute('aria-describedby');
    }

    function showTooltip(record) {
        const node = record.node;
        if (record.destroyed || record.dismissed || !node.isConnected) return;
        const text = node.getAttribute('data-tips');
        if (!text) { hideTooltip(record, true); return; }
        cancelTasks();
        if (runtime.active && runtime.active !== record) describe(runtime.active, false);
        const ui = ensureTooltip();
        runtime.active = record;
        describe(record, true);
        const revision = runtime.revision;
        ui.tooltip.textContent = text;
        ui.tooltip.className = mergeClasses(defaultClasses.tooltip.replace(/\bhidden\b/g, ''), defaultClasses.tooltipOpen);
        ui.arrow.className = mergeClasses(defaultClasses.arrow.replace(/\bhidden\b/g, ''), defaultClasses.tooltipOpen);
        ui.tooltip.hidden = false;
        ui.arrow.hidden = false;
        ui.tooltip.style.textAlign = node.getAttribute('data-tips-align') || '';
        const width = getWidth(node);
        ui.tooltip.style.width = width ? `${width}px` : '';
        // Compile the small dynamic surface before measuring its first visible layout.
        global.JquanUI?.compile(ui.tooltip.className + ' ' + ui.arrow.className, { sync: true });

        runtime.frame = requestAnimationFrame(() => {
            if (runtime.revision !== revision || runtime.active !== record || record.destroyed) return;
            runtime.frame = null;
            if (!node.isConnected) { hideTooltip(record, true); return; }
            const placement = getPlacement(node);
            const rect = node.getBoundingClientRect();
            const tooltipRect = ui.tooltip.getBoundingClientRect();
            const padding = 12;
            const gap = 12;
            let top = 0;
            let left = 0;

            if (placement === 'bottom') {
                top = rect.bottom + gap;
                left = rect.left + rect.width / 2 - tooltipRect.width / 2;
                ui.arrow.style.top = `${top - 6}px`;
                ui.arrow.style.left = `${rect.left + rect.width / 2 - 5}px`;
                ui.arrow.style.transform = 'rotate(225deg)';
            } else if (placement === 'left') {
                top = rect.top + rect.height / 2 - tooltipRect.height / 2;
                left = rect.left - tooltipRect.width - gap;
                ui.arrow.style.top = `${rect.top + rect.height / 2 - 5}px`;
                ui.arrow.style.left = `${left + tooltipRect.width - 1}px`;
                ui.arrow.style.transform = 'rotate(135deg)';
            } else if (placement === 'right') {
                top = rect.top + rect.height / 2 - tooltipRect.height / 2;
                left = rect.right + gap;
                ui.arrow.style.top = `${rect.top + rect.height / 2 - 5}px`;
                ui.arrow.style.left = `${left - 6}px`;
                ui.arrow.style.transform = 'rotate(-45deg)';
            } else {
                top = rect.top - tooltipRect.height - gap;
                left = rect.left + rect.width / 2 - tooltipRect.width / 2;
                ui.arrow.style.top = `${top + tooltipRect.height - 1}px`;
                ui.arrow.style.left = `${rect.left + rect.width / 2 - 5}px`;
                ui.arrow.style.transform = 'rotate(45deg)';
            }

            top = Math.max(padding, Math.min(top, window.innerHeight - tooltipRect.height - padding));
            left = Math.max(padding, Math.min(left, window.innerWidth - tooltipRect.width - padding));

            ui.tooltip.style.top = `${Math.round(top)}px`;
            ui.tooltip.style.left = `${Math.round(left)}px`;
            ui.tooltip.style.opacity = '1';
            ui.tooltip.style.transform = 'translateY(0)';
            ui.arrow.style.opacity = '1';
        });
    }

    function hideTooltip(record, immediate = false) {
        if (runtime.active !== record) return;
        cancelTasks();
        describe(record, false);
        runtime.tooltip.style.opacity = '0';
        runtime.arrow.style.opacity = '0';
        const revision = runtime.revision;
        const finish = () => {
            if (runtime.revision !== revision || runtime.active !== record) return;
            runtime.timer = null;
            runtime.tooltip.className = defaultClasses.tooltip;
            runtime.arrow.className = defaultClasses.arrow;
            runtime.tooltip.hidden = true;
            runtime.arrow.hidden = true;
            runtime.active = null;
        };
        if (immediate) finish(); else runtime.timer = window.setTimeout(finish, 180);
    }

    JquanUIComponents.tooltip = {
        name: 'jquanui-tooltip-lite',
        version: '1.3.0',
        requires: [],
        install(api) {
            api.addBehaviors({
                selector: '[data-tips]',
                setup(node) {
                    if (!node.isConnected) return;
                    runtime.owners.get(node)?.cleanup();
                    const record = { node, destroyed: false, hovered: false, focused: false, dismissed: false, described: null };
                    const originalTabindex = node.getAttribute('tabindex');
                    const isNaturallyFocusable = /^(A|BUTTON|INPUT|TEXTAREA|SELECT|SUMMARY)$/.test(node.tagName);
                    if (!isNaturallyFocusable && !node.hasAttribute('tabindex')) node.setAttribute('tabindex', '0');
                    const sync = () => {
                        if (!record.hovered && !record.focused) { record.dismissed = false; hideTooltip(record); }
                        else showTooltip(record);
                    };
                    const onEnter = () => { record.hovered = true; sync(); };
                    const onFocus = () => { record.focused = true; sync(); };
                    const onLeave = () => { record.hovered = false; sync(); };
                    const onBlur = () => { record.focused = false; sync(); };
                    const onKeydown = event => {
                        if (event.key === 'Escape' && runtime.active === record && !event.defaultPrevented && !event.isComposing) {
                            event.preventDefault(); event.stopPropagation();
                            record.dismissed = true; hideTooltip(record, true);
                        }
                    };
                    node.addEventListener('mouseenter', onEnter);
                    node.addEventListener('focus', onFocus);
                    node.addEventListener('mouseleave', onLeave);
                    node.addEventListener('blur', onBlur);
                    node.addEventListener('keydown', onKeydown);
                    const cleanup = record.cleanup = () => {
                        if (record.destroyed) return;
                        record.destroyed = true;
                        if (runtime.owners.get(node) === record) runtime.owners.delete(node);
                        node.removeEventListener('mouseenter', onEnter);
                        node.removeEventListener('focus', onFocus);
                        node.removeEventListener('mouseleave', onLeave);
                        node.removeEventListener('blur', onBlur);
                        node.removeEventListener('keydown', onKeydown);
                        hideTooltip(record, true);
                        describe(record, false);
                        if (!isNaturallyFocusable && originalTabindex === null && node.getAttribute('tabindex') === '0') node.removeAttribute('tabindex');
                        if (!runtime.owners.size) {
                            cancelTasks();
                            runtime.tooltip?.remove(); runtime.arrow?.remove();
                            runtime.tooltip = runtime.arrow = runtime.active = null;
                        }
                    };
                    runtime.owners.set(node, record);
                    return cleanup;
                }
            });
        }
    };
})(window);
