'use strict';
const assert = require('node:assert/strict');

module.exports = async function checkTabsMotion({ command, evaluate, baseline = false }) {
    const setMotion = value => command('Emulation.setEmulatedMedia', {
        features: [
            { name: 'prefers-color-scheme', value: 'light' },
            { name: 'prefers-reduced-motion', value }
        ]
    });
    await setMotion('reduce');
    try {
        await evaluate('(' + (async () => {
            const api = await JquanUI.import('tabs');
            const mount = (mode, duration) => {
                const root = document.createElement('div');
                root.innerHTML = '<div jq-tab-list><button jq-tab>First</button><button jq-tab>Second</button></div>' +
                    '<div jq-tab-content><section jq-tab-panel>One</section><section jq-tab-panel>Two</section></div>';
                document.body.append(root);
                const tabs = [...root.querySelectorAll('[jq-tab]')];
                const list = root.querySelector('[jq-tab-list]');
                const scrolls = [];
                const scrollTo = list.scrollTo.bind(list);
                list.scrollTo = options => { scrolls.push(options.behavior); scrollTo(options); };
                const callbacks = [], events = [];
                root.addEventListener('jquan:tabs:change', e => events.push(e.detail.index));
                const handle = api.mount(root, { mode, duration, onChange: index => callbacks.push(index) });
                callbacks.length = events.length = scrolls.length = 0;
                return { root, tabs, handle, callbacks, events, scrolls, key(key) {
                    tabs[handle.state().currentIndex].dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, key }));
                } };
            };
            window.motionTabs = { slide: mount('slide', 1200), fade: mount('fade', 1200) };
            await JquanUI.compile([...document.querySelectorAll('[jq-tab],[jq-tab-panel]')].map(el => el.className).join(' '));
        }).toString() + ')()');
        const initial = await evaluate('(' + (() => {
            const { slide, fade } = motionTabs;
            const track = slide.root.querySelector('.jq-tab-track');
            slide.tabs[0].focus();
            slide.key('ArrowRight');
            const focused = document.activeElement === slide.tabs[1];
            fade.key('ArrowRight');
            const panel = fade.root.querySelector('[jq-tab-panel][data-state=active]');
            return {
                preference: matchMedia('(prefers-reduced-motion: reduce)').matches,
                immediate: focused && slide.callbacks.join() === '1' && slide.events.join() === '1' &&
                    fade.callbacks.join() === '1' && fade.events.join() === '1',
                track: track.style.transition === 'none' &&
                    new DOMMatrixReadOnly(getComputedStyle(track).transform).m41 === -track.getBoundingClientRect().width,
                scroll: slide.scrolls.at(-1) === 'instant' && fade.scrolls.at(-1) === 'instant',
                css: panel.getAnimations().length === 0 && getComputedStyle(fade.tabs[1]).transitionProperty === 'none'
            };
        }).toString() + ')()');
        if (baseline) {
            assert.equal(initial.immediate, false);
            assert.equal(initial.track, false);
            return initial;
        }
        assert(Object.values(initial).every(Boolean), JSON.stringify(initial));

        await setMotion('no-preference');
        const normal = await evaluate('(' + (() => {
            const { slide, fade } = motionTabs;
            slide.tabs[1].focus();
            slide.key('ArrowLeft');
            fade.key('ArrowLeft');
            const track = slide.root.querySelector('.jq-tab-track');
            const panel = fade.root.querySelector('[jq-tab-panel][data-state=active]');
            const slideEffect = track.getAnimations()[0];
            const fadeEffect = panel.getAnimations()[0];
            for (const effect of [slideEffect, fadeEffect]) if (effect) { effect.pause(); effect.currentTime = 150; }
            return !matchMedia('(prefers-reduced-motion: reduce)').matches &&
                slideEffect?.effect.getTiming().duration === 1200 &&
                fadeEffect?.effect.getTiming().duration === 1200 &&
                fadeEffect.effect.getKeyframes().every(frame => 'opacity' in frame && !('transform' in frame)) &&
                document.activeElement === fade.tabs[0] &&
                slide.scrolls.at(-1) === 'smooth' && slide.callbacks.join() === '1' && fade.callbacks.join() === '1';
        }).toString() + ')()');
        assert(normal, 'Normal motion and deferred completion must resume');

        await setMotion('reduce');
        const switched = await evaluate('(' + (async () => {
            const { slide, fade } = motionTabs;
            // Give MediaQueryList change handlers a rendering opportunity.
            for (let i = 0; i < 15 && (slide.callbacks.length < 2 || fade.callbacks.length < 2); i++) {
                await new Promise(resolve => requestAnimationFrame(resolve));
            }
            return slide.callbacks.join() === '1,0' && slide.events.join() === '1,0' &&
                fade.callbacks.join() === '1,0' && fade.events.join() === '1,0' &&
                slide.root.querySelector('.jq-tab-track').style.transition === 'none' &&
                slide.scrolls.at(-1) === 'instant' && document.activeElement === fade.tabs[0];
        }).toString() + ')()');
        assert(switched, 'Enabling reduced motion must finish the active slide and fade once');

        await setMotion('no-preference');
        const interrupted = await evaluate('(' + (async () => {
            const { slide, fade } = motionTabs;
            const track = slide.root.querySelector('.jq-tab-track');
            slide.key('ArrowRight');
            const first = track.getAnimations()[0];
            first.pause(); first.currentTime = 280;
            const read = () => new DOMMatrixReadOnly(getComputedStyle(track).transform).m41;
            const from = read();
            slide.key('ArrowLeft');
            const second = track.getAnimations()[0];
            second.pause(); second.currentTime = 0;
            const noJump = first.playState === 'idle' && Math.abs(from - read()) < .5 && document.activeElement === slide.tabs[0];
            fade.key('ArrowRight');
            const oldFade = fade.root.querySelector('[jq-tab-panel][data-state=active]').getAnimations()[0];
            fade.key('ArrowLeft');
            const active = fade.root.querySelector('[jq-tab-panel][data-state=active]');
            const newFade = active.getAnimations()[0];
            const oneVisible = oldFade.playState === 'idle' && [...fade.root.querySelectorAll('[jq-tab-panel]')].filter(panel => !panel.hidden).length === 1;
            second.finish(); newFade.finish();
            await new Promise(resolve => requestAnimationFrame(resolve));
            return noJump && oneVisible && slide.callbacks.join() === '1,0,0' && slide.events.join() === '1,0,0' &&
                fade.callbacks.join() === '1,0,0' && fade.events.join() === '1,0,0' &&
                !slide.handle.state().animating && !fade.handle.state().animating;
        }).toString() + ')()');
        assert(interrupted, 'Rapid Tabs switching must be continuous and only report the completed target');
        await evaluate('motionTabs.fade.key("ArrowRight"); motionTabs.fade.handle.destroy()');
        await setMotion('reduce');
        const teardown = await evaluate('(' + (async () => {
            const { slide, fade } = motionTabs;
            const before = fade.scrolls.length;
            await new Promise(resolve => setTimeout(resolve, 1250));
            return slide.callbacks.join() === '1,0,0' && slide.events.join() === '1,0,0' &&
                fade.callbacks.join() === '1,0,0' && fade.events.join() === '1,0,0' &&
                fade.scrolls.length === before && fade.handle.state() === null;
        }).toString() + ')()');
        assert(teardown, 'Completion timers and preference listeners must be cleared on teardown');
        return { ...initial, normal, switched, interrupted, teardown };
    } finally {
        await evaluate('if (window.motionTabs) { for (const {root, handle} of Object.values(motionTabs)) { handle.destroy(); root.remove(); } delete window.motionTabs; }');
        await setMotion('no-preference');
    }
};

