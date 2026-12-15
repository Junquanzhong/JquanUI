#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),{spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..'),evidence=path.join(root,'verification/modal-submit-2026-11-23');
const index=process.argv.indexOf('--snapshot'),snapshot=index<0?null:process.argv[index+1];assert(!snapshot||['baseline','rollback-copy'].includes(snapshot));
const label=snapshot==='baseline'?'BASELINE':snapshot?'ROLLBACK':'MODIFIED',delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const entries={core:'dist/core/JquanUI@Core.js',min:'js/JquanUI@core.min.js',full:'dist/full/JquanUI@full.js',components:'dist/core/JquanUI@Core.js'};
const checkFormErrorMotion = require('./form-error-motion-checks.cjs');
const probe=fs.readFileSync(path.join(root,'scripts/modal-submit-checks.js'),'utf8').trim().replace(/;$/,'');
async function main(){
 const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');
  if(url.pathname==='/example'){const name=url.searchParams.get('name');assert(['modal','formValidator'].includes(name));const source=fs.readFileSync(path.join(root,'content/components/'+name+'.js'),'utf8');const doc=JSON.parse(source.replace(/^\/\/[^\n]*\nexport default /,'').replace(/;\s*$/,''));res.setHeader('Content-Type','text/html;charset=utf-8');res.end(doc.examples.find(e=>e.id==='submit-owner').code.replace('<head>','<head><base href="/">'));return;}
  if(url.pathname==='/fixture'){const entry=url.searchParams.get('entry');assert(entries[entry]);res.setHeader('Content-Type','text/html;charset=utf-8');res.end('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><script src="/'+entries[entry]+'"></script>'+(entry==='components'?'<script src="/dist/components/JquanUI@components.js"></script>':'')+'</head><body><script>window.fixtureReady=true;</script></body></html>');return;}
  const relative=decodeURIComponent(url.pathname).slice(1);let file=path.resolve(root,relative);if(path.relative(root,file).startsWith('..')){res.writeHead(404);res.end();return;}
  if(snapshot&&fs.existsSync(path.join(evidence,snapshot,relative)))file=path.join(evidence,snapshot,relative);
  if(!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
  res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':'text/plain');fs.createReadStream(file).pipe(res);
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const executable=process.env.JQUAN_BROWSER||['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);assert(executable);
 const profile=path.join(root,'.tmp','modal-submit-'+Date.now()),browser=spawn(executable,['--headless=new','--disable-gpu','--no-sandbox','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
 let socket,seq=0;const pending=new Map();
 try{
  let pages;for(let i=0;i<150&&!pages;i++){try{const port=fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0];pages=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json();}catch{}if(!pages)await delay(100);}assert(pages,'Browser startup');
  socket=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});
  socket.onmessage=e=>{const message=JSON.parse(e.data);const task=pending.get(message.id);if(task){pending.delete(message.id);clearTimeout(task.timer);message.error?task.reject(Error(JSON.stringify(message.error))):task.resolve(message.result);}};
  const command=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq,timer=setTimeout(()=>{pending.delete(id);reject(Error(method+' timeout'));},20000);pending.set(id,{resolve,reject,timer});socket.send(JSON.stringify({id,method,params}));});
  const evaluate=async expression=>{const r=await command('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});assert(!r.exceptionDetails,JSON.stringify(r.exceptionDetails));return r.result.value;};
  if(process.argv.includes('--examples')){
    for(const name of ['modal','formValidator'])for(const width of [1280,390]){
      await command('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<600});await evaluate('window.previousExample=true');
      await command('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/example?name='+name});
      let ready=false;for(let i=0;i<150&&!ready;i++){ready=await evaluate('!window.previousExample&&!!window.submitOwnerExample');if(!ready)await delay(20);}assert(ready,'example ready');
      await evaluate('document.querySelector("form").dispatchEvent(new Event("submit",{bubbles:true,cancelable:true}))');
      let saved=false;for(let i=0;i<100&&!saved;i++){saved=await evaluate('window.submitOwnerExample.stats.saves===1');if(!saved)await delay(10);}assert(saved,'example saves');
      assert(await evaluate('window.submitOwnerExample.stats.rules===1&&document.documentElement.scrollWidth<=innerWidth'),'one rule and fits');
      assert(await evaluate('!JquanUIComponents.reviewModeApi&&!performance.getEntriesByType("resource").some(r=>r.name.includes("/reviewMode.js"))'),'review stays on demand');
      await evaluate('dispatchEvent(new Event("pagehide"))');assert(await evaluate('window.submitOwnerExample.handle.state().destroyed'),'pagehide releases');
      console.log('MODIFIED example/'+name+'/'+width+' {"rules":1,"saves":1,"destroyed":true,"overflow":false}');
    }
    return;
  }
  for(const entry of snapshot?['core']:Object.keys(entries)){
   await evaluate('window.previousRouterPage=true');await command('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/fixture?entry='+entry});
   let ready;for(let i=0;i<150&&!ready;i++){ready=await evaluate('!window.previousRouterPage&&window.fixtureReady&&window.JquanUI?.isReady()');if(!ready)await delay(50);}assert(ready,'Fixture ready');
   const result=await evaluate('(async()=>{let assertions=0;const check=(value,message)=>{if(!value)throw Error(message);assertions++;};const validator=await JquanUI.import("formValidator",{install:false});const api=await JquanUI.import("modal",{install:false});const flags=await ('+probe+')({api,validator,check,expectFix:'+!snapshot+'});return {assertions,version:JquanUIComponents.modal.version,validatorVersion:JquanUIComponents.formValidator.version,flags};})()');
   assert(result.assertions>=6);console.log(label+' '+entry+' '+JSON.stringify(result));
   if (!snapshot) {
    const motion = await checkFormErrorMotion({ command, evaluate });
    for (const [name, row] of Object.entries(motion)) {
     const reduced = !['normal', 'restored'].includes(name);
     const scroll = name === 'noScroll' ? [] : [reduced ? 'instant' : 'smooth'];
     const focus = name === 'noFocus' ? [] : [true];
     assert.deepEqual(row, { preference: reduced, standalone: { scroll, focus }, modal: { scroll, focus } }, entry + ' ' + name);
    }
    console.log('[JquanUI] form error motion ' + entry + ' ok (normal, reduced, noScroll, noFocus, restored)');
   }
  }
 }finally{for(const task of pending.values())clearTimeout(task.timer);socket?.close();browser.kill();await new Promise(resolve=>server.close(resolve));}
}
main().catch(error=>{console.error(error.stack||error);process.exitCode=1;});

