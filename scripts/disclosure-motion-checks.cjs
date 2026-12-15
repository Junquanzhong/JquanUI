'use strict';
const assert = require('node:assert/strict');

module.exports = async function checkDisclosureMotion({ command, evaluate, baseline = false }) {
    const setMotion = value => command('Emulation.setEmulatedMedia', {
        features: [{ name: 'prefers-reduced-motion', value }]
    });
    const run = fn => evaluate('(' + fn.toString() + ')()');
    try {
        await setMotion('no-preference');
        await run(async () => {
            await JquanUI.import(['accordion', 'dropdown', 'popover']);
            const host = document.createElement('div');
            host.innerHTML = [
                '<section jq-accordion><article jq-accordion-item><button jq-accordion-trigger>Question</button><div jq-accordion-panel><p>Answer</p></div></article></section>',
                '<div jq-dropdown><button jq-dropdown-trigger>Actions</button><div jq-dropdown-menu><button jq-dropdown-item>Save</button></div></div>',
                '<div jq-popover><button jq-popover-trigger>Help</button><section jq-popover-panel>Details</section></div>'
            ].join('');
            document.body.append(host);
            window.disclosureMotionHost = host;
            JquanUI.enhance(host);
            await JquanUI.compile([...host.querySelectorAll('[class]')].map(node => node.className).join(' '));
        });
        const sample = () => run(async () => {
            await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
            const host = window.disclosureMotionHost;
            const transitions = ['[jq-accordion-panel]', '[jq-accordion-trigger]', '[jq-dropdown-menu]', '[jq-popover-panel]']
                .map((selector, index) => {
                    const style = getComputedStyle(host.querySelector(selector), index === 1 ? '::after' : null);
                    return style.transitionProperty !== 'none' &&
                        style.transitionDuration.split(',').some(duration => parseFloat(duration) > 0);
                });
            return { preference: matchMedia('(prefers-reduced-motion: reduce)').matches, transitions };
        });
        const normal = await sample();
        await setMotion('reduce');
        const reduced = await sample();
        const state = await run(() => {
            const host = window.disclosureMotionHost;
            const accordion = host.querySelector('[jq-accordion-trigger]');
            accordion.click();
            const accordionClosed = accordion.getAttribute('aria-expanded') === 'false' &&
                host.querySelector('[jq-accordion-panel]').inert;
            const toggle = name => {
                const trigger = host.querySelector('[jq-' + name + '-trigger]');
                trigger.click();
                const opened = trigger.getAttribute('aria-expanded') === 'true';
                trigger.click();
                return opened && trigger.getAttribute('aria-expanded') === 'false';
            };
            return { accordionClosed, dropdown: toggle('dropdown'), popover: toggle('popover') };
        });
        await setMotion('no-preference');
        await run(() => {
            const host = window.disclosureMotionHost;
            for (const node of host.querySelectorAll('[jq-accordion-panel],[jq-accordion-trigger],[jq-dropdown-menu],[jq-popover-panel]')) {
                node.style.setProperty('--motion-probe', '1');
            }
        });
        const restored = await sample();
        assert.deepEqual(normal, { preference: false, transitions: [true, true, true, true] });
        assert.deepEqual(restored, normal, JSON.stringify({ normal, reduced, restored }));
        assert.deepEqual(state, { accordionClosed: true, dropdown: true, popover: true });
        assert.deepEqual(reduced, { preference: true, transitions: Array(4).fill(baseline) });
        return { normal, reduced, restored, state };
    } finally {
        await evaluate('window.disclosureMotionHost?.remove(); delete window.disclosureMotionHost;');
        await command('Emulation.setEmulatedMedia', { features: [] });
    }
};

