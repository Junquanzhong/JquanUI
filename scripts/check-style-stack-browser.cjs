#!/usr/bin/env node
'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict'), http = require('node:http');
const { spawn } = require('node:child_process');
const root = path.resolve(__dirname, '..'), evidence = path.join(root, 'verification/legacy-style-stack-2026-11-17');
const option = key => process.argv.includes(key) ? process.argv[process.argv.indexOf(key) + 1] : null;
const snapshot = option('--snapshot');
assert(!snapshot || ['baseline', 'rollback-copy'].includes(snapshot));
const old = !!snapshot, label = snapshot === 'baseline' ? 'BASELINE' : snapshot ? 'ROLLBACK' : 'MODIFIED';
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

async function main() {
    const server = http.createServer((req, res) => {
        const url = new URL(req.url, 'http://localhost');
        if (url.pathname === '/fixture') {
            res.setHeader('Content-Type', 'text/html;charset=utf-8');
            res.end(`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/css/app.css"><script>window.JQUAN_CONFIG={cascadeLayers:${url.searchParams.get('layers') === 'true'},theme:{extend:{fontFamily:{mono:['A4 Project Mono','monospace']}}}};</script><script src="/dist/core/JquanUI@Core.js"></script></head><body class="bg-white text-slate-900"><p id="atomic" class="font-mono">Atomic font</p><p id="legacy" class="font-misans-regular">Legacy font retained</p><div id="chrome" class="nav-group-content"><div class="nav-group-inner">Navigation</div></div></body></html>`);
            return;
        }
        let rel = decodeURIComponent(url.pathname).slice(1);
        if (snapshot && rel === 'css/app.css') rel = path.relative(root, path.join(evidence, snapshot, rel));
        const file = path.resolve(root, rel), relative = path.relative(root, file);
        if (relative.startsWith('..') || path.isAbsolute(relative) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
            res.writeHead(404); res.end(); return;
        }
        const ext = path.extname(file);
        res.setHeader('Content-Type', ext === '.css' ? 'text/css' : /\.m?js$/.test(ext) ? 'text/javascript' : ext === '.html' ? 'text/html;charset=utf-8' : 'application/octet-stream');
        fs.createReadStream(file).pipe(res);
    });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const executable = process.env.JQUAN_BROWSER || ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
    assert(executable, 'Set JQUAN_BROWSER to Chromium');
    const port = 18000 + Math.floor(Math.random() * 400);
    const browser = spawn(executable, ['--headless=new', '--disable-gpu', '--no-sandbox', `--remote-debugging-port=${port}`,
        `--user-data-dir=${path.join(root, '.tmp/style-stack-' + Date.now())}`, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
    let socket, sequence = 0; const pending = new Map();
    try {
        let pages;
        for (let i = 0; i < 100 && !pages; i++) {
            try { pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); } catch {}
            if (!pages) await delay(100);
        }
        assert(pages, 'Browser startup timeout');
        socket = new WebSocket(pages.find(page => page.type === 'page').webSocketDebuggerUrl);
        await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
        socket.onmessage = event => {
            const message = JSON.parse(event.data), request = pending.get(message.id);
            if (!request) return;
            clearTimeout(request.timer); pending.delete(message.id);
            message.error ? request.reject(Error(JSON.stringify(message.error))) : request.resolve(message.result);
        };
        const command = (method, params = {}) => new Promise((resolve, reject) => {
            const id = ++sequence, timer = setTimeout(() => { pending.delete(id); reject(Error(method + ' timeout')); }, 20000);
            pending.set(id, { resolve, reject, timer }); socket.send(JSON.stringify({ id, method, params }));
        });
        const evaluate = async expression => {
            const result = await command('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
            assert(!result.exceptionDetails, JSON.stringify(result.exceptionDetails)); return result.result.value;
        };
        const navigate = async url => {
            await evaluate('window.previousStylePage=true');
            await command('Page.navigate', { url: `http://127.0.0.1:${server.address().port}${url}` });
            for (let i = 0; i < 160; i++) {
                if (await evaluate('!window.previousStylePage&&document.readyState==="complete"&&!!window.JquanUI&&JquanUI.isReady()')) return;
                await delay(40);
            }
            throw Error('Navigation timeout ' + url);
        };
        await command('Page.enable'); await command('Network.enable');
        await command('Network.setBlockedURLs', { urls: ['https://unpkg.com/*', 'https://fonts.googleapis.com/*'] });
        if (!snapshot) {
            await navigate('/index.html');
            const routes = await evaluate("docApp.navTree.flatMap(group => group.items.map(item => item.path))");
            let blocks = 0, raw = 0, highlighted = 0, missing = 0, opaque = 0;
            const failures = [];
            const nextFrame = 'new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))';
            const inspect = async label => {
                const result = await evaluate(`(() => {
                    const root = document.querySelector('#app-container');
                    const nodes = Array.from(root.querySelectorAll('pre code'), node => ({
                        enhanced: node.parentElement.tagName !== 'PRE',
                        transparent: node.classList.contains('bg-transparent'),
                        actual: getComputedStyle(node).backgroundColor === 'rgba(0, 0, 0, 0)'
                    }));
                    return { nodes, rendered: !!root.querySelector('h1'),
                        inline: Array.from(root.querySelectorAll('code:not(pre code)')).some(node => !node.classList.contains('bg-transparent')) };
                })()`);
                if (!result.rendered) failures.push(label + ' (failed to render)');
                blocks += result.nodes.length;
                raw += result.nodes.filter(node => !node.enhanced).length;
                highlighted += result.nodes.filter(node => node.enhanced).length;
                missing += result.nodes.filter(node => !node.transparent).length;
                opaque += result.nodes.filter(node => !node.actual).length;
                if (result.nodes.some(node => !node.transparent || !node.actual)) failures.push(label);
                return result;
            };
            for (const route of routes) {
                await evaluate('docApp.loadComponent(' + JSON.stringify(route) + ').then(() => ' + nextFrame + ')');
                await inspect(route);
            }
            await evaluate('docApp.loadComponent("build-toolchain")');
            const inline = (await inspect('build-toolchain inline code')).inline;
            const switched = await evaluate(`(() => {
                const host = document.querySelector('#build-toolchain-code-host');
                const before = host.querySelector('code');
                document.querySelector('[data-build-pipeline="vite"]').click();
                return before !== host.querySelector('code') && host.textContent.includes('vitePlugin');
            })()`);
            await evaluate(nextFrame);
            await inspect('build-toolchain switched code');
            console.log('CSS docs routes=' + routes.length + ' blocks=' + blocks + ' raw=' + raw + ' enhanced=' + highlighted
                + ' missing=' + missing + ' opaque=' + opaque + ' inline=' + inline + ' switched=' + switched);
            assert(raw > 0 && highlighted > 0 && inline && switched, 'Code-block coverage incomplete');
            assert.equal(failures.length, 0, 'Code blocks missing transparent backgrounds: ' + failures.join(', '));
        }
        for (const layers of [false, true]) {
            await navigate('/fixture?layers=' + layers);
            const result = await evaluate(`(()=>{
                const sheet=Array.from(document.styleSheets).find(sheet=>sheet.href?.endsWith('/css/app.css'));
                const imported=Array.from(sheet.cssRules).find(rule=>rule.type===CSSRule.IMPORT_RULE);
                return {layer:imported?.layerName||null,importedRules:imported?.styleSheet?.cssRules.length||0,
                    projectFont:getComputedStyle(document.getElementById('atomic')).fontFamily.includes('A4 Project Mono'),
                    legacyFont:getComputedStyle(document.getElementById('legacy')).fontFamily.includes('MiSans Regular'),
                    chrome:getComputedStyle(document.getElementById('chrome')).display,
                    fontFaces:Array.from(imported?.styleSheet?.cssRules||[]).filter(rule=>rule.type===CSSRule.FONT_FACE_RULE).length};
            })()`);
            assert.equal(result.layer, old ? null : 'legacy'); assert(result.importedRules > 100);
            assert.equal(result.projectFont, !(old && layers)); assert(result.legacyFont); assert(result.fontFaces > 0); assert.equal(result.chrome, 'grid');
            console.log(`${label} layers=${layers} ${JSON.stringify(result)}`);
        }
        if (!snapshot) {
            fs.mkdirSync(evidence, { recursive: true });
            for (const width of [1280, 390]) {
                await command('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false });
                for (const page of ['index.html', 'components.html', 'admin-blocks.html']) {
                    await navigate('/' + page);
                    const selector = page === 'index.html' ? '#app-container h1' : page === 'components.html' ? '#component-sidebar .component-nav-item' : '[data-jquan-docs-nav] a';
                    let ready = false;
                    for (let i = 0; i < 160 && !ready; i++) { ready = await evaluate(`!!document.querySelector(${JSON.stringify(selector)})`); if (!ready) await delay(40); }
                    assert(ready, page + ' content rendered');
                    const result = await evaluate(`(()=>{const body=getComputedStyle(document.body),sheet=Array.from(document.styleSheets).find(sheet=>sheet.href?.endsWith('/css/app.css'));return {page:location.pathname,width:innerWidth,layer:Array.from(sheet.cssRules).find(rule=>rule.type===CSSRule.IMPORT_RULE)?.layerName,body:body.display,overflow:document.documentElement.scrollWidth>innerWidth,nav:!!document.querySelector('[data-jquan-docs-nav] a')};})()`);
                    assert.equal(result.layer, 'legacy'); assert.equal(result.body, 'flex'); assert.equal(result.overflow, false); assert(result.nav);
                    fs.writeFileSync(path.join(evidence, `${page.slice(0,-5)}-${width}.png`), Buffer.from((await command('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
                    console.log('DOC ' + JSON.stringify(result));
                }
            }
            await navigate('/qa-smoke.html');
            assert.equal(await evaluate(`Array.from(document.styleSheets).some(sheet=>sheet.href?.includes('/css/'))`), false);
        }
        console.log(`${label} layer=${old ? 'unmarked' : 'legacy'}; layered-Core-font=${old ? 'overridden' : 'preserved'}; legacy-font=preserved`);
    } finally {
        for (const request of pending.values()) clearTimeout(request.timer);
        socket?.close(); browser.kill(); await new Promise(resolve => server.close(resolve));
    }
}
main().catch(error => { console.error(error.stack || error); process.exitCode = 1; });
