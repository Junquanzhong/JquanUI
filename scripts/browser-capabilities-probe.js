(async () => {
    function equal(actual, expected, name) {
        if (actual !== expected) throw new Error(name + ': expected ' + expected + ', got ' + actual);
    }
    const capabilities = JquanUI.capabilities;
    if (!capabilities) throw new Error('JquanUI.capabilities is missing');
    const staticChecks = {
        containerQueries: CSS.supports('container-type', 'inline-size'),
        anchorPosition: CSS.supports('anchor-name', '--jq-probe') && CSS.supports('position-area', 'top'),
        viewTransitions: typeof document.startViewTransition === 'function',
        property: typeof window.CSSPropertyRule === 'function',
        popover: typeof HTMLElement.prototype.showPopover === 'function',
        dialog: typeof HTMLDialogElement.prototype.showModal === 'function',
        inert: 'inert' in HTMLElement.prototype,
        lightDark: CSS.supports('color', 'light-dark(white, black)')
    };
    const queries = { reducedMotion: '(prefers-reduced-motion: reduce)', forcedColors: '(forced-colors: active)' };
    const keys = [...Object.keys(staticChecks), ...Object.keys(queries)];
    equal(Object.keys(capabilities).sort().join(), keys.sort().join(), 'public keys');
    equal(Object.isFrozen(capabilities), true, 'read-only API');
    equal(JquanUI.capabilities, capabilities, 'stable object');
    for (const [key, expected] of Object.entries(staticChecks)) equal(capabilities[key], expected, key);
    for (const [key, query] of Object.entries(queries)) equal(capabilities[key], matchMedia(query).matches, key);

    const originalMatchMedia = window.matchMedia;
    const originalSupports = CSS.supports;
    try {
        const active = new Map();
        window.matchMedia = query => ({ matches: active.has(query) });
        CSS.supports = () => { throw new Error('Static support should already be cached'); };
        for (const [key, query] of Object.entries(queries)) {
            equal(capabilities[key], false, key + ' initially off');
            active.set(query, true);
            equal(capabilities[key], true, key + ' live on');
            active.delete(query);
            equal(capabilities[key], false, key + ' live off');
        }
        equal(capabilities.containerQueries, staticChecks.containerQueries, 'cached CSS support');
        window.matchMedia = undefined;
        equal(capabilities.reducedMotion, false, 'missing matchMedia');
        equal(capabilities.forcedColors, false, 'missing matchMedia');
    } finally {
        window.matchMedia = originalMatchMedia;
        CSS.supports = originalSupports;
    }

    const frame = document.createElement('iframe');
    document.body.append(frame);
    try {
        const entry = document.querySelector('script[src]').src;
        const isolated = frame.contentWindow;
        const script = isolated.document.createElement('script');
        script.src = entry;
        await new Promise((resolve, reject) => {
            script.onload = resolve;
            script.onerror = reject;
            isolated.document.head.append(script);
        });
        isolated.CSS = undefined;
        isolated.CSSPropertyRule = undefined;
        isolated.document.startViewTransition = undefined;
        isolated.HTMLElement.prototype.showPopover = undefined;
        isolated.HTMLDialogElement.prototype.showModal = undefined;
        delete isolated.HTMLElement.prototype.inert;
        isolated.matchMedia = undefined;
        for (const key of keys) equal(isolated.JquanUI.capabilities[key], false, 'missing platform API ' + key);
    } finally {
        frame.remove();
    }
    const { default: ModernCssDoc } = await import('/content/modern-css.js');
    const demo = document.createElement('section');
    demo.innerHTML = ModernCssDoc.render();
    // The test targets native controls without loading the optional CDN highlighter.
    demo.querySelectorAll('pre').forEach(node => node.remove());
    document.body.append(demo);
    try {
        ModernCssDoc.mount(demo);
        const activate = name => demo.querySelector('[data-modern-action="' + name + '"]').click();
        if (capabilities.dialog) {
            activate('dialog-open');
            equal(demo.querySelector('dialog').open, true, 'documented dialog opens');
            activate('dialog-close');
            equal(demo.querySelector('dialog').open, false, 'documented dialog closes');
        }
        if (capabilities.popover) {
            const popover = demo.querySelector('#modern-popover');
            activate('popover-open');
            equal(popover.matches(':popover-open'), true, 'documented popover opens');
            activate('popover-open');
            equal(popover.matches(':popover-open'), false, 'documented popover closes');
        }
        if (capabilities.inert) {
            activate('inert');
            equal(demo.querySelector('#modern-inert-target').inert, true, 'documented inert control');
        }
    } finally {
        demo.remove();
    }
    return true;
})()

