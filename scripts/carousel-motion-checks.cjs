'use strict';
const assert = require('node:assert/strict');

module.exports = async function checkCarouselMotion({ command, evaluate, baseline = false }) {
    const preference = value => command('Emulation.setEmulatedMedia', { features: [
        { name: 'prefers-color-scheme', value: 'light' },
        { name: 'prefers-reduced-motion', value }
    ] });
    const run = fn => evaluate('(' + fn.toString() + ')()');
    try {
        await preference('reduce');
        await run(async () => {
            const api = await JquanUI.import('carousel');
            const root = document.createElement('section');
            root.style.cssText = 'width:320px;height:180px';
            root.innerHTML = '<article jq-carousel-item>One</article><article jq-carousel-item>Two</article><article jq-carousel-item>Three</article>';
            document.body.append(root);
            const changes = [], events = [];
            root.addEventListener('jquan:carousel:change', e => events.push(e.detail.index));
            const handle = api.mount(root, { autoplay: true, interval: 1200, speed: 800, infinite: true,
                progress: true, thumbnails: true, pauseOnHover: false, onChange: index => changes.push(index) });
            changes.length = events.length = 0;
            const track = root.querySelector('[jq-carousel-track]');
            const bar = root.querySelector('[jq-carousel-progress-bar]');
            const thumbs = root.querySelector('[jq-carousel-thumbs]');
            const scrolls = [];
            const scrollTo = thumbs.scrollTo.bind(thumbs);
            thumbs.scrollTo = options => { scrolls.push(options.behavior); scrollTo(options); };
            window.carouselMotion = { root, track, bar, handle, changes, events, scrolls };
            await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        });
        if (!baseline) assert.equal(await run(() => {
            const { root } = carouselMotion;
            const offscreen = root.querySelector('[jq-carousel-slide][aria-hidden="true"]');
            const control = document.createElement('button');
            offscreen.append(control);
            control.focus();
            const ok = document.activeElement !== control && offscreen.inert &&
                !root.querySelector('[data-carousel-active="true"]').inert &&
                getComputedStyle(root.querySelector('.jq-carousel-arrow')).position === 'absolute';
            control.remove();
            return ok;
        }), true, 'carousel arrow positioning and offscreen focus');
        const initial = await run(() => {
            const { root, track, handle, changes, events, scrolls } = carouselMotion;
            const paused = !handle.state().isPlaying && !handle.play();
            handle.prev();
            const active = root.querySelector('[data-carousel-active="true"]');
            return {
                preference: matchMedia('(prefers-reduced-motion: reduce)').matches,
                paused,
                snap: track.style.transition === 'none' && handle.state().currentIndex === 2,
                canonical: active && active.getAttribute('data-carousel-clone') === null,
                thumbInstant: scrolls.at(-1) === 'instant',
                once: changes.join() === '2' && events.join() === '2'
            };
        });
        if (baseline) {
            assert.equal(initial.paused, false);
            assert.equal(initial.snap, false);
            return initial;
        }
        assert(Object.values(initial).every(Boolean), JSON.stringify(initial));

        await preference('no-preference');
        const normal = await run(() => {
            const { track, handle, changes, events } = carouselMotion;
            const stayedPaused = !handle.state().isPlaying;
            const started = handle.play();
            handle.next();
            return stayedPaused && started && handle.state().isPlaying &&
                track.style.transition !== 'none' && changes.join() === '2,0' && events.join() === '2,0';
        });
        assert(normal, 'Normal motion must allow explicit autoplay and an animated wrap');

        await preference('reduce');
        const switched = await run(async () => {
            const { root, track, bar, handle, changes, events } = carouselMotion;
            for (let i = 0; i < 30 && handle.state().isPlaying; i++) {
                await new Promise(resolve => requestAnimationFrame(resolve));
            }
            const active = root.querySelector('[data-carousel-active="true"]');
            return !handle.state().isPlaying && track.style.transition === 'none' && bar.style.transition === 'none' &&
                active && active.getAttribute('data-carousel-clone') === null &&
                changes.join() === '2,0' && events.join() === '2,0' && handle.state().currentIndex === 0;
        });
        assert(switched, 'Enabling reduced motion must stop autoplay and settle the current slide once');

        await preference('no-preference');
        await run(() => {
            const { handle } = carouselMotion;
            handle.play();
            handle.destroy();
        });
        await preference('reduce');
        const teardown = await run(async () => {
            const { root, track, handle, changes, events, scrolls } = carouselMotion;
            const count = scrolls.length;
            const transform = track.style.transform;
            await new Promise(resolve => setTimeout(resolve, 1250));
            return handle.state() === null && !root.querySelector('[jq-carousel-track]') &&
                scrolls.length === count && track.style.transform === transform &&
                changes.join() === '2,0' && events.join() === '2,0';
        });
        assert(teardown, 'Destroyed carousel must stay idle');
        return { ...initial, normal, switched, teardown };
    } finally {
        await evaluate('if (window.carouselMotion) { carouselMotion.handle.destroy(); carouselMotion.root.remove(); delete window.carouselMotion; }');
        await preference('no-preference');
    }
};

