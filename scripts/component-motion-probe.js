(async () => {
    const check = (ok, reason) => { if (!ok) throw Error('Component motion: ' + reason); };
    const [date, tags, strip] = await JquanUI.import(['dateTimePicker', 'tagInput', 'infiniteScroll']);
    await JquanUI.import('button');
    const root = document.createElement('section');
    root.innerHTML = '<input id="motion-date" type="date" value="2026-07-10"><input id="motion-tag">' +
        '<button jq-button>Action</button><div id="motion-strip" style="width:320px;height:60px"><ul jq-infinite-scroll-content><li>A</li><li>B</li><li>C</li></ul></div>';
    document.body.append(root);
    const d = date.mount('#motion-date'), t = tags.mount('#motion-tag', { suggestions: ['Alpha', 'Beta'] });
    const nativeRAF = window.requestAnimationFrame, nativeCancel = window.cancelAnimationFrame, nativeMatchMedia = window.matchMedia;
    let marquee;
    const fade = (panel, name) => {
        const start = panel.getBoundingClientRect();
        const effect = panel.getAnimations().find(a => a.effect.getKeyframes().every(f => 'opacity' in f));
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches && CSS.supports('selector(:has(*))') &&
            (name === 'TagInput' || typeof CSSStartingStyleRule === 'function')) {
            check(effect?.effect.getTiming().duration === 150, name + ' expected 150ms fade');
            effect.pause();
            effect.currentTime = 0;
            const first = Number(getComputedStyle(panel).opacity);
            effect.currentTime = 100;
            const later = panel.getBoundingClientRect();
            check(first < Number(getComputedStyle(panel).opacity) && start.x === later.x && start.y === later.y &&
                start.width === later.width && start.height === later.height, name + ' fade must not move or resize');
        }
    };
    try {
        const datePanel = root.querySelector('[jq-dtp-panel]'), trigger = root.querySelector('[jq-dtp-trigger]');
        const tagField = root.querySelector('[jq-tag-input-field]'), tagPanel = root.querySelector('[jq-tag-input-panel]');
        getComputedStyle(datePanel).display; getComputedStyle(tagPanel).display;
        trigger.click();
        fade(datePanel, 'DateTimePicker');
        check(datePanel.contains(document.activeElement), 'date focus must not wait for animation');
        document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
        check(datePanel.hidden && document.activeElement === trigger, 'date close and focus restore must be immediate');
        t.focus();
        // A background headless page can update activeElement without dispatching focusin.
        if (!t.state().focused) tagField.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
        tagField.value = 'A';
        tagField.dispatchEvent(new Event('input', { bubbles: true }));
        check(!tagPanel.hidden, 'tag suggestions must be visible: ' + JSON.stringify({ state: t.state(), focused: document.activeElement === tagField, value: tagField.value }));
        fade(tagPanel, 'TagInput');
        tagField.value = 'Al';
        tagField.dispatchEvent(new Event('input', { bubbles: true }));
        check(tagPanel.querySelectorAll('[role=option]').length === 1 && document.activeElement === tagField,
            'typing updates suggestions without waiting or moving focus');

        let reduced = false;
        const media = new EventTarget();
        Object.defineProperty(media, 'matches', { get: () => reduced });
        window.matchMedia = query => query === '(prefers-reduced-motion: reduce)' ? media : nativeMatchMedia.call(window, query);
        const frames = new Map();
        let seq = 0;
        window.requestAnimationFrame = callback => { frames.set(++seq, callback); return seq; };
        window.cancelAnimationFrame = id => frames.delete(id);
        const host = root.querySelector('#motion-strip');
        const x = () => new DOMMatrixReadOnly(host.querySelector('[jq-infinite-scroll-track]').style.transform).m41;
        const step = time => { const current = [...frames.values()]; frames.clear(); for (const f of current) f(time); };
        const run = timestamps => {
            marquee = strip.mount(host, { speed: 2, pauseOnVisibilityHidden: false });
            check(marquee?.state().isPlaying, 'strip starts once mounted');
            for (const time of timestamps) step(time);
            const moved = x();
            marquee.destroy();
            return moved;
        };
        const coarse = run([0, 20, 40, 60, 80, 100]);
        const fine = run(Array.from({ length: 11 }, (_, i) => i * 10));
        check(Math.abs(coarse + 12) < .01 && Math.abs(coarse - fine) < .01, 'same time produces same distance at different refresh rates');
        marquee = strip.mount(host, { speed: 2, pauseOnVisibilityHidden: false });
        step(100); step(120);
        reduced = true;
        media.dispatchEvent(new MediaQueryListEvent('change', { matches: true }));
        const frozen = x();
        step(160);
        check(x() === frozen && !marquee.state().isPlaying, 'reduced motion stops current scrolling');
        marquee.pause();
        reduced = false;
        media.dispatchEvent(new MediaQueryListEvent('change', { matches: false }));
        host.dispatchEvent(new MouseEvent('mouseleave'));
        check(!marquee.state().isPlaying && marquee.play(), 'manual pause survives preference and hover changes');
        marquee.update({ speed: 3 });
        check(marquee.state().speed === 3 && marquee.state().isPlaying, 'update keeps a usable strip');
        return true;
    } finally {
        marquee?.destroy(); d?.destroy(); t?.destroy();
        window.requestAnimationFrame = nativeRAF; window.cancelAnimationFrame = nativeCancel; window.matchMedia = nativeMatchMedia;
        root.remove();
    }
})()
