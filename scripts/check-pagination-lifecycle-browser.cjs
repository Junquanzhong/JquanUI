#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),{spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..'),interaction=process.argv.includes('--interaction'),evidence=path.join(root,'verification',interaction?'pagination-interaction-2026-11-30':'pagination-lifecycle-2026-11-29');
const index=process.argv.indexOf('--snapshot'),snapshot=index<0?null:process.argv[index+1];assert(!snapshot||['baseline','rollback-copy'].includes(snapshot));
const label=snapshot==='baseline'?'BASELINE':snapshot?'ROLLBACK':'MODIFIED',delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const entries={core:'dist/core/JquanUI@Core.js',min:'js/JquanUI@core.min.js',full:'dist/full/JquanUI@full.js',components:'dist/core/JquanUI@Core.js'};
const probe=require(interaction?'./pagination-interaction-checks.cjs':'./pagination-lifecycle-checks.cjs');
async function main(){
 const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');
  if(url.pathname==='/example'){const source=fs.readFileSync(path.join(root,'content/components/pagination.js'),'utf8'),doc=JSON.parse(source.replace(/^\/\/[^\n]*\nexport default /,'').replace(/;\s*$/,''));res.setHeader('Content-Type','text/html;charset=utf-8');res.end(doc.examples.find(e=>e.id==='stable-lifecycle').code.replace('<head>','<head><base href="/">'));return;}
  if(url.pathname==='/fixture'){const entry=url.searchParams.get('entry');assert(entries[entry]);res.setHeader('Content-Type','text/html;charset=utf-8');res.end('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><script src="/'+entries[entry]+'"></script>'+(entry==='components'?'<script src="/dist/components/JquanUI@components.js"></script>':'')+'</head><body><script>window.fixtureReady=true;</script></body></html>');return;}
  const relative=decodeURIComponent(url.pathname).slice(1);let file=path.resolve(root,relative);if(path.relative(root,file).startsWith('..')){res.writeHead(404);res.end();return;}
  if(snapshot&&fs.existsSync(path.join(evidence,snapshot,relative)))file=path.join(evidence,snapshot,relative);
  if(!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
  res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':'text/plain');fs.createReadStream(file).pipe(res);
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const executable=process.env.JQUAN_BROWSER||['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);assert(executable);
 fs.mkdirSync(path.join(root, '.tmp'), { recursive: true });
 const profile=fs.mkdtempSync(path.join(root,'.tmp','pagination-lifecycle-')),browser=spawn(executable,['--headless=new','--disable-gpu','--no-sandbox','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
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
    await command('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});
    await evaluate('window.previousRouterPage=true');await command('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/example'});
    let ready;for(let i=0;i<150&&!ready;i++){ready=await evaluate('!window.previousRouterPage&&window.exampleReady');if(!ready)await delay(50);}assert(ready,'Example ready');
    await command('Page.bringToFront');
    assert(await evaluate("paginationDemo.api.get(paginationDemo.source)===paginationDemo.handle&&paginationDemo.handle.state().page===1"));
    if(interaction){
     assert(await evaluate("paginationDemo.source.firstElementChild.getAttribute('aria-label')==='商品分页'"));
     await evaluate("paginationDemo.source.querySelector('[data-action=next]').focus()");await key('Enter');
     assert(await evaluate("paginationDemo.handle.state().page===2&&document.activeElement===paginationDemo.source.querySelector('[data-action=next]')"));
     assert(await evaluate('document.documentElement.scrollWidth<=innerWidth'),'Horizontal overflow after keyboard page advance');
     fs.mkdirSync(evidence, { recursive: true });
     const shot=await command('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(evidence,'keyboard-'+width+'.png'),Buffer.from(shot.data,'base64'));
     console.log('KEYBOARD width='+width+'; page=2; nextFocus=true; navigationName=true; overflow=false');
    }
    await evaluate("document.querySelector('#data').focus()");await key('Enter');
    assert(await evaluate("paginationDemo.handle.state().page===2&&paginationDemo.business.isConnected&&document.querySelector('#status').textContent==='稳定句柄：第 2 页'"));
    await evaluate("document.querySelector('#reset').focus()");await key('Enter');
    assert(await evaluate("paginationDemo.handle.state().page===1&&!paginationDemo.handle.state().showSizer&&!paginationDemo.business.isConnected"));
    assert(await evaluate('document.documentElement.scrollWidth<=innerWidth'),'Horizontal overflow');
    fs.mkdirSync(evidence, { recursive: true });
    const shot=await command('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(evidence,'example-'+width+'.png'),Buffer.from(shot.data,'base64'));
    await evaluate("document.querySelector('#unload').focus()");await key('Enter');
    assert(await evaluate("paginationDemo.handle===null&&paginationDemo.source.children.length===0&&!paginationDemo.source.hasAttribute('jq-pagination')"));
    await evaluate("window.dispatchEvent(new PageTransitionEvent('pagehide'))");
    console.log('EXAMPLE width='+width+'; stableUpdate=true; businessSibling=true; remountReset=true; keyboard=true; overflow=false; cleanup=true');
   }
   return;
  }
  const results=[];
  for(const entry of snapshot?['core']:Object.keys(entries)){
   await evaluate('window.previousRouterPage=true');await command('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/fixture?entry='+entry});
   let ready;for(let i=0;i<150&&!ready;i++){ready=await evaluate('!window.previousRouterPage&&window.fixtureReady&&window.JquanUI?.isReady()');if(!ready)await delay(50);}assert(ready,'Fixture ready');
   const pointer=async(expression,type='mousePressed')=>{let point={x:5,y:5};if(expression)point=await evaluate('(()=>{const node='+expression+';node.scrollIntoView({block:"center"});const r=node.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()');await command('Input.dispatchMouseEvent',{type,...point,button:'left',clickCount:1});};
   await command('Page.bringToFront');
   const result=await probe({evaluate,key,pointer,type:text=>command('Input.insertText',{text}),command,expectFix:!snapshot});
   assert(result.assertions>=8);results.push(result);console.log(label+' '+entry+' '+JSON.stringify(result));
  }
  const version=snapshot?(interaction?'1.2.0':'1.1.1'):'1.3.0';
  assert(results.every(r=>r.version===version&&Object.keys(r.flags).length===8&&Object.values(r.flags).every(v=>v===!snapshot)));
  console.log(label+' RESULT entries='+results.length+'; assertions='+results[0].assertions+'/entry; flags='+(snapshot?'0':'8')+'/8; Pagination='+results[0].version);
 }finally{for(const task of pending.values())clearTimeout(task.timer);socket?.close();browser.kill();await new Promise(resolve=>server.close(resolve));}
}
main().catch(error=>{console.error(error.stack||error);process.exitCode=1;});
