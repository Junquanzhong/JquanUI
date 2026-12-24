(function (global) {
    const styleOptions = (window.JquanUI?.config || window.JQUAN_CONFIG || {}).componentPresets;
    const semanticStyle = (styleOptions?.overlay ?? styleOptions?.ui) === 'semantic';
    const JquanUIComponents = global.JquanUIComponents || (global.JquanUIComponents = {});

    const defaultConfig = {
        placement: 'top-center',
        maxCount: 5,
        duration: 3000,
        showClose: false,
        offset: 16,
        gap: 10
    };

    const runtime = {
        config: Object.assign({}, defaultConfig),
        containers: new Map(),
        instances: new Map(),
        seed: 0
    };

    const defaultClasses = {
        container: `jq-msg-container ${"fixed flex flex-col pointer-events-none"} z-[2147483640]`,
        containerStart: 'items-start',
        containerCenter: 'items-center',
        containerEnd: 'items-end',
        item: `jq-msg ${(semanticStyle ? "pointer-events-auto border border-border bg-surface text-text shadow-2xl" : "pointer-events-auto border border-slate-200 bg-white text-slate-900 shadow-2xl")} flex items-start gap-2.5 min-w-65 max-w-[min(92vw,420px)] px-3.5 py-3 ${"rounded-2xl"}`,
        icon: `${"inline-flex items-center justify-center rounded-full text-[11px] font-bold"} min-w-5 h-5 mt-0.5`,
        body: "grid gap-1 min-w-0 flex-1",
        content: "text-sm font-semibold leading-5 break-words",
        description: (semanticStyle ? "text-[13px] leading-5 text-text-muted break-words" : "text-[13px] leading-5 text-slate-500 break-words"),
        close: (semanticStyle ? "border-0 bg-transparent p-0 w-5 h-5 leading-5 text-sm text-text-muted cursor-pointer" : "border-0 bg-transparent p-0 w-5 h-5 leading-5 text-sm text-slate-500 cursor-pointer")
    };

    const typeToneMap = {
        info: (semanticStyle ? "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200" : "bg-blue-100 text-blue-700"),
        success: (semanticStyle ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200" : "bg-green-100 text-green-700"),
        warning: (semanticStyle ? "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-200" : "bg-amber-100 text-amber-700"),
        error: (semanticStyle ? "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200" : "bg-red-100 text-red-700"),
        loading: (semanticStyle ? "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200" : "bg-blue-100 text-blue-700")
    };

    const typeIconMap = {
        info: "i",
        success: "ok",
        warning: "!",
        error: "x",
        loading: "..."
    };

    function nextId() {
        runtime.seed += 1;
        return `jq-msg-${runtime.seed}`;
    }

    function normalizeOptions(input, typeFallback) {
        if (typeof input === 'string') return { content: input, type: typeFallback || 'info' };
        return Object.assign({ type: typeFallback || 'info' }, input || {});
    }

    function mergeClasses() {
        return Array.from(arguments).flatMap(value => String(value || '').split(/\s+/).filter(Boolean)).join(' ');
    }

    function ensureContainer(placement) {
        let container = runtime.containers.get(placement);
        if (container && document.body.contains(container)) return container;
        container = document.createElement('div');
        const alignClass = placement.includes('center') ? defaultClasses.containerCenter : placement.endsWith('left') ? defaultClasses.containerStart : defaultClasses.containerEnd;
        container.className = mergeClasses(defaultClasses.container, alignClass);
        container.setAttribute('data-msg-placement', placement);
        if (placement === 'top-left') {
            container.style.left = `${runtime.config.offset}px`;
            container.style.top = `${runtime.config.offset}px`;
        } else if (placement === 'top-right') {
            container.style.right = `${runtime.config.offset}px`;
            container.style.top = `${runtime.config.offset}px`;
        } else if (placement === 'bottom-left') {
            container.style.left = `${runtime.config.offset}px`;
            container.style.bottom = `${runtime.config.offset}px`;
        } else if (placement === 'bottom-right') {
            container.style.right = `${runtime.config.offset}px`;
            container.style.bottom = `${runtime.config.offset}px`;
        } else if (placement === 'bottom-center') {
            container.style.left = '50%';
            container.style.bottom = `${runtime.config.offset}px`;
            container.style.transform = 'translateX(-50%)';
        } else {
            container.style.left = '50%';
            container.style.top = `${runtime.config.offset}px`;
            container.style.transform = 'translateX(-50%)';
        }
        document.body.appendChild(container);
        runtime.containers.set(placement, container);
        return container;
    }

    function buildMessageElement(id, options) {
        const el = document.createElement('div');
        el.className = defaultClasses.item;
        el.setAttribute('data-msg-id', id);
        el.setAttribute('data-msg-type', options.type);
        el.setAttribute('role', options.type === 'error' || options.type === 'warning' ? 'alert' : 'status');
        el.setAttribute('aria-live', options.type === 'loading' ? 'polite' : 'assertive');

        const icon = document.createElement('span');
        icon.setAttribute('aria-hidden', 'true');
        icon.className = mergeClasses(defaultClasses.icon, typeToneMap[options.type] || typeToneMap.info);
        icon.textContent = typeIconMap[options.type] || typeIconMap.info;

        const body = document.createElement('div');
        body.className = defaultClasses.body;
        const content = document.createElement('div');
        content.setAttribute('data-msg-content', 'true');
        content.className = defaultClasses.content;
        content.textContent = options.content || '';
        body.appendChild(content);

        if (options.description) {
            const description = document.createElement('div');
            description.setAttribute('data-msg-description', 'true');
            description.className = defaultClasses.description;
            description.textContent = options.description;
            body.appendChild(description);
        }

        el.appendChild(icon);
        el.appendChild(body);

        if (options.showClose) {
            const close = document.createElement('button');
            close.type = 'button';
            close.setAttribute('aria-label', 'Close message');
            close.className = defaultClasses.close;
            close.textContent = 'x';
            close.addEventListener('click', event => {
                event.stopPropagation();
                closeMessage(id);
            });
            el.appendChild(close);
        }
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
    function enforceMaxCount(placement, maxCount) {
        const list = Array.from(runtime.instances.values()).filter(item => !item.closing && item.options.placement === placement);
        if (list.length < maxCount) return;
        const removable = list.find(item => item.options.type !== 'loading') || list[0];
        if (removable) closeMessage(removable.id);
    }

    function showMessage(input, typeFallback) {
        const incoming = normalizeOptions(input, typeFallback);
        const options = Object.assign({}, runtime.config, incoming);
        const id = incoming.id || nextId();
        const placement = options.placement = options.placement || runtime.config.placement;

        if (runtime.instances.has(id)) {
            updateMessage(id, options);
            return { id, close: () => closeMessage(id), update: next => updateMessage(id, next) };
        }

        const container = ensureContainer(placement);
        enforceMaxCount(placement, options.maxCount);
        const element = buildMessageElement(id, options);
        const item = { id, element, options, timer: null, offset: placement.startsWith('bottom') ? 8 : -8 };
        element.style.setProperty('--jq-notice-gap', options.gap + 'px');
        mutateStack(container, () => {
            if (container.lastElementChild) element.style.marginTop = element.style.getPropertyValue('--jq-notice-gap');
            container.appendChild(element);
        });
        enter(item);

        let timer = null;
        if (options.autoClose !== false && options.type !== 'loading' && options.duration > 0) {
            timer = window.setTimeout(() => closeMessage(id), options.duration);
        }

        item.timer = timer;
        runtime.instances.set(id, item);
        return { id, close: () => closeMessage(id), update: next => updateMessage(id, next) };
    }

    function updateMessage(id, next) {
        const instance = runtime.instances.get(id);
        if (!instance || instance.closing) return null;
        const nextOptions = Object.assign({}, instance.options, normalizeOptions(next, instance.options.type));
        instance.options = nextOptions;

        const content = instance.element.querySelector('[data-msg-content]');
        if (content) content.textContent = nextOptions.content || '';
        let description = instance.element.querySelector('[data-msg-description]');
        if (nextOptions.description) {
            if (!description) {
                description = document.createElement('div');
                description.setAttribute('data-msg-description', 'true');
                description.className = defaultClasses.description;
                instance.element.querySelector('[data-msg-content]').after(description);
            }
            description.textContent = nextOptions.description;
        } else if (description) {
            description.remove();
        }

        instance.element.setAttribute('data-msg-type', nextOptions.type);
        instance.element.setAttribute('role', nextOptions.type === 'error' || nextOptions.type === 'warning' ? 'alert' : 'status');
        instance.element.setAttribute('aria-live', nextOptions.type === 'loading' ? 'polite' : 'assertive');
        const icon = instance.element.firstElementChild;
        if (icon) {
            icon.className = mergeClasses(defaultClasses.icon, typeToneMap[nextOptions.type] || typeToneMap.info);
            icon.textContent = typeIconMap[nextOptions.type] || typeIconMap.info;
        }

        if (instance.timer) {
            clearTimeout(instance.timer);
            instance.timer = null;
        }
        if (nextOptions.autoClose !== false && nextOptions.type !== 'loading' && nextOptions.duration > 0) {
            instance.timer = window.setTimeout(() => closeMessage(id), nextOptions.duration);
        }
        return { id, close: () => closeMessage(id), update: payload => updateMessage(id, payload) };
    }

    function closeMessage(id) {
        const item = runtime.instances.get(id);
        if (!item || item.closing) return;
        item.closing = true;
        if (item.timer != null) global.clearTimeout(item.timer);
        const { element } = item;
        const container = element.parentElement;
        const preference = motionPreference();
        const finish = () => {
            if (runtime.instances.get(id) !== item) return;
            preference?.removeEventListener?.('change', onPreference);
            runtime.instances.delete(id);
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
    }

    function closeAll(placement) {
        Array.from(runtime.instances.values()).forEach(instance => {
            if (!placement || instance.options.placement === placement) closeMessage(instance.id);
        });
    }

    function configMessage(nextConfig) {
        runtime.config = Object.assign({}, runtime.config, nextConfig || {});
        return Object.assign({}, runtime.config);
    }

    function promiseMessage(promise, states) {
        const loading = showMessage(Object.assign({}, states.loading || {}, { type: 'loading' }), 'loading');
        return promise.then(result => {
            loading.update(Object.assign({}, states.success || { content: 'Completed' }, { type: 'success' }));
            return result;
        }).catch(error => {
            loading.update(Object.assign({}, states.error || { content: 'Failed' }, { type: 'error' }));
            throw error;
        });
    }

    const msgApi = {
        show(options) { return showMessage(options); },
        info(options) { return showMessage(options, 'info'); },
        success(options) { return showMessage(options, 'success'); },
        warning(options) { return showMessage(options, 'warning'); },
        error(options) { return showMessage(options, 'error'); },
        loading(options) { return showMessage(Object.assign({}, normalizeOptions(options, 'loading'), { autoClose: false }), 'loading'); },
        update(id, options) { return updateMessage(id, options); },
        close(id) { return closeMessage(id); },
        closeAll(placement) { return closeAll(placement); },
        config(options) { return configMessage(options); },
        promise(promise, states) { return promiseMessage(promise, states || {}); }
    };

    JquanUIComponents.msgApi = msgApi;

    JquanUIComponents.msg = {
        name: 'jquanui-msg',
        version: '1.2.1',
        requires: [],
        install() {}
    };
})(window);
