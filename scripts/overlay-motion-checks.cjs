'use strict';
const assert = require('node:assert/strict');

module.exports = async function checkOverlayMotion({ command, evaluate, baseline = false }) {
    const preference = value => command('Emulation.setEmulatedMedia', { features: [
        { name: 'prefers-color-scheme', value: 'light' },
        { name: 'prefers-reduced-motion', value }
    ] });
    const run = fn => evaluate('(' + fn.toString() + ')()');
    try {
        await preference('reduce');
        await run(async () => {
            const [modal, drawer] = await JquanUI.import(['modal', 'drawer']);
            const trigger = document.createElement('button');
            document.body.append(trigger);
            const overlay = JquanUIComponents.overlayManagerApi;
            const open = kind => {
                const events = [];
                trigger.focus();
                const options = {
                    content: '<button data-modal-initial-focus>Focus target</button>',
                    onOpen: () => events.push('open'),
                    onClose: (_handle, reason) => events.push('close:' + reason),
                    onDestroy: (_handle, reason) => events.push('destroy:' + reason)
                };
                const handle = (kind === 'drawer' ? drawer : modal).open(options);
                return { handle, events, root: handle.element() };
            };
            const paint = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
            window.overlayMotion = { trigger, overlay, open, paint, fixture: null };
        });
        const initial = await run(async () => {
            const { trigger, overlay, open, paint } = overlayMotion;
            const fixture = overlayMotion.fixture = open('modal');
            const { handle, events, root } = fixture;
            const panel = root.querySelector('[data-modal-panel]');
            await JquanUI.compile(root.className + ' ' + panel.className);
            await paint();
            const instantCss = [root, panel].every(node => node.getAnimations().length === 0 &&
                (getComputedStyle(node).transitionProperty === 'none' || parseFloat(getComputedStyle(node).transitionDuration) === 0));
            const focusOpened = root.contains(document.activeElement) && events.join() === 'open';
            const allow = await handle.close('reduced');
            return {
                preference: matchMedia('(prefers-reduced-motion: reduce)').matches,
                instantCss, focusOpened,
                immediate: allow && handle.state().destroyed && !root.isConnected,
                focusRestored: document.activeElement === trigger && overlay.stack().length === 0,
                callbacks: events.join() === 'open,close:reduced,destroy:reduced'
            };
        });
        if (baseline) {
            assert.equal(initial.immediate, false);
            assert.equal(initial.instantCss, false);
            return initial;
        }
        assert(Object.values(initial).every(Boolean), JSON.stringify(initial));

        await preference('no-preference');
        const normal = await run(async () => {
            const { open, paint } = overlayMotion;
            const { handle, root } = overlayMotion.fixture = open('drawer');
            const panel = root.querySelector('[data-modal-panel]');
            const read = () => [getComputedStyle(root).opacity, getComputedStyle(panel).transform];
            const seek = (effects, time) => effects.forEach(effect => { effect.pause(); effect.currentTime = time; });
            const enter = root.getAnimations({ subtree: true });
            if (enter.length !== 2 || enter.some(effect => effect.effect.getTiming().duration !== 260)) return false;
            seek(enter, 65);
            await paint();
            const from = read();
            const accepted = await handle.close('drawer');
            const leave = root.getAnimations({ subtree: true });
            seek(leave, 0);
            if (!accepted || leave.length !== 2 || read().join() !== from.join()) return false;
            seek(leave, 199);
            return leave.every(effect => effect.effect.getTiming().duration === 200) && root.isConnected && handle.state().isClosing;
        });
        assert(normal, 'Normal motion should defer Drawer teardown');

        await preference('reduce');
        const switched = await run(async () => {
            const { trigger, overlay, fixture: { handle, root, events } } = overlayMotion;
            for (let i = 0; i < 30 && !handle.state().destroyed; i++) {
                await new Promise(resolve => requestAnimationFrame(resolve));
            }
            return handle.state().destroyed && !root.isConnected && document.activeElement === trigger &&
                overlay.stack().length === 0 && events.join() === 'open,close:drawer,destroy:drawer';
        });
        assert(switched, 'Turning on reduced motion should complete pending Drawer teardown once');

        const veto = await run(async () => {
            const { open, paint } = overlayMotion;
            const { handle, root, events } = overlayMotion.fixture = open('drawer');
            await paint();
            handle.update({ beforeClose: async () => false });
            const kept = !await handle.close('veto') && root.isConnected && events.join() === 'open';
            handle.destroy();
            return kept && events.join() === 'open,close:destroy,destroy:destroy';
        });
        assert(veto, 'Close guards and explicit destroy should work with reduced motion');
        await preference('no-preference');
        const completion = await run(async () => {
            const { open, paint, overlay } = overlayMotion;
            const { handle, root, events } = overlayMotion.fixture = open('modal');
            await paint();
            const accepted = await handle.close('sampled');
            const effects = root.getAnimations({ subtree: true });
            effects.forEach(effect => { effect.pause(); effect.currentTime = 199; });
            const held = root.isConnected && events.join() === 'open' && overlay.stack().length === 1;
            effects.forEach(effect => effect.finish());
            await paint();
            return accepted && effects.length === 2 && held && !root.isConnected &&
                overlay.stack().length === 0 && events.join() === 'open,close:sampled,destroy:sampled';
        });
        assert(completion, 'Modal must not remove its panel until the actual exit completes');
        return { ...initial, normal, switched, veto, completion };
    } finally {
        await evaluate('if (window.overlayMotion) { overlayMotion.fixture?.handle.destroy(); overlayMotion.trigger.remove(); delete window.overlayMotion; }');
        await preference('no-preference');
    }
};

