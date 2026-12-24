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
            const transitions = ['[jq-accordion-trigger]', '[jq-dropdown-menu]', '[jq-popover-panel]']
                .map((selector, index) => {
                    const style = getComputedStyle(host.querySelector(selector), index === 0 ? '::after' : null);
                    return style.transitionProperty !== 'none' &&
                        style.transitionDuration.split(',').some(duration => parseFloat(duration) > 0);
                });
            return { preference: matchMedia('(prefers-reduced-motion: reduce)').matches, transitions };
        });
        const normal = await sample();
        if (!baseline) {
            const measured = await run(async () => {
                const host = window.disclosureMotionHost;
                const accordion = host.querySelector("[jq-accordion-trigger]");
                const panel = host.querySelector("[jq-accordion-panel]");
                const trigger = host.querySelector("[jq-dropdown-trigger]");
                const menu = host.querySelector("[jq-dropdown-menu]");
                const openHeight = panel.getBoundingClientRect().height;
                accordion.click();
                const [collapse] = panel.getAnimations();
                const closeTime = collapse?.effect.getTiming().duration;
                const oneTrack = panel.getAnimations().length === 1 && collapse.effect.getKeyframes().every(f => "height" in f && !("opacity" in f));
                const aria = panel.inert && accordion.getAttribute("aria-expanded") === "false";
                if (collapse) { collapse.pause(); collapse.currentTime = 120; }
                const mid = panel.getBoundingClientRect().height;
                const staysOpaque = getComputedStyle(panel).opacity === "1";
                panel.getAnimations().forEach(a => a.finish());
                await Promise.resolve();
                await Promise.resolve();
                const end = panel.getBoundingClientRect().height;
                const zeroLayout = panel.hidden && getComputedStyle(panel).display === "none" && end === 0;
                accordion.click();
                const [expansion] = panel.getAnimations();
                const opening = !panel.hidden && expansion?.effect.getKeyframes().every(f => "height" in f);
                const openTime = expansion?.effect.getTiming().duration;
                getComputedStyle(menu).clipPath;
                trigger.click();
                const open = getComputedStyle(menu);
                const position = [menu.style.left, menu.style.top].join(",");
                const reveal = menu.getAnimations().find(a => a.transitionProperty === "clip-path");
                const duration = reveal?.effect.getTiming().duration;
                const noTranslate = open.transform === "none" && !/all|transform|translate|top|left/.test(open.transitionProperty);
                menu.getAnimations().forEach(a => a.finish());
                trigger.click();
                getComputedStyle(menu).clipPath;
                const leaving = menu.getAnimations().find(a => a.transitionProperty === "clip-path");
                const stable = menu.inert && position === [menu.style.left, menu.style.top].join(",");
                trigger.click();
                const reopened = !menu.inert && position === [menu.style.left, menu.style.top].join(",");
                trigger.click();
                const input = document.createElement("input");
                panel.firstElementChild.append(input); input.value = "keep";
                panel.getAnimations().forEach(a => a.finish());
                accordion.click();
                const [reversing] = panel.getAnimations();
                reversing.pause(); reversing.currentTime = 140;
                const reversalHeight = panel.getBoundingClientRect().height;
                accordion.click();
                const [resume] = panel.getAnimations();
                resume.pause(); resume.currentTime = 0;
                const continuous = Math.abs(panel.getBoundingClientRect().height - reversalHeight) < 0.1;
                resume.finish();
                await Promise.resolve(); await Promise.resolve();
                const keepsInput = !panel.hidden && input.isConnected && input.value === "keep";
                const second = document.createElement("section");
                second.setAttribute("jq-accordion","");
                second.setAttribute("data-duration","0");
                second.innerHTML = "<article jq-accordion-item><button jq-accordion-trigger>Question</button><div jq-accordion-panel><p>Answer</p></div></article>";
                host.append(second);
                const result = JquanUIComponents.accordionApi.mount(second);
                const secondPanel = second.querySelector("[jq-accordion-panel]");
                result.close(0);
                const zeroInstant = secondPanel.hidden && secondPanel.getBoundingClientRect().height === 0 && secondPanel.getAnimations().length === 0;
                result.destroy();
                return { oneTrack, staysOpaque, continuous, zeroLayout, opening, keepsInput, zeroInstant, slower: closeTime === 330 && openTime === 260, intermediate: mid > end && mid < openHeight, aria, noTranslate, expand: duration === 240, collapse: leaving?.effect.getTiming().duration === 200, stable, reopened };
            });
            assert(Object.values(measured).every(Boolean), JSON.stringify(measured));
            console.log("[JquanUI] accordion layout", JSON.stringify(measured));
        }
        await setMotion('reduce');
        const reduced = await sample();
        const state = await evaluate("((" + ((enforceHidden) => {
            const host = window.disclosureMotionHost;
            const accordion = host.querySelector('[jq-accordion-trigger]');
            accordion.click();
            const accordionClosed = accordion.getAttribute('aria-expanded') === 'false' &&
                host.querySelector('[jq-accordion-panel]').inert && (!enforceHidden || host.querySelector('[jq-accordion-panel]').hidden);
            const toggle = name => {
                const trigger = host.querySelector('[jq-' + name + '-trigger]');
                trigger.click();
                const opened = trigger.getAttribute('aria-expanded') === 'true';
                trigger.click();
                return opened && trigger.getAttribute('aria-expanded') === 'false';
            };
            return { accordionClosed, dropdown: toggle('dropdown'), popover: toggle('popover') };
        }).toString() + ')(' + !baseline + '))');
        await setMotion('no-preference');
        await run(() => {
            const host = window.disclosureMotionHost;
            for (const node of host.querySelectorAll('[jq-accordion-panel],[jq-accordion-trigger],[jq-dropdown-menu],[jq-popover-panel]')) {
                node.style.setProperty('--motion-probe', '1');
            }
        });
        const restored = await sample();
        assert.deepEqual(normal, { preference: false, transitions: [true, true, true] });
        assert.deepEqual(restored, normal, JSON.stringify({ normal, reduced, restored }));
        assert.deepEqual(state, { accordionClosed: true, dropdown: true, popover: true });
        assert.deepEqual(reduced, { preference: true, transitions: Array(3).fill(baseline) });
        return { normal, reduced, restored, state };
    } finally {
        await evaluate('window.disclosureMotionHost?.remove(); delete window.disclosureMotionHost;');
        await command('Emulation.setEmulatedMedia', { features: [] });
    }
};

