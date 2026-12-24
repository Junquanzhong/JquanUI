#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),{spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..'),evidence=path.join(root,'verification/dropdown-lifecycle-2026-11-27');
const index=process.argv.indexOf('--snapshot'),snapshot=index<0?null:process.argv[index+1];assert(!snapshot||['baseline','rollback-copy'].includes(snapshot));
const placementOnly=process.argv.includes('--placement');
const snapshotEvidence=placementOnly ? path.join(root,'verification/overlay-placement-2026-12-08') : evidence;
const checkPlacement=require('./overlay-placement-checks.cjs');
const label=snapshot==='baseline'?'BASELINE':snapshot?'ROLLBACK':'MODIFIED',delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const entries={core:'dist/core/JquanUI@Core.js',min:'js/JquanUI@core.min.js',full:'dist/full/JquanUI@full.js',components:'dist/core/JquanUI@Core.js'};
const probe=require('./dropdown-lifecycle-checks.cjs');
async function main(){
 const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');
  if(url.pathname==='/example'){const source=fs.readFileSync(path.join(root,'content/components/dropdown.js'),'utf8'),doc=JSON.parse(source.replace(/^\/\/[^\n]*\nexport default /,'').replace(/;\s*$/,''));res.setHeader('Content-Type','text/html;charset=utf-8');res.end(doc.examples.find(e=>e.id==='lifecycle-minimum').code.replace('<head>','<head><base href="/">'));return;}
  if(url.pathname==='/fixture'){const entry=url.searchParams.get('entry');assert(entries[entry]);res.setHeader('Content-Type','text/html;charset=utf-8');res.end('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><script src="/'+entries[entry]+'"></script>'+(entry==='components'?'<script src="/dist/components/JquanUI@components.js"></script>':'')+'</head><body><script>window.fixtureReady=true;</script></body></html>');return;}
  const relative=decodeURIComponent(url.pathname).slice(1);let file=path.resolve(root,relative);if(path.relative(root,file).startsWith('..')){res.writeHead(404);res.end();return;}
  if(snapshot&&fs.existsSync(path.join(snapshotEvidence,snapshot,relative)))file=path.join(snapshotEvidence,snapshot,relative);
  if(!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
  res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':'text/plain');fs.createReadStream(file).pipe(res);
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const executable=process.env.JQUAN_BROWSER||['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);assert(executable);
 const profile=path.join(root,'.tmp','dropdown-lifecycle-'+Date.now()),browser=spawn(executable,['--headless=new','--disable-gpu','--no-sandbox','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
 let socket,seq=0;const pending=new Map();
 try{
  let pages;for(let i=0;i<150&&!pages;i++){try{const port=fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0];pages=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json();}catch{}if(!pages)await delay(100);}assert(pages,'Browser startup');
  socket=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});
  socket.onmessage=e=>{const message=JSON.parse(e.data),task=pending.get(message.id);if(task){pending.delete(message.id);clearTimeout(task.timer);message.error?task.reject(Error(JSON.stringify(message.error))):task.resolve(message.result);}};
  const command=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq,timer=setTimeout(()=>{pending.delete(id);reject(Error(method+' timeout'));},20000);pending.set(id,{resolve,reject,timer});socket.send(JSON.stringify({id,method,params}));});
  const evaluate=async expression=>{const r=await command('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});assert(!r.exceptionDetails,JSON.stringify(r.exceptionDetails));return r.result.value;};
  const key=async(key,modifiers=0)=>{const codes={ArrowDown:40,ArrowUp:38,ArrowLeft:37,ArrowRight:39,PageUp:33,PageDown:34,Home:36,End:35,Enter:13,Escape:27,Tab:9,' ':32,F10:121};await command('Input.dispatchKeyEvent',{type:'keyDown',key,modifiers,windowsVirtualKeyCode:codes[key],...(key===' '?{text:' '}:key==='Enter'?{text:'\r'}:{})});await command('Input.dispatchKeyEvent',{type:'keyUp',key,modifiers,windowsVirtualKeyCode:codes[key]});};
  const timezoneIndex=process.argv.indexOf('--timezone');if(timezoneIndex>=0)await command('Emulation.setTimezoneOverride',{timezoneId:process.argv[timezoneIndex+1]});
  if(process.argv.includes('--examples')){
   for(const width of [1280,390]){
    await command('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<600});await evaluate('window.previousExample=true');
    await command('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/example'});let ready=false;
    for(let i=0;i<150&&!ready;i++){ready=await evaluate('!window.previousExample&&!!window.dropdownExample');if(!ready)await delay(20);}assert(ready,'example ready');
    await command('Page.bringToFront');await evaluate('document.querySelector("[jq-dropdown-trigger]").focus()');await key('ArrowDown');await key('ArrowDown');
    assert(await evaluate('dropdownExample.root.dataset.state==="open"&&document.activeElement.dataset.action==="copy"&&getComputedStyle(document.querySelector("[jq-dropdown-menu]")).visibility==="visible"&&document.querySelector("[jq-dropdown-menu]").getBoundingClientRect().width>0'),'keyboard skips disabled and menu visible');
    assert(await evaluate('document.documentElement.scrollWidth<=innerWidth'),'overflow');
    fs.mkdirSync(evidence, { recursive: true });
    const shot=await command('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(evidence,'example-'+width+'.png'),Buffer.from(shot.data,'base64'));
    await key('Enter');assert(await evaluate('dropdownExample.selected===1&&document.querySelector("#menu-status").textContent==="已选择：copy"&&dropdownExample.root.dataset.state==="closed"&&document.activeElement.matches("[jq-dropdown-trigger]")'),'activation once and focus');
    await key('ArrowUp');await key('Tab');assert(await evaluate('document.activeElement.id==="next-action"&&dropdownExample.root.dataset.state==="closed"'),'Tab leaves');
    await evaluate('document.querySelector("[jq-dropdown-trigger]").focus()');await key('ArrowDown');await key('Escape');assert(await evaluate('document.activeElement.matches("[jq-dropdown-trigger]")&&dropdownExample.root.dataset.state==="closed"'),'Escape');
    await evaluate('dispatchEvent(new Event("pagehide"))');await evaluate('new Promise(resolve=>setTimeout(resolve,50))');assert(await evaluate('!dropdownExample.root.isConnected&&!dropdownExample.root.hasAttribute("data-state")&&dropdownExample.root.querySelector("[jq-dropdown-menu]").hidden'),'teardown restores original');
    assert(await evaluate('!performance.getEntriesByType("resource").some(r=>r.name.includes("/reviewMode.js"))'),'review stays unloaded');
    console.log('MODIFIED example/'+width+' {"disabledSkip":true,"visible":true,"selected":"copy","events":1,"tab":true,"escape":true,"restored":true,"overflow":false}');
   }
   return;
  }
  const results=[];
  for(const entry of snapshot?['core']:Object.keys(entries)){
   await evaluate('window.previousRouterPage=true');await command('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/fixture?entry='+entry});
   let ready;for(let i=0;i<150&&!ready;i++){ready=await evaluate('!window.previousRouterPage&&window.fixtureReady&&window.JquanUI?.isReady()');if(!ready)await delay(50);}assert(ready,'Fixture ready');
   const pointer=async()=>{await command('Input.dispatchMouseEvent',{type:'mousePressed',x:(await evaluate("innerWidth"))-25,y:15,button:'left',clickCount:1});await command('Input.dispatchMouseEvent',{type:'mouseReleased',x:(await evaluate("innerWidth"))-25,y:15,button:'left',clickCount:1});};
   await command('Page.bringToFront');
   if (!snapshot || placementOnly) {
    const flags=await checkPlacement({evaluate,command,expectFix:!snapshot});
    if (snapshot) assert.equal(flags.selectResize,false);
    console.log(label+' overlay placement '+entry+' '+JSON.stringify(flags));
    if (placementOnly) continue;
   }
   const result=await probe({evaluate,key,pointer,expectFix:!snapshot});
   assert(result.assertions>=9);results.push(result);console.log(label+' '+entry+' '+JSON.stringify(result));
  }
  if (placementOnly) return;
  assert(results.every(r=>r.version===(snapshot?'1.4.0':'1.6.2')&&Object.keys(r.flags).length===9&&Object.values(r.flags).every(v=>v===!snapshot)));
  console.log(label+' RESULT entries='+results.length+'; assertions='+results[0].assertions+'/entry; flags='+(snapshot?'0':'9')+'/9; Dropdown='+results[0].version);
 }finally{for(const task of pending.values())clearTimeout(task.timer);socket?.close();browser.kill();await new Promise(resolve=>server.close(resolve));}
}
main().catch(error=>{console.error(error.stack||error);process.exitCode=1;});
