#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),{spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..'),evidence=path.join(root,'verification/md-viewer-lifecycle-2026-11-19');
const index=process.argv.indexOf('--snapshot'),snapshot=index<0?null:process.argv[index+1];assert(!snapshot||['baseline','rollback-copy'].includes(snapshot));
const label=snapshot==='baseline'?'BASELINE':snapshot?'ROLLBACK':'MODIFIED',delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const entries={core:'dist/core/JquanUI@Core.js',min:'js/JquanUI@core.min.js',full:'dist/full/JquanUI@full.js',components:'dist/core/JquanUI@Core.js'};
const modules=process.argv.includes('--real-parser') && process.env.JQUAN_MD_MODULES;
if(process.argv.includes('--outline-example'))assert(modules,'--outline-example requires --real-parser and JQUAN_MD_MODULES');
if(process.argv.includes('--real-parser')){
 assert(modules,'Set JQUAN_MD_MODULES to the node_modules directory containing marked and dompurify');
 for(const [name,version] of [['marked','12.0.2'],['dompurify','3.1.6']]){
  assert.equal(JSON.parse(fs.readFileSync(path.join(modules,name,'package.json'),'utf8')).version,version,name);
 }
}
async function outlineCheck(){
 const wait=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
 const assert=(value,label)=>{if(!value)throw Error(label);};
 const api=await JquanUI.import('mdViewer',{install:false});
 document.body.innerHTML='<nav id="toc"></nav><h2 id="first">Outside</h2><div id="reader" style="height:240px;overflow:auto"><article id="article"></article></div>';
 const nav=document.getElementById('toc'),reader=document.getElementById('reader');
 const source=['# Intro','## First','Paragraph','## Second','Paragraph','## Last'].join('\n\n');
 const h=await api.mount('#article',{source,highlight:false,toc:true,tocSelector:'#toc'});
 assert(nav.querySelectorAll('a').length===4,'legacy links');
 assert(!performance.getEntriesByType('resource').some(entry=>entry.name.endsWith('/contentOutlinePanel.js')),'static TOC should not fetch a panel');
 const events=[];
 nav.addEventListener('jquan:content-outline-panel:change',e=>events.push(e.detail.action));
 const style=document.createElement('style');
 style.textContent='#article p {height:340px} #toc {max-height:140px;overflow:auto}';
 document.head.append(style);
 const panel=await api.mountToc(nav,h,{root:reader,levels:[2],offset:20});
 await wait();
 const active=()=>nav.querySelector('[aria-current=true]')?.dataset.id;
 assert(panel && active()==='first'&&nav.querySelectorAll('button').length===3,'filtered TOC');
 const second=nav.querySelector('[data-id=second]');
 second.focus({preventScroll:true});second.click();
 await wait();
 const top=()=>document.querySelector('#article #second').getBoundingClientRect().top-reader.getBoundingClientRect().top;
 assert(Math.abs(top()-20)<2 && active()==='second' && document.activeElement===second,'offset and focus '+top());
 await new Promise(resolve=>setTimeout(resolve,700));
 reader.scrollTop=reader.scrollHeight;
 await wait();
 assert(active()==='last'&&events.includes('scroll')&&second===document.activeElement,'end and focus');
 reader.scrollTop=0;await wait();
 assert(active()==='first','scroll back');
 reader.scrollTop=reader.scrollTop+top()+10;await wait();
 assert(active()==='second','before resize');
 reader.style.overflowAnchor='none';
 const image=document.createElement('img');
 image.style.cssText='display:block;height:200px';
 document.querySelector('#article #first').after(image);image.dispatchEvent(new Event('load'));await wait();
 assert(active()==='first','image relayout');
 await h.render({source:'## Changed\n\n## 再次'});await wait();
 assert(nav.querySelectorAll('button').length===2&&!nav.querySelector('a')&&active()==='changed','rerender');
 assert(panel.unobserve()&&!panel.unobserve(),'unobserve');
 assert(panel.observe({content:h.element(),root:reader}),'observe again');
 await h.render({source:['## 概述','A','## 概述','B','## 概述','C','## <b>末节</b>'].join('\n\n')});await wait();
 assert(!nav.querySelector('b') && nav.children[3].firstChild.textContent==='末节','heading text only');
 assert(getComputedStyle(reader.querySelector('[data-jq-md-heading-anchor]')).opacity==='0','hidden anchor');
 for(const [i,id] of ['概述','概述-2','概述-3'].entries()){
  nav.children[i].click();await wait();
  const heading=reader.querySelectorAll('h2')[i];
  assert(heading.id===id && heading.querySelector('a').getAttribute('href')==='#'+id && active()===id,'duplicate id '+id);
  assert(Math.abs(heading.getBoundingClientRect().top-reader.getBoundingClientRect().top)<2,'duplicate target '+id);
 }
 const count=events.length;h.destroy();reader.scrollTop=0;await wait();
 assert(!panel.element()&&events.length===count&&!panel.destroy(),'viewer teardown');
 const h2=await api.mount('#article',{source,highlight:false});
 reader.style.height='auto';reader.style.overflow='visible';
 const win=await api.mountToc(nav,h2,{levels:[2]});await wait();
 window.scrollTo(0,document.body.scrollHeight);await wait();
 assert(active()==='last','window end');
 window.scrollTo(0,0);await wait();
 assert(active()==='first','window top');
 assert(!panel.setItems([])&&win.element()===nav,'old handle');
 const pending=api.mountToc(nav,h2);
 h2.destroy();
 assert(await pending===null&&!nav.hasAttribute('data-content-outline-panel-id'),'late import');
 style.remove();
 return 'static/levels/offset/focus/image/end/window/rerender/duplicates/teardown';
}
async function blocksCheck(){
 const md=await JquanUI.import('mdViewer',{install:false});
 const check=(value,msg)=>{if(!value)throw Error(msg);};
 const src=['# 标题','::: warn <b>注意</b>','**加粗**','<script>test()</script>',':::',
  '::: details 答案 open','## 章节',':::','::: steps','1. 打开','2. 保存',':::',
  '::: cards cols=3','::: card 示例','::: tip','一点提示',':::',':::',':::'].join('\n');
 const initial=await md.parse(src);
 check(!JquanUIComponents.mdBlocksApi&&!initial.html.includes('data-jq-block'),'default remains opt-in');
 const [rich,plain]=await Promise.all([md.parse(src,{blocks:true}),md.parse(src,{blocks:false})]);
 check(plain.html===initial.html&&(await md.parse(src)).html===initial.html,'extension isolated');
 const el=document.createElement('article');el.innerHTML=rich.html;
 check(el.querySelectorAll('[data-jq-block]').length===6,rich.html);
 check(!el.querySelector('script,b')&&el.querySelector('strong').textContent==='<b>注意</b>','title and body sanitization');
 check(el.querySelector('details[open] summary').textContent==='答案'&&rich.toc[1]?.text==='章节','details heading');
 check(el.querySelectorAll('ol li').length===2&&el.querySelector('[data-jq-block=card] [data-tone=tip]'),'steps/cards');
 for(const raw of ['::: future\n<b>字面量</b>\n:::','::: warn\n没有结束\n# 后续']){
  el.innerHTML=(await md.parse(raw,{blocks:true})).html;
  check(el.querySelector('pre')?.textContent===raw&&!el.querySelector('b'),'literal fallback');
 }
 el.innerHTML=(await md.parse('~~~\n::: warn\n:::\n~~~\n\n\\::: tip\n:::',{blocks:true})).html;
 check(!el.querySelector('[data-jq-block]'),'fence and escape '+el.innerHTML);
 document.body.append(el);
 const handle=await md.mount(el,{source:src,blocks:true,highlight:false});
 check(el.querySelector('details')&&handle.toc().length===2,'mount');
 await handle.render({blocks:false});
 check(!el.querySelector('[data-jq-block]'),'disable');
 handle.destroy();el.remove();
 return 'opt-in/isolated/blocks/sanitize/heading/fallback/disable';
}
async function parserCheck(){
 const {marked}=await import('https://unpkg.com/marked@12.0.2/lib/marked.esm.js');
 const initial=marked.defaults.renderer;
 const api=await JquanUI.import('mdViewer',{install:false});
 const source=['# 标题','# 标题','# 标题-2','','A','B','','| x |','|---|','| 1 |','','~~~js','test','~~~','','[文档](guide)'].join('\n');
 const [one,two]=await Promise.all([api.parse(source),api.parse('# Other\n\nA\nB',{anchor:false,breaks:false})]);
 const html=document.createElement('div');html.innerHTML=one.html;
 const second=document.createElement('div');second.innerHTML=two.html;
 const graph=await api.parse('~~~mermaid\ngraph TD; A-->B\n~~~');
 {
  if(!graph.html.includes('data-jq-md-mermaid'))throw Error('Mermaid marker stripped');
  const links=[...html.querySelectorAll('a[data-jq-md-heading-anchor]')];
  if(links.length!==3||links.some((a,i)=>a.getAttribute('href')!=='#'+one.toc[i].id||a.parentNode.id!==one.toc[i].id))throw Error('Anchor/TOC mismatch');
 }
 return {anchors:html.querySelectorAll('[data-jq-md-heading-anchor],[jq-md-heading-anchor]').length,
         ids:one.toc.map(x=>x.id),isolated:marked.defaults.renderer===initial,
         options:!!html.querySelector('br')&&!second.querySelector('br,a')&&two.toc.length===1,
         other:!!html.querySelector('table')&&!!html.querySelector('pre code')&&!!html.querySelector('a[href="guide"]')};
}
const probe=fs.readFileSync(path.join(root,'scripts/md-viewer-lifecycle-checks.js'),'utf8').trim().replace(/;$/,'');
async function main(){
 const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');
  if(modules && ['/marked-fixture','/purifier-fixture'].includes(url.pathname)){
   const file=url.pathname==='/marked-fixture'?'marked/lib/marked.esm.js':'dompurify/dist/purify.es.mjs';
   res.setHeader('Content-Type','text/javascript');res.end(fs.readFileSync(path.join(modules,file)));return;
  }
  if(url.pathname==='/marked-fixture'){res.setHeader('Content-Type','text/javascript');res.end('export const marked={Renderer:class{},use(o){this.options=o;},parse(s,options=this.options){const r=options.renderer;return s.split("\\n").map(line=>line.startsWith("# ")?r.heading(line.slice(2),1):line==="CODE"?r.code("local()","js"):"<p>"+line+"</p>").join("");}};');return;}
  if(url.pathname==='/purifier-fixture'){res.setHeader('Content-Type','text/javascript');res.end('export default {sanitize:html=>html};');return;}
  if(url.pathname==='/slow-source'){const timer=setTimeout(()=>res.end('# Native late'),3000);res.on('close',()=>clearTimeout(timer));return;}
  if(url.pathname==='/blocks-example'){
   const source=fs.readFileSync(path.join(root,'content/components/mdBlocks.js'),'utf8');
   const doc=JSON.parse(source.slice(source.indexOf('{'),source.lastIndexOf('}')+1));
   res.setHeader('Content-Type','text/html;charset=utf-8');
   res.end('<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body>'+doc.declarative+'</body></html>');return;
  }
  if(url.pathname==='/example'){const source=fs.readFileSync(path.join(root,'content/components/mdViewer.js'),'utf8');const doc=JSON.parse(source.replace(/^\/\/[^\n]*\nexport default /,'').replace(/;\s*$/,''));res.setHeader('Content-Type','text/html;charset=utf-8');res.end(doc.examples.find(e=>e.id==='stable-lifecycle').code.replace('<head>','<head><base href="/">'));return;}
  if(url.pathname==='/fixture'){const entry=url.searchParams.get('entry');assert(entries[entry]);res.setHeader('Content-Type','text/html;charset=utf-8');res.end('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><script src="/'+entries[entry]+'"></script>'+(entry==='components'?'<script src="/dist/components/JquanUI@components.js"></script>':'')+'</head><body><script>window.fixtureReady=true;</script></body></html>');return;}
  const relative=decodeURIComponent(url.pathname).slice(1);let file=path.resolve(root,relative);if(path.relative(root,file).startsWith('..')){res.writeHead(404);res.end();return;}
  if(snapshot&&fs.existsSync(path.join(evidence,snapshot,relative)))file=path.join(evidence,snapshot,relative);
  if(!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
  res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':file.endsWith('.html')?'text/html;charset=utf-8':'text/plain');fs.createReadStream(file).pipe(res);
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const executable=process.env.JQUAN_BROWSER||['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);assert(executable);
 const profile=path.join(root,'.tmp','md-viewer-lifecycle-'+Date.now()),browser=spawn(executable,['--headless=new','--disable-gpu','--no-sandbox','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
 let socket,seq=0;const pending=new Map();
 try{
  let pages;for(let i=0;i<150&&!pages;i++){try{const port=fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0];pages=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json();}catch{}if(!pages)await delay(100);}assert(pages,'Browser startup');
  socket=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});
  socket.onmessage=e=>{const message=JSON.parse(e.data);if(message.method==='Fetch.requestPaused'){const event=message.params,fixture=event.request.url.includes('/marked@')?'marked-fixture':'purifier-fixture';fetch('http://127.0.0.1:'+server.address().port+'/'+fixture).then(r=>r.text()).then(body=>socket.send(JSON.stringify({id:++seq,method:'Fetch.fulfillRequest',params:{requestId:event.requestId,responseCode:200,responseHeaders:[{name:'Content-Type',value:'text/javascript'},{name:'Access-Control-Allow-Origin',value:'*'}],body:Buffer.from(body).toString('base64')}}))).catch(console.error);return;}const task=pending.get(message.id);if(task){pending.delete(message.id);clearTimeout(task.timer);message.error?task.reject(Error(JSON.stringify(message.error))):task.resolve(message.result);}};
  const command=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq,timer=setTimeout(()=>{pending.delete(id);reject(Error(method+' timeout'));},20000);pending.set(id,{resolve,reject,timer});socket.send(JSON.stringify({id,method,params}));});
  const evaluate=async expression=>{const r=await command('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});assert(!r.exceptionDetails,JSON.stringify(r.exceptionDetails));return r.result.value;};
  if(modules&&process.argv.includes('--outline-example')){
   await command('Fetch.enable',{patterns:[{urlPattern:'https://unpkg.com/marked@*'},{urlPattern:'https://unpkg.com/dompurify@*'}]});
   for(const width of [1280,390]){
    await command('Emulation.setDeviceMetricsOverride',{width,height:850,deviceScaleFactor:1,mobile:width<600});
    await evaluate('window.lastSample=true');
    await command('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/examples/md-viewer-outline.html'});
    let ready=false;
    for(let i=0;i<120&&!ready;i++){
     ready=await evaluate('!window.lastSample && document.querySelectorAll("#outline button").length===5');
     if(!ready)await delay(50);
    }
    assert(ready,'interactive outline sample');
    await delay(300);
    const tab=async()=>{for(const type of ['keyDown','keyUp'])await command('Input.dispatchKeyEvent',{type,key:'Tab',code:'Tab',windowsVirtualKeyCode:9});};
    await tab();
    assert(await evaluate('document.activeElement===document.querySelector("#outline button")'),'Tab enters the outline');
    await tab();
    assert(await evaluate('document.activeElement===document.querySelectorAll("#outline button")[1]'),'Tab reaches second heading');
    await evaluate('window.outlineChanges=[];document.querySelector("#outline").addEventListener("jquan:content-outline-panel:change",e=>outlineChanges.push(e.detail.active))');
    for(const type of ['keyDown','keyUp'])await command('Input.dispatchKeyEvent',{type,key:'Enter',code:'Enter',windowsVirtualKeyCode:13,text:type==='keyDown'?'\r':''});
    await delay(800);
    const report=await evaluate(`(()=>{
      const box=document.querySelector('#reader'),nav=document.querySelector('#outline');
      return {focus:document.activeElement===nav.children[1],current:nav.children[1].hasAttribute('aria-current'),
        stable:outlineChanges.length>0 && outlineChanges.every(id=>id===nav.children[1].dataset.id),
        scrolled:box.scrollTop>0,overflow:document.documentElement.scrollWidth>innerWidth || nav.scrollWidth>nav.clientWidth+1};
    })()`);
    if(process.env.JQUAN_OUTLINE_SHOTS)fs.writeFileSync(path.join(process.env.JQUAN_OUTLINE_SHOTS,'outline-'+width+'.png'),Buffer.from((await command('Page.captureScreenshot',{format:'png'})).data,'base64'));
    console.log(width,report);
    assert.deepEqual(report,{focus:true,current:true,stable:true,scrolled:true,overflow:false});
   }
   return;
  }
  if(process.argv.includes('--examples')){
   await command('Fetch.enable',{patterns:[{urlPattern:'https://unpkg.com/marked@*'},{urlPattern:'https://unpkg.com/dompurify@*'}]});
   for(const width of [1280,390]){
    await command('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<600});await evaluate('window.previousExample=true');
    await command('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/example'});
    let ready;for(let i=0;i<150&&!ready;i++){ready=await evaluate('!window.previousExample&&!!window.mdLifecycleExample');if(!ready)await delay(50);}assert(ready,'Exact HTML ready');
    assert(await evaluate('mdLifecycleExample.discarded===null&&mdLifecycleExample.retired===null&&mdLifecycleExample.old.element()===null&&mdLifecycleExample.live.markdown()==="# 重挂后的内容"'),'latest/retired example');
    assert(await evaluate('document.getElementById("lifecycle-status").textContent.includes("true")&&document.documentElement.scrollWidth<=innerWidth'),'status/mobile layout');
    assert(await evaluate('!JquanUIComponents.domApi&&!JquanUIComponents.reviewModeApi&&!performance.getEntriesByType("resource").some(r=>r.name.includes("/dom.js")||r.name.includes("/reviewMode.js"))'),'optional stays unloaded');
    await evaluate('dispatchEvent(new Event("pagehide"))');
    assert(await evaluate('mdLifecycleExample.live.element()===null&&JquanUIComponents.mdViewerApi.get("#preview")===null&&document.getElementById("preview").textContent.includes("重挂后的内容")'),'pagehide keeps DOM/retires instance');
    console.log('MODIFIED documentation-example/mdViewer/'+width+' {"latest":true,"retired":true,"pagehide":true,"overflow":false,"parser":"fixture"}');
   }
   return;
  }
  for(const entry of snapshot?['core']:Object.keys(entries)){
   await evaluate('window.previousRouterPage=true');await command('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/fixture?entry='+entry});
   let ready;for(let i=0;i<150&&!ready;i++){ready=await evaluate('!window.previousRouterPage&&window.fixtureReady&&window.JquanUI?.isReady()');if(!ready)await delay(50);}assert(ready,'Fixture ready');
   await command('Fetch.enable',{patterns:[{urlPattern:'https://unpkg.com/marked@*'},{urlPattern:'https://unpkg.com/dompurify@*'}]});
   if(modules){
    await command('Emulation.setDeviceMetricsOverride',{width:390,height:720,deviceScaleFactor:1,mobile:false});
    await command('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    console.log(entry,await evaluate('('+outlineCheck.toString()+')()'));
    console.log(entry,await evaluate('('+blocksCheck.toString()+')()'));
    const result=await evaluate('('+parserCheck.toString()+')()');
    console.log(entry,JSON.stringify(result));
    assert.deepEqual(result,{anchors:3,ids:['标题','标题-2','标题-2-2'],isolated:true,options:true,other:true});
    continue;
   }
   const result=await evaluate('(async()=>{let assertions=0;const check=(value,message)=>{if(!value)throw Error(message);assertions++;};const api=await JquanUI.import("mdViewer",{install:false});const flags=await ('+probe+')({api,check,expectFix:'+!snapshot+'});return {assertions,version:JquanUIComponents.mdViewer.version,flags};})()');
   assert.equal(result.assertions,31);console.log(label+' '+entry+' '+JSON.stringify(result));
  }
  if(modules && !snapshot){
   for(const width of [390,1280]){
    await command('Emulation.setDeviceMetricsOverride',{width,height:850,deviceScaleFactor:1,mobile:width<600});
    await evaluate('window.oldBlocks=true');
    await command('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/blocks-example'});
    let ready=false;
    for(let i=0;i<100&&!ready;i++){
     ready=await evaluate('!window.oldBlocks && document.querySelectorAll("#guide [data-jq-block=card]").length===2');
     if(!ready)await delay(50);
    }
    assert(ready,'mdBlocks documentation ready');
    await delay(200);
    const columns=await evaluate('getComputedStyle(document.querySelector("[data-jq-block=cards]")).gridTemplateColumns.split(" ").length');
    assert.equal(columns,width<600?1:2,'documentation columns at '+width);
    assert(await evaluate('document.documentElement.scrollWidth<=innerWidth && document.querySelector("#guide details").open'),'details and width');
    console.log('mdBlocks documentation',width,columns);
   }
  }
 }finally{for(const task of pending.values())clearTimeout(task.timer);socket?.close();browser.kill();await new Promise(resolve=>server.close(resolve));}
}
main().catch(error=>{console.error(error.stack||error);process.exitCode=1;});
