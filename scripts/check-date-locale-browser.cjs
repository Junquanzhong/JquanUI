#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),{spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..'),evidence=path.join(root,'verification/date-locale-2026-11-24');
const index=process.argv.indexOf('--snapshot'),snapshot=index<0?null:process.argv[index+1];assert(!snapshot||['baseline','rollback-copy'].includes(snapshot));
const label=snapshot==='baseline'?'BASELINE':snapshot?'ROLLBACK':'MODIFIED',delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const entries={core:'dist/core/JquanUI@Core.js',min:'js/JquanUI@core.min.js',full:'dist/full/JquanUI@full.js',components:'dist/core/JquanUI@Core.js'};
const probe=fs.readFileSync(path.join(root,'scripts/date-locale-checks.js'),'utf8').trim().replace(/;$/,'');
async function main(){
 const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');
  if(url.pathname==='/example'){const source=fs.readFileSync(path.join(root,'content/components/dateTimePicker.js'),'utf8'),doc=JSON.parse(source.replace(/^\/\/[^\n]*\nexport default /,'').replace(/;\s*$/,''));res.setHeader('Content-Type','text/html;charset=utf-8');res.end(doc.examples.find(e=>e.id==='locale-composition').code.replace('<head>','<head><base href="/">'));return;}
  if(url.pathname==='/fixture'){const entry=url.searchParams.get('entry');assert(entries[entry]);res.setHeader('Content-Type','text/html;charset=utf-8');res.end('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><script src="/'+entries[entry]+'"></script>'+(entry==='components'?'<script src="/dist/components/JquanUI@components.js"></script>':'')+'</head><body><script>window.fixtureReady=true;</script></body></html>');return;}
  const relative=decodeURIComponent(url.pathname).slice(1);let file=path.resolve(root,relative);if(path.relative(root,file).startsWith('..')){res.writeHead(404);res.end();return;}
  if(snapshot&&fs.existsSync(path.join(evidence,snapshot,relative)))file=path.join(evidence,snapshot,relative);
  if(!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
  res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':'text/plain');fs.createReadStream(file).pipe(res);
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const executable=process.env.JQUAN_BROWSER||['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);assert(executable);
 const profile=path.join(root,'.tmp','date-locale-'+Date.now()),browser=spawn(executable,['--headless=new','--disable-gpu','--no-sandbox','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
 let socket,seq=0;const pending=new Map();
 try{
  let pages;for(let i=0;i<150&&!pages;i++){try{const port=fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0];pages=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json();}catch{}if(!pages)await delay(100);}assert(pages,'Browser startup');
  socket=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});
  socket.onmessage=e=>{const message=JSON.parse(e.data),task=pending.get(message.id);if(task){pending.delete(message.id);clearTimeout(task.timer);message.error?task.reject(Error(JSON.stringify(message.error))):task.resolve(message.result);}};
  const command=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq,timer=setTimeout(()=>{pending.delete(id);reject(Error(method+' timeout'));},20000);pending.set(id,{resolve,reject,timer});socket.send(JSON.stringify({id,method,params}));});
  const evaluate=async expression=>{const r=await command('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});assert(!r.exceptionDetails,JSON.stringify(r.exceptionDetails));return r.result.value;};
  const key=async(key)=>{const codes={ArrowDown:40,ArrowRight:39,Enter:13,Escape:27};await command('Input.dispatchKeyEvent',{type:'keyDown',key,windowsVirtualKeyCode:codes[key],...(key==='Enter'?{text:'\r'}:{})});await command('Input.dispatchKeyEvent',{type:'keyUp',key,windowsVirtualKeyCode:codes[key]});};
  const timezoneIndex=process.argv.indexOf('--timezone');if(timezoneIndex>=0)await command('Emulation.setTimezoneOverride',{timezoneId:process.argv[timezoneIndex+1]});
  if(process.argv.includes('--examples')){
   for(const width of [1280,390]){
    await command('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<600});await evaluate('window.previousExample=true');
    await command('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/example'});let ready=false;
    for(let i=0;i<150&&!ready;i++){ready=await evaluate('!window.previousExample&&!!window.dateLocaleExample');if(!ready)await delay(20);}assert(ready,'example ready');
    await command('Page.bringToFront');await evaluate('document.querySelector("[jq-dtp-trigger]").focus()');await key('ArrowDown');await key('ArrowRight');await key('Enter');
    assert(await evaluate('dateLocaleExample.handle.state().draftValue==="2026-11-25T09:15"&&document.querySelector("[data-action=apply]").textContent==="提交预约"'),'Chinese draft');
    await evaluate('dateLocaleExample.i18n.setLocale("en-US")');
    assert(await evaluate('document.querySelector("[data-action=apply]").textContent==="Book appointment"&&document.querySelector("[jq-dtp-panel]").getAttribute("aria-label")==="Appointment"&&document.activeElement.dataset.date==="2026-11-25"&&dateLocaleExample.handle.state().draftValue==="2026-11-25T09:15"'),'English switch keeps draft/focus and updates name');
    await evaluate('dateLocaleExample.i18n.setLocale("zh-CN")');
    assert(await evaluate('document.querySelector("[jq-dtp-panel]").getAttribute("aria-label")==="预约时间"&&document.documentElement.scrollWidth<=innerWidth&&new FormData(document.querySelector("#booking")).get("appointment")==="2026-11-24T09:15"'),'Chinese and FormData unchanged');
    fs.mkdirSync(evidence, { recursive: true });
    const shot=await command('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(evidence,'example-'+width+'.png'),Buffer.from(shot.data,'base64'));
    await key('Escape');
    assert(await evaluate('!JquanUIComponents.domApi&&!JquanUIComponents.reviewModeApi&&!performance.getEntriesByType("resource").some(r=>r.name.includes("/dom.js")||r.name.includes("/reviewMode.js"))'),'optional stays unloaded');
    await evaluate('document.querySelectorAll("[data-locale-button]")[1].focus()');await key('Enter');let switched=false;for(let i=0;i<100&&!switched;i++){switched=await evaluate('dateLocaleExample.i18n.getLocale()==="en-US"&&document.querySelector("[jq-dtp-wrap]").lang==="en-US"');if(!switched)await delay(20);}assert(switched,'real language button');
    await evaluate('dispatchEvent(new Event("pagehide"))');await evaluate('dateLocaleExample.i18n.setLocale("zh-CN")');assert(await evaluate('dateLocaleExample.handle.state()===null&&!document.querySelector("[jq-dtp-wrap]")&&!document.getElementById("appointment").hidden'),'pagehide restores source');
    console.log('MODIFIED example/'+width+' {"zhEn":true,"draftFocusPreserved":true,"posted":"2026-11-24T09:15","button":true,"destroyed":true,"overflow":false}');
   }
   return;
  }
  const results=[];
  for(const entry of snapshot?['core']:Object.keys(entries)){
   await evaluate('window.previousRouterPage=true');await command('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/fixture?entry='+entry});
   let ready;for(let i=0;i<150&&!ready;i++){ready=await evaluate('!window.previousRouterPage&&window.fixtureReady&&window.JquanUI?.isReady()');if(!ready)await delay(50);}assert(ready,'Fixture ready');
   await command('Page.bringToFront');
   const result=await evaluate('(async()=>{let assertions=0;const check=(value,message)=>{if(!value)throw Error(message);assertions++;};const api=await JquanUI.import("dateTimePicker",{install:false});const flags=await ('+probe+')({api,check,expectFix:'+!snapshot+'});return {assertions,version:JquanUIComponents.dateTimePicker.version,flags};})()');
   assert(result.assertions===(snapshot?11:37));results.push(result);console.log(label+' '+entry+' '+JSON.stringify(result));
  }
  assert(results.every(r=>r.version===(snapshot?'1.3.0':'1.5.0')&&Object.keys(r.flags).length===11&&Object.values(r.flags).every(v=>v===!snapshot)));
  console.log(label+' RESULT entries='+results.length+'; assertions='+results[0].assertions+'/entry; flags='+(snapshot?'0':'11')+'/11; DateTimePicker='+results[0].version);
 }finally{for(const task of pending.values())clearTimeout(task.timer);socket?.close();browser.kill();await new Promise(resolve=>server.close(resolve));}
}
main().catch(error=>{console.error(error.stack||error);process.exitCode=1;});
