#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),{spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..'),delay=ms=>new Promise(r=>setTimeout(r,ms));
const entries={core:'dist/core/JquanUI@Core.js',min:'js/JquanUI@core.min.js',full:'dist/full/JquanUI@full.js',components:'dist/core/JquanUI@Core.js'};
const checkMediaPlayers = require('./media-player-checks.cjs');
async function probe(real) {
 const check=(ok,msg)=>{if(!ok)throw Error(msg);};
 const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 const until=async fn=>{
  for(let i=0;i<125;i++){if(fn())return;await delay(30);}
  throw Error('Timeout '+fn);
 };
 check(!window.JquanUIComponents?.videoBgApi,'bundled prematurely');
 const api=await JquanUI.import('videoBg');
 const host=document.createElement('section');
 host.style.cssText='position:relative;height:180px;overflow:hidden';
 document.body.append(host);
 const slot=document.createElement('div');
 slot.setAttribute('jq-video-bg','');
 slot.setAttribute('data-video-bg-autoplay','false');
 slot.setAttribute('data-video-bg-src','/missing.webm');
 host.append(slot);
 await until(()=>api.get(slot)?.state().visible);
 const first=api.get(slot);
 check(first===api.mount(slot) && !slot.querySelector('video[src]'),'autoplay=false');
 check(slot.offsetWidth===host.offsetWidth && slot.offsetHeight===180,'layer size');
 first.play();
 await until(()=>first.state().status==='fallback');
 check(first.state().mode==='background','no poster');
 slot.remove();await until(()=>!first.element());
 check(!slot.querySelector('video')&&!first.play(),'cleanup');
 const root=document.createElement('div');
 root.style.cssText='position:absolute;inset:0';
 root.textContent='keep';host.append(root);
 const poster='data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=';
 const opts={src:'/no-request',poster};
 const conn=new EventTarget();
 Object.defineProperty(navigator,'connection',{value:conn,configurable:true});
 conn.saveData=true;
 let h=api.mount(root,opts);
 await until(()=>h.state().visible);
 check(h.state().reason==='network' && h.state().mode==='poster','saveData');
 conn.saveData=false;conn.effectiveType='slow-2g';conn.dispatchEvent(new Event('change'));
 check(!root.querySelector('video[src]'),'2g');
 h.destroy();
 delete navigator.connection;
 if(real){
  const canvas=document.createElement('canvas');
  const ctx=canvas.getContext('2d'),stream=canvas.captureStream(20),chunks=[];
  const rec=new MediaRecorder(stream,{mimeType:'video/webm'});
  rec.ondataavailable=e=>chunks.push(e.data);
  const stopped=new Promise(resolve=>rec.onstop=resolve);
  rec.start();
  for(let i=0;i<16;i++){ctx.fillStyle='hsl('+i*8+' 70% 50%)';ctx.fillRect(0,0,300,150);await delay(50);}
  rec.stop();await stopped;stream.getTracks().forEach(t=>t.stop());
  const url=URL.createObjectURL(new Blob(chunks,{type:'video/webm'}));
  host.style.marginTop='200vh';
  h=api.mount(root,{src:url,poster});
  const video=root.querySelector('video');
  await delay(100);check(!video.hasAttribute('src'),'lazy');
  host.scrollIntoView();
  await until(()=>h.state().status==='playing' && video.currentTime>0);
  check(video.muted && video.playsInline && video.loop && !video.hidden,'real play');
  scrollTo(0,0);await until(()=>!h.state().visible && video.paused);
  host.scrollIntoView();await until(()=>!video.paused);
  dispatchEvent(new Event('pagehide'));check(video.paused,'pagehide');
  dispatchEvent(new Event('pageshow'));await until(()=>!video.paused);
  h.pause();scrollTo(0,0);await until(()=>!h.state().visible);
  host.scrollIntoView();await until(()=>h.state().visible);
  check(video.paused && !h.state().requested,'manual pause');
  h.play();await until(()=>!video.paused);
  Object.defineProperty(document,'hidden',{configurable:true,value:true});
  document.dispatchEvent(new Event('visibilitychange'));check(video.paused,'tab hidden');
  delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));await until(()=>!video.paused);
  h.destroy();check(!video.hasAttribute('src') && video.paused,'release');
  URL.revokeObjectURL(url);host.style.marginTop='';
 }
 const proto=HTMLMediaElement.prototype;
 const play=proto.play,src=Object.getOwnPropertyDescriptor(proto,'src');
 try{
  Object.defineProperty(proto,'src',{configurable:true,set(){}});
  proto.play=()=>Promise.reject(Error('blocked'));
  h=api.mount(root,opts);await until(()=>h.state().reason==='blocked');
  check(h.state().mode==='poster','blocked poster');
  let reject;
  proto.play=()=>new Promise((_,r)=>{reject=r;});
  h.play();h.pause();reject(Error('late'));await delay(0);
  check(h.state().reason==='manual','late rejection');
  h.play();root.querySelector('video').dispatchEvent(new Event('playing'));
  check(h.state().reason==='decode','no video frame');
  h.destroy();
  if(real){
   h=api.mount(root,{...opts,timeout:1000});await until(()=>h.state().reason==='timeout');h.destroy();
  }
 }finally{proto.play=play;Object.defineProperty(proto,'src',src);}
 for(let i=0;i<10;i++){
  const handle=api.mount(root,{...opts,autoplay:false});
  check(!h.destroy() && handle.destroy() && root.innerHTML==='keep','restore on remount');
 }
 const broken=api.mount(root,{src:'/bad',poster:'/bad-image',autoplay:false});
 await until(()=>broken.state().mode==='background');
 broken.destroy();host.remove();
 return real?'WebM + scrolling + lifecycle + network + fallback':'lifecycle + network + fallback';
}
async function main(){
 const server=http.createServer((req,res)=>{
   const url=new URL(req.url,'http://localhost');
   res.setHeader('Content-Type','text/html;charset=utf-8');
   if(url.pathname==='/fixture'){
    const entry=url.searchParams.get('entry');assert(entries[entry]);
    res.end('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">'+(url.searchParams.has("md")?'<script>window.JQUAN_CONFIG={theme:{extend:{breakpoints:{md:"960px"}}}}</script>':"")+'<script src="/'+entries[entry]+'"></script>'+(entry==='components'?'<script src="/dist/components/JquanUI@components.js"></script>':'')+'</head><body><script>window.ready=true</script></body></html>');return;
   }
   if(['/examples/component-interaction.html','/examples/video-bg.html','/examples/video-bg-lake.webp','/examples/video-bg-lake.webm'].includes(url.pathname)){
    if(url.pathname.endsWith('.webm'))res.setHeader('Content-Type','video/webm');
    if(url.pathname.endsWith('.webp'))res.setHeader('Content-Type','image/webp');
    fs.createReadStream(path.join(root,url.pathname)).pipe(res);return;
   }
   const relative=url.pathname.slice(1);
   if(!/^(dist\/(components|full|core)|js)\/[\w@.-]+\.js$/.test(relative)||!fs.existsSync(path.join(root,relative))){res.writeHead(404);res.end();return;}
   res.setHeader('Content-Type','text/javascript');
   fs.createReadStream(path.join(root,relative)).pipe(res);
  });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const executable=process.env.JQUAN_BROWSER||['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);assert(executable);
 const profile=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'jquan-bg-')),browser=spawn(executable,['--headless=new','--disable-gpu','--no-sandbox','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
 let socket,seq=0;const pending=new Map();
 try{
  let pages;for(let i=0;i<150&&!pages;i++){try{const port=fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0];pages=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json();}catch{}if(!pages)await delay(100);}assert(pages,'Browser startup');
  socket=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});
  socket.onmessage=e=>{const message=JSON.parse(e.data);const task=pending.get(message.id);if(task){pending.delete(message.id);clearTimeout(task.timer);message.error?task.reject(Error(JSON.stringify(message.error))):task.resolve(message.result);}};
  const command=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq,timer=setTimeout(()=>{pending.delete(id);reject(Error(method+' timeout'));},20000);pending.set(id,{resolve,reject,timer});socket.send(JSON.stringify({id,method,params}));});
  const evaluate=async (expression,userGesture=false)=>{const r=await command('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true,userGesture});assert(!r.exceptionDetails,JSON.stringify(r.exceptionDetails));return r.result.value;};
  for(const entry of Object.keys(entries)){
   await evaluate('window.ready=false');
   await command('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/fixture?entry='+entry});
   let ready;
   for(let i=0;i<120&&!ready;i++){
    ready=await evaluate('window.ready && window.JquanUI?.isReady()');
    if(!ready)await delay(50);
   }
   assert(ready,entry);
   await command('Emulation.setDeviceMetricsOverride',{width:1280,height:800,deviceScaleFactor:1,mobile:false});
   await command('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
   console.log(entry,await evaluate('('+probe.toString()+')('+(entry==='core')+')'));
   console.log('[JquanUI] media player '+entry, await evaluate('('+checkMediaPlayers.toString()+')()',true));
   for(const [width,value,reason] of [[390,'no-preference','mobile'],[1280,'reduce','reduced-motion']]){
    await command('Emulation.setDeviceMetricsOverride',{width,height:800,deviceScaleFactor:1,mobile:width<600});
    await command('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value}]});
    assert.equal(await evaluate('innerWidth'),width);
    const report=await evaluate(`(async()=>{
     const api=await JquanUI.import('videoBg');
     const host=document.createElement('div');host.style.cssText='position:relative;height:100px';
     document.body.append(host);
     const handle=api.mount(host,{src:'/no-request'});
     await new Promise(r=>setTimeout(r,100));
     const result=[handle.state().reason,!!host.querySelector('video[src]'),performance.getEntriesByType('resource').some(r=>r.name.endsWith('/no-request'))];
     handle.destroy();host.remove();return result;
    })()`);
    assert.deepEqual(report,[reason,false,false]);
   }

  }
  await command('Emulation.setDeviceMetricsOverride',{width:900,height:800,deviceScaleFactor:1,mobile:false});
  await command('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
  await evaluate('window.ready=false');
  await command('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/fixture?entry=core&md=960'});
  for(let i=0;i<100;i++){
   if(await evaluate('window.ready && window.JquanUI?.isReady()'))break;
   await delay(50);
  }
  assert(await evaluate(`(async()=>{
   const api=await JquanUI.import('videoBg');
   const root=document.createElement('div');document.body.append(root);
   const view=api.mount(root,{src:'/no-request'});
   const ok=view.state().reason==='mobile' && !root.querySelector('video[src]');
   view.destroy();return ok;
  })()`),'custom md breakpoint');
  console.log('custom md 960px within 900px viewport ok');
  for(const width of [1280,390]){
   await command('Emulation.setDeviceMetricsOverride',{width,height:800,deviceScaleFactor:1,mobile:width<600});
   await command('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
   await evaluate('window.previous=true');
   await command('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/examples/video-bg.html'});
   let ready;
   for(let i=0;i<100&&!ready;i++){
    ready=await evaluate('!window.previous && window.JquanUIComponents?.videoBgApi?.get("#lake")?.state()?.status');
    if(ready!==(width<600?'fallback':'playing')){ready=null;await delay(50);}
   }
   assert(ready,'Example playback at '+width);
   await delay(200);
   assert(await evaluate('document.documentElement.scrollWidth<=innerWidth && document.querySelector("#lake img").naturalWidth>0'),'poster or overflow');
   if(width<600)assert(await evaluate('!performance.getEntriesByType("resource").some(r=>r.name.endsWith(".webm"))'),'mobile video request');
   if(process.env.JQUAN_BG_SHOTS)fs.writeFileSync(path.join(process.env.JQUAN_BG_SHOTS,'video-'+width+'.png'),Buffer.from((await command('Page.captureScreenshot',{format:'png'})).data,'base64'));
   if(width>600){
    assert(await evaluate('document.querySelector("#control").click(); document.querySelector("#lake video").paused'),'pause');
    await evaluate('document.querySelector("#control").click()');
    await delay(300);
    assert(await evaluate('!document.querySelector("#lake video").paused'),'resume');
   }
   console.log('videoBg example',width,ready);
   await command('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/examples/component-interaction.html'});
   let preview;
   for(let i=0;i<100&&!preview;i++){
    preview=await evaluate('location.pathname.endsWith("component-interaction.html")&&!!document.querySelector("[jq-dropdown-trigger][aria-expanded]")&&!!JquanUIComponents.selectApi?.get("#preview-select")&&!!JquanUIComponents.tabsApi?.getHandle("#preview-tabs")&&document.querySelectorAll("#preview-modal:enabled,#preview-drawer:enabled").length===2&&document.querySelectorAll("[data-preview-notice]:enabled").length===2&&[...document.querySelectorAll("video,audio")].filter(el=>el.controls&&el.readyState>=1).length===2');
    if(!preview)await delay(50);
   }
   assert(preview,'interaction preview loaded at '+width);
   assert(await evaluate('document.documentElement.scrollWidth<=innerWidth'), 'interaction preview overflow at '+width);
   assert(await evaluate(`(async () => {
     for (const name of ['msg', 'toast']) document.querySelector('[data-preview-notice="'+name+'"]').click();
     await JquanUI.flush();
     return ['msg', 'toast'].every(name => [...document.querySelectorAll('[data-'+name+'-id]')].length === 3);
   })()`), 'preview notification controls at '+width);
   console.log('component interaction example',width,'ready, controls visible, no overflow');
  }
 }finally{
  for(const task of pending.values()) clearTimeout(task.timer);
  socket?.close(); browser.kill();server.close();
  if(browser.exitCode===null && browser.signalCode===null)await new Promise(resolve=>browser.once('exit',resolve));
  fs.rmSync(profile,{recursive:true,force:true,maxRetries:5,retryDelay:100});
 }
}
main().catch(error=>{console.error(error.stack||error);process.exitCode=1;});
