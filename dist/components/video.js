(function (global) {
    const JquanUIComponents = global.JquanUIComponents || (global.JquanUIComponents = {});

    const runtime = {
        seed: 0,
        instances: new Map()
    };

    const owners = new WeakMap();
    const controlSelector = '[jq-video-play],[jq-video-mute],[jq-video-progress],[jq-video-volume],[jq-video-fullscreen],[jq-video-pip]';

    function nextId() {
        runtime.seed += 1;
        return 'jq-video-' + runtime.seed;
    }

    function resolveTarget(target) {
        const resolve = JquanUIComponents.domApi?.resolveElement;
        if (typeof resolve === 'function') return resolve(target);
        // Compatibility for existing manual script entries and older DOM versions.
        if (!target) return null;
        if (typeof target === 'string') return document.querySelector(target);
        return target.nodeType === 1 ? target : null;
    }

    function clamp(value, min, max) {
        return Math.min(max, Math.max(min, value));
    }

    function formatTime(value) {
        const seconds = Math.max(0, Math.floor(Number(value) || 0));
        const hour = Math.floor(seconds / 3600);
        const minute = Math.floor((seconds % 3600) / 60);
        const second = seconds % 60;
        if (hour > 0) return [hour, minute, second].map(function (part, index) {
            return index === 0 ? String(part) : String(part).padStart(2, '0');
        }).join(':');
        return String(minute).padStart(2, '0') + ':' + String(second).padStart(2, '0');
    }

    function dispatch(instance, eventName, detail) {
        instance.root.dispatchEvent(new CustomEvent('jquan:video:' + eventName, {
            bubbles: true,
            detail: Object.assign({}, instance.state(), detail || {})
        }));
    }

    function sync(instance) {
        const media = instance.media;
        const progress = instance.root.querySelector('[jq-video-progress]');
        const current = instance.root.querySelector('[jq-video-current]');
        const duration = instance.root.querySelector('[jq-video-duration]');
        const play = instance.root.querySelector('[jq-video-play]');
        const mute = instance.root.querySelector('[jq-video-mute]');
        const volume = instance.root.querySelector('[jq-video-volume]');

        const total = Number.isFinite(media.duration) ? media.duration : 0;
        const ratio = total > 0 ? (media.currentTime / total) * 100 : 0;
        if (progress && document.activeElement !== progress) progress.value = String(clamp(ratio, 0, 100));
        if (current) current.textContent = formatTime(media.currentTime);
        if (duration) duration.textContent = formatTime(total);
        if (play) play.textContent = media.paused ? 'Play' : 'Pause';
        if (mute) mute.textContent = media.muted || media.volume === 0 ? 'Unmute' : 'Mute';
        if (volume && document.activeElement !== volume) volume.value = String(Math.round((media.muted ? 0 : media.volume) * 100));
        instance.root.setAttribute('data-video-playing', media.paused ? 'false' : 'true');
        instance.root.setAttribute('data-video-muted', media.muted || media.volume === 0 ? 'true' : 'false');
    }

    function bind(instance) {
        const media = instance.media;
        const root = instance.root;
        const cleanups = [];

        function on(type, target, handler, options) {
            target.addEventListener(type, handler, options);
            cleanups.push(function () {
                target.removeEventListener(type, handler, options);
            });
        }

        on('play', media, function () {
            sync(instance);
            dispatch(instance, 'play');
        });
        on('pause', media, function () {
            sync(instance);
            dispatch(instance, 'pause');
        });
        on('timeupdate', media, function () {
            sync(instance);
            dispatch(instance, 'timeupdate');
        });
        on('durationchange', media, function () {
            sync(instance);
        });
        on('volumechange', media, function () {
            sync(instance);
            dispatch(instance, 'volumechange');
        });
        on('loadedmetadata', media, function () {
            sync(instance);
            dispatch(instance, 'ready');
        });
        on('ended', media, function () {
            sync(instance);
            dispatch(instance, 'ended');
        });
        for (const type of ['ratechange', 'waiting', 'playing', 'error']) {
            on(type, media, function () { dispatch(instance, type); });
        }

        on('click', root, function (event) {
            const trigger = event.target.closest('[jq-video-play],[jq-video-mute],[jq-video-fullscreen],[jq-video-pip]');
            if (!trigger || !root.contains(trigger) || trigger.closest('[jq-video]') !== root.closest('[jq-video]')) return;
            event.preventDefault();
            if (trigger.hasAttribute('jq-video-play')) {
                if (media.paused) media.play().catch(function (error) { dispatch(instance, 'playerror', { message: error.message }); });
                else media.pause();
                return;
            }
            if (trigger.hasAttribute('jq-video-mute')) {
                media.muted = !media.muted;
                sync(instance);
                return;
            }
            if (trigger.hasAttribute('jq-video-fullscreen')) {
                if (document.fullscreenElement === root) {
                    document.exitFullscreen?.();
                } else {
                    root.requestFullscreen?.().catch?.(function () {});
                }
                return;
            }
            if (trigger.hasAttribute('jq-video-pip') && document.pictureInPictureEnabled && !media.disablePictureInPicture) {
                if (document.pictureInPictureElement === media) {
                    document.exitPictureInPicture?.().catch?.(function () {});
                } else {
                    media.requestPictureInPicture?.().catch?.(function () {});
                }
            }
        });

        const progress = root.querySelector('[jq-video-progress]');
        if (progress) {
            on('input', progress, function () {
                const total = Number.isFinite(media.duration) ? media.duration : 0;
                if (total <= 0) return;
                media.currentTime = total * (clamp(Number(progress.value) || 0, 0, 100) / 100);
                sync(instance);
            });
        }

        const volume = root.querySelector('[jq-video-volume]');
        if (volume) {
            on('input', volume, function () {
                media.muted = false;
                media.volume = clamp((Number(volume.value) || 0) / 100, 0, 1);
                sync(instance);
            });
        }

        instance.cleanup = function () {
            cleanups.forEach(function (fn) { fn(); });
        };
    }

    function mount(target, options) {
        const root = resolveTarget(target);
        if (!root) return null;
        const current = owners.get(root);
        if (current) return current.handle;
        const existingId = root.getAttribute('data-video-id');

        const media = Array.from(root.querySelectorAll('video')).find(node => node.closest('[jq-video]') === root.closest('[jq-video]'));
        if (!media) return null;
        let id = existingId || root.id || nextId();
        while (runtime.instances.has(id)) id = nextId();
        const config = options || {};
        const hadControls = media.hasAttribute('controls');
        const custom = Array.from(root.querySelectorAll(controlSelector)).some(node => node.closest('[jq-video]') === root.closest('[jq-video]'));
        const native = typeof config.nativeControls === 'boolean' ? config.nativeControls :
            root.getAttribute('data-video-controls') === 'native' ? true :
            root.getAttribute('data-video-controls') === 'custom' ? false : hadControls || !custom;
        media.controls = native;
        for (const key of ['autoplay', 'muted', 'loop', 'playsInline']) {
            if (typeof config[key] === 'boolean') media[key] = config[key];
        }
        if (!media.hasAttribute('playsinline') && config.playsInline !== false) media.playsInline = true;
        const instance = {
            id: id,
            root: root,
            media: media,
            state() {
                return {
                    id: id,
                    paused: media.paused,
                    ended: media.ended,
                    playbackRate: media.playbackRate,
                    nativeControls: media.controls,
                    error: media.error?.code ?? null,
                    muted: media.muted,
                    currentTime: Number(media.currentTime || 0).toFixed(2),
                    duration: Number.isFinite(media.duration) ? Number(media.duration).toFixed(2) : null,
                    volume: Number(media.volume || 0).toFixed(2),
                    src: media.currentSrc || media.getAttribute('src') || null
                };
            }
        };

        const handle = {
            id: id,
            play() { return media.play(); },
            pause() { media.pause(); return true; },
            toggle() {
                if (media.paused) return media.play();
                media.pause();
                return true;
            },
            seek(seconds) {
                media.currentTime = clamp(Number(seconds) || 0, 0, Number.isFinite(media.duration) ? media.duration : Number.MAX_SAFE_INTEGER);
                sync(instance);
                return instance.state();
            },
            setVolume(value) {
                media.muted = false;
                media.volume = clamp(Number(value) || 0, 0, 1);
                sync(instance);
                return instance.state();
            },
            setPlaybackRate(value) {
                if (!Number.isFinite(value) || value < 0.25 || value > 4) throw new RangeError('playbackRate must be between 0.25 and 4');
                media.playbackRate = value;
                return instance.state();
            },
            setSource(src) {
                media.src = src || '';
                media.load();
                sync(instance);
                return instance.state();
            },
            mute(force) {
                media.muted = typeof force === 'boolean' ? force : true;
                sync(instance);
                return instance.state();
            },
            state() { return instance.state(); },
            destroy() {
                if (owners.get(root) !== instance) return false;
                instance.cleanup?.();
                owners.delete(root);
                if (media.controls === native) media.controls = hadControls;
                if (root.getAttribute('data-video-id') === id) {
                    if (existingId === null) root.removeAttribute('data-video-id');
                    else root.setAttribute('data-video-id', existingId);
                }
                runtime.instances.delete(id);
                return true;
            }
        };

        instance.handle = handle;
        root.setAttribute('data-video-id', id);
        runtime.instances.set(id, instance);
        owners.set(root, instance);
        bind(instance);
        sync(instance);
        return handle;
    }

    const videoApi = {
        mount: mount,
        destroy(target) {
            const root = resolveTarget(target);
            if (!root) return false;
            const instance = owners.get(root);
            return instance ? instance.handle.destroy() : false;
        }
    };

    JquanUIComponents.videoApi = videoApi;
    JquanUIComponents.video = {
        name: 'jquanui-video',
        version: '1.1.1',
        requires: [],
        install(api) {
            // Fullscreen alone owns the layout; exiting restores the author's grid.
            api.addComponents?.([`
[data-video-id]:fullscreen {
  display:flex!important;
  flex-direction:column;
  gap:0!important;
  padding:0!important;
  background:black;
  overflow:auto;
}
[data-video-id]:fullscreen > * { flex:none; }
[data-video-id]:fullscreen > :is(video, :has(video)) {
  flex:1 1 0!important;
  min-height:0;
  height:auto!important;
  width:100%;
  border:0;
  border-radius:0;
  overflow:hidden;
  background:black;
}
[data-video-id]:fullscreen > :has(video) video { height:100%!important; }
[data-video-id]:fullscreen video {
  display:block;
  width:100%!important;
  max-height:none;
  object-fit:contain!important;
}
`]);
            api.addBehaviors({
                selector: '[jq-video]',
                setup(node) {
                    const handle = mount(node);
                    return function cleanup() {
                        handle?.destroy?.();
                    };
                }
            });
        }
    };
})(window);
