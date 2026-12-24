(function (global) {
    const JquanUIComponents = global.JquanUIComponents || (global.JquanUIComponents = {});

    const runtime = {
        seed: 0,
        instances: new Map()
    };

    const owners = new WeakMap();
    const controlSelector = '[jq-audio-play],[jq-audio-mute],[jq-audio-progress],[jq-audio-volume]';

    function nextId() {
        runtime.seed += 1;
        return 'jq-audio-' + runtime.seed;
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
        const minute = Math.floor(seconds / 60);
        const second = seconds % 60;
        return String(minute).padStart(2, '0') + ':' + String(second).padStart(2, '0');
    }

    function dispatch(instance, eventName, detail) {
        instance.root.dispatchEvent(new CustomEvent('jquan:audio:' + eventName, {
            bubbles: true,
            detail: Object.assign({}, instance.state(), detail || {})
        }));
    }

    function sync(instance) {
        const media = instance.media;
        const root = instance.root;
        const progress = root.querySelector('[jq-audio-progress]');
        const current = root.querySelector('[jq-audio-current]');
        const duration = root.querySelector('[jq-audio-duration]');
        const play = root.querySelector('[jq-audio-play]');
        const mute = root.querySelector('[jq-audio-mute]');
        const volume = root.querySelector('[jq-audio-volume]');
        const total = Number.isFinite(media.duration) ? media.duration : 0;
        const ratio = total > 0 ? (media.currentTime / total) * 100 : 0;
        if (progress && document.activeElement !== progress) progress.value = String(clamp(ratio, 0, 100));
        if (current) current.textContent = formatTime(media.currentTime);
        if (duration) duration.textContent = formatTime(total);
        if (play) play.textContent = media.paused ? 'Play' : 'Pause';
        if (mute) mute.textContent = media.muted || media.volume === 0 ? 'Unmute' : 'Mute';
        if (volume && document.activeElement !== volume) volume.value = String(Math.round((media.muted ? 0 : media.volume) * 100));
        root.setAttribute('data-audio-playing', media.paused ? 'false' : 'true');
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

        ['play', 'pause', 'timeupdate', 'durationchange', 'loadedmetadata', 'volumechange', 'ended'].forEach(function (name) {
            on(name, media, function () {
                sync(instance);
                dispatch(instance, name === 'loadedmetadata' ? 'ready' : name);
            });
        });

        for (const type of ['ratechange', 'waiting', 'playing', 'error']) {
            on(type, media, function () { dispatch(instance, type); });
        }

        on('click', root, function (event) {
            const trigger = event.target.closest('[jq-audio-play],[jq-audio-mute]');
            if (!trigger || !root.contains(trigger) || trigger.closest('[jq-audio]') !== root.closest('[jq-audio]')) return;
            event.preventDefault();
            if (trigger.hasAttribute('jq-audio-play')) {
                if (media.paused) media.play().catch(function (error) { dispatch(instance, 'playerror', { message: error.message }); });
                else media.pause();
                return;
            }
            if (trigger.hasAttribute('jq-audio-mute')) {
                media.muted = !media.muted;
                sync(instance);
            }
        });

        const progress = root.querySelector('[jq-audio-progress]');
        if (progress) {
            on('input', progress, function () {
                const total = Number.isFinite(media.duration) ? media.duration : 0;
                if (total <= 0) return;
                media.currentTime = total * (clamp(Number(progress.value) || 0, 0, 100) / 100);
                sync(instance);
            });
        }

        const volume = root.querySelector('[jq-audio-volume]');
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
        const existingId = root.getAttribute('data-audio-id');

        const media = Array.from(root.querySelectorAll('audio')).find(node => node.closest('[jq-audio]') === root.closest('[jq-audio]'));
        if (!media) return null;
        let id = existingId || root.id || nextId();
        while (runtime.instances.has(id)) id = nextId();
        const config = options || {};
        const hadControls = media.hasAttribute('controls');
        const custom = Array.from(root.querySelectorAll(controlSelector)).some(node => node.closest('[jq-audio]') === root.closest('[jq-audio]'));
        const native = typeof config.nativeControls === 'boolean' ? config.nativeControls :
            root.getAttribute('data-audio-controls') === 'native' ? true :
            root.getAttribute('data-audio-controls') === 'custom' ? false : hadControls || !custom;
        media.controls = native;
        for (const key of ['autoplay', 'muted', 'loop']) {
            if (typeof config[key] === 'boolean') media[key] = config[key];
        }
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
                if (root.getAttribute('data-audio-id') === id) {
                    if (existingId === null) root.removeAttribute('data-audio-id');
                    else root.setAttribute('data-audio-id', existingId);
                }
                runtime.instances.delete(id);
                return true;
            }
        };

        instance.handle = handle;
        root.setAttribute('data-audio-id', id);
        runtime.instances.set(id, instance);
        owners.set(root, instance);
        bind(instance);
        sync(instance);
        return handle;
    }

    const audioApi = {
        mount: mount,
        destroy(target) {
            const root = resolveTarget(target);
            if (!root) return false;
            const instance = owners.get(root);
            return instance ? instance.handle.destroy() : false;
        }
    };

    JquanUIComponents.audioApi = audioApi;
    JquanUIComponents.audio = {
        name: 'jquanui-audio',
        version: '1.1.0',
        requires: [],
        install(api) {
            api.addBehaviors({
                selector: '[jq-audio]',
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
