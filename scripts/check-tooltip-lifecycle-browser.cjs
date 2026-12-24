#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),{spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..'),evidence=path.join(root,'verification/tooltip-lifecycle-2026-11-27');
const index=process.argv.indexOf('--snapshot'),snapshot=index<0?null:process.argv[index+1];assert(!snapshot||['baseline','rollback-copy'].includes(snapshot));
const label=snapshot==='baseline'?'BASELINE':snapshot?'ROLLBACK':'MODIFIED',delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const entries={core:'dist/core/JquanUI@Core.js',min:'js/JquanUI@core.min.js',full:'dist/full/JquanUI@full.js',components:'dist/core/JquanUI@Core.js'};
const probe=require('./tooltip-lifecycle-checks.cjs');
async function main(){
 const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');
  if(url.pathname==='/example'){const source=fs.readFileSync(path.join(root,'content/components/tooltip.js'),'utf8'),doc=JSON.parse(source.replace(/^\/\/[^\n]*\nexport default /,'').replace(/;\s*$/,''));res.setHeader('Content-Type','text/html;charset=utf-8');res.end(doc.examples.find(e=>e.id==='lifecycle-minimum').code.replace('<head>','<head><base href="/">'));return;}
  if(url.pathname==='/fixture'){const entry=url.searchParams.get('entry');assert(entries[entry]);res.setHeader('Content-Type','text/html;charset=utf-8');res.end('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><script src="/'+entries[entry]+'"></script>'+(entry==='components'?'<script src="/dist/components/JquanUI@components.js"></script>':'')+'</head><body><script>window.fixtureReady=true;</script></body></html>');return;}
  const relative=decodeURIComponent(url.pathname).slice(1);let file=path.resolve(root,relative);if(path.relative(root,file).startsWith('..')){res.writeHead(404);res.end();return;}
  if(snapshot&&fs.existsSync(path.join(evidence,snapshot,relative)))file=path.join(evidence,snapshot,relative);
  if(!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
  res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':'text/plain');fs.createReadStream(file).pipe(res);
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const executable=process.env.JQUAN_BROWSER||['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);assert(executable);
 const profile=path.join(root,'.tmp','tooltip-lifecycle-'+Date.now()),browser=spawn(executable,['--headless=new','--disable-gpu','--no-sandbox','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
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
   fs.mkdirSync(evidence,{recursive:true});
   for(const width of [1280,390]){
    await command('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<600});await evaluate('window.previousExample=true');
    await command('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/example'});let ready=false;
    for(let i=0;i<150&&!ready;i++){ready=await evaluate('!window.previousExample&&!!window.tooltipExample');if(!ready)await delay(20);}assert(ready,'example ready');
    await command('Page.bringToFront');await evaluate('document.querySelector("#tip-target").focus()');
    await evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))');
    assert(await evaluate('document.querySelector(".jq-tooltip").getAttribute("role")==="tooltip"&&document.querySelector(".jq-tooltip").style.opacity==="1"&&getComputedStyle(document.querySelector(".jq-tooltip")).display!=="none"&&document.querySelector(".jq-tooltip").getBoundingClientRect().width>0&&document.querySelector("#tip-target").getAttribute("aria-describedby").includes("tip-help")&&!document.querySelector("#tip-target").hasAttribute("aria-label")'),'description/name/real visibility');
    assert(await evaluate('document.documentElement.scrollWidth<=innerWidth'),'overflow');
    const shot=await command('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(evidence,'example-'+width+'.png'),Buffer.from(shot.data,'base64'));
    await key('Escape');assert(await evaluate('document.querySelector(".jq-tooltip").hidden&&document.activeElement.id==="tip-target"&&document.activeElement.getAttribute("aria-describedby")==="tip-help"'),'real Escape');
    await evaluate('document.querySelector("#replace-tip").focus()');await key('Enter');
    await evaluate('new Promise(resolve=>setTimeout(resolve,50))');await evaluate('document.querySelector("#tip-target").focus()');
    await evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))');assert(await evaluate('document.querySelectorAll(".jq-tooltip").length===1&&document.querySelector(".jq-tooltip").textContent==="新节点的补充说明"&&!document.querySelector(".jq-tooltip").hidden'),'dynamic replacement');
    await evaluate('dispatchEvent(new Event("pagehide"))');await evaluate('new Promise(resolve=>setTimeout(resolve,80))');assert(await evaluate('!document.querySelector(".jq-tooltip")&&!document.querySelector(".jq-tooltip-arrow")'),'pagehide cleanup '+await evaluate('JSON.stringify({targets:document.querySelectorAll("[data-tips]").length,tip:document.querySelector(".jq-tooltip")?.outerHTML})'));
    assert(await evaluate('!performance.getEntriesByType("resource").some(r=>r.name.includes("/reviewMode.js"))'),'review stays unloaded');
    console.log('MODIFIED example/'+width+' {"description":true,"namePreserved":true,"escape":true,"replacement":true,"destroyed":true,"overflow":false}');
   }
   return;
  }
  await command('Emulation.setEmulatedMedia', {features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
  const results=[];
  for(const entry of snapshot?['core']:Object.keys(entries)){
   await evaluate('window.previousRouterPage=true');await command('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/fixture?entry='+entry});
   let ready;for(let i=0;i<150&&!ready;i++){ready=await evaluate('!window.previousRouterPage&&window.fixtureReady&&window.JquanUI?.isReady()');if(!ready)await delay(50);}assert(ready,'Fixture ready');
   const pointer=async()=>{await command('Input.dispatchMouseEvent',{type:'mousePressed',x:(await evaluate("innerWidth"))-25,y:15,button:'left',clickCount:1});await command('Input.dispatchMouseEvent',{type:'mouseReleased',x:(await evaluate("innerWidth"))-25,y:15,button:'left',clickCount:1});};
   await command('Page.bringToFront');
   const result=await probe({evaluate,key,pointer,expectFix:!snapshot});
   if(!snapshot){
    await evaluate(`(async()=>{
      const style=document.createElement('style');
      style.textContent=await (await fetch('/css/JquanUIex@3.0.css')).text();
      document.head.append(style);
      const n=document.createElement('button');
      n.id='mixed-tip';n.style.margin='100px';n.dataset.tips='Mixed';n.textContent='Trigger';
      document.body.append(n);JquanUI.enhance(n);
    })()`);
    const pos=await evaluate('(()=>{const r=document.querySelector("#mixed-tip").getBoundingClientRect();return {x:r.left+4,y:r.top+4}})()');
    await command('Input.dispatchMouseEvent',{type:'mouseMoved',...pos});
    await delay(400);
    assert.equal(await evaluate('getComputedStyle(document.querySelector("#mixed-tip"),"::after").content'),'none');
    assert.equal(await evaluate('document.querySelector(".jq-tooltip:not([hidden])")?.textContent'),'Mixed');
    // The apex of a CSS border triangle is the center of its transparent border box.
    for (const placement of ['top', 'right', 'bottom', 'left']) {
      const geometry = await evaluate(`(async()=>{
        const n = document.querySelector('#mixed-tip');
        n.dataset.tipsPos = '${placement}';
        n.dispatchEvent(new MouseEvent('mouseenter'));
        await new Promise(requestAnimationFrame);
        const arrow = document.querySelector('.jq-tooltip-arrow');
        const a = arrow.getBoundingClientRect(), b = document.querySelector('.jq-tooltip').getBoundingClientRect();
        const t = n.getBoundingClientRect(), x = a.left + a.width / 2, y = a.top + a.height / 2;
        const side = ['left','right'].includes(n.dataset.tipsPos);
        return {
          placement: arrow.dataset.placement,
          surface: getComputedStyle(document.querySelector('.jq-tooltip')).backgroundColor,
          color: getComputedStyle(arrow).getPropertyValue('border-' + n.dataset.tipsPos + '-color'),
          visible: {top:y-b.bottom, right:b.left-x, bottom:b.top-y, left:x-b.right}[n.dataset.tipsPos],
          offset: side ? y-t.top-t.height/2 : x-t.left-t.width/2
        };
      })()`);
      assert.equal(geometry.placement, placement);
      assert.equal(geometry.color, geometry.surface, placement + ' caret matches surface');
      assert.notEqual(geometry.color, 'rgba(0, 0, 0, 0)');
      assert(Math.abs(geometry.visible - 5) < 0.1 && Math.abs(geometry.offset) < 0.1, JSON.stringify(geometry));
    }
    const fade = await evaluate(`(async()=>{
      const n=document.querySelector("#mixed-tip"), tip=document.querySelector(".jq-tooltip"), arrow=document.querySelector(".jq-tooltip-arrow");
      const show=[tip,arrow].every(x=>getComputedStyle(x).transitionDuration==="0.26s");
      n.dispatchEvent(new MouseEvent("mouseleave"));
      const leave=[tip,arrow].every(x=>getComputedStyle(x).transitionDuration==="0.24s"&&!x.hidden);
      await new Promise(resolve=>setTimeout(resolve,290));
      return show && leave && tip.hidden && arrow.hidden;
    })()`);
    assert(fade,"tooltip and arrow fade and hide together");
    await evaluate('window.mixedTip=document.querySelector("#mixed-tip");mixedTip.remove()');
    await delay(80);
    assert.equal(await evaluate('mixedTip.hasAttribute("jq-tooltip-ready")'),false);
   }
   assert(result.assertions>=10);results.push(result);console.log(label+' '+entry+' '+JSON.stringify(result));
  }
  assert(results.every(r=>r.version===(snapshot?'1.2.0':'1.3.4')&&Object.keys(r.flags).length===11&&Object.values(r.flags).every(v=>v===!snapshot)));
  console.log(label+' RESULT entries='+results.length+'; assertions='+results[0].assertions+'/entry; flags='+(snapshot?'0':'11')+'/11; Tooltip='+results[0].version);
 }finally{for(const task of pending.values())clearTimeout(task.timer);socket?.close();browser.kill();await new Promise(resolve=>server.close(resolve));}
}
main().catch(error=>{console.error(error.stack||error);process.exitCode=1;});
