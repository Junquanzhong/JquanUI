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
        await setMotion('reduce');
        const reduced = await duration();
        assert(await evaluate('matchMedia("(prefers-reduced-motion: reduce)").matches'));
        await key('ArrowDown', 40);
        const opened = await evaluate('selectMotionTrigger.getAttribute("aria-expanded") === "true" && JquanUIComponents.selectApi.get("#single").state().open && document.activeElement.matches("[jq-select-search]")');
        const openDirection = await transform();
        await key('Escape', 27);
        const closed = await evaluate('selectMotionTrigger.getAttribute("aria-expanded") === "false" && !JquanUIComponents.selectApi.get("#single").state().open && document.activeElement === selectMotionTrigger');
        const closedDirection = await transform();
        assert.equal(normal, 0.2);
        assert.equal(reduced, baseline ? 0.2 : 0);
        assert(opened && closed, 'Select keyboard and focus state must remain functional');
        const instantDirection = openDirection < -0.7 && closedDirection > 0.7;
        if (!baseline) assert(instantDirection, 'Reduced motion should immediately show the correct arrow direction');
        return { normal, reduced, opened, closed, ...(!baseline && { instantDirection }) };
    } finally {
        await command('Emulation.setEmulatedMedia', { features: [] });
    }
};

