#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),{spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..'),delay=ms=>new Promise(r=>setTimeout(r,ms));
const entries={core:'dist/core/JquanUI@Core.js',min:'js/JquanUI@core.min.js',full:'dist/full/JquanUI@full.js',components:'dist/core/JquanUI@Core.js'};
async function probe(real) {
 const api=await JquanUI.import('carousel');
 const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 const check=(ok,label)=>{if(!ok)throw Error(label);};
 const until=async fn=>{
  for(let i=0;i<160;i++){if(fn())return;await delay(30);}
  throw Error('Timeout '+fn);
 };
 const root=document.createElement('section');
 root.style.cssText='width:320px;height:160px';
 document.body.append(root);
 const actions=[];
 root.addEventListener('jquan:carousel:media',e=>actions.push(e.detail.action));
 const markup=src=>'<div jq-carousel-item>Intro</div><div jq-carousel-item data-carousel-video-src="'+src+'" data-carousel-video-poster="data:,">Film</div><div jq-carousel-item>End</div>';
 const options={interval:1200,speed:0,progress:true};
 let h;
 if(real) {
  const canvas=document.createElement('canvas');
  const ctx=canvas.getContext('2d'),stream=canvas.captureStream(20),chunks=[];
  const rec=new MediaRecorder(stream,{mimeType:'video/webm'});
  rec.ondataavailable=e=>chunks.push(e.data);
  const stopped=new Promise(resolve=>rec.onstop=resolve);
  rec.start();
  for(let i=0;i<33;i++){ctx.fillStyle='hsl('+i*6+' 70% 50%)';ctx.fillRect(0,0,300,150);await delay(55);}
  rec.stop();await stopped;stream.getTracks().forEach(t=>t.stop());
  const url=URL.createObjectURL(new Blob(chunks,{type:'video/webm'}));
  root.innerHTML=markup(url);
  h=api.mount(root,options);
  const video=root.querySelector('video');
  check(h.state().hasVideo && !root.querySelector('[data-carousel-clone]') && !video.hasAttribute('src'),'lazy source');
  check(video.muted && video.playsInline && video.tabIndex===-1,'video properties');
  h.next();
  await until(()=>video.currentTime>0.1);
  h.setIndicators(false);h.setProgress(false);h.setProgress(true);
  await until(()=>video.currentTime>1.25);
  check(h.state().currentIndex===1 && h.state().isPlaying,'no early tick');
  await until(()=>h.state().currentIndex===2);
  check(actions.join(',')==='play,end','media events '+actions);
  h.next();check(h.state().currentIndex===0,'wrap');
  h.prev();check(h.state().currentIndex===2,'reverse wrap');
  h.goTo(1,false);await until(()=>!video.paused);
  h.pause();check(video.paused&&!h.state().isPlaying,'pause');
  root.dispatchEvent(new Event('mouseleave'));
  document.dispatchEvent(new Event('visibilitychange'));
  check(!h.state().isPlaying,'manual pause survives visibility and hover');
  h.play();await until(()=>!video.paused);
  h.prev();check(video.paused,'leave');
  h.destroy();check(!video.hasAttribute('src')&&!root.querySelector('video'),'release');
  URL.revokeObjectURL(url);
 }
 root.innerHTML=markup('/missing-video');
 h=api.mount(root,{...options,startIndex:1,videoAutoplayDelay:120});
 const old=root.querySelector('video');
 h.next();await delay(160);
 check(!old.hasAttribute('src') && h.state().videoIndex===-1,'cancel stale delay');
 h.goTo(1,false);
 await until(()=>actions.includes('error')||actions.includes('blocked'));
 check(h.state().isPlaying,'error fallback');
 h.destroy();
 const proto=HTMLMediaElement.prototype;
 const play=proto.play,load=proto.load,src=Object.getOwnPropertyDescriptor(proto,'src');
 try {
  Object.defineProperty(proto,'src',{configurable:true,set(){}});
  proto.load=()=>{};
  proto.play=()=>Promise.reject(Error('blocked'));
  actions.length=0;
  h=api.mount(root,{...options,startIndex:1});
  await until(()=>actions.includes('blocked'));
  h.setAutoplay(false);
  check(!h.state().isPlaying,'blocked pause');
  proto.play=()=>Promise.resolve();
  h.setAutoplay(true);await until(()=>actions.includes('play'));
  const v=root.querySelector('video');
  root.dispatchEvent(new Event('mouseenter'));
  check(h.state().isPlaying,'video hover');
  h.next();v.dispatchEvent(new Event('ended'));check(h.state().currentIndex===2,'ignore stale end');
  h.goTo(1);h.setIndicators(false);h.setIndicators(true);
  v.dispatchEvent(new Event('ended'));check(h.state().currentIndex===2,'end advances once');
  h.update({startIndex:1,videoAdvance:'interval',infinite:false});
  root.querySelector('video').dispatchEvent(new Event('ended'));
  check(h.state().videoIndex===1 && h.state().isPlaying,'interval mode');
  h.next();check(!h.next() && root.querySelector('.jq-carousel-arrow-next').disabled,'finite end');
  h.destroy();
  h=api.mount(root,{...options,startIndex:1,videoTimeout:1000});
  Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));
  check(!h.state().isPlaying,'hidden');
  delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));
  check(h.state().isPlaying,'visible');
  if(real){
   await until(()=>actions.includes('timeout'));
   await until(()=>h.state().currentIndex===2);
  }
  h.destroy();
  h=api.mount(root,{...options,visibleCount:2});
  check(!h.state().hasVideo&&!root.querySelector('video[src]')&&!root.querySelector('[data-carousel-clone]'),'multi poster');
  h.destroy();
  root.style.marginTop='200vh';
  h=api.mount(root,{...options,startIndex:1,pauseOnOffscreen:true});
  check(h.state().offscreen&&!h.state().isPlaying,'offscreen video waits');
  root.scrollIntoView();
  await until(()=>h.state().isPlaying);
  scrollTo(0,0);
  await until(()=>h.state().offscreen&&!h.state().isPlaying);
  h.destroy();
  root.style.marginTop='';
  root.innerHTML='<div jq-carousel-item>A</div><div jq-carousel-item>B</div>';
  h=api.mount(root,options);
  check(!h.state().hasVideo && root.querySelectorAll('[data-carousel-clone]').length===2,'plain carousel');
  h.pause();
  root.dispatchEvent(new Event('mouseleave'));
  document.dispatchEvent(new Event('visibilitychange'));
  check(!h.state().isPlaying,'plain manual pause survives visibility and hover');
  h.destroy();
  root.style.marginTop='200vh';
  root.setAttribute('data-carousel-pause-offscreen','true');
  const NativeObserver=window.IntersectionObserver;
  let disconnected=0;
  try {
   window.IntersectionObserver=class extends NativeObserver {
    disconnect(){disconnected++;super.disconnect();}
   };
   h=api.mount(root,{...options,pauseOnHover:false});
   check(h.state().offscreen&&!h.state().isPlaying,'no playback before first intersection');
   root.scrollIntoView();
   await until(()=>h.state().isPlaying);
   scrollTo(0,0);
   await until(()=>h.state().offscreen&&!h.state().isPlaying);
   document.dispatchEvent(new Event('visibilitychange'));
   check(!h.state().isPlaying,'hidden carousel remains paused');
   root.scrollIntoView();
   await until(()=>h.state().isPlaying);
   scrollTo(0,0);
   await until(()=>h.state().offscreen);
   h.pause();
   h.update({pauseOnHover:true});
   check(disconnected===1,'update disconnects old observer');
   root.scrollIntoView();
   await until(()=>!h.state().offscreen);
   check(!h.state().isPlaying,'manual pause survives reentry and update');
   root.dispatchEvent(new Event('mouseleave'));
   h.play();
   root.dispatchEvent(new Event('mouseenter'));
   document.dispatchEvent(new Event('visibilitychange'));
   check(!h.state().isPlaying,'hover and visibility compose');
   root.dispatchEvent(new Event('mouseleave'));
   check(h.state().isPlaying,'resume after hover');
   h.destroy();
   check(disconnected===2,'destroy disconnects observer');
   window.IntersectionObserver=undefined;
   h=api.mount(root,options);
   check(!h.state().offscreen&&h.state().isPlaying,'unsupported browser fallback');
   h.destroy();
  }finally{window.IntersectionObserver=NativeObserver;}
 }finally{
  Object.defineProperty(proto,'src',src);proto.play=play;proto.load=load;
 }
 root.remove();
 return real?'real playback, timeout, controls and offscreen':'controls, offscreen and cleanup';
}
async function main(){
 const server=http.createServer((req,res)=>{
   const url=new URL(req.url,'http://localhost');
   res.setHeader('Content-Type','text/html;charset=utf-8');
   if(url.pathname==='/fixture'){
    const entry=url.searchParams.get('entry');assert(entries[entry]);
    res.end('<!doctype html><html><head><script src="/'+entries[entry]+'"></script>'+(entry==='components'?'<script src="/dist/components/JquanUI@components.js"></script>':'')+'</head><body><script>window.ready=true</script></body></html>');return;
   }
   const relative=url.pathname.slice(1);
   if(!/^(dist\/(components|full|core)|js)\/[\w@.-]+\.js$/.test(relative)||!fs.existsSync(path.join(root,relative))){res.writeHead(404);res.end();return;}
   res.setHeader('Content-Type','text/javascript');
   fs.createReadStream(path.join(root,relative)).pipe(res);
  });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const executable=process.env.JQUAN_BROWSER||['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);assert(executable);
 const profile=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'jquan-carousel-')),browser=spawn(executable,['--headless=new','--disable-gpu','--no-sandbox','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
 let socket,seq=0;const pending=new Map();
 try{
  let pages;for(let i=0;i<150&&!pages;i++){try{const port=fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0];pages=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json();}catch{}if(!pages)await delay(100);}assert(pages,'Browser startup');
  socket=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});
  socket.onmessage=e=>{const message=JSON.parse(e.data);const task=pending.get(message.id);if(task){pending.delete(message.id);clearTimeout(task.timer);message.error?task.reject(Error(JSON.stringify(message.error))):task.resolve(message.result);}};
  const command=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq,timer=setTimeout(()=>{pending.delete(id);reject(Error(method+' timeout'));},20000);pending.set(id,{resolve,reject,timer});socket.send(JSON.stringify({id,method,params}));});
  const evaluate=async expression=>{const r=await command('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});assert(!r.exceptionDetails,JSON.stringify(r.exceptionDetails));return r.result.value;};
  for(const entry of Object.keys(entries)){
   await evaluate('window.ready=false');
   await command('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/fixture?entry='+entry});
   let ready;
   for(let i=0;i<120&&!ready;i++){
    ready=await evaluate('window.ready && window.JquanUI?.isReady()');
    if(!ready)await delay(50);
   }
   assert(ready,entry);
   await command('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
   console.log(entry,await evaluate('('+probe.toString()+')('+(entry==='core')+')'));
   await command('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
   assert(await evaluate(`(async()=>{
    const api=await JquanUI.import('carousel');
    const root=document.createElement('section');
    root.innerHTML='<div jq-carousel-item data-carousel-video-src="/clip"></div><div jq-carousel-item>End</div>';
    document.body.append(root);
    const h=api.mount(root);await new Promise(r=>setTimeout(r,80));
    const ok=!root.querySelector('video[src]')&&!h.state().isPlaying;
    h.destroy();return ok;
   })()`));
  }
 }finally{
  for(const task of pending.values()) clearTimeout(task.timer);
  socket?.close(); browser.kill();server.close();
  if(browser.exitCode===null && browser.signalCode===null)await new Promise(resolve=>browser.once('exit',resolve));
  fs.rmSync(profile,{recursive:true,force:true,maxRetries:5,retryDelay:100});
 }
}
main().catch(error=>{console.error(error.stack||error);process.exitCode=1;});
