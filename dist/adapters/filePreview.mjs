// Optional attachment viewers. Only render text nodes and a single PDF canvas.
function requireFormat(ok) {
    if (!ok) throw Error('unsupported');
}
function bound(ok) {
    if (!ok) throw Error('size');
}

function pager(create, signal, fail, paint) {
    const box = create('section','grid min-w-0 gap-3');
    const bar = create('div','flex flex-wrap items-center gap-2 text-sm');
    const output = create('div','min-w-0 overflow-auto');
    const status = create('span','tabular-nums');
    status.setAttribute('role','status');
    const button = name => create('button','rounded-lg border px-3 py-1 disabled:opacity-50',name);
    const back = button('上一页'), next = button('下一页');
    back.type = next.type = 'button';
    bar.append(back,status,next);
    box.append(bar,output);
    let current = 1, total, busy = false;
    async function show(number, count = total) {
        if (busy || signal.aborted) return;
        busy = true;
        total = count;
        back.disabled = next.disabled = true;
        status.textContent = '正在加载…';
        const timer = setTimeout(() => fail(Error('timeout')),15000);
        const stop = () => clearTimeout(timer);
        signal.addEventListener('abort',stop,{once:true});
        try {
            const view = await paint(number);
            signal.throwIfAborted();
            output.replaceChildren(view);
            current = number;
            status.textContent = number + ' / ' + total;
            back.disabled = number <= 1;
            next.disabled = number >= total;
        } finally {
            busy = false;
            stop();
            signal.removeEventListener('abort',stop);
        }
    }
    back.addEventListener('click',() => show(current-1).catch(fail),{signal});
    next.addEventListener('click',() => show(current+1).catch(fail),{signal});
    return { box, bar, show };
}

async function pdfView(data, signal, create, base, fail) {
    requireFormat(String.fromCharCode(...data.subarray(0,5)) === '%PDF-');
    const dir = new URL(base);
    dir.pathname = dir.pathname.replace(/\/?$/, '/');
    const lib = await import(new URL('pdf.mjs',dir).href);
    signal.throwIfAborted();
    const port = new Worker(new URL('pdf.worker.mjs',dir),{type:'module'});
    let worker, loading, render, canvas;
    signal.addEventListener('abort',() => {
        render?.cancel();
        if (canvas) canvas.width = canvas.height = 0;
        // Give PDF.js a chance to release fonts before terminating the port.
        let closed = false;
        const close = () => {
            if (closed) return;
            closed = true;
            clearTimeout(timer);
            worker?.destroy();
            port.terminate();
        };
        const timer = setTimeout(close,500);
        if (loading) loading.destroy().then(close,close);
        else close();
    },{once:true});
    port.addEventListener('error',() => fail(Error('error')),{signal});
    worker = lib.PDFWorker.create({port});
    loading = lib.getDocument({data,worker,isEvalSupported:false,useWasm:false,maxImageSize:8000000});
    const doc = await loading.promise;
    signal.throwIfAborted();
    canvas = create('canvas','mx-auto block h-auto max-w-full');
    canvas.setAttribute('role','img');
    const pages = pager(create,signal,fail,async number => {
        const page = await doc.getPage(number);
        signal.throwIfAborted();
        const {width,height} = page.getViewport({scale:1});
        const viewport = page.getViewport({scale:Math.min(2,1600/width,2400/height)});
        bound(viewport.width >= 1 && viewport.height >= 1);
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        canvas.setAttribute('aria-label','PDF 第 ' + number + ' 页');
        render = page.render({canvas,viewport});
        try { await render.promise; }
        finally { render = null; page.cleanup(); }
        return canvas;
    });
    await pages.show(1,doc.numPages);
    return pages.box;
}

const crcTable = Uint32Array.from({length:256},(_,n) => {
    for (let i=0;i<8;i++) n = (n>>>1) ^ (n&1 ? 0xedb88320 : 0);
    return n;
});
function crc32(bytes) {
    let crc = -1;
    for (const byte of bytes) crc = (crc>>>8) ^ crcTable[(crc^byte)&255];
    return (~crc)>>>0;
}

// Standard, single-volume ZIP only. Read selected XML parts in memory, never extract paths.
function archive(data, signal) {
    const view = new DataView(data.buffer);
    const u16 = i => view.getUint16(i,true);
    const u32 = i => view.getUint32(i,true);
    const decoder = new TextDecoder('utf-8',{fatal:true});
    let end = data.length-22;
    const first = Math.max(0,end-65535);
    while (end >= first && u32(end) !== 0x06054b50) end--;
    requireFormat(end >= first && u32(0) === 0x04034b50 && !u32(end+4));
    const count = u16(end+10);
    bound(count <= 1024);
    let i = u32(end+16);
    requireFormat(i+u32(end+12) === end && count === u16(end+8));
    const entries = new Map();
    for (let n=0; n<count; n++) {
        requireFormat(i+46 <= end && u32(i) === 0x02014b50);
        const name = decoder.decode(data.subarray(i+46,i+46+u16(i+28)));
        requireFormat(!entries.has(name));
        entries.set(name,i);
        i += 46+u16(i+28)+u16(i+30)+u16(i+32);
    }
    requireFormat(i === end);
    let remaining = 12*1048576;
    return async (name, optional = false) => {
        signal.throwIfAborted();
        const at = entries.get(name);
        if (at == null && optional) return null;
        requireFormat(at != null && !(u16(at+8)&1));
        const offset = u32(at+42), length = u32(at+24), method = u16(at+10);
        bound(length <= 8*1048576 && (remaining -= length) >= 0);
        requireFormat(u32(offset) === 0x04034b50 && [0,8].includes(method) && u16(offset+8) === method);
        const start = offset+30+u16(offset+26)+u16(offset+28);
        const stop = start+u32(at+20);
        requireFormat(stop <= u32(end+16));
        let stream = new Blob([data.subarray(start,stop)]).stream();
        if (method) stream = stream.pipeThrough(new DecompressionStream('deflate-raw'),{signal});
        const bytes = new Uint8Array(length);
        let used = 0;
        for await (const chunk of stream) {
            signal.throwIfAborted();
            bound(used+chunk.length <= length);
            bytes.set(chunk,used);
            used += chunk.length;
        }
        requireFormat(used === length && crc32(bytes) === u32(at+16));
        const xml = decoder.decode(bytes);
        requireFormat(!/<!DOCTYPE|<!ENTITY|<\?xml-stylesheet/i.test(xml));
        let tokens = 0;
        for (let pos=xml.indexOf('<'); pos>=0; pos=xml.indexOf('<',pos+1)) bound(++tokens <= 300000);
        const doc = new DOMParser().parseFromString(xml,'application/xml');
        requireFormat(!doc.getElementsByTagName('parsererror').length);
        return doc;
    };
}

const tags = (node, name) => Array.from(node.getElementsByTagNameNS('*',name));
function word(doc, create) {
    requireFormat(doc.documentElement.localName === 'document');
    const lines = [];
    const walker = doc.createTreeWalker(doc,NodeFilter.SHOW_ELEMENT);
    let el;
    while ((el = walker.nextNode())) {
        if (el.localName === 'p' || el.localName === 'br') lines.push('\n');
        if (el.localName === 'tab') lines.push('\t');
        if (el.localName === 't') {
            requireFormat(!el.childElementCount);
            lines.push(el.textContent);
        }
    }
    const text = lines.join('').trim();
    requireFormat(text);
    return create('div','whitespace-pre-wrap break-words leading-relaxed',text);
}

function column(index) {
    let result = '';
    for (; index; index = Math.floor((index-1)/26)) result = String.fromCharCode(65+(index-1)%26)+result;
    return result;
}

async function workbook(xml, signal, create, fail) {
    const book = await xml('xl/workbook.xml');
    const rels = await xml('xl/_rels/workbook.xml.rels');
    const paths = new Map(tags(rels,'Relationship').map(r => [r.getAttribute('Id'),r.getAttribute('Target')]));
    const strings = await xml('xl/sharedStrings.xml',true);
    const shared = strings ? tags(strings,'si').map(si => {
        requireFormat(!si.getElementsByTagNameNS('*','si').length);
        return si.textContent;
    }) : [];
    const sheets = tags(book,'sheet').filter(s => !/hidden/i.test(s.getAttribute('state')));
    requireFormat(sheets.length);
    bound(sheets.length <= 32);
    let rowsLeft = 5000, cellsLeft = 50000, charsLeft = 2000000;
    const tabs = create('select','min-w-0 max-w-full rounded-lg border p-1 text-sm');
    tabs.setAttribute('aria-label','工作表');
    const tables = [];
    for (const sheet of sheets) {
        const id = Array.from(sheet.attributes).find(a => a.localName === 'id')?.value;
        const path = paths.get(id);
        requireFormat(/^(?:\/xl\/)?worksheets\/[\w.-]+\.xml$/.test(path));
        const doc = await xml(path.startsWith('/') ? path.slice(1) : 'xl/'+path);
        const rows = tags(doc,'row');
        bound((rowsLeft -= rows.length) >= 0);
        let width = 0;
        const values = rows.map((row,i) => {
            const line = [row.getAttribute('r') || String(i+1)];
            for (const cell of row.children) {
                if (cell.localName !== 'c') continue;
                const ref = cell.getAttribute('r');
                let x = line.length;
                if (ref) {
                    const match = /^([A-Z]{1,3})\d+$/.exec(ref);
                    requireFormat(match);
                    x = [...match[1]].reduce((n,c) => 26*n+c.charCodeAt(0)-64,0);
                }
                bound(x <= 128 && --cellsLeft >= 0);
                const type = cell.getAttribute('t');
                let value = tags(cell,'v')[0]?.textContent ?? '';
                if (type === 's') {
                    requireFormat(/^\d+$/.test(value) && Number(value) < shared.length);
                    value = shared[Number(value)];
                }
                if (type === 'inlineStr') value = tags(cell,'is')[0]?.textContent || '';
                if (type === 'b') value = value === '1' ? 'TRUE' : 'FALSE';
                bound(value.length <= 32767 && (charsLeft -= value.length) >= 0);
                line[x] = value;
                width = Math.max(width,x);
            }
            return line;
        });
        tabs.append(create('option','',sheet.getAttribute('name')));
        tables.push({values,width});
    }
    const pageSize = 50;
    const pages = pager(create,signal,fail,number => {
        const {values,width} = tables[tabs.selectedIndex];
        const table = create('table','w-full border-collapse whitespace-nowrap text-sm');
        table.setAttribute('aria-label',tabs.value);
        const row = line => {
            const tr = create('tr','');
            for (let x=0; x<=width; x++) {
                const td = create(!line || !x ? 'th' : 'td','border px-3 py-1 text-left',line ? line[x] : column(x));
                if (!line || !x) td.scope = line ? 'row' : 'col';
                tr.append(td);
            }
            table.append(tr);
        };
        row();
        values.slice((number-1)*pageSize,number*pageSize).forEach(row);
        return table;
    });
    const select = () => pages.show(1,Math.max(1,Math.ceil(tables[tabs.selectedIndex].values.length/pageSize)));
    tabs.addEventListener('change',() => select().catch(fail),{signal});
    pages.bar.prepend(tabs);
    await select();
    return pages.box;
}

export async function open(type, blob, signal, create, base, fail) {
    const data = new Uint8Array(await blob.arrayBuffer());
    signal.throwIfAborted();
    if (type === 'pdf') return pdfView(data,signal,create,base,fail);
    const xml = archive(data,signal);
    if (type === 'docx') return word(await xml('word/document.xml'),create);
    return workbook(xml,signal,create,fail);
}
