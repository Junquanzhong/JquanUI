(function (global) {
    const components = global.JquanUIComponents || (global.JquanUIComponents = {});
    const instances = new WeakMap();
    const types = { text: ['txt','log','csv','json'], markdown: ['md','markdown'], image: ['png','jpg','jpeg','webp','gif'] };
    const notices = {
        address: '文件地址不可用', unsupported: '此格式仅支持下载', size: '文件超过预览上限',
        error: '预览失败，请重试或下载文件', timeout: '预览超时，请重试或下载文件'
    };

    function resolve(target) {
        if (components.domApi?.resolveElement) return components.domApi.resolveElement(target);
        return typeof target === 'string' ? document.querySelector(target) : target?.nodeType === 1 ? target : null;
    }
    function create(tag, classes, text) {
        const el = document.createElement(tag);
        el.className = classes;
        if (text) el.textContent = text;
        return el;
    }
    function address(src, origins) {
        try {
            if (typeof src !== 'string' || !src.trim()) return null;
            const url = new URL(src, document.baseURI);
            if (/^https?:$/.test(url.protocol) && !url.username && !url.password &&
                (url.origin === location.origin || (Array.isArray(origins) && origins.includes(url.origin)))) return url;
        } catch {}
        return null;
    }
    // Enforce the limit even without Content-Length.
    async function read(url, limit, signal) {
        const response = await fetch(url, { signal, redirect: 'error', credentials: 'same-origin' });
        if (!response.ok) throw Error('error');
        if (Number(response.headers.get('Content-Length')) > limit) throw Error('size');
        const reader = response.body?.getReader();
        const parts = [];
        let bytes = 0;
        while (reader) {
            const { value, done } = await reader.read();
            if (done) break;
            bytes += value.length;
            if (bytes > limit) throw Error('size');
            parts.push(value);
        }
        return new Blob(parts, { type: response.headers.get('Content-Type') || '' });
    }

    async function bitmap(blob) {
        const b = new Uint8Array(await blob.slice(0,12).arrayBuffer());
        const key = String.fromCharCode(...b);
        const mime = key.startsWith('\x89PNG\r\n\x1a\n') ? 'png' :
            key.startsWith('\xff\xd8\xff') ? 'jpeg' :
            /^GIF8[79]a/.test(key) ? 'gif' :
            key.startsWith('RIFF') && key.endsWith('WEBP') ? 'webp' : '';
        if (!mime) throw Error('unsupported');
        return blob.slice(0, blob.size, 'image/' + mime);
    }

    // Formatting only. Drop attributes before attaching the fragment.
    async function markdown(text, signal) {
        const api = await global.JquanUI.import('mdViewer', { install: false });
        if (signal.aborted) return;
        const { html } = await api.parse(text, { anchor:false, sanitize:true, highlight:false, mermaid:false });
        const box = create('template', '');
        box.innerHTML = html;
        const styles = { H1:'text-2xl font-bold', H2:'text-xl font-semibold', H3:'text-lg font-semibold',
            UL:'list-disc pl-5', OL:'list-decimal pl-5', PRE:'overflow-auto bg-slate-100 p-3 rounded-lg',
            TH:'border p-2', TD:'border p-2', BLOCKQUOTE:'border-l-2 pl-3' };
        for (const el of box.content.querySelectorAll('*')) {
            if (!/^(H[1-6]|P|BR|HR|STRONG|EM|B|I|DEL|S|PRE|CODE|BLOCKQUOTE|UL|OL|LI|TABLE|THEAD|TBODY|TR|TH|TD|DIV|FIGURE|FIGCAPTION|A)$/.test(el.tagName)) {
                el.remove();
                continue;
            }
            for (const attr of [...el.attributes]) el.removeAttribute(attr.name);
            if (styles[el.tagName]) el.className = styles[el.tagName];
        }
        return box.content;
    }

    function mount(target, options = {}) {
        const root = resolve(target);
        if (!root) return null;
        if (instances.has(root)) return instances.get(root);
        const attr = key => root.getAttribute('data-file-preview-' + key);
        const auto = (options.mode ?? attr('mode')) === 'auto';
        const limit = Number(options.maxBytes ?? attr('max-bytes'));
        const cap = Number.isSafeInteger(limit) && limit > 0 ? limit : 0;
        const office = options.office ?? (attr('office') === 'true');
        const pdf = options.pdfBase && address(options.pdfBase);
        let maxBytes;
        const saved = [...root.childNodes];
        const header = create('div','flex flex-wrap items-center gap-3');
        const label = create('strong','min-w-0 flex-1 break-all text-sm font-semibold');
        const button = create('button','rounded-lg bg-slate-900 px-4 py-2 text-sm text-white','预览');
        button.type = 'button';
        const link = create('a','text-sm underline','下载');
        link.rel = 'noopener noreferrer';
        const note = create('p','text-sm text-slate-500');
        note.setAttribute('role','status');
        const body = create('div','grid min-w-0 gap-3 overflow-auto max-h-96 break-words');
        header.append(label,button,link);
        root.replaceChildren(header,note,body);
        let state, source, file, blocked, task, objectUrl, download;
        const live = () => instances.get(root) === handle;

        function cancel() {
            task?.abort();
            task = null;
            body.replaceChildren();
            if (objectUrl) URL.revokeObjectURL(objectUrl);
            objectUrl = null;
        }
        function publish(status, reason = '') {
            state.status = status;
            state.fallbackReason = reason;
            button.hidden = !!blocked || status === 'ready';
            button.disabled = status === 'loading';
            button.textContent = status === 'fallback' ? '重试' : '预览';
            note.textContent = notices[reason] || (status === 'loading' ? '正在加载…' : '');
            note.hidden = !note.textContent;
            const detail = { ...state };
            root.dispatchEvent(new CustomEvent('jquan:file-preview:' + status, { bubbles:true, detail }));
            return detail;
        }
        async function render() {
            if (!live()) return null;
            if (blocked) return { ...state };
            cancel();
            const controller = task = new AbortController();
            const { signal } = controller;
            const current = () => task === controller && live();
            let timer;
            let rejectJob;
            const stopped = new Promise((resolve,reject) => {
                rejectJob = reject;
                timer = setTimeout(() => reject(Error('timeout')),15000);
                signal.addEventListener('abort', () => { clearTimeout(timer); resolve(null); }, {once:true});
            });
            function fallback(error) {
                cancel();
                return publish('fallback',['size','unsupported','timeout'].includes(error.message) ? error.message : 'error');
            }
            const work = async () => {
                const blob = file || await read(source.href, maxBytes, signal);
                if (!current()) return null;
                state.bytes = blob.size;
                const mime = blob.type.split(';')[0].trim();
                const { adapter } = state;
                let content;
                if (['pdf','docx','xlsx'].includes(adapter)) {
                    const viewer = await import('../adapters/filePreview.mjs');
                    if (!current()) return null;
                    content = await viewer.open(adapter, blob, signal, create, pdf, error => {
                        if (current()) state.status === 'loading' ? rejectJob(error) : fallback(error);
                    });
                } else if (/html|xml|svg|javascript/.test(mime)) {
                    throw Error('unsupported');
                } else if (adapter === 'image') {
                    const data = await bitmap(blob);
                    if (!current()) return null;
                    content = create('img','mx-auto max-w-full max-h-96 object-contain');
                    content.alt = state.name;
                    content.src = objectUrl = URL.createObjectURL(data);
                    await content.decode();
                } else {
                    const text = new TextDecoder('utf-8',{fatal:true}).decode(await blob.arrayBuffer());
                    if (!current()) return null;
                    if (text.includes('\0')) throw Error('unsupported');
                    content = state.adapter === 'markdown' ? await markdown(text, signal) :
                        create('pre','whitespace-pre-wrap break-words text-sm',text);
                }
                if (!current()) return null;
                body.replaceChildren(content);
                return publish('ready');
            };
            state.bytes = 0;
            publish('loading');
            if (!current()) return null;
            try {
                return await Promise.race([work(),stopped]);
            } catch (error) {
                if (!current()) return null;
                return fallback(error);
            } finally {
                // Keep the signal alive for pagination and worker teardown.
                clearTimeout(timer);
            }
        }

        function setSrc(input) {
            if (!live()) return null;
            cancel();
            if (download) URL.revokeObjectURL(download);
            download = null;
            const item = typeof input === 'string' || input instanceof File ? {src:input} : input;
            file = item.src instanceof File ? item.src : null;
            source = file ? null : address(item.src, options.allowedOrigins);
            let name = String(item.name || file?.name || source?.pathname.split('/').pop() || '文件');
            if (!file && !item.name) { try { name = decodeURIComponent(name); } catch {} }
            const ext = name.includes('.') ? name.toLowerCase().split('.').pop() : '';
            const documentType = (ext === 'pdf' && pdf) || (office === true && ['docx','xlsx'].includes(ext));
            const ceiling = (ext === 'xlsx' ? 12 : 8) * 1048576;
            maxBytes = documentType ? Math.min(cap || ceiling, ceiling) : cap || 2097152;
            const adapter = documentType ? ext : Object.keys(types).find(key => types[key].includes(ext)) || 'download';
            blocked = !file && !source ? 'address' : adapter === 'download' ? 'unsupported' :
                (file?.size ?? item.size) > maxBytes ? 'size' : '';
            state = { name, adapter, bytes:0 };
            label.textContent = name;
            link.hidden = !file && !source;
            link.removeAttribute('href');
            if (file) link.href = download = URL.createObjectURL(file.slice(0,file.size,'application/octet-stream'));
            else if (source) link.href = source.href;
            link.download = name;
            if (!blocked && auto) render();
            else publish(blocked ? 'fallback' : 'idle',blocked);
            return handle;
        }
        const handle = {
            render, setSrc,
            getState() { return live() ? { ...state } : null; },
            destroy() {
                if (!live()) return false;
                instances.delete(root);
                cancel();
                if (download) URL.revokeObjectURL(download);
                button.removeEventListener('click',render);
                root.replaceChildren(...saved);
                return true;
            }
        };
        instances.set(root, handle);
        button.addEventListener('click',render);
        return setSrc({src:options.src ?? attr('src'), name:options.name ?? attr('name'), size:options.size ?? attr('size')});
    }
    const getHandle = target => instances.get(resolve(target)) || null;
    components.filePreviewApi = { mount, getHandle, destroy:target => getHandle(target)?.destroy() || false };
    components.filePreview = {
        name:'jquanui-file-preview', version:'1.1.0', requires:[],
        install(api) {
            api.addBehaviors({
                selector:'[jq-file-preview]',
                setup(node) {
                    const handle = mount(node);
                    return () => handle?.destroy();
                }
            });
        }
    };
})(window);
