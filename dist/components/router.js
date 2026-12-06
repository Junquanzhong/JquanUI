(function (global) {
    const JquanUIComponents = global.JquanUIComponents || (global.JquanUIComponents = {});

    const runtime = {
        seed: 0,
        instances: new Map()
    };

    const defaults = {
        mode: 'hash',
        routes: [],
        root: null,
        notFound: null,
        beforeEach: null,
        afterEach: null,
        loading: null,
        cacheLimit: 12
    };

    function nextId() {
        runtime.seed += 1;
        return `jq-router-${runtime.seed}`;
    }

    function normalizeRoutes(routes, parent = null) {
        return (Array.isArray(routes) ? routes : []).map(route => {
            const normalized = Object.assign({
                path: '/',
                name: '',
                title: '',
                component: null,
                redirect: '',
                children: [],
                meta: {}
            }, route || {});
            normalized.parent = parent;
            normalized.children = normalizeRoutes(normalized.children, normalized);
            return normalized;
        });
    }

    function flattenRoutes(routes, bucket = []) {
        routes.forEach(route => {
            bucket.push(route);
            if (route.children.length) flattenRoutes(route.children, bucket);
        });
        return bucket;
    }

    function normalizePath(path) {
        const raw = String(path || '/').trim();
        if (!raw) return '/';
        const cleaned = raw.replace(/\/{2,}/g, '/');
        if (cleaned === '/') return '/';
        return cleaned.startsWith('/') ? cleaned.replace(/\/+$/, '') : `/${cleaned.replace(/\/+$/, '')}`;
    }

    function parseQuery(queryString) {
        const query = {};
        const params = new URLSearchParams((queryString || '').replace(/^\?/, ''));
        params.forEach((value, key) => {
            if (Object.prototype.hasOwnProperty.call(query, key)) {
                if (Array.isArray(query[key])) query[key].push(value);
                else query[key] = [query[key], value];
            } else {
                query[key] = value;
            }
        });
        return query;
    }

    function buildQuery(query = {}) {
        const params = new URLSearchParams();
        Object.entries(query || {}).forEach(([key, value]) => {
            if (value == null) return;
            if (Array.isArray(value)) value.forEach(item => params.append(key, item));
            else params.set(key, value);
        });
        const output = params.toString();
        return output ? `?${output}` : '';
    }

    function compilePathPattern(path) {
        const keys = [];
        const pattern = normalizePath(path)
            .replace(/([.+*?=^!:${}()[\]|/\\])/g, '\\$1')
            .replace(/\\\/\\:([\w]+)/g, (_, key) => {
                keys.push(key);
                return '/([^/]+)';
            });
        return {
            keys,
            regex: new RegExp(`^${pattern}$`)
        };
    }

    function resolveCurrentPath(mode) {
        if (mode === 'history') {
            return `${window.location.pathname}${window.location.search}`;
        }
        const hash = window.location.hash.replace(/^#/, '') || '/';
        return hash.startsWith('/') ? hash : `/${hash}`;
    }

    function splitLocation(rawLocation) {
        const [path, search = ''] = String(rawLocation || '/').split('?');
        return {
            path: normalizePath(path),
            query: parseQuery(search)
        };
    }

    function matchRoute(route, path) {
        const compiled = route.__compiled || (route.__compiled = compilePathPattern(route.path));
        const matched = path.match(compiled.regex);
        if (!matched) return null;
        const params = {};
        compiled.keys.forEach((key, index) => {
            params[key] = decodeURIComponent(matched[index + 1] || '');
        });
        return params;
    }

    function checkPermission(route) {
        const permissionApi = JquanUIComponents.permissionApi;
        if (!route.meta) return true;
        if (route.meta.permission && permissionApi && typeof permissionApi.has === 'function') {
            return permissionApi.has(route.meta.permission, route.meta.permissionMode || 'some');
        }
        if (route.meta.role && permissionApi && typeof permissionApi.hasRole === 'function') {
            return permissionApi.hasRole(route.meta.role, route.meta.roleMode || 'some');
        }
        return true;
    }

    function resolveTarget(record, rawLocation) {
        const current = splitLocation(rawLocation);
        const flatRoutes = flattenRoutes(record.routes);
        for (let i = 0; i < flatRoutes.length; i += 1) {
            const route = flatRoutes[i];
            const params = matchRoute(route, current.path);
            if (!params) continue;
            return {
                path: current.path,
                fullPath: `${current.path}${buildQuery(current.query)}`,
                query: current.query,
                params,
                route
            };
        }
        return {
            path: current.path,
            fullPath: `${current.path}${buildQuery(current.query)}`,
            query: current.query,
            params: {},
            route: record.options.notFound || null
        };
    }

    function routeChain(route) {
        const chain = [];
        let cursor = route || null;
        while (cursor) {
            chain.unshift(cursor);
            cursor = cursor.parent || null;
        }
        return chain;
    }

    function resolveElement(target) {
        if (typeof target === 'string') {
            const query = JquanUIComponents.domApi?.query;
            return (typeof query === 'function' ? query(target) : document.querySelector(target)) || document.getElementById(target.replace(/^#/, ''));
        }
        return target instanceof HTMLElement ? target : null;
    }

    function cacheKeyOf(target) {
        const route = target?.route;
        return route?.name || target?.fullPath || target?.path || '';
    }

    function getRoot(record) {
        const root = resolveElement(record.options.root);
        if (!root) throw new Error('[JquanUI router] root container not found.');
        return root;
    }

    function createViewContainer(key, keepAlive) {
        const container = document.createElement('div');
        container.setAttribute(keepAlive ? 'data-route-cache-key' : 'data-route-transient', keepAlive ? key : 'true');
        return container;
    }

    function isLive(record) {
        return !record.destroyed && runtime.instances.get(record.id) === record;
    }

    function isCurrent(record, task) {
        return isLive(record) && record.task === task && !task.cancelled;
    }

    function stopLoading(record, task) {
        if (!task.loading) return null;
        task.loading = false;
        try { record.options.loading?.(false, task.to, task.from); }
        catch (error) { return { error }; }
        return null;
    }

    function cancelNavigation(record) {
        const task = record.task;
        if (!task) return;
        record.task = null;
        task.cancelled = true;
        task.cancel(null);
        // Cancellation must settle even if an obsolete loading callback throws.
        stopLoading(record, task);
    }

    function disposeView(view) {
        if (!view || view.disposed) return null;
        view.disposed = true;
        let failure = null;
        try { view.container?.remove(); } catch (error) { failure = { error }; }
        try { view.destroy?.(); } catch (error) { failure ||= { error }; }
        return failure;
    }

    function disposeViews(views) {
        let failure = null;
        for (const view of views) failure = disposeView(view) || failure;
        return failure;
    }

    function markCacheUsed(record, key) {
        const existing = record.cacheOrder.indexOf(key);
        if (existing >= 0) record.cacheOrder.splice(existing, 1);
        record.cacheOrder.push(key);
    }

    function pruneCache(record, task) {
        let failure = null;
        while (isCurrent(record, task) && record.cacheOrder.length > record.options.cacheLimit) {
            const key = record.cacheOrder.shift();
            const cache = record.cache.get(key);
            if (!cache) continue;
            record.cache.delete(key);
            failure = disposeView(cache) || failure;
        }
        return failure;
    }

    function normalizeViewOutput(view) {
        if (view && typeof view === 'object' && !Array.isArray(view) && !(view instanceof Node)) {
            return {
                content: Object.prototype.hasOwnProperty.call(view, 'content') ? view.content : '',
                destroy: typeof view.destroy === 'function' ? view.destroy : null
            };
        }
        return { content: view, destroy: null };
    }

    function renderInto(container, viewResult) {
        container.innerHTML = '';
        if (typeof viewResult.content === 'string') {
            container.innerHTML = viewResult.content;
        } else if (viewResult.content instanceof Node) {
            container.appendChild(viewResult.content);
        } else if (viewResult.content != null) {
            container.textContent = String(viewResult.content);
        }
    }

    async function renderRoute(record, target, task) {
        const root = getRoot(record);
        const route = target.route;
        const keepAlive = route?.meta?.keepAlive === true;
        const key = keepAlive ? cacheKeyOf(target) : '';
        let view = keepAlive ? record.cache.get(key) : null;
        const created = !view;
        if (created) {
            const output = typeof route?.component === 'function'
                ? await route.component(target, record.handle)
                : (route ? route.component : '<div>404</div>');
            view = Object.assign({ disposed: false, container: null }, normalizeViewOutput(output));
            if (!isCurrent(record, task)) { disposeView(view); return null; }
            try {
                view.container = createViewContainer(key, keepAlive);
                renderInto(view.container, view);
            } catch (error) { disposeView(view); throw error; }
            if (!isCurrent(record, task)) { disposeView(view); return null; }
        }
        const previous = record.transient;
        record.transient = null;
        const failure = disposeView(previous);
        if (!isCurrent(record, task)) { if (created) disposeView(view); return null; }
        if (failure) { if (created) disposeView(view); throw failure.error; }
        view.target = Object.assign({}, target);
        if (keepAlive) {
            record.cache.set(key, view);
            markCacheUsed(record, key);
        } else record.transient = view;
        if (created) root.appendChild(view.container);
        if (!isCurrent(record, task)) return null;
        for (const cache of record.cache.values()) {
            cache.container.style.display = cache === view ? '' : 'none';
            if (!isCurrent(record, task)) return null;
        }
        record.activeCacheKey = key;
        record.current = Object.assign({}, target, { matched: routeChain(route), keepAlive });
        if (route?.title) document.title = route.title;
        const pruningFailure = pruneCache(record, task);
        if (pruningFailure) throw pruningFailure.error;
        if (!isCurrent(record, task)) return null;
        return record.current;
    }

    async function runTransition(record, task, rawLocation) {
        let failed = false;
        try {
            let to;
            for (let redirects = 0; ; redirects += 1) {
                if (!isCurrent(record, task)) return null;
                if (redirects >= 32) throw new RangeError('[JquanUI router] Too many redirects.');
                to = resolveTarget(record, rawLocation);
                task.to = to;
                task.location = to.fullPath;
                const permitted = !to.route || checkPermission(to.route);
                if (!isCurrent(record, task)) return null;
                if (!permitted) return false;
                let allowed = true;
                if (typeof record.options.beforeEach === 'function') allowed = await record.options.beforeEach(to, task.from, record.handle);
                if (!isCurrent(record, task)) return null;
                if (allowed === false) return false;
                const redirect = typeof allowed === 'string' ? allowed : to.route?.redirect;
                if (!redirect) break;
                rawLocation = redirect;
                task.location = resolveTarget(record, redirect).fullPath;
                writeLocation(record.options.mode, task.location, true);
            }
            if (typeof record.options.loading === 'function') {
                task.loading = true;
                record.options.loading(true, to, task.from);
            }
            if (!isCurrent(record, task)) return null;
            const result = await renderRoute(record, to, task);
            if (!isCurrent(record, task)) return null;
            const failure = stopLoading(record, task);
            if (failure) throw failure.error;
            if (!isCurrent(record, task)) return null;
            if (typeof record.options.afterEach === 'function') record.options.afterEach(result, task.from, record.handle);
            return isCurrent(record, task) ? result : null;
        } catch (error) {
            failed = true;
            if (isCurrent(record, task)) throw error;
            return null;
        } finally {
            const current = isCurrent(record, task), failure = stopLoading(record, task);
            if (record.task === task) record.task = null;
            if (failure && current && !failed) throw failure.error;
        }
    }

    function transition(record, rawLocation) {
        if (!isLive(record)) return Promise.resolve(null);
        const previous = record.task;
        let cancel;
        const cancelled = new Promise(resolve => { cancel = resolve; });
        const task = { cancel, cancelled: false, loading: false, from: record.current, to: null, location: rawLocation };
        record.task = task;
        if (previous) {
            previous.cancelled = true;
            previous.cancel(null);
            stopLoading(record, previous);
        }
        return Promise.race([cancelled, runTransition(record, task, rawLocation)]);
    }

    function writeLocation(mode, fullPath, replace) {
        if (mode === 'history') {
            if (replace) history.replaceState({}, '', fullPath);
            else history.pushState({}, '', fullPath);
            return;
        }
        const targetHash = `#${fullPath}`;
        if (replace) {
            const url = `${window.location.pathname}${window.location.search}${targetHash}`;
            history.replaceState({}, '', url);
        } else {
            window.location.hash = fullPath;
        }
    }

    async function navigate(target, location, options = {}) {
        const record = typeof target === 'string' ? runtime.instances.get(target) : target;
        if (!record || !isLive(record)) return null;
        const destination = typeof location === 'string'
            ? location
            : `${normalizePath(location.path || '/')}${buildQuery(location.query || {})}`;
        writeLocation(record.options.mode, destination, options.replace === true);
        return transition(record, destination);
    }

    function mount(options = {}) {
        const id = options.id || nextId();
        const cacheLimit = Number(options.cacheLimit ?? defaults.cacheLimit);
        const record = {
            id,
            options: Object.assign({}, defaults, options, { cacheLimit: Number.isFinite(cacheLimit) ? Math.max(1, Math.floor(cacheLimit)) : defaults.cacheLimit }),
            routes: normalizeRoutes(options.routes || []),
            current: null,
            cleanup: null,
            cache: new Map(),
            cacheOrder: [],
            activeCacheKey: '',
            transient: null,
            task: null,
            handle: null,
            destroyed: false
        };
        const previous = runtime.instances.get(id);
        if (previous) destroyRecord(previous);
        // A teardown callback may have deliberately created a newer instance.
        if (runtime.instances.has(id)) return createHandle(id);
        runtime.instances.set(id, record);
        createHandle(id);

        const onLocationChange = () => {
            if (!isLive(record)) return;
            const location = resolveCurrentPath(record.options.mode);
            const parsed = splitLocation(location);
            const fullPath = `${parsed.path}${buildQuery(parsed.query)}`;
            if (record.task ? record.task.location === fullPath : record.current?.fullPath === fullPath) return;
            transition(record, location).catch(() => {});
        };
        window.addEventListener(record.options.mode === 'history' ? 'popstate' : 'hashchange', onLocationChange);
        record.cleanup = () => window.removeEventListener(record.options.mode === 'history' ? 'popstate' : 'hashchange', onLocationChange);
        transition(record, resolveCurrentPath(record.options.mode)).catch(() => {});
        // Initial callbacks can replace this ID; return this creation's own handle.
        return record.handle;
    }

    function createHandle(id) {
        const record = runtime.instances.get(id);
        if (!record) return null;
        if (record.handle) return record.handle;
        return record.handle = {
            id,
            current() {
                return isLive(record) ? record.current : null;
            },
            routes() {
                return isLive(record) ? flattenRoutes(record.routes).slice() : [];
            },
            push(location) {
                return navigate(record, location, { replace: false });
            },
            replace(location) {
                return navigate(record, location, { replace: true });
            },
            resolve(location) {
                return isLive(record) ? resolveTarget(record, location) : null;
            },
            clearCache(path) {
                if (!isLive(record)) return false;
                const key = path ? cacheKeyOf(resolveTarget(record, path)) : null;
                const views = key ? [record.cache.get(key)].filter(Boolean) : Array.from(record.cache.values());
                if (key) {
                    record.cache.delete(key);
                    record.cacheOrder = record.cacheOrder.filter(item => item !== key);
                    if (record.activeCacheKey === key) record.activeCacheKey = '';
                } else {
                    record.cache.clear();
                    record.cacheOrder = [];
                    record.activeCacheKey = '';
                }
                if (!key || (record.task?.to?.route?.meta?.keepAlive && cacheKeyOf(record.task.to) === key)) cancelNavigation(record);
                const failure = disposeViews(views);
                if (failure) throw failure.error;
                return !key || views.length > 0;
            },
            destroy() {
                return isLive(record) ? destroyRecord(record) : false;
            }
        };
    }

    function destroyRecord(record) {
        if (record.destroyed) return false;
        record.destroyed = true;
        if (runtime.instances.get(record.id) === record) runtime.instances.delete(record.id);
        record.cleanup?.();
        const views = Array.from(record.cache.values());
        if (record.transient) views.push(record.transient);
        record.cache.clear();
        record.cacheOrder = [];
        record.transient = null;
        record.current = null;
        record.activeCacheKey = '';
        cancelNavigation(record);
        const failure = disposeViews(views);
        if (failure) throw failure.error;
        return true;
    }

    const routerApi = {
        create(options = {}) {
            return mount(options);
        },
        get(id) {
            return runtime.instances.has(id) ? createHandle(id) : null;
        }
    };

    JquanUIComponents.routerApi = routerApi;

    JquanUIComponents.router = {
        name: 'jquanui-router',
        version: '1.2.1',
        requires: [],
        install() {}
    };
})(window);
