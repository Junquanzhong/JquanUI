#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),{spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..'),evidence=path.join(root,'verification/tag-input-theme-labels-2026-11-29');
const index=process.argv.indexOf('--snapshot'),snapshot=index<0?null:process.argv[index+1];assert(!snapshot||['baseline','rollback-copy'].includes(snapshot));
const label=snapshot==='baseline'?'BASELINE':snapshot?'ROLLBACK':'MODIFIED',delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const entries={core:'dist/core/JquanUI@Core.js',min:'js/JquanUI@core.min.js',full:'dist/full/JquanUI@full.js',components:'dist/core/JquanUI@Core.js'};
const probe=require('./tag-input-theme-labels-checks.cjs');
async function main(){
 const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');
  if(url.pathname==='/example'){const source=fs.readFileSync(path.join(root,'content/components/tagInput.js'),'utf8'),doc=JSON.parse(source.replace(/^\/\/[^\n]*\nexport default /,'').replace(/;\s*$/,''));res.setHeader('Content-Type','text/html;charset=utf-8');res.end(doc.examples.find(e=>e.id==='theme-i18n').code.replace('<head>','<head><base href="/">'));return;}
  if(url.pathname==='/fixture'){const entry=url.searchParams.get('entry');assert(entries[entry]);res.setHeader('Content-Type','text/html;charset=utf-8');res.end('<!doctype html><html class="light"><head><script>window.JQUAN_CONFIG='+JSON.stringify({componentPresets:url.searchParams.get('mode')==='default'?{}:{ui:url.searchParams.get('mode')||'semantic'},cascadeLayers:url.searchParams.get('layers')==='true',theme:{semantic:{surface:{light:'white',dark:'slate-900'},'surface-muted':{light:'slate-50',dark:'slate-800'},text:{light:'slate-700',dark:'slate-100'},'text-muted':{light:'slate-500',dark:'slate-400'},border:{light:'slate-200',dark:'slate-700'},accent:{light:'blue-600',dark:'blue-400'},focus:{light:'blue-200',dark:'blue-500'}}}})+'</script><meta name="viewport" content="width=device-width,initial-scale=1"><script src="/'+entries[entry]+'"></script>'+(entry==='components'?'<script src="/dist/components/JquanUI@components.js"></script>':'')+'</head><body><script>window.fixtureReady=true;</script></body></html>');return;}
  const relative=decodeURIComponent(url.pathname).slice(1);let file=path.resolve(root,relative);if(path.relative(root,file).startsWith('..')){res.writeHead(404);res.end();return;}
  if(snapshot&&fs.existsSync(path.join(evidence,snapshot,relative)))file=path.join(evidence,snapshot,relative);
  if(!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
  res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':'text/plain');fs.createReadStream(file).pipe(res);
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const executable=process.env.JQUAN_BROWSER||['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);assert(executable);
 const profile=path.join(root,'.tmp','tag-input-theme-labels-'+Date.now()),browser=spawn(executable,['--headless=new','--disable-gpu','--no-sandbox','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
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
    for(let i=0;i<150&&!ready;i++){ready=await evaluate('!window.previousExample&&!!window.tagTheme?.handle');if(!ready)await delay(20);}assert(ready,'example ready');
    await command('Page.bringToFront');await evaluate('tagTheme.handle.focus()');await command('Input.insertText',{text:'Re'});await key('ArrowDown');await key('Enter');
    assert(await evaluate('tagTheme.handle.tags().join(",")==="Docs,Review"'),'candidate commit');await command('Input.insertText',{text:'Draft'});
    await evaluate('document.querySelector("#locale").focus()');await key('Enter');for(let i=0;i<150&&await evaluate('tagTheme.i18n.getLocale()')!=='en-US';i++)await delay(20);
    assert(await evaluate('tagTheme.handle.control().placeholder==="Enter skills"&&tagTheme.handle.control().getAttribute("aria-label")==="Project skills"&&document.querySelector("[jq-tag-input-counter]").textContent==="2 of 5"'),'English labels');
    await evaluate('document.querySelector("#theme").focus()');await key('Enter');await evaluate('tagTheme.handle.focus();JquanUI.compile([...document.querySelectorAll("[class]")].flatMap(n=>[...n.classList]),{sync:true})');
    assert(await evaluate('tagTheme.handle.control().value==="Draft"&&tagTheme.source.value==="Docs,Review"&&document.documentElement.classList.contains("dark")'),'theme preserves draft/value');
    // Wait for the documented component transition before checking the final rendered surface.
    for(let i=0;i<30&&await evaluate('getComputedStyle(document.querySelector("[jq-tag-input-control]")).backgroundColor')!=='rgb(15, 23, 42)';i++)await delay(25);
    assert(await evaluate('getComputedStyle(document.querySelector("[jq-tag-input-control]")).backgroundColor==="rgb(15, 23, 42)"&&document.documentElement.scrollWidth<=innerWidth'),'dark layout');
    fs.mkdirSync(evidence, { recursive: true });
    const shot=await command('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(evidence,'example-'+width+'.png'),Buffer.from(shot.data,'base64'));
    await key('Enter');assert(await evaluate('tagTheme.handle.tags().join(",")==="Docs,Review,Draft"'),'commit translated draft');
    await evaluate('dispatchEvent(new Event("pagehide"));window.oldPlaceholder=tagTheme.handle.control()?.placeholder');assert(await evaluate('tagTheme.handle.control()===null&&!tagTheme.source.hidden&&!tagTheme.view.isConnected'),'cleanup');
    await evaluate('tagTheme.i18n.setLocale("zh-CN")');assert(await evaluate('tagTheme.handle.control()===null'),'locale unsubscribe after destroy');
    assert(await evaluate('!performance.getEntriesByType("resource").some(r=>r.name.includes("/reviewMode.js"))'),'Review stays unloaded');
    console.log('MODIFIED example/'+width+' {"locale":"en-US","darkSurface":true,"draftPreserved":true,"committed":true,"destroyed":true,"overflow":false}');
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
  assert(results.every(r=>r.version===(snapshot?'1.3.0':'1.6.0')&&Object.keys(r.flags).length===8&&Object.values(r.flags).every(v=>v===!snapshot)));
  console.log(label+' RESULT entries='+results.length+'; assertions='+results[0].assertions+'/entry; flags='+(snapshot?'0':'8')+'/8; TagInput='+results[0].version);
  if(!snapshot){
   let scenarios=0;
   for(const entry of Object.keys(entries))for(const mode of ['default','legacy','semantic'])for(const layers of [false,true]){
    await command('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:'light'}]});await evaluate('window.previousRouterPage=true');
    await command('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/fixture?entry='+entry+'&mode='+mode+'&layers='+layers});
    let ready=false;for(let i=0;i<150&&!ready;i++){ready=await evaluate('!window.previousRouterPage&&window.fixtureReady&&window.JquanUI?.isReady()');if(!ready)await delay(20);}assert(ready);
    await evaluate(`(async()=>{const api=await JquanUI.import('tagInput',{install:false}),host=document.createElement('section'),source=document.createElement('input');source.value='Docs';host.append(source);document.body.append(host);const handle=api.mount(source,{suggestions:['Review']});const style=document.createElement('style');style.textContent='*,::before,::after{transition:none!important;animation:none!important}';document.head.append(style);window.M={host,source,handle,root:source.nextElementSibling,bg(){return getComputedStyle(this.root.querySelector('[jq-tag-input-control]')).backgroundColor;}};})()`);
    let checks=0;const verify=async(x,msg)=>{assert(await evaluate(x),entry+'/'+mode+'/'+layers+' '+msg);checks++;},semantic=mode==='semantic';
    await verify('M.bg()==="rgb(255, 255, 255)"','light surface');await evaluate('document.documentElement.className="dark"');
    await verify('M.bg()==='+JSON.stringify(semantic?'rgb(15, 23, 42)':'rgb(255, 255, 255)'),'dark surface');
    await evaluate('M.handle.focus()');await verify('getComputedStyle(M.root.querySelector("[jq-tag-input-panel]")).backgroundColor==='+JSON.stringify(semantic?'rgb(15, 23, 42)':'rgb(255, 255, 255)')+'&&M.source.value==="Docs"&&document.activeElement===M.handle.control()','panel and focus/value');
    await evaluate('document.documentElement.className="light";M.host.className="dark"');await verify('M.bg()==='+JSON.stringify(semantic?'rgb(15, 23, 42)':'rgb(255, 255, 255)'),'local theme');
    await evaluate('M.host.className="";document.documentElement.className=""');await command('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:'dark'}]});
    await verify('M.bg()==='+JSON.stringify(semantic?'rgb(15, 23, 42)':'rgb(255, 255, 255)'),'system dark');
    await evaluate('document.documentElement.className="light"');await verify('M.bg()==="rgb(255, 255, 255)"','explicit light');
    await evaluate('document.documentElement.className="dark";JQUAN_CONFIG.themes={forest:{semantic:Object.assign({},JQUAN_CONFIG.theme.semantic,{surface:{light:"#ecfdf5",dark:"#064e3b"}})}};JquanUI.setTheme("forest")');
    await verify('M.bg()==='+JSON.stringify(semantic?'rgb(6, 78, 59)':'rgb(255, 255, 255)'),'setTheme roles');
    await evaluate('JquanUI.setTheme("default");M.root.querySelector("[jq-tag-input-control]").classList.add("!bg-red-100");JquanUI.compile(["!bg-red-100"],{sync:true})');await verify('M.bg()==="rgb(254, 226, 226)"','important utility override');
    await evaluate('M.handle.destroy();M.host.remove()');await verify('M.handle.control()===null&&!M.source.hidden','dispose');
    scenarios++;console.log('THEME '+entry+'/'+mode+'/layers='+layers+' checks='+checks);
   }
   console.log('THEME MATRIX scenarios='+scenarios+'; checks=9/scenario; Core/min/Full/Components');
  }
 }finally{for(const task of pending.values())clearTimeout(task.timer);socket?.close();browser.kill();await new Promise(resolve=>server.close(resolve));}
}
main().catch(error=>{console.error(error.stack||error);process.exitCode=1;});
