'use strict';

module.exports = async function checkFormErrorMotion({ command, evaluate }) {
    const setMotion = value => command('Emulation.setEmulatedMedia', {
        features: [{ name: 'prefers-reduced-motion', value }]
    });
    const run = options => evaluate('(' + (async (options) => {
        const validator = await JquanUI.import('formValidator', { install: false });
        const modal = await JquanUI.import('modal', { install: false });
        const form = document.createElement('form');
        form.innerHTML = '<input name="value">';
        document.body.append(form);
        const settings = {
            validateOnBlur: false,
            ...options,
            schema: { value: [{ validator: () => false }] }
        };
        const standalone = validator.mount(form, settings);
        const overlay = modal.open({ type: 'form', form: { schema: [{ name: 'value' }], validator: settings } });
        const collect = async form => {
            const field = form.elements.namedItem('value');
            const scroll = [], focus = [];
            field.scrollIntoView = opts => scroll.push(opts.behavior);
            field.focus = opts => focus.push(opts?.preventScroll);
            form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
            await new Promise(resolve => setTimeout(resolve, 0));
            return { scroll, focus };
        };
        try {
            await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
            return {
                preference: matchMedia('(prefers-reduced-motion: reduce)').matches,
                standalone: await collect(form),
                modal: await collect(overlay.element().querySelector('form'))
            };
        } finally {
            standalone.destroy();
            overlay.destroy();
            form.remove();
        }
    }).toString() + ')(' + JSON.stringify(options) + ')');
    try {
        await setMotion('no-preference');
        const normal = await run({});
        await setMotion('reduce');
        const reduced = await run({});
        const noScroll = await run({ scrollToError: false });
        const noFocus = await run({ focusOnError: false });
        await setMotion('no-preference');
        const restored = await run({});
        return { normal, reduced, noScroll, noFocus, restored };
    } finally {
        await command('Emulation.setEmulatedMedia', { features: [] });
    }
};

