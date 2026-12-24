(function (global) {
    const styleOptions = (window.JquanUI?.config || window.JQUAN_CONFIG || {}).componentPresets;
    const semanticStyle = (styleOptions?.overlay ?? styleOptions?.ui) === 'semantic';
    const JquanUIComponents = global.JquanUIComponents || (global.JquanUIComponents = {});

    const runtime = {
        config: {
            placement: 'bottom-right',
            maxCount: 5,
            duration: 4500,
            gap: 12,
            offset: 16
        },
        containers: new Map(),
        items: new Map(),
        seed: 0
    };

    const defaultClasses = {
        container: `jq-toast-container ${"fixed flex flex-col pointer-events-none"} z-[2147483600]`,
        containerStart: 'items-start',
        containerCenter: 'items-center',
        containerEnd: 'items-end',
        toast: `jq-toast ${(semanticStyle ? "pointer-events-auto border border-border bg-surface text-text shadow-2xl" : "pointer-events-auto border border-slate-200 bg-white text-slate-900 shadow-2xl")} grid grid-cols-[auto_minmax(0,1fr)_auto] gap-3 items-start min-w-70 max-w-[min(92vw,420px)] p-3.5 ${"rounded-2xl"}`,
        icon: `${"inline-flex items-center justify-center rounded-full text-[11px] font-bold"} w-6 h-6`,
        body: "grid gap-1 min-w-0 flex-1",
        title: "text-sm font-semibold leading-5 break-words",
        description: (semanticStyle ? "text-[13px] leading-5 text-text-muted break-words" : "text-[13px] leading-5 text-slate-500 break-words"),
        action: (semanticStyle ? "mt-1 border-0 bg-transparent p-0 text-left text-[13px] font-semibold text-accent cursor-pointer" : "mt-1 border-0 bg-transparent p-0 text-left text-[13px] font-semibold text-blue-600 cursor-pointer"),
        close: (semanticStyle ? "border-0 bg-transparent p-0 w-5 h-5 leading-5 text-sm text-text-muted cursor-pointer" : "border-0 bg-transparent p-0 w-5 h-5 leading-5 text-sm text-slate-500 cursor-pointer")
    };

    const toneMap = {
        info: { iconClass: (semanticStyle ? "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200" : "bg-blue-100 text-blue-700"), icon: "i" },
        success: { iconClass: (semanticStyle ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200" : "bg-green-100 text-green-700"), icon: "ok" },
        warning: { iconClass: (semanticStyle ? "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-200" : "bg-amber-100 text-amber-700"), icon: "!" },
        error: { iconClass: (semanticStyle ? "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200" : "bg-red-100 text-red-700"), icon: "x" },
        loading: { iconClass: (semanticStyle ? "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200" : "bg-blue-100 text-blue-700"), icon: "..." }
    };

    function nextId() {
        runtime.seed += 1;
        return `jq-toast-${runtime.seed}`;
    }

    function normalizeOptions(input, typeFallback) {
        if (typeof input === 'string') {
            return { title: input, type: typeFallback || 'info' };
        }
        return Object.assign({ type: typeFallback || 'info' }, input || {});
    }

    function mergeClasses() {
        return Array.from(arguments).flatMap(value => String(value || '').split(/\s+/).filter(Boolean)).join(' ');
    }

    function getPlacementStyle(container, placement, offset) {
        container.style.top = '';
        container.style.right = '';
        container.style.bottom = '';
        container.style.left = '';
        container.style.transform = '';
        if (placement === 'top-left') {
            container.style.top = `${offset}px`; container.style.left = `${offset}px`;
        } else if (placement === 'top-center') {
            container.style.top = `${offset}px`; container.style.left = '50%'; container.style.transform = 'translateX(-50%)';
        } else if (placement === 'top-right') {
            container.style.top = `${offset}px`; container.style.right = `${offset}px`;
        } else if (placement === 'bottom-left') {
            container.style.bottom = `${offset}px`; container.style.left = `${offset}px`;
        } else if (placement === 'bottom-center') {
            container.style.bottom = `${offset}px`; container.style.left = '50%'; container.style.transform = 'translateX(-50%)';
        } else {
            container.style.bottom = `${offset}px`; container.style.right = `${offset}px`;
        }
    }

    function ensureContainer(placement) {
        let container = runtime.containers.get(placement);
        if (container && document.body.contains(container)) return container;
        container = document.createElement('div');
        const alignClass = placement.includes('center') ? defaultClasses.containerCenter : placement.endsWith('left') ? defaultClasses.containerStart : defaultClasses.containerEnd;
        container.className = mergeClasses(defaultClasses.container, alignClass);
        container.setAttribute('data-toast-placement', placement);
        getPlacementStyle(container, placement, runtime.config.offset);
        document.body.appendChild(container);
        runtime.containers.set(placement, container);
        return container;
    }

    function buildToastElement(id, options) {
        const tone = toneMap[options.type] || toneMap.info;
        const el = document.createElement('div');
        el.className = defaultClasses.toast;
        el.setAttribute('data-toast-id', id);
        el.setAttribute('data-toast-type', options.type);
        el.setAttribute('role', options.type === 'error' || options.type === 'warning' ? 'alert' : 'status');
        el.setAttribute('aria-live', options.type === 'loading' ? 'polite' : 'assertive');

        const icon = document.createElement('span');
        icon.setAttribute('aria-hidden', 'true');
        icon.className = mergeClasses(defaultClasses.icon, tone.iconClass);
        icon.textContent = tone.icon;

        const body = document.createElement('div');
        body.className = defaultClasses.body;

        const title = document.createElement('div');
        title.setAttribute('data-toast-title', 'true');
        title.className = defaultClasses.title;
        title.textContent = options.title || '';
        body.appendChild(title);

        if (options.description) {
            const desc = document.createElement('div');
            desc.setAttribute('data-toast-description', 'true');
            desc.className = defaultClasses.description;
            desc.textContent = options.description;
            body.appendChild(desc);
        }

        if (options.actionText) {
            const action = document.createElement('button');
            action.type = 'button';
            action.setAttribute('data-toast-action', 'true');
            action.className = defaultClasses.action;
            action.textContent = options.actionText;
            action.addEventListener('click', event => {
                event.stopPropagation();
                if (typeof options.onAction === 'function') options.onAction();
                if (options.closeOnAction !== false) closeToast(id);
            });
            body.appendChild(action);
        }

        const close = document.createElement('button');
        close.type = 'button';
        close.setAttribute('aria-label', 'Close toast');
        close.className = defaultClasses.close;
        close.textContent = 'x';
        close.addEventListener('click', event => {
            event.stopPropagation();
            closeToast(id);
        });

        el.appendChild(icon);
        el.appendChild(body);
        el.appendChild(close);
        return el;
    }

    const stackAnimations = new WeakMap();
    const motionPreference = () => global.matchMedia?.('(prefers-reduced-motion: reduce)');

    function mutateStack(container, change) {
        if (!container || motionPreference()?.matches) { change(); return; }
        const before = Array.from(container.children, node => [node, node.getBoundingClientRect().top]);
        for (const [node] of before) stackAnimations.get(node)?.cancel();
        change();
        // Read all destination positions before starting the compositor animations.
        const moved = before.filter(([node]) => node.parentElement === container)
            .map(([node, top]) => [node, top - node.getBoundingClientRect().top]);
        for (const [node, dy] of moved) {
            if (Math.abs(dy) < .5 || typeof node.animate !== 'function') continue;
            stackAnimations.set(node, node.animate([{ translate: '0 ' + dy + 'px' }, { translate: '0 0' }], {
                duration: 210, easing: 'cubic-bezier(.2,.7,.2,1)'
            }));
        }
    }

    function enter(item) {
        if (motionPreference()?.matches || typeof item.element.animate !== 'function') return;
        item.enter = item.element.animate([
            { opacity: 0, transform: 'translateY(' + item.offset + 'px)' },
            { opacity: 1, transform: 'translateY(0)' }
        ], { duration: 220, easing: 'cubic-bezier(.2,.7,.2,1)' });
    }
    function enforceMaxCount(placement) {
        const list = Array.from(runtime.items.values()).filter(item => !item.closing && item.options.placement === placement);
        if (list.length < runtime.config.maxCount) return;
        const candidate = list.find(item => item.options.type !== 'loading') || list[0];
        if (candidate) closeToast(candidate.id);
    }

    function showToast(input, typeFallback) {
        const options = Object.assign({}, runtime.config, normalizeOptions(input, typeFallback));
        const id = options.id || nextId();
        const placement = options.placement = options.placement || runtime.config.placement;

        if (runtime.items.has(id)) {
            updateToast(id, options);
            return createHandle(id);
        }

        const container = ensureContainer(placement);
        enforceMaxCount(placement);
        const element = buildToastElement(id, options);
        const item = { id, element, options, timer: null, offset: placement.startsWith('bottom') ? 8 : -8 };
        element.style.setProperty('--jq-notice-gap', runtime.config.gap + 'px');
        mutateStack(container, () => {
            if (container.lastElementChild) element.style.marginTop = element.style.getPropertyValue('--jq-notice-gap');
            container.appendChild(element);
        });
        enter(item);

        let timer = null;
        if (options.autoClose !== false && options.type !== 'loading' && options.duration > 0) {
            timer = window.setTimeout(() => closeToast(id), options.duration);
        }

        item.timer = timer;
        runtime.items.set(id, item);
        return createHandle(id);
    }

    function createHandle(id) {
        return { id, close: () => closeToast(id), update: next => updateToast(id, next) };
    }

    function updateToast(id, next) {
        const item = runtime.items.get(id);
        if (!item || item.closing) return null;
        const options = Object.assign({}, item.options, normalizeOptions(next, item.options.type));
        item.options = options;

        const title = item.element.querySelector('[data-toast-title]');
        if (title) title.textContent = options.title || '';

        let desc = item.element.querySelector('[data-toast-description]');
        if (options.description) {
            if (!desc) {
                desc = document.createElement('div');
                desc.setAttribute('data-toast-description', 'true');
                desc.className = defaultClasses.description;
                item.element.querySelector('[data-toast-title]').after(desc);
            }
            desc.textContent = options.description;
        } else if (desc) {
            desc.remove();
        }

        const tone = toneMap[options.type] || toneMap.info;
        const icon = item.element.firstElementChild;
        if (icon) {
            icon.className = mergeClasses(defaultClasses.icon, tone.iconClass);
            icon.textContent = tone.icon;
        }

        item.element.setAttribute('data-toast-type', options.type);
        item.element.setAttribute('role', options.type === 'error' || options.type === 'warning' ? 'alert' : 'status');
        item.element.setAttribute('aria-live', options.type === 'loading' ? 'polite' : 'assertive');

        if (item.timer) {
            clearTimeout(item.timer);
            item.timer = null;
        }
        if (options.autoClose !== false && options.type !== 'loading' && options.duration > 0) {
            item.timer = window.setTimeout(() => closeToast(id), options.duration);
        }
        return createHandle(id);
    }

    function closeToast(id) {
        const item = runtime.items.get(id);
        if (!item || item.closing) return false;
        item.closing = true;
        if (item.timer != null) global.clearTimeout(item.timer);
        const { element } = item;
        const container = element.parentElement;
        const preference = motionPreference();
        const finish = () => {
            if (runtime.items.get(id) !== item) return;
            preference?.removeEventListener?.('change', onPreference);
            runtime.items.delete(id);
            mutateStack(container, () => {
                element.remove();
                if (container?.firstElementChild) container.firstElementChild.style.marginTop = '0';
            });
            item.leave?.cancel();
            if (typeof item.options.onClose === 'function') item.options.onClose();
        };
        const onPreference = event => { if (event.matches) finish(); };
        const canAnimate = !preference?.matches && typeof element.animate === 'function' && element.isConnected;
        const from = canAnimate ? { opacity: getComputedStyle(element).opacity, transform: getComputedStyle(element).transform } : null;
        item.enter?.cancel();
        element.inert = true;
        element.setAttribute('aria-hidden', 'true');
        if (!canAnimate) finish();
        else {
            item.leave = element.animate([from, { opacity: 0, transform: 'translateY(' + item.offset + 'px)' }], {
                duration: 180, easing: 'cubic-bezier(.4,0,.8,1)', fill: 'both'
            });
            preference?.addEventListener?.('change', onPreference);
            item.leave.finished.then(finish, finish);
        }
        return true;
    }

    function closeAll(placement) {
        Array.from(runtime.items.values()).forEach(item => {
            if (!placement || item.options.placement === placement) closeToast(item.id);
        });
    }

    function config(nextConfig = {}) {
        runtime.config = Object.assign({}, runtime.config, nextConfig);
        return Object.assign({}, runtime.config);
    }

    function promise(promiseLike, states = {}) {
        const handle = showToast(Object.assign({}, states.loading || {}, { type: 'loading' }), 'loading');
        return promiseLike.then(result => {
            handle.update(Object.assign({}, states.success || { title: 'Completed' }, { type: 'success' }));
            return result;
        }).catch(error => {
            handle.update(Object.assign({}, states.error || { title: 'Failed' }, { type: 'error' }));
            throw error;
        });
    }

    const toastApi = {
        show(options) { return showToast(options); },
        info(options) { return showToast(options, 'info'); },
        success(options) { return showToast(options, 'success'); },
        warning(options) { return showToast(options, 'warning'); },
        error(options) { return showToast(options, 'error'); },
        loading(options) { return showToast(Object.assign({}, normalizeOptions(options, 'loading'), { autoClose: false }), 'loading'); },
        update(id, options) { return updateToast(id, options); },
        close(id) { return closeToast(id); },
        closeAll(placement) { return closeAll(placement); },
        config(nextConfig) { return config(nextConfig); },
        promise(promiseLike, states) { return promise(promiseLike, states); }
    };

    JquanUIComponents.toastApi = toastApi;

    JquanUIComponents.toast = {
        name: 'jquanui-toast',
        version: '1.2.1',
        requires: [],
        install() {}
    };
})(window);
