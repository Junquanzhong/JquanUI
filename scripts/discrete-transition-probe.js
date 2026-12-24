(async () => {
    const node = document.createElement('div');
    node.popover = 'manual';
    node.className = 'opacity-0 [transition-property:opacity,display,overlay] transition-discrete duration-300 popover-open:opacity-100 starting:popover-open:opacity-0 motion-reduce:transition-none';
    const check = (ok, message) => { if (!ok) throw Error(message); };
    const frame = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    document.body.append(node);
    try {
        await frame();
        if (typeof node.showPopover !== 'function') return true;
        node.showPopover();
        const style = getComputedStyle(node);
        const supported = CSS.supports('transition-behavior', 'allow-discrete');
        const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (supported) check(style.transitionBehavior === 'allow-discrete', 'transition behavior');
        if (reduced) check(style.transitionProperty === 'none', 'reduced motion');
        else check(style.transitionProperty === 'opacity, display, overlay', 'property list ' + style.transitionProperty);
        const entering = node.getAnimations();
        if (supported && !reduced && window.CSSStartingStyleRule) {
            check(entering.some(item => item.transitionProperty === 'opacity'), 'starting opacity');
        }
        await Promise.all(entering.map(item => item.finished));
        check(style.opacity === '1', 'visible state');
        node.hidePopover();
        const leaving = node.getAnimations();
        if (supported && !reduced && CSS.supports('overlay', 'auto')) {
            check(leaving.some(item => item.transitionProperty === 'display'), 'discrete exit');
            check(style.display !== 'none', 'remains visible during transition');
        }
        await Promise.all(leaving.map(item => item.finished));
        check(style.display === 'none', 'hidden state');
        node.className = 'transition-normal transition-none';
        await frame();
        node.showPopover();
        if (supported) check(style.transitionBehavior === 'normal', 'reset behavior');
        node.hidePopover();
        check(style.display === 'none', 'instant fallback');
        return true;
    } finally {
        node.remove();
    }
})()
