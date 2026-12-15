#!/usr/bin/env node
'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict'), http = require('node:http');
const { spawn } = require('node:child_process');
async function probeEX(){
 const byId=id=>document.getElementById(id);
 const input=byId('ex-search'),select=byId('theme-select');
 const check=(ok,msg)=>{if(!ok)throw Error(msg);};
 const settle=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
 const rgb=name=>getComputedStyle(document.documentElement).getPropertyValue('--'+name).trim().replace(/\s+/g,', ');
 const go=async id=>{document.querySelector('#ex-nav a[href="#'+id+'"]').click();await new Promise(r=>setTimeout(r,90));await settle();};
 const grid=byId('ex-grid');
 const blocks=async (host,label)=>{
    const nodes=[...host.querySelectorAll('pre')];
    check(nodes.length,label+' missing source');
    for(let i=0;i<80 && nodes.some(n=>!n.querySelector('[jq-code-copy]'));i++) await settle();
    for(const pre of nodes){
        check(pre.matches('[jq-code-rendered="true"]') && pre.querySelector('[jq-code-content]') &&
            pre.querySelector('[jq-code-copy]') && getComputedStyle(pre).backgroundColor==='rgb(248, 250, 252)' &&
            getComputedStyle(pre,'::before').content!=='none' && getComputedStyle(pre,'::before').backgroundColor==='rgba(99, 102, 241, 0.6)', label+' missing EX codeBlock');
    }
    return nodes;
 };
 const animated=async (el,label)=>{
    const before=getComputedStyle(el).transform;
    await new Promise(r=>setTimeout(r,120));
    check(before!=='none' && getComputedStyle(el).transform!==before,label+' static');
 };
 const drawer=document.querySelector('main details');
 drawer.open=true;
 const [intro]=await blocks(drawer,'intro');
 const container=intro.closest('.theme-indigo');
 check(container,'missing EX theme container');
 container.classList.replace('theme-indigo','theme-red');
 check(getComputedStyle(intro,'::before').backgroundColor==='rgba('+rgb('red-500')+', 0.6)','EX theme override');
 container.classList.replace('theme-red','theme-indigo');
 check(intro.textContent.includes('JquanUIex@3.0.css'),'intro source');
 drawer.open=false;
 check(!document.querySelector('#ex-nav a[href="#reference"],#ex-mobile option[value="reference"]'),'unexpected unclassified EX rules');
 check(document.querySelectorAll('[data-role-sample]').length===12,'theme roles');
 check(select?.length===40,'Themes '+select?.length);
 for(const opt of select.options){
    select.value=opt.value;select.dispatchEvent(new Event('change'));
    const el=byId('theme-preview');
    const colors=['primary','secondary','accent'].map(k=>getComputedStyle(el.querySelector('.solid-'+k)).backgroundColor);
    for(const sample of document.querySelectorAll('[data-role-sample]')){
        const [type,role]=sample.dataset.roleSample.split('-');
        const actual=getComputedStyle(sample)[{bg:'backgroundColor',text:'color',solid:'backgroundColor',border:'borderTopColor'}[type]];
        check(actual===colors[['primary','secondary','accent'].indexOf(role)],opt.value+' '+sample.dataset.roleSample+' '+actual+' '+colors);
    }
    check(colors[0]==='rgb('+rgb(select.value.slice(6)+'-500')+')'&&new Set(colors).size===3,'Theme '+select.value+' '+colors);
 }
 const [themeSource]=await blocks(grid,'theme');
 check(themeSource.textContent.includes(select.value),'stale theme source');
 const samples={bg:'backgroundColor',solid:'backgroundColor',text:'color',border:'borderTopColor',ring:'boxShadow'};
 for(const [id,key] of Object.entries(samples)){
    await go(id);
    const nodes=document.querySelectorAll('#ex-grid button>span:first-child');
    if (id==='ring') {
        for(let i=0;i<60 && getComputedStyle(nodes[0]).boxShadow==='none';i++)await settle();
    }
    if(id==='bg'){
        const aliases=[...grid.querySelectorAll('button')].filter(btn=>!btn.querySelector('span'));
        check(aliases.length===36 && aliases.some(btn=>btn.textContent==='placergold') && aliases.some(btn=>btn.textContent==='bg-placergold'),'background aliases');
    }
    check(nodes.length===180,id+' count '+nodes.length);
    for(const node of nodes){
        const token=Array.from(node.classList).find(c=>new RegExp('^'+id+'-[a-z]+-[0-9]+$').test(c));
        const expected=rgb(token.slice(id.length+1)),actual=getComputedStyle(node)[key];
        check(expected&&actual.includes(expected),token+' => '+actual+' expected '+expected);
    }
 }
 check(!JquanUIComponents.codeBlockApi.getState(themeSource),'detached theme handle');
 for(const id of ['texture','gradient','mesh','motion','fonts','type','deco','code','classic','buttons','loaders','tips']){
    await go(id);
    check(grid.querySelector('article'),id+' empty');
    check(drawer.querySelector('pre')===intro && !!JquanUIComponents.codeBlockApi.getState(intro),'drawer remounted');
    if(['motion','deco','code','tips'].includes(id)){
        const detail=grid.querySelector('details');
        if(detail) {detail.open=true;await settle();}
        const nodes=await blocks(grid,id);
        if(id==='motion'||id==='deco'){
            check(nodes.length===grid.querySelectorAll('article').length && nodes.every(n=>!n.textContent.includes('style=')),id+' inline styles');
        }
        if(id==='deco') check(nodes.some(n=>n.textContent.includes('absolute inset-0 z-0 overflow-hidden rounded-[inherit] pointer-events-none w-full h-full')),'decoration atomic classes');
        if(id==='code'){
            const api=JquanUIComponents.codeBlockApi;
            check(grid.querySelector('span.code') && api.getState(nodes[0]).code.includes('class="code"'),'inline code');
            const html=api.getState(nodes[2]).code;
            check(nodes.length===3 && html.includes('JquanUI.import') && html.includes('<button class="solid-primary">'),'code usage');
            const template=document.createElement('template');
            template.innerHTML=html;
            const source=template.content.querySelector('#example-source'),pre=template.content.querySelector('pre');
            grid.append(source,pre);
            const handle=await api.mount(pre);
            check(handle.state().code===api.getState(nodes[1]).code && !pre.querySelector('button.solid-primary'),'raw source round trip');
            handle.destroy();source.remove();pre.remove();
        }
    }
    if(id==='motion'){
        const vortex=grid.querySelector('.bg-vortexfade');
        const ring=vortex.querySelector('.drive li');
        check(vortex.querySelectorAll('.shadows li').length===10 && vortex.querySelectorAll('.drive li').length===10 &&
          getComputedStyle(ring).borderTopWidth==='1px' && getComputedStyle(ring).boxShadow!=='none','vortex layers');
        await animated(ring,'vortex');
        for(const [name,selector,count] of [['bg-clouds','svg rect',3],['bg-abstract-spin','svg path',4]]){
            const el=grid.querySelector('.'+name);
            const parts=el.querySelectorAll(selector);
            check(parts.length===count && el.closest('article').querySelector('[jq-code-content]').textContent.includes(el.outerHTML),name+' structure');
            if(name==='bg-clouds'){
                check(el.querySelectorAll('radialGradient').length===3 && el.querySelector('.clouds-text').textContent==='Jquan UI','cloud gradients');
                for(const rect of parts) check(document.getElementById(rect.getAttribute('fill').slice(5,-1)), 'missing gradient');
            } else {
                check(parts[0].getAttribute('fill')==='#9b5de5' && getComputedStyle(parts[2]).transformOrigin==='84px 93px','spin origin');
            }
            await Promise.all([...parts].map(part=>animated(part,name)));
        }
        check(getComputedStyle(grid.querySelector('.caterpillar-animated .center')).borderTopWidth==='20px','caterpillar');
    }
    if(id==='loaders'){
        const loader=grid.querySelector('.loader-whirlwind');
        for(const pseudo of [null,'::before','::after']){
            const s=getComputedStyle(loader,pseudo);
            check(s.borderTopWidth==='4px' && s.borderTopColor!==s.borderRightColor,'whirlwind '+pseudo);
        }
        await animated(loader,'whirlwind');
    }
    if(id==='fonts'||id==='type'){
        const fonts=[...grid.querySelectorAll('article code')].filter(n=>n.textContent.startsWith('font-'));
        check(fonts.length===(id==='fonts'?11:0),id+' font count '+fonts.length);
        const names=['monoton','iceland','pacifico','pressstart','audiowide','vampiroone','fredokaone','dawning','sniglet'];
        for(const name of names){
            const sample=grid.querySelector('.text-'+name);
            check(!!sample===(id==='fonts'),name+' wrong group');
            if(sample){
                const faces=await document.fonts.load('24px '+getComputedStyle(sample).fontFamily,'Jquan UI');
                check(faces.length && faces[0].status==='loaded',name+' missing font');
            }
        }
    }
    if(id==='classic'){
        const gradients=[...grid.querySelectorAll('.bg-gradient')];
        check(gradients.length===22 && grid.querySelectorAll('.glowing').length===11,'classic gradient count');
        for(const el of gradients){
            const style=getComputedStyle(el);
            check(style.backgroundImage.includes('linear-gradient') && (style.boxShadow!=='none')===el.classList.contains('glowing'),el.className);
        }
    }
    if(id==='buttons'){
        for(const el of grid.querySelectorAll('article .btn')){
            const s=getComputedStyle(el);
            check(s.borderTopWidth==='1px' && parseFloat(s.paddingLeft)>0 && el.closest('article').querySelector('code').textContent===el.className,'button '+el.className);
            if(!el.matches('.btn-outline,.btn-transparent')) check(s.backgroundColor!=='rgba(0, 0, 0, 0)',el.className+' transparent');
        }
        for(const color of ['red','placergold']) check(getComputedStyle(grid.querySelector('.btn-'+color)).backgroundColor==='rgb('+rgb(color+'-500')+')',color);
        check(grid.querySelector('.btn-lg').offsetHeight>grid.querySelector('.btn-xs').offsetHeight,'button sizes');
    }
    check(document.querySelector('main').scrollWidth<=document.querySelector('main').clientWidth+1,id+' overflow');
 }
 const tips=document.querySelector('#ex-grid [data-tips]');
 tips.focus();await new Promise(r=>setTimeout(r,360));
 check(getComputedStyle(tips,'::after').visibility==='visible','tips focus '+JSON.stringify([tips.matches(':focus'),tips.outerHTML,getComputedStyle(tips,'::after').content,getComputedStyle(tips,'::after').opacity]));
 tips.setAttribute('jq-tooltip-ready','');
 check(getComputedStyle(tips,'::after').content==='none','tips takeover');
 for(const [term,selector] of [['.text-secondary','[data-role-sample="text-secondary"]'],['.bg-placergold','[title="bg-placergold-500"]'],['.code','span.code']]){
    input.value=term;
    input.dispatchEvent(new Event('input'));
    check(grid.querySelector(selector) && !grid.textContent.includes('查看 CSS 规则'),term+' classification');
 }
 input.value='loader-shadowring';
 input.dispatchEvent(new Event('input'));
 return {count:document.querySelectorAll('#ex-nav a').length,mobile:byId('ex-mobile').options.length,
 results:document.querySelectorAll('#ex-grid article').length,loader:!!document.querySelector('#ex-grid .loader-shadowring')};
}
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
            res.end(`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/css/app.css"><script>window.JQUAN_CONFIG={cascadeLayers:${url.searchParams.get('layers') === 'true'},theme:{extend:{fontFamily:{mono:['A4 Project Mono','monospace']}}}};</script><script src="/${['js/JquanUI@core.min.js','dist/full/JquanUI@full.js'].includes(url.searchParams.get('entry')) ? url.searchParams.get('entry') : 'dist/core/JquanUI@Core.js'}"></script></head><body class="bg-white text-slate-900"><p id="atomic" class="font-mono">Atomic font</p><p id="legacy" class="font-misans-regular">Legacy font retained</p><div id="chrome" class="nav-group-content"><div class="nav-group-inner">Navigation</div></div></body></html>`);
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
            for (const file of ['dist/core/JquanUI@Core.js','js/JquanUI@core.min.js','dist/full/JquanUI@full.js']) {
                await navigate('/fixture?entry='+encodeURIComponent(file));
                const colors=await evaluate(`[!!JquanUI.resolve('bg-red-500'),!!JquanUI.resolve('bg-placergold-500'),getComputedStyle(document.documentElement).getPropertyValue('--placergold-500')]`);
                assert.deepEqual(colors,[true,false,''],file);
                console.log('EX isolation '+file+' ok');
            }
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
                        actual: getComputedStyle(node).backgroundColor === 'rgba(0, 0, 0, 0)' && getComputedStyle(node.closest('pre')).backgroundColor === 'rgb(246, 248, 252)' && getComputedStyle(node).color === 'rgb(39, 54, 77)' && parseFloat(getComputedStyle(node).paddingLeft) >= 14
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
                if (route === 'font') {
                    const surface = await evaluate(`(() => {
                        const pre=Array.from(document.querySelectorAll('#app-container pre')).find(el=>el.textContent.includes('font-[700_1rem/1.5_sans-serif]'));
                        return pre && { outer:getComputedStyle(pre.parentElement).backgroundColor, surface:getComputedStyle(pre).backgroundColor };
                    })()`);
                    assert.deepEqual(surface,{outer:'rgba(0, 0, 0, 0)',surface:'rgb(246, 248, 252)'});
                    console.log('Font shorthand: transparent wrapper, light code surface');
                }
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
            assert.equal(result.layer,null); assert(old ? result.importedRules > 100 : result.importedRules === 0);
            assert.equal(result.projectFont, !(old && layers)); assert.equal(result.legacyFont,old); assert.equal(result.fontFaces > 0,old); assert.equal(result.chrome, 'grid');
            console.log(`${label} layers=${layers} ${JSON.stringify(result)}`);
        }
        if (!snapshot) {
            if(process.env.JQUAN_STYLE_SHOTS) fs.mkdirSync(process.env.JQUAN_STYLE_SHOTS, { recursive: true });
            for (const width of [1280, 390]) {
                await command('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false });
                for (const page of ['index.html', 'components.html', 'admin-blocks.html', 'ex.html']) {
                    await navigate('/' + page);
                    const selector = page === 'index.html' ? '#app-container h1' : page === 'components.html' ? '#component-sidebar .component-nav-item' : '[data-jquan-docs-nav] a';
                    let ready = false;
                    for (let i = 0; i < 160 && !ready; i++) { ready = await evaluate(`!!document.querySelector(${JSON.stringify(selector)})`); if (!ready) await delay(40); }
                    assert(ready, page + ' content rendered');
                    const result = await evaluate(`(()=>{const body=getComputedStyle(document.body),sheet=Array.from(document.styleSheets).find(sheet=>sheet.href?.endsWith('/css/app.css'));return {page:location.pathname,width:innerWidth,layer:Array.from(document.styleSheets).flatMap(s=>Array.from(s.cssRules)).find(r=>r.type===CSSRule.IMPORT_RULE && r.href.includes('JquanUIex@'))?.layerName||null,body:body.display,overflow:document.documentElement.scrollWidth>innerWidth,nav:!!document.querySelector('[data-jquan-docs-nav] a')};})()`);
                    assert.equal(result.layer, page==='ex.html' ? 'extras' : null); assert.equal(result.body, 'flex'); assert.equal(result.overflow, false); assert(result.nav);
                    if(process.env.JQUAN_STYLE_SHOTS) fs.writeFileSync(path.join(process.env.JQUAN_STYLE_SHOTS, `${page.slice(0,-5)}-${width}.png`), Buffer.from((await command('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
                    assert(await evaluate(`Array.from(document.querySelectorAll('[data-jquan-docs-nav] a i')).filter(icon=>getComputedStyle(icon,'::before').content!=='none').length===4`),page+' navigation icons');
                    if(page==='admin-blocks.html'){
                        await command('Emulation.setFocusEmulationEnabled',{enabled:true});
                        for(const id of ['breadcrumb','pages','tags','stripedTable','starRating','card','imghover']){
                            await evaluate('location.hash='+JSON.stringify(id));
                            let found=false;
                            for(let i=0;i<45&&!found;i++){
                                await delay(40);
                                found=await evaluate('!!document.querySelector("#source-'+id+'-0 code")');
                            }
                            assert(found,'Missing static layout '+id);
                            if(id==='card'||id==='imghover'){
                                const before=await evaluate(`(async()=>{
                                    const link=document.querySelector('a.group[href="./examples/video-bg-lake.webp"]');
                                    const img=link.querySelector('img');
                                    await img.decode();
                                    const initial=getComputedStyle(img).clipPath;
                                    link.focus();
                                    return initial;
                                })()`);
                                await delay(650);
                                const state=await evaluate(`(()=>{
                                    const link=document.querySelector('a.group[href="./examples/video-bg-lake.webp"]');
                                    return [getComputedStyle(link.firstElementChild).transform,getComputedStyle(link.querySelector('img')).clipPath,
                                      getComputedStyle(link.lastElementChild).opacity,getComputedStyle(link.children[1]||link).backgroundImage];
                                })()`);
                                if(id==='card') assert(state[0].startsWith('matrix3d(-1'),JSON.stringify(state));
                                else assert(before!==state[1] && state[1].startsWith('polygon(50%') && state[2]==='1' && state[3].includes('repeating-linear-gradient'),JSON.stringify({before,state}));
                                if(process.env.JQUAN_STYLE_SHOTS) fs.writeFileSync(path.join(process.env.JQUAN_STYLE_SHOTS,id+'-'+width+'.png'),Buffer.from((await command('Page.captureScreenshot',{format:'png'})).data,'base64'));
                            }
                        }
                        console.log('UI '+width+' 7 static layouts ok');
                    }
                    if(page==='ex.html'){
                        await command('Emulation.setFocusEmulationEnabled',{enabled:true});
                        const gallery = await evaluate('('+probeEX.toString()+')()');
                        assert.deepEqual(gallery,{count:18,mobile:18,results:1,loader:true});
                        console.log('EX '+width+' 40 themes, 900 swatches, 20 fonts, 22 gradients, motion, buttons, codeBlock and tips ok');
                    }
                    console.log('DOC ' + JSON.stringify(result));
                }
            }
            await navigate('/examples/dom-resolver.html');
            assert.equal(await evaluate(`Array.from(document.styleSheets).some(sheet=>sheet.href?.includes('/css/'))`), false);
        }
        console.log(`${label} layer=${old ? 'unmarked' : 'extras only on ex.html'}; layered-Core-font=${old ? 'overridden' : 'preserved'}; legacy-font=${old?"preserved":"isolated"}`);
    } finally {
        for (const request of pending.values()) clearTimeout(request.timer);
        socket?.close(); browser.kill(); await new Promise(resolve => server.close(resolve));
    }
}
main().catch(error => { console.error(error.stack || error); process.exitCode = 1; });
