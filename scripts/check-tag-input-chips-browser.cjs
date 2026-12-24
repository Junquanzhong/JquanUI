#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),{spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..'),evidence=path.join(root,'verification/tag-input-chips-2026-11-29');
const index=process.argv.indexOf('--snapshot'),snapshot=index<0?null:process.argv[index+1];assert(!snapshot||['baseline','rollback-copy'].includes(snapshot));
const label=snapshot==='baseline'?'BASELINE':snapshot?'ROLLBACK':'MODIFIED',delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const entries={core:'dist/core/JquanUI@Core.js',min:'js/JquanUI@core.min.js',full:'dist/full/JquanUI@full.js',components:'dist/core/JquanUI@Core.js'};
const probe=require('./tag-input-chips-checks.cjs');
async function main(){
 const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');
  if(url.pathname==='/example'){const source=fs.readFileSync(path.join(root,'content/components/tagInput.js'),'utf8'),doc=JSON.parse(source.replace(/^\/\/[^\n]*\nexport default /,'').replace(/;\s*$/,''));res.setHeader('Content-Type','text/html;charset=utf-8');res.end(doc.examples.find(e=>e.id==='chip-keyboard').code.replace('<head>','<head><base href="/">'));return;}
  if(url.pathname==='/fixture'){const entry=url.searchParams.get('entry');assert(entries[entry]);res.setHeader('Content-Type','text/html;charset=utf-8');res.end('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><script src="/'+entries[entry]+'"></script>'+(entry==='components'?'<script src="/dist/components/JquanUI@components.js"></script>':'')+'</head><body><script>window.fixtureReady=true;</script></body></html>');return;}
  const relative=decodeURIComponent(url.pathname).slice(1);let file=path.resolve(root,relative);if(path.relative(root,file).startsWith('..')){res.writeHead(404);res.end();return;}
  if(snapshot&&fs.existsSync(path.join(evidence,snapshot,relative)))file=path.join(evidence,snapshot,relative);
  if(!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
  res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':'text/plain');fs.createReadStream(file).pipe(res);
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const executable=process.env.JQUAN_BROWSER||['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);assert(executable);
 const profile=path.join(root,'.tmp','tag-input-chips-'+Date.now()),browser=spawn(executable,['--headless=new','--disable-gpu','--no-sandbox','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
 let socket,seq=0;const pending=new Map();
 try{
  let pages;for(let i=0;i<150&&!pages;i++){try{const port=fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0];pages=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json();}catch{}if(!pages)await delay(100);}assert(pages,'Browser startup');
  socket=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});
  socket.onmessage=e=>{const message=JSON.parse(e.data),task=pending.get(message.id);if(task){pending.delete(message.id);clearTimeout(task.timer);message.error?task.reject(Error(JSON.stringify(message.error))):task.resolve(message.result);}};
  const command=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq,timer=setTimeout(()=>{pending.delete(id);reject(Error(method+' timeout'));},20000);pending.set(id,{resolve,reject,timer});socket.send(JSON.stringify({id,method,params}));});
  const evaluate=async expression=>{const r=await command('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});assert(!r.exceptionDetails,JSON.stringify(r.exceptionDetails));return r.result.value;};
  const key=async(key,modifiers=0)=>{const codes={Delete:46,Backspace:8,ArrowDown:40,ArrowUp:38,ArrowLeft:37,ArrowRight:39,PageUp:33,PageDown:34,Home:36,End:35,Enter:13,Escape:27,Tab:9,' ':32,F10:121};await command('Input.dispatchKeyEvent',{type:'keyDown',key,modifiers,windowsVirtualKeyCode:codes[key],...(key===' '?{text:' '}:key==='Enter'?{text:'\r'}:{})});await command('Input.dispatchKeyEvent',{type:'keyUp',key,modifiers,windowsVirtualKeyCode:codes[key]});};
  const timezoneIndex=process.argv.indexOf('--timezone');if(timezoneIndex>=0)await command('Emulation.setTimezoneOverride',{timezoneId:process.argv[timezoneIndex+1]});
  if(process.argv.includes('--examples')){
   for(const width of [1280,390]){
    await command('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<600});await evaluate('window.previousExample=true');
    await command('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/example'});let ready=false;
    for(let i=0;i<150&&!ready;i++){ready=await evaluate('!window.previousExample&&!!window.tagChips?.handle');if(!ready)await delay(20);}assert(ready,'example ready');
    await command('Page.bringToFront');await evaluate('tagChips.handle.focus();tagChips.handle.control().setSelectionRange(0,0)');await key('ArrowLeft');
    assert(await evaluate('document.activeElement.dataset.value==="Design"&&!tagChips.handle.state().expanded'),'enter last chip');
    await key('ArrowLeft');await key('Delete');assert(await evaluate('tagChips.source.value==="Docs,Design"&&document.activeElement.dataset.value==="Design"&&document.querySelector("#status").textContent==="Docs、Design"'),'delete middle and keep next focus');
    await evaluate('tagChips.handle.update({labels:{remove:"移除 {{tag}}"}})');assert(await evaluate('document.activeElement.dataset.value==="Design"&&document.activeElement.getAttribute("aria-label")==="移除 Design"'),'label update preserves chip');
    await evaluate('JquanUI.compile([...document.querySelectorAll("[class]")].flatMap(n=>[...n.classList]),{sync:true})');assert(await evaluate('document.documentElement.scrollWidth<=innerWidth&&getComputedStyle(document.activeElement).outlineWidth==="2px"'),'layout/focus outline');
    fs.mkdirSync(evidence, { recursive: true });
    const shot=await command('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(evidence,'example-'+width+'.png'),Buffer.from(shot.data,'base64'));
    await key('Home');await key('Delete');await key('Delete');assert(await evaluate('tagChips.source.value===""&&document.activeElement===tagChips.handle.control()&&!tagChips.handle.state().expanded'),'delete all returns to input');
    await command('Input.insertText',{text:'Draft'});await key('Enter');assert(await evaluate('tagChips.source.value==="Draft"'),'input still submits');
    await evaluate('document.querySelector("#reset").focus()');await key('Enter');assert(await evaluate('tagChips.source.value==="Docs,Review,Design"&&document.activeElement.id==="reset"'),'business focus retained on reset');
    await evaluate('dispatchEvent(new Event("pagehide"))');assert(await evaluate('tagChips.handle.control()===null&&!tagChips.source.hidden&&!tagChips.view.isConnected'),'cleanup');
    assert(await evaluate('!performance.getEntriesByType("resource").some(r=>r.name.includes("/reviewMode.js"))'),'Review stays unloaded');
    console.log('MODIFIED example/'+width+' {"chipNavigation":true,"deleteFocus":true,"updateFocus":true,"emptyInputReturn":true,"businessFocus":true,"destroyed":true,"overflow":false}');
   }
   return;
  }
  const results=[];
  for(const entry of snapshot?['core']:Object.keys(entries)){
   await evaluate('window.previousRouterPage=true');await command('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/fixture?entry='+entry});
   let ready;for(let i=0;i<150&&!ready;i++){ready=await evaluate('!window.previousRouterPage&&window.fixtureReady&&window.JquanUI?.isReady()');if(!ready)await delay(50);}assert(ready,'Fixture ready');
   const pointer=async(expression,type='mousePressed')=>{let point={x:5,y:5};if(expression)point=await evaluate('(()=>{const node='+expression+';node.scrollIntoView({block:"center"});const r=node.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()');await command('Input.dispatchMouseEvent',{type,...point,button:'left',clickCount:1});};
   await command('Page.bringToFront');
   const result=await probe({evaluate,key,pointer,type:text=>command('Input.insertText',{text}),expectFix:!snapshot});
   assert(result.assertions>=8);results.push(result);console.log(label+' '+entry+' '+JSON.stringify(result));
  }
  assert(results.every(r=>r.version===(snapshot?'1.4.0':'1.6.0')&&Object.keys(r.flags).length===8&&Object.values(r.flags).every(v=>v===!snapshot)));
  console.log(label+' RESULT entries='+results.length+'; assertions='+results[0].assertions+'/entry; flags='+(snapshot?'0':'8')+'/8; TagInput='+results[0].version);
 }finally{for(const task of pending.values())clearTimeout(task.timer);socket?.close();browser.kill();await new Promise(resolve=>server.close(resolve));}
}
main().catch(error=>{console.error(error.stack||error);process.exitCode=1;});
