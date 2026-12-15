(function (global) {
    const components = global.JquanUIComponents || (global.JquanUIComponents = {});
    const instances = new WeakMap();

    // 兼容手动加载单文件的页面。
    function resolve(target) {
        if (components.domApi?.resolveElement) return components.domApi.resolveElement(target);
        return typeof target === 'string' ? document.querySelector(target) : target?.nodeType === 1 ? target : null;
    }

    function mount(target, options = {}) {
        const root = resolve(target);
        if (!root) return null;
        if (instances.has(root)) return instances.get(root);
        const attr = key => root.getAttribute('data-video-bg-' + key);
        const src = options.src ?? attr('src');
        if (!src?.trim()) return null;
        const poster = options.poster ?? attr('poster');
        const mobile = options.mobile ?? attr('mobile') ?? 'poster';
        const overlay = options.overlay ?? attr('overlay');
        const duration = Number(options.timeout ?? attr('timeout') ?? 8000);
        const timeout = Number.isFinite(duration) ? Math.max(1000, duration) : 8000;
        const md = global.JquanUI?.runtimeConfig?.().breakpoints?.md || '768px';
        const desktop = global.matchMedia('(min-width: ' + md + ')');
        const motion = global.matchMedia('(prefers-reduced-motion: reduce)');
        const network = navigator.connection;
        const controller = new AbortController();
        const { signal } = controller;
        let visible = !global.IntersectionObserver, away = false;
        let requested = options.autoplay ?? (attr('autoplay') !== 'false');
        let failed = '', status = 'idle', reason = '';
        let session, timer, image;

        // 只管理自己的背景层，保留宿主已有节点及其监听。
        const layer = document.createElement('div');
        layer.className = 'jq-video-bg-layer';
        layer.setAttribute('aria-hidden', 'true');
        layer.style.cssText = 'position:absolute;inset:0;overflow:hidden;pointer-events:none';
        const fill = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover';
        if (poster) {
            image = document.createElement('img');
            image.alt = '';
            image.style.cssText = fill;
            image.addEventListener('error', () => {
                image.remove();
                image = null;
                if (!session) sync();
            }, { signal });
            image.src = poster;
            layer.append(image);
        }
        const video = document.createElement('video');
        video.className = 'jq-video-bg-media';
        video.style.cssText = fill;
        video.hidden = true;
        video.tabIndex = -1;
        video.muted = video.defaultMuted = video.playsInline = true;
        video.preload = 'none';
        video.loop = options.loop ?? (attr('loop') !== 'false');
        layer.append(video);
        if (overlay) {
            const shade = document.createElement('div');
            shade.style.cssText = fill;
            shade.style.background = overlay;
            layer.append(shade);
        }
        root.prepend(layer);

        function state() {
            return { status, reason, requested, visible, mode: !video.hidden ? 'video' : image ? 'poster' : 'background' };
        }

        function set(next, cause = '') {
            if (signal.aborted) return;
            status = next;
            reason = cause;
            root.dispatchEvent(new CustomEvent('jquan:video-bg:' + next, { bubbles: true, detail: state() }));
        }

        // 暂停保留播放位置。策略变化、失败和销毁时同时释放媒体源。
        function stop(release) {
            session?.abort();
            session = null;
            clearTimeout(timer);
            video.pause();
            if (release) {
                video.hidden = true;
                if (video.hasAttribute('src')) {
                    video.removeAttribute('src');
                    video.load();
                }
            }
        }

        function policy() {
            if (motion.matches) return 'reduced-motion';
            if (navigator.onLine === false) return 'offline';
            if (network?.saveData || ['slow-2g', '2g'].includes(network?.effectiveType)) return 'network';
            if (mobile !== 'play' && !desktop.matches) return 'mobile';
            return failed;
        }

        // 每次播放独立监听，过期的 play() 拒绝不能影响新一轮播放。
        function start() {
            session = new AbortController();
            const events = { signal: session.signal };
            const fail = cause => {
                if (events.signal.aborted) return;
                failed = cause;
                sync();
            };
            const watch = () => {
                clearTimeout(timer);
                timer = setTimeout(() => fail('timeout'), timeout);
            };
            video.addEventListener('error', () => fail('error'), events);
            video.addEventListener('waiting', watch, events);
            video.addEventListener('playing', () => {
                if (!video.videoWidth) return fail('decode');
                clearTimeout(timer);
                video.hidden = false;
                set('playing');
            }, events);
            video.addEventListener('ended', () => {
                requested = false;
                stop(false);
                set('ended');
            }, events);
            if (!video.hasAttribute('src')) video.src = src;
            watch();
            set('loading');
            if (events.signal.aborted) return;
            try {
                video.play().catch(() => fail('blocked'));
            } catch {
                fail('blocked');
            }
        }

        // 只有用户的播放意愿和环境条件同时满足时才开始取流。
        function sync() {
            if (signal.aborted) return;
            const cause = policy();
            if (cause) {
                stop(true);
                if (status !== 'fallback' || reason !== cause) set('fallback', cause);
            } else if (!requested || away || document.hidden || !visible) {
                stop(false);
                const why = !requested ? 'manual' : away || document.hidden ? 'hidden' : 'offscreen';
                if (status !== 'paused' || reason !== why) set('paused', why);
            } else if (!session) start();
        }

        const observer = global.IntersectionObserver && new IntersectionObserver(entries => {
            visible = entries[entries.length - 1].isIntersecting;
            sync();
        });
        const handle = {
            element() { return signal.aborted ? null : root; },
            state() { return signal.aborted ? null : state(); },
            play() {
                if (signal.aborted) return false;
                failed = '';
                requested = true;
                sync();
                return true;
            },
            pause() {
                if (signal.aborted) return false;
                requested = false;
                sync();
                return true;
            },
            destroy() {
                if (signal.aborted) return false;
                controller.abort();
                observer?.disconnect();
                stop(true);
                layer.remove();
                instances.delete(root);
                return true;
            }
        };
        instances.set(root, handle);
        for (const item of [motion, desktop, network]) item?.addEventListener('change', sync, { signal });
        document.addEventListener('visibilitychange', sync, { signal });
        global.addEventListener('pagehide', () => { away = true; sync(); }, { signal });
        global.addEventListener('pageshow', () => { away = false; sync(); }, { signal });
        global.addEventListener('online', sync, { signal });
        global.addEventListener('offline', sync, { signal });
        observer?.observe(root);
        sync();
        return handle;
    }

    const get = target => instances.get(resolve(target)) || null;
    components.videoBgApi = { mount, get, destroy: target => get(target)?.destroy() || false };
    components.videoBg = {
        name: 'jquanui-video-bg', version: '1.0.0', requires: [],
        install(api) {
            api.addBase('[jq-video-bg]{position:absolute;inset:0;pointer-events:none}');
            api.addBehaviors({
                selector: '[jq-video-bg]',
                setup(node) {
                    const handle = mount(node);
                    return () => handle?.destroy();
                }
            });
        }
    };
})(window);
