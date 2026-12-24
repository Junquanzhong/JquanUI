(async () => {
    const check = (pass, message) => { if (!pass) throw Error(message); };
    const near = (a, b) => Math.abs(a - b) < .5;
    const tick = () => new Promise(resolve => requestAnimationFrame(resolve));
    // Edge's default hosting preference varies; keep this probe deterministic.
    const originalMatchMedia = window.matchMedia;
    let reduce = false;
    const preference = new EventTarget();
    Object.defineProperty(preference, 'matches', { get: () => reduce });
    window.matchMedia = function (query) {
        return query === '(prefers-reduced-motion: reduce)' ? preference : originalMatchMedia.call(this, query);
    };
    try {
        for (const name of ['msg', 'toast']) {
            const api = await JquanUI.import(name);
            const show = (id, placement, onClose) => api.show({ id, placement, content: id, title: id, autoClose: false, showClose: true, onClose });
            const find = id => document.querySelector(`[data-${name}-id="${id}"]`);
            const top = node => node.getBoundingClientRect().top;
            const opacity = node => Number(getComputedStyle(node).opacity);
            const offset = node => new DOMMatrixReadOnly(getComputedStyle(node).transform).m42;
            const animation = (node, property) => node.getAnimations().find(candidate => property in candidate.effect.getKeyframes()[0]);
            const seek = (effect, ms) => { effect.pause(); effect.currentTime = ms; };
            for (const [placement, expected] of [['top-center', -8], ['bottom-right', 8]]) {
                let calls = 0;
                const handle = show('direction', placement, () => calls++);
                const node = find('direction');
                const enter = animation(node, 'opacity');
                check(enter?.effect.getTiming().duration === 220, name + ': expected 220ms enter');
                seek(enter, 0);
                check(near(offset(node), expected) && opacity(node) === 0, name + ': wrong entry edge');
                seek(enter, 66);
                const before = { opacity: opacity(node), offset: offset(node) };
                handle.close();
                handle.close();
                const leave = animation(node, 'opacity');
                seek(leave, 0);
                check(node.inert && calls === 0 && opacity(node) === before.opacity && near(offset(node), before.offset), name + ': exit jumped from interrupted frame');
                seek(leave, 179);
                check(leave.effect.getTiming().duration === 180 && node.isConnected && Math.sign(offset(node)) === Math.sign(expected), name + ': truncated exit or wrong edge');
                leave.finish();
                await tick();
                check(!node.isConnected && calls === 1, name + ': exit must remove and notify exactly once');

                const handles = ['a', 'b', 'c', 'd'].map(id => show(id, placement));
                await JquanUI.flush();
                for (const id of ['a', 'b', 'c', 'd']) find(id).getAnimations().forEach(effect => effect.finish());
                const c = find('c'), d = find('d');
                const positions = [top(c), top(d)];
                handles[1].close();
                animation(find('b'), 'opacity').finish();
                await Promise.resolve();
                const shift = animation(placement.startsWith('top') ? c : find('a'), 'translate');
                check(shift?.effect.getTiming().duration === 210, name + ': missing stack movement for ' + placement);
                seek(shift, 0);
                check(!find('b') && near(top(c), positions[0]) && near(top(d), positions[1]), name + ': stack jumped after middle removal');
                seek(shift, 54);
                const moving = placement.startsWith('top') ? d : find('a');
                const movingShift = animation(moving, 'translate');
                seek(movingShift, 54);
                const movingTop = top(moving);
                // The next removal happens while a previous layout animation is active.
                handles[2].close();
                animation(c, 'opacity').finish();
                await Promise.resolve();
                const continued = animation(moving, 'translate');
                check(continued && continued !== movingShift, name + ': missing rebased stack animation');
                seek(continued, 0);
                check(near(top(moving), movingTop), name + ': consecutive removal jumped');
                let preferenceCloseCalls = 0;
                const pending = show('pending', placement, () => preferenceCloseCalls++);
                const pendingNode = find('pending');
                pending.close();
                seek(animation(pendingNode, 'opacity'), 60);
                reduce = true;
                preference.dispatchEvent(new MediaQueryListEvent('change', { matches: true, media: '(prefers-reduced-motion: reduce)' }));
                check(!pendingNode.isConnected && preferenceCloseCalls === 1, name + ': enabling reduced motion must complete a pending exit');
                const reused = show('pending', placement);
                check(find('pending') && find('pending') !== pendingNode, name + ': id cannot be reused after exit');
                reused.close();
                api.closeAll();
                const quiet = show('quiet', placement);
                const quietNode = find('quiet');
                check(quietNode.getAnimations().length === 0, name + ': reduced-motion entrance animated');
                quiet.close();
                check(!quietNode.isConnected, name + ': reduced-motion exit was delayed');
                reduce = false;
            }
        }
        return true;
    } finally {
        window.matchMedia = originalMatchMedia;
    }
})()
