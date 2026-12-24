(async () => {
    const check = (value, label) => { if (!value) throw Error('Carousel gesture: ' + label); };
    const api = await JquanUI.import('carousel');
    const root = document.createElement('section');
    root.style.cssText = 'width:320px;height:180px';
    root.innerHTML = '<article jq-carousel-item><button>One</button></article><article jq-carousel-item>Two</article><article jq-carousel-item>Three</article>';
    document.body.append(root);
    const events = [];
    const options = { autoplay: true, interval: 4000, infinite: false, speed: 0, pauseOnHover: false, onChange: index => events.push(index) };
    const handle = api.mount(root, options);
    const track = () => root.querySelector('[jq-carousel-track]');
    const x = () => new DOMMatrixReadOnly(track().style.transform).m41;
    const state = () => handle.state();
    const send = (type, clientX, clientY = 0, pointerId = 1, isPrimary = true) => {
        (type === 'pointerdown' ? track() : window).dispatchEvent(new PointerEvent(type, {
            bubbles: true, pointerType: 'touch', pointerId, isPrimary, clientX, clientY
        }));
    };
    const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
    try {
        await frame(); await frame();
        events.length = 0;
        send('pointerdown', 100);
        send('pointermove', 210);
        check(x() > 0 && x() < 45 && state().isDragging && !state().isPlaying, 'edge has bounded resistance and pauses autoplay');
        send('pointerup', 210);
        check(x() === 0 && state().currentIndex === 0 && state().isPlaying && events.length === 0, 'edge release settles without emitting a page change');
        await new Promise(resolve => setTimeout(resolve, 140));
        send('pointerdown', 180);
        const progress = state().progressPercent;
        send('pointermove', 40);
        const dragged = x();
        send('pointerdown', 220, 0, 2, false);
        send('pointermove', 5, 0, 2, false);
        send('pointerup', 5, 0, 2, false);
        check(state().isDragging && x() === dragged, 'secondary pointer cannot move or end the gesture');
        send('pointercancel', 40);
        check(x() === 0 && !state().isDragging && state().currentIndex === 0 &&
            state().isPlaying && state().progressPercent === progress && events.length === 0, 'cancel snaps back and resumes the remaining time');
        send('pointerdown', 180);
        send('pointermove', 40);
        send('pointerup', 40);
        check(x() === -320 && state().currentIndex === 1 && state().isPlaying &&
            state().progressPercent === 0 && events.join() === '1', 'completed swipe emits once and starts a full interval');
        handle.pause();
        send('pointerdown', 180);
        send('pointermove', 179, 12);
        send('pointerup', 179, 12);
        check(x() === -320 && !state().isPlaying && !state().isDragging && events.join() === '1', 'vertical scrolling does not steal the gesture or resume manual pause');
        handle.update({ infinite: true, startIndex: 0, autoplay: false });
        await frame(); await frame();
        handle.goTo(0, false);
        handle.prev();
        const active = root.querySelector('[data-carousel-active="true"]');
        check(state().currentIndex === 2 && !active.hasAttribute('data-carousel-clone') &&
            track().style.transition === 'none', 'speed 0 wraps directly to the canonical slide');
        send('pointerdown', 180);
        send('pointermove', 40);
        check(state().isDragging, 'speed 0 does not block the next gesture');
        send('pointercancel', 40);
        handle.update({ infinite: false, speed: 360, autoplay: false });
        await frame(); await frame();
        handle.goTo(0, false);
        send('pointerdown', 350);
        send('pointermove', 30);
        send('pointerup', 30);
        check(state().currentIndex === 1 && x() === -320, 'exact-width drag commits the next slide');
        send('pointerdown', 100);
        check(state().isDragging, 'exact-width release does not block the next gesture');
        send('pointercancel', 100);
        return true;
    } finally {
        handle.destroy();
        root.remove();
    }
})()
