#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),{spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..'),evidence=path.join(root,'verification/date-time-bounds-2026-11-24');
const index=process.argv.indexOf('--snapshot'),snapshot=index<0?null:process.argv[index+1];assert(!snapshot||['baseline','rollback-copy'].includes(snapshot));
const label=snapshot==='baseline'?'BASELINE':snapshot?'ROLLBACK':'MODIFIED',delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const entries={core:'dist/core/JquanUI@Core.js',min:'js/JquanUI@core.min.js',full:'dist/full/JquanUI@full.js',components:'dist/core/JquanUI@Core.js'};
const probe=require('./date-time-bounds-checks.cjs');
async function main(){
 const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');
  if(url.pathname==='/example'){const source=fs.readFileSync(path.join(root,'content/components/dateTimePicker.js'),'utf8'),doc=JSON.parse(source.replace(/^\/\/[^\n]*\nexport default /,'').replace(/;\s*$/,''));res.setHeader('Content-Type','text/html;charset=utf-8');res.end(doc.examples.find(e=>e.id==='bounded-minutes').code.replace('<head>','<head><base href="/">'));return;}
  if(url.pathname==='/fixture'){const entry=url.searchParams.get('entry');assert(entries[entry]);res.setHeader('Content-Type','text/html;charset=utf-8');res.end('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><script src="/'+entries[entry]+'"></script>'+(entry==='components'?'<script src="/dist/components/JquanUI@components.js"></script>':'')+'</head><body><script>window.fixtureReady=true;</script></body></html>');return;}
  const relative=decodeURIComponent(url.pathname).slice(1);let file=path.resolve(root,relative);if(path.relative(root,file).startsWith('..')){res.writeHead(404);res.end();return;}
  if(snapshot&&fs.existsSync(path.join(evidence,snapshot,relative)))file=path.join(evidence,snapshot,relative);
  if(!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
  res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':'text/plain');fs.createReadStream(file).pipe(res);
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const executable=process.env.JQUAN_BROWSER||['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);assert(executable);
 const profile=path.join(root,'.tmp','date-time-bounds-'+Date.now()),browser=spawn(executable,['--headless=new','--disable-gpu','--no-sandbox','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
 let socket,seq=0;const pending=new Map();
 try{
  let pages;for(let i=0;i<150&&!pages;i++){try{const port=fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0];pages=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json();}catch{}if(!pages)await delay(100);}assert(pages,'Browser startup');
  socket=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});
  socket.onmessage=e=>{const message=JSON.parse(e.data),task=pending.get(message.id);if(task){pending.delete(message.id);clearTimeout(task.timer);message.error?task.reject(Error(JSON.stringify(message.error))):task.resolve(message.result);}};
  const command=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq,timer=setTimeout(()=>{pending.delete(id);reject(Error(method+' timeout'));},20000);pending.set(id,{resolve,reject,timer});socket.send(JSON.stringify({id,method,params}));});
  const evaluate=async expression=>{const r=await command('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});assert(!r.exceptionDetails,JSON.stringify(r.exceptionDetails));return r.result.value;};
  const key=async(key,modifiers=0)=>{const codes={ArrowDown:40,ArrowUp:38,ArrowLeft:37,ArrowRight:39,PageUp:33,PageDown:34,Home:36,End:35,Enter:13,Escape:27,Tab:9,' ':32};await command('Input.dispatchKeyEvent',{type:'keyDown',key,modifiers,windowsVirtualKeyCode:codes[key],...(key===' '?{text:' '}:key==='Enter'?{text:'\r'}:{})});await command('Input.dispatchKeyEvent',{type:'keyUp',key,modifiers,windowsVirtualKeyCode:codes[key]});};
  const timezoneIndex=process.argv.indexOf('--timezone');if(timezoneIndex>=0)await command('Emulation.setTimezoneOverride',{timezoneId:process.argv[timezoneIndex+1]});
  if(process.argv.includes('--examples')){
   for(const width of [1280,390]){
    await command('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<600});await evaluate('window.previousExample=true');
    await command('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/example'});let ready=false;
    for(let i=0;i<150&&!ready;i++){ready=await evaluate('!window.previousExample&&!!window.dateBoundExample');if(!ready)await delay(20);}assert(ready,'example ready');
    await command('Page.bringToFront');await evaluate('document.querySelector("[jq-dtp-trigger]").focus()');await key('ArrowDown');await key('ArrowRight');await key('End');
    assert(await evaluate('dateBoundExample.handle.state().draftValue==="09:14"&&dateBoundExample.handle.value()==="09:13"&&document.activeElement.dataset.value==="14"&&Array.from(document.querySelectorAll("[data-part=hour]")).find(n=>n.dataset.value==="8").disabled&&Array.from(document.querySelectorAll("[data-part=minute]")).find(n=>n.dataset.value==="0").disabled'),'narrow legal candidates and draft');
    assert(await evaluate('document.documentElement.scrollWidth<=innerWidth'),'overflow');
    fs.mkdirSync(evidence, { recursive: true });
    const shot=await command('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(evidence,'example-'+width+'.png'),Buffer.from(shot.data,'base64'));
    await evaluate('window.boundEvents=0;for(const type of ["input","change","jquan:date-time-picker:change"])dateBoundExample.source.addEventListener(type,()=>boundEvents++);document.querySelector("[data-action=apply]").focus()');await key('Enter');
    assert(await evaluate('new FormData(document.querySelector("#window-form")).get("windowTime")==="09:14"&&dateBoundExample.changes===1&&boundEvents===3&&document.activeElement.matches("[jq-dtp-trigger]")'),'Apply once and focus');
    await key('ArrowDown');await key('ArrowRight');await key('Home');await key('Escape');assert(await evaluate('dateBoundExample.handle.value()==="09:14"&&!dateBoundExample.handle.state().open'),'cancel keeps committed value');
    assert(await evaluate('!performance.getEntriesByType("resource").some(r=>["/dom.js","/i18n.js","/reviewMode.js"].some(path=>r.name.includes(path)))'),'optional stays unloaded');
    await evaluate('dispatchEvent(new Event("pagehide"))');assert(await evaluate('dateBoundExample.handle.state()===null&&!dateBoundExample.source.hidden&&!document.querySelector("[jq-dtp-wrap]")'),'pagehide restores source');
    console.log('MODIFIED example/'+width+' {"narrowWindow":true,"draftOnly":true,"posted":"09:14","changes":1,"events":3,"cancelPreserves":true,"destroyed":true,"overflow":false}');
   }
   return;
  }
  const results=[];
  for(const entry of snapshot?['core']:Object.keys(entries)){
   await evaluate('window.previousRouterPage=true');await command('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/fixture?entry='+entry});
   let ready;for(let i=0;i<150&&!ready;i++){ready=await evaluate('!window.previousRouterPage&&window.fixtureReady&&window.JquanUI?.isReady()');if(!ready)await delay(50);}assert(ready,'Fixture ready');
   const pointer=async()=>{await command('Input.dispatchMouseEvent',{type:'mousePressed',x:(await evaluate("innerWidth"))-25,y:15,button:'left',clickCount:1});await command('Input.dispatchMouseEvent',{type:'mouseReleased',x:(await evaluate("innerWidth"))-25,y:15,button:'left',clickCount:1});};
   const result=await probe({evaluate,key,pointer,expectFix:!snapshot});
   assert(result.assertions>=10);results.push(result);console.log(label+' '+entry+' '+JSON.stringify(result));
  }
  assert(results.every(r=>r.version===(snapshot?'1.4.0':'1.5.0')&&Object.keys(r.flags).length===10&&Object.values(r.flags).every(v=>v===!snapshot)));
  console.log(label+' RESULT entries='+results.length+'; assertions='+results[0].assertions+'/entry; flags='+(snapshot?'0':'10')+'/10; DateTimePicker='+results[0].version);
 }finally{for(const task of pending.values())clearTimeout(task.timer);socket?.close();browser.kill();await new Promise(resolve=>server.close(resolve));}
}
main().catch(error=>{console.error(error.stack||error);process.exitCode=1;});
