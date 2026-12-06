#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),{spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..'),evidence=path.join(root,'verification/md-viewer-lifecycle-2026-11-19');
const index=process.argv.indexOf('--snapshot'),snapshot=index<0?null:process.argv[index+1];assert(!snapshot||['baseline','rollback-copy'].includes(snapshot));
const label=snapshot==='baseline'?'BASELINE':snapshot?'ROLLBACK':'MODIFIED',delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const entries={core:'dist/core/JquanUI@Core.js',min:'js/JquanUI@core.min.js',full:'dist/full/JquanUI@full.js',components:'dist/core/JquanUI@Core.js'};
const probe=fs.readFileSync(path.join(root,'scripts/md-viewer-lifecycle-checks.js'),'utf8').trim().replace(/;$/,'');
async function main(){
 const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');
  if(url.pathname==='/marked-fixture'){res.setHeader('Content-Type','text/javascript');res.end('export const marked={Renderer:class{},use(o){this.options=o;},parse(s){const r=this.options.renderer;return s.split("\\n").map(line=>line.startsWith("# ")?r.heading(line.slice(2),1):line==="CODE"?r.code("local()","js"):"<p>"+line+"</p>").join("");}};');return;}
  if(url.pathname==='/purifier-fixture'){res.setHeader('Content-Type','text/javascript');res.end('export default {sanitize:html=>html};');return;}
  if(url.pathname==='/slow-source'){const timer=setTimeout(()=>res.end('# Native late'),3000);res.on('close',()=>clearTimeout(timer));return;}
  if(url.pathname==='/example'){const source=fs.readFileSync(path.join(root,'content/components/mdViewer.js'),'utf8');const doc=JSON.parse(source.replace(/^\/\/[^\n]*\nexport default /,'').replace(/;\s*$/,''));res.setHeader('Content-Type','text/html;charset=utf-8');res.end(doc.examples.find(e=>e.id==='stable-lifecycle').code.replace('<head>','<head><base href="/">'));return;}
  if(url.pathname==='/fixture'){const entry=url.searchParams.get('entry');assert(entries[entry]);res.setHeader('Content-Type','text/html;charset=utf-8');res.end('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><script src="/'+entries[entry]+'"></script>'+(entry==='components'?'<script src="/dist/components/JquanUI@components.js"></script>':'')+'</head><body><script>window.fixtureReady=true;</script></body></html>');return;}
  const relative=decodeURIComponent(url.pathname).slice(1);let file=path.resolve(root,relative);if(path.relative(root,file).startsWith('..')){res.writeHead(404);res.end();return;}
  if(snapshot&&fs.existsSync(path.join(evidence,snapshot,relative)))file=path.join(evidence,snapshot,relative);
  if(!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
  res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':'text/plain');fs.createReadStream(file).pipe(res);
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
   const result=await evaluate('(async()=>{let assertions=0;const check=(value,message)=>{if(!value)throw Error(message);assertions++;};const api=await JquanUI.import("mdViewer",{install:false});const flags=await ('+probe+')({api,check,expectFix:'+!snapshot+'});return {assertions,version:JquanUIComponents.mdViewer.version,flags};})()');
   assert.equal(result.assertions,31);console.log(label+' '+entry+' '+JSON.stringify(result));
  }
 }finally{for(const task of pending.values())clearTimeout(task.timer);socket?.close();browser.kill();await new Promise(resolve=>server.close(resolve));}
}
main().catch(error=>{console.error(error.stack||error);process.exitCode=1;});
