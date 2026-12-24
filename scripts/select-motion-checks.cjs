'use strict';
const assert = require('node:assert/strict');

module.exports = async function checkSelectMotion({ command, evaluate }, { baseline = false } = {}) {
    const setMotion = value => command('Emulation.setEmulatedMedia', {
        features: [{ name: 'prefers-reduced-motion', value }]
    });
    const key = async (key, code) => {
        for (const type of ['keyDown', 'keyUp']) await command('Input.dispatchKeyEvent', { type, key, code: key, windowsVirtualKeyCode: code });
    };
    const transform = () => evaluate('new DOMMatrixReadOnly(getComputedStyle(selectMotionArrow).transform).a');
    const duration = () => evaluate('parseFloat(getComputedStyle(selectMotionArrow).transitionDuration)');
    try {
        await setMotion('no-preference');
        await evaluate('window.selectMotionTrigger = document.querySelector("#single + [jq-select-wrap] [jq-select-trigger]"); window.selectMotionArrow = selectMotionTrigger.querySelector("[jq-select-arrow]"); selectMotionTrigger.focus()');
        const normal = await duration();
        const fade = baseline ? null : await evaluate(`(() => {
            const handle = JquanUIComponents.selectApi.get("#single");
            handle.open();
            const list = document.getElementById(selectMotionTrigger.getAttribute("aria-controls"));
            const panel = list.closest("[jq-select-panel]");
            const animation = panel.getAnimations()[0];
            if (!animation) return null;
            animation.pause();
            animation.currentTime = 0;
            const start = panel.getBoundingClientRect().toJSON();
            const initialOpacity = Number(getComputedStyle(panel).opacity);
            animation.currentTime = 100;
            const sample = panel.getBoundingClientRect().toJSON();
            const opacityOnly = animation.effect.getKeyframes().every(frame => !('transform' in frame) && 'opacity' in frame);
            const focused = panel.contains(document.activeElement);
            const shown = Number(getComputedStyle(panel).opacity) > initialOpacity;
            handle.close();
            return { duration: animation.effect.getTiming().duration, opacityOnly, shown, stationary: JSON.stringify(start) === JSON.stringify(sample), focused,
                cancelled: animation.playState === 'idle' && panel.hidden && document.activeElement === selectMotionTrigger };
        })()`);
        if (!baseline) assert.deepEqual(fade, { duration: 150, opacityOnly: true, shown: true, stationary: true, focused: true, cancelled: true });
        await setMotion('reduce');
        const reduced = await duration();
        assert(await evaluate('matchMedia("(prefers-reduced-motion: reduce)").matches'));
        await key('ArrowDown', 40);
        const opened = await evaluate('selectMotionTrigger.getAttribute("aria-expanded") === "true" && JquanUIComponents.selectApi.get("#single").state().open && document.activeElement.matches("[jq-select-search]")');
        const reducedPanelAnimations = await evaluate('document.activeElement.closest("[jq-select-panel]").getAnimations().length');
        const openDirection = await transform();
        await key('Escape', 27);
        const closed = await evaluate('selectMotionTrigger.getAttribute("aria-expanded") === "false" && !JquanUIComponents.selectApi.get("#single").state().open && document.activeElement === selectMotionTrigger');
        const closedDirection = await transform();
        assert.equal(normal, 0.2);
        assert.equal(reduced, baseline ? 0.2 : 0);
        assert(opened && closed, 'Select keyboard and focus state must remain functional');
        const instantDirection = openDirection < -0.7 && closedDirection > 0.7;
        if (!baseline) {
            assert(instantDirection, 'Reduced motion should immediately show the correct arrow direction');
            assert.equal(reducedPanelAnimations, 0, 'Reduced motion must not animate the Select panel');
        }
        return { normal, reduced, opened, closed, ...(!baseline && { instantDirection, fade, reducedPanelAnimations }) };
    } finally {
        await command('Emulation.setEmulatedMedia', { features: [] });
    }
};

