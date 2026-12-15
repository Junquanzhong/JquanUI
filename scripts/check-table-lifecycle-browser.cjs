#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),{spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..'),evidence=path.join(root,'verification/table-lifecycle-2026-11-19');
const index=process.argv.indexOf('--snapshot'),snapshot=index<0?null:process.argv[index+1];assert(!snapshot||['baseline','rollback-copy'].includes(snapshot));
const windowing = process.argv.includes('--windowing');
const suiteEvidence = windowing ? path.join(root, 'verification/table-windowing-2026-12-07') : evidence;
const label=snapshot==='baseline'?'BASELINE':snapshot?'ROLLBACK':'MODIFIED',delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const entries={core:'dist/core/JquanUI@Core.js',min:'js/JquanUI@core.min.js',full:'dist/full/JquanUI@full.js',components:'dist/core/JquanUI@Core.js'};
const windowingProbe = fs.readFileSync(path.join(root, 'scripts/table-windowing-checks.js'), 'utf8').trim();
const probe=fs.readFileSync(path.join(root,'scripts/table-lifecycle-checks.js'),'utf8').trim().replace(/;$/,'');
async function main(){
 const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');
    if(url.pathname==='/slow-table'){const timer=setTimeout(()=>res.end('ok'),3000);res.on('close',()=>clearTimeout(timer));return;}
  if(url.pathname==='/example'){const source=fs.readFileSync(path.join(root,'content/components/table.js'),'utf8');const doc=JSON.parse(source.replace(/^\/\/[^\n]*\nexport default /,'').replace(/;\s*$/,''));res.setHeader('Content-Type','text/html;charset=utf-8');res.end(doc.examples.find(e=>e.id==='stable-lifecycle').code.replace('<head>','<head><base href="/">'));return;}
  if(url.pathname==='/fixture'){const entry=url.searchParams.get('entry');assert(entries[entry]);res.setHeader('Content-Type','text/html;charset=utf-8');res.end('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><script src="/'+entries[entry]+'"></script>'+(entry==='components'?'<script src="/dist/components/JquanUI@components.js"></script>':'')+'</head><body><script>window.fixtureReady=true;</script></body></html>');return;}
  const relative=decodeURIComponent(url.pathname).slice(1);let file=path.resolve(root,relative);if(path.relative(root,file).startsWith('..')){res.writeHead(404);res.end();return;}
  if(snapshot&&fs.existsSync(path.join(suiteEvidence,snapshot,relative)))file=path.join(suiteEvidence,snapshot,relative);
  if(!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
  res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':'text/plain');fs.createReadStream(file).pipe(res);
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const executable=process.env.JQUAN_BROWSER||['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);assert(executable);
 const profile=path.join(root,'.tmp','table-lifecycle-'+Date.now()),browser=spawn(executable,['--headless=new','--disable-gpu','--no-sandbox','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
 let socket,seq=0;const pending=new Map();
 try{
  let pages;for(let i=0;i<150&&!pages;i++){try{const port=fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0];pages=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json();}catch{}if(!pages)await delay(100);}assert(pages,'Browser startup');
  socket=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});
  socket.onmessage=e=>{const message=JSON.parse(e.data);const task=pending.get(message.id);if(task){pending.delete(message.id);clearTimeout(task.timer);message.error?task.reject(Error(JSON.stringify(message.error))):task.resolve(message.result);}};
  const command=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq,timer=setTimeout(()=>{pending.delete(id);reject(Error(method+' timeout'));},20000);pending.set(id,{resolve,reject,timer});socket.send(JSON.stringify({id,method,params}));});
  const evaluate=async expression=>{const r=await command('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});assert(!r.exceptionDetails,JSON.stringify(r.exceptionDetails));return r.result.value;};
  if(process.argv.includes('--examples')){
   for(const width of [1280,390]){
    await command('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<600});await evaluate('window.previousExample=true');
    await command('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/example'});
    let ready;for(let i=0;i<150&&!ready;i++){ready=await evaluate('!window.previousExample&&!!window.tableLifecycleExample');if(!ready)await delay(50);}assert(ready,'Exact HTML ready');
    assert(await evaluate('window.tableLifecycleExample.status&&window.tableLifecycleExample.old.state()===null&&window.tableLifecycleExample.live.state()!==null'),'latest/retired example');
    assert(await evaluate('document.getElementById("lifecycle-status").textContent.includes("true")&&document.documentElement.scrollWidth<=innerWidth'),'status/mobile layout');
    assert(await evaluate('!JquanUIComponents.domApi&&!JquanUIComponents.reviewModeApi&&!performance.getEntriesByType("resource").some(r=>r.name.includes("/dom.js")||r.name.includes("/reviewMode.js"))'),'optional stays unloaded');
    await evaluate('dispatchEvent(new Event("pagehide"))');
    assert(await evaluate('window.tableLifecycleExample.live.state()===null&&JquanUIComponents.tableApi.get("#preview")===null&&document.getElementById("preview").textContent.trim()===""'),'pagehide keeps DOM/retires instance');
    console.log(label+' documentation-example/table/'+width+' {"latest":true,"retired":true,"pagehide":true,"overflow":false,"parser":"fixture"}');
   }
   return;
  }
  for(const entry of snapshot?['core']:Object.keys(entries)){
   await evaluate('window.previousRouterPage=true');await command('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/fixture?entry='+entry});
   let ready;for(let i=0;i<150&&!ready;i++){ready=await evaluate('!window.previousRouterPage&&window.fixtureReady&&window.JquanUI?.isReady()');if(!ready)await delay(50);}assert(ready,'Fixture ready');
   await command('Fetch.enable',{patterns:[{urlPattern:'https://unpkg.com/marked@*'},{urlPattern:'https://unpkg.com/dompurify@*'}]});
   if (windowing && snapshot) {
    const metrics = await evaluate('(async()=>{const check=(value,message)=>{if(!value)throw Error(message)};const api=await JquanUI.import("table",{install:false});return ('+windowingProbe+')({api,check,expectFix:false})})()');
    console.log(label+' windowing '+entry+' '+JSON.stringify(metrics));
    continue;
   }
   const result=await evaluate('(async()=>{let assertions=0;const check=(value,message)=>{if(!value)throw Error(message);assertions++;};const api=await JquanUI.import("table",{install:false});const flags=await ('+probe+')({api,check,expectFix:'+!snapshot+'});return {assertions,version:JquanUIComponents.table.version,flags};})()');
   assert(result.assertions>=10);console.log(label+' '+entry+' '+JSON.stringify(result));
   if (!snapshot || windowing) {
    const metrics = await evaluate('(async()=>{const check=(value,message)=>{if(!value)throw Error(message)};const api=await JquanUI.import("table",{install:false});return ('+windowingProbe+')({api,check,expectFix:'+!snapshot+'})})()');
    console.log(label+' windowing '+entry+' '+JSON.stringify(metrics));
   }
  }
 }finally{for(const task of pending.values())clearTimeout(task.timer);socket?.close();browser.kill();await new Promise(resolve=>server.close(resolve));}
}
main().catch(error=>{console.error(error.stack||error);process.exitCode=1;});

