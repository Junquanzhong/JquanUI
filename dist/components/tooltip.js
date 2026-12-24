(function (global) {
    const styleOptions = (window.JquanUI?.config || window.JQUAN_CONFIG || {}).componentPresets;
    const semanticStyle = (styleOptions?.overlay ?? styleOptions?.ui) === 'semantic';
    const JquanUIComponents = global.JquanUIComponents || (global.JquanUIComponents = {});

    const runtime = {
        tooltip: null,
        arrow: null,
        active: null,
        owners: new Map(), frame: null, timer: null, revision: 0, seed: 0
    };

    const enterMs = 260, leaveMs = 240;
    const motion = global.matchMedia?.('(prefers-reduced-motion: reduce)');
    const defaultClasses = {
        tooltip: `jq-tooltip fixed z-[2147483000] px-3 py-2 rounded-lg bg-slate-950 text-white ${(semanticStyle ? "text-[13px] leading-5 text-text-muted break-words" : "text-[13px] leading-5 text-slate-500 break-words")} shadow-xl opacity-0 pointer-events-none hidden max-w-[min(280px,calc(100vw-24px))] whitespace-pre-wrap`.replace(/\btext-(?:slate-500|text-muted)\b/g, 'text-white'),
        arrow: 'jq-tooltip-arrow text-slate-950 fixed z-[2147483001] opacity-0 pointer-events-none hidden'
    };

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
        return node.getAttribute('data-tips-pos') || ['bottom', 'left', 'right'].find(side => node.classList.contains('tips--' + side)) || 'top';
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
        ui.tooltip.className = defaultClasses.tooltip.replace(/\bhidden\b/g, 'block');
        ui.arrow.className = defaultClasses.arrow.replace(/\bhidden\b/g, 'block');
        ui.tooltip.hidden = false;
        ui.arrow.hidden = false;
        ui.tooltip.style.textAlign = node.getAttribute('data-tips-align') || '';
        const width = getWidth(node);
        ui.tooltip.style.width = width ? `${width}px` : '';
        global.JquanUI?.compile(ui.tooltip.className + ' ' + ui.arrow.className, { sync: true });
        ui.tooltip.style.setProperty('--jq-tooltip-time', enterMs + 'ms');
        ui.arrow.style.setProperty('--jq-tooltip-time', enterMs + 'ms');
        // Commit the starting opacity before revealing on the next frame.
        ui.tooltip.getBoundingClientRect();
        ui.arrow.getBoundingClientRect();

        runtime.frame = requestAnimationFrame(() => {
            if (runtime.revision !== revision || runtime.active !== record || record.destroyed) return;
            runtime.frame = null;
            if (!node.isConnected) { hideTooltip(record, true); return; }
            const placement = getPlacement(node);
            ui.arrow.dataset.placement = placement;
            const rect = node.getBoundingClientRect();
            const padding = 12;
            const x = rect.left + rect.width / 2, y = rect.top + rect.height / 2;
            const { width, height } = ui.tooltip.getBoundingClientRect();
            const right = placement === 'right', bottom = placement === 'bottom';
            const side = right || placement === 'left';
            let top = side ? y - height / 2 : bottom ? rect.bottom + padding : rect.top - height - padding;
            let left = side ? right ? rect.right + padding : rect.left - width - padding : x - width / 2;
            top = Math.round(Math.max(padding, Math.min(top, window.innerHeight - height - padding)));
            left = Math.round(Math.max(padding, Math.min(left, window.innerWidth - width - padding)));

            // The colored border runs from the outside of the box to its center.
            // Overlap its base by one pixel, including on the negative (top/left) edges.
            const caret = ui.arrow.getBoundingClientRect();
            const overlap = 1;
            const inset = Math.min((side ? height : width) / 2, 8 + (side ? caret.height : caret.width) / 2);
            if (side) {
                const anchor = Math.max(top + inset, Math.min(y, top + height - inset));
                ui.arrow.style.top = (anchor - caret.height / 2) + 'px';
                ui.arrow.style.left = (right ? left - caret.width + overlap : left + width - overlap) + 'px';
            } else {
                const anchor = Math.max(left + inset, Math.min(x, left + width - inset));
                ui.arrow.style.top = (bottom ? top - caret.height + overlap : top + height - overlap) + 'px';
                ui.arrow.style.left = (anchor - caret.width / 2) + 'px';
            }

            ui.tooltip.style.top = top + 'px';
            ui.tooltip.style.left = left + 'px';
            ui.tooltip.style.opacity = '1';
            ui.arrow.style.opacity = '1';
        });
    }

    function hideTooltip(record, immediate = false) {
        if (runtime.active !== record) return;
        cancelTasks();
        describe(record, false);
        runtime.tooltip.style.setProperty('--jq-tooltip-time', leaveMs + 'ms');
        runtime.arrow.style.setProperty('--jq-tooltip-time', leaveMs + 'ms');
        runtime.tooltip.style.opacity = '0';
        runtime.arrow.style.opacity = '0';
        const revision = runtime.revision;
        const finish = () => {
            if (runtime.revision !== revision || runtime.active !== record) return;
            runtime.timer = null;
            runtime.tooltip.className = defaultClasses.tooltip;
            runtime.arrow.className = defaultClasses.arrow;
            delete runtime.arrow.dataset.placement;
            runtime.tooltip.hidden = true;
            runtime.arrow.hidden = true;
            runtime.active = null;
        };
        if (immediate || motion?.matches) finish(); else runtime.timer = window.setTimeout(finish, leaveMs + 20);
    }

    JquanUIComponents.tooltip = {
        name: 'jquanui-tooltip-lite',
        version: '1.3.4',
        requires: [],
        install(api) {
            api.addComponents?.([".jq-tooltip{transition:opacity var(--jq-tooltip-time,260ms) cubic-bezier(.2,.65,.3,1)}\n.jq-tooltip-arrow{width:0!important;height:0!important;padding:0!important;background:transparent!important;border:6px solid transparent;transform:none!important;transition:opacity var(--jq-tooltip-time,260ms) cubic-bezier(.2,.65,.3,1)}\n.jq-tooltip-arrow[data-placement=top]{border-top-color:currentColor}.jq-tooltip-arrow[data-placement=bottom]{border-bottom-color:currentColor}.jq-tooltip-arrow[data-placement=left]{border-left-color:currentColor}.jq-tooltip-arrow[data-placement=right]{border-right-color:currentColor}\n@media(prefers-reduced-motion:reduce){.jq-tooltip,.jq-tooltip-arrow{transition:none}}"]); 
            api.addBase?.('[jq-tooltip-ready][data-tips]:not([data-badge])::after{content:none!important}');
            api.addBehaviors({
                selector: '[data-tips]',
                setup(node) {
                    if (!node.isConnected) return;
                    runtime.owners.get(node)?.cleanup();
                    const record = { node, destroyed: false, hovered: false, focused: false, dismissed: false, described: null };
                    const ownedMarker = !node.hasAttribute('jq-tooltip-ready');
                    if (ownedMarker) node.setAttribute('jq-tooltip-ready', '');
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
                        if (ownedMarker) node.removeAttribute('jq-tooltip-ready');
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
