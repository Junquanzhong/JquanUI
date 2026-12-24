#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),{spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..'),evidence=path.join(root,'verification/table-lifecycle-2026-11-19');
const index=process.argv.indexOf('--snapshot'),snapshot=index<0?null:process.argv[index+1];assert(!snapshot||['baseline','rollback-copy'].includes(snapshot));
const windowing = process.argv.includes('--windowing');
const suiteEvidence = windowing ? path.join(root, 'verification/table-windowing-2026-12-07') : evidence;
const label=snapshot==='baseline'?'BASELINE':snapshot?'ROLLBACK':'MODIFIED',delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const entries={core:'dist/core/JquanUI@Core.js',min:'dist/core/JquanUI@Core.min.js',full:'dist/full/JquanUI@full.js',fullMin:'dist/full/JquanUI@full.min.js',components:'dist/core/JquanUI@Core.js',componentsMin:'dist/core/JquanUI@Core.min.js'};
const windowingProbe = fs.readFileSync(path.join(root, 'scripts/table-windowing-checks.js'), 'utf8').trim();
const booleanProbe = fs.readFileSync(path.join(root, 'scripts/table-boolean-checks.js'), 'utf8').trim();
const typedProbe = fs.readFileSync(path.join(root, 'scripts/table-typed-checks.js'), 'utf8').trim();
const navigationProbe = fs.readFileSync(path.join(root, 'scripts/table-navigation-checks.js'), 'utf8').trim();
const probe=fs.readFileSync(path.join(root,'scripts/table-lifecycle-checks.js'),'utf8').trim().replace(/;$/,'');
async function main(){
 const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');
    if(url.pathname==='/slow-table'){const timer=setTimeout(()=>res.end('ok'),3000);res.on('close',()=>clearTimeout(timer));return;}
  if(url.pathname==='/example'||url.pathname==='/media-example'){const source=fs.readFileSync(path.join(root,'content/components/table.js'),'utf8');const doc=JSON.parse(source.replace(/^\/\/[^\n]*\nexport default /,'').replace(/;\s*$/,''));res.setHeader('Content-Type','text/html;charset=utf-8');res.end(doc.examples.find(e=>e.id===(url.pathname==='/media-example'?'media-columns':'stable-lifecycle')).code.replace('<head>','<head><base href="/">'));return;}
  if(url.pathname==='/fixture'){const entry=url.searchParams.get('entry');assert(entries[entry]);res.setHeader('Content-Type','text/html;charset=utf-8');res.end('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><script src="/'+entries[entry]+'"></script>'+(entry==='components'?'<script src="/dist/components/JquanUI@components.js"></script>':entry==='componentsMin'?'<script src="/dist/components/JquanUI@components.min.js"></script>':'')+'</head><body><script>window.fixtureReady=true;</script></body></html>');return;}
  const relative=decodeURIComponent(url.pathname).slice(1);let file=path.resolve(root,relative);if(path.relative(root,file).startsWith('..')){res.writeHead(404);res.end();return;}
  if(snapshot&&fs.existsSync(path.join(suiteEvidence,snapshot,relative)))file=path.join(suiteEvidence,snapshot,relative);
  if(!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
  res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':file.endsWith('.html')?'text/html;charset=utf-8':file.endsWith('.webp')?'image/webp':file.endsWith('.svg')?'image/svg+xml':'text/plain');fs.createReadStream(file).pipe(res);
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
    await command('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/media-example'});
    let mediaReady;
    for(let i=0;i<150&&!mediaReady;i++){
     mediaReady=await evaluate('document.querySelectorAll("#media-table img[data-role=cell-media]").length===2');
     if(!mediaReady)await delay(50);
    }
    assert(mediaReady,'Media example ready');
    assert(await evaluate(`(async()=>{
     const host=document.querySelector('#media-table');
     await Promise.all([...host.querySelectorAll('img')].map(img=>img.decode()));
     if(document.documentElement.scrollWidth>innerWidth)return false;
     host.querySelector('[data-column-key=cover]').click();
     const panel=host.querySelector('[data-role=cell-editor-panel]');
     panel.querySelector('input').value='';
     panel.querySelector('button').click();
     if(host.querySelector('[data-column-key=cover]').textContent!=='—')return false;
     dispatchEvent(new Event('pagehide'));
     return !host.querySelector('table');
    })()`),'Media example must decode, clear and retire');
    console.log(label+' documentation-example/media-columns/'+width+' {"media":true,"clear":true,"pagehide":true,"overflow":false}');
    await command('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/examples/table-boolean.html'});
    let booleanReady;for(let i=0;i<150&&!booleanReady;i++){booleanReady=await evaluate('!!document.querySelector("#records [role=switch]")');if(!booleanReady)await delay(50);}assert(booleanReady,'Boolean example ready');
    assert(await evaluate('(async()=>{const host=document.querySelector("#records"),state=()=>host.querySelector("[role=switch]").getAttribute("aria-checked"),until=async prefix=>{for(let i=0;i<60;i++){if(document.querySelector("#status").textContent.startsWith(prefix))return true;await new Promise(r=>setTimeout(r,50));}return false;};if(state()!=="true"||document.documentElement.scrollWidth>innerWidth)return false;document.querySelector("#fail").checked=true;host.querySelector("[role=switch]").click();if(!await until("保存失败")||state()!=="true")return false;document.querySelector("#fail").checked=false;host.querySelector("[role=switch]").click();if(!await until("已保存")||state()!=="false")return false;dispatchEvent(new Event("pagehide"));return !host.querySelector("table");})()'),'Boolean example failed to preserve or commit state and clean up');
    console.log(label+' documentation-example/table-boolean/'+width+' {"save":true,"failurePreservesValue":true,"pagehide":true,"overflow":false}');
    await command('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/examples/table-typed.html'});
    let typedReady;for(let i=0;i<150&&!typedReady;i++){typedReady=await evaluate('!!document.querySelector("#records [data-column-key=budget]")');if(!typedReady)await delay(50);}assert(typedReady,'Typed example ready');
    const resizeResult = await evaluate(`(()=>{const host=document.querySelector('#records'),left=host.querySelector('thead [data-column-header-key=title]'),right=host.querySelector('thead [data-column-header-key=state]'),handle=left?.querySelector('[data-role=column-resizer]');if(left?.style.position!=='sticky'||left.style.left!=='0px'||right?.style.position!=='sticky'||right.style.right!=='0px'||!handle)return JSON.stringify({left:left?.style.cssText,right:right?.style.cssText,handle:!!handle});const before=left.getAttribute('width');handle.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:100,button:0}));handle.dispatchEvent(new PointerEvent('pointermove',{clientX:124}));handle.dispatchEvent(new PointerEvent('pointerup',{clientX:124}));const updated=host.querySelector('thead [data-column-header-key=title]');return JSON.stringify({before,width:updated.getAttribute('width'),aria:updated.querySelector('[data-role=column-resizer]')?.getAttribute('aria-valuenow')});})()`);
    assert(JSON.parse(resizeResult).width === String(Number(JSON.parse(resizeResult).before) + 24) && JSON.parse(resizeResult).aria === String(Number(JSON.parse(resizeResult).before) + 24), 'Typed example column resize or pinned offsets failed: ' + resizeResult);
    assert(await evaluate('(async()=>{const images=[...document.querySelectorAll("#records img[data-role=cell-media]")];await Promise.all(images.map(img=>img.decode()));return images.length===5 && images.every(img=>img.naturalWidth>0) && images.some(img=>img.classList.contains("rounded-full"));})()'),'Typed example must load local images and avatars');
    assert(await evaluate(`(async()=>{
      const host=document.querySelector('#records');
      if(!host.querySelector('[data-role=cell-person] img') || host.querySelectorAll('[data-role=cell-tag]').length!==3) return false;
      const file=host.querySelector('[data-column-key=file]').previousElementSibling;
      if(file.textContent!=='trail-notes.md' || !(await fetch(file.href)).ok) return false;
      const filter=host.querySelector('[data-filter-key=owner]');
      filter.value='chen';filter.dispatchEvent(new Event('change'));
      if(host.querySelectorAll('tbody [data-row-key]').length!==1 || !host.querySelector('[data-row-key=T2]')) return false;
      const reset=host.querySelector('[data-filter-key=owner]');
      reset.value='';reset.dispatchEvent(new Event('change'));
      return host.querySelectorAll('tbody [data-row-key]').length===3;
    })()`),'Typed example must show file, person and tags and filter by owner');
    assert(await evaluate(`(async()=>{
      const status=document.querySelector('#status');
      const paste=text=>{
        document.querySelector('#focus-budget').click();
        const data=new DataTransfer();
        data.setData('text/plain',text);
        return !document.activeElement.dispatchEvent(new ClipboardEvent('paste',{clipboardData:data,cancelable:true,bubbles:true}));
      };
      if(!paste('9\\t2026-02-29') || !status.textContent.includes('第 1 行第 2 列'))return false;
      const sample=document.querySelector('#sample').value;
      document.querySelector('#fail').checked=true;
      if(!paste(sample))return false;
      const until=async prefix=>{for(let i=0;i<50;i++){if(status.textContent.startsWith(prefix))return true;await new Promise(r=>setTimeout(r,50));}return false;};
      const cell=(id,key)=>document.querySelector('[data-row-key='+id+'] [data-column-key='+key+']').textContent;
      if(!await until('保存失败') || !cell('T1','budget').includes('280'))return false;
      document.querySelector('#fail').checked=false;
      if(!paste(sample)|| !await until('已保存 4'))return false;
      return cell('T1','budget').includes('420') && cell('T2','budget').includes('180') &&
        cell('T2','day')==='2026-12-24' && document.activeElement.dataset.columnKey==='budget';
    })()`),'Typed example batch paste, validation, failed save and restored focus');
    const editResult = await evaluate('(async()=>{const host=document.querySelector("#records"),budget=()=>host.querySelector("[data-column-key=budget]");if(document.documentElement.scrollWidth>innerWidth)return false;budget().click();const panel=host.querySelector("[data-role=cell-editor-panel]");if(!panel)return JSON.stringify({budget:budget()?.outerHTML});panel.querySelector("input").value="301";panel.querySelector("button").click();for(let i=0;i<60&&!document.querySelector("#status").textContent.startsWith("已保存");i++)await new Promise(r=>setTimeout(r,50));if(!budget().textContent.includes("301"))return false;const option=host.querySelector("[data-filter-key=state]");option.value="done";option.dispatchEvent(new Event("change"));const rows=host.querySelectorAll("tbody [data-row-key]");if(rows.length!==1||rows[0].dataset.rowKey!=="T3")return false;dispatchEvent(new Event("pagehide"));return !host.querySelector("table");})()'); assert(editResult === true, 'Typed example failed to save, filter or clean up: ' + editResult);
    console.log(label+' documentation-example/table-typed/'+width+' {"batchPaste":true,"taskFields":true,"media":true,"save":true,"filter":true,"resize":true,"pinned":true,"pagehide":true,"overflow":false}');
   }
   return;
  }
  let tableVersion;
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
   tableVersion ??= result.version;
   assert.equal(result.version,tableVersion,entry+' must expose the same Table version as Core');
   assert(result.assertions>=10);console.log(label+' '+entry+' '+JSON.stringify(result));
   if (!snapshot || windowing) {
    const metrics = await evaluate('(async()=>{const check=(value,message)=>{if(!value)throw Error(message)};const api=await JquanUI.import("table",{install:false});return ('+windowingProbe+')({api,check,expectFix:'+!snapshot+'})})()');
    console.log(label+' windowing '+entry+' '+JSON.stringify(metrics));
   }
   if (!snapshot) {
    await evaluate('('+booleanProbe+')()');
    for (const key of [{key:' ', code:'Space', windowsVirtualKeyCode:32},{key:'Enter',code:'Enter',windowsVirtualKeyCode:13}]) {
     await command('Input.dispatchKeyEvent',{type:'keyDown',...key});
     await command('Input.dispatchKeyEvent',{type:'keyUp',...key});
    }
    console.log(label+' boolean '+entry+' '+JSON.stringify(await evaluate('window.finishBooleanTableCheck()')));
    console.log(label+' typed '+entry+' '+JSON.stringify(await evaluate('('+typedProbe+')()')));
    await evaluate('('+navigationProbe+')()');
    for (const [key, windowsVirtualKeyCode] of [['ArrowRight',39],['ArrowDown',40],['Enter',13],['ArrowLeft',37],['Escape',27]]) {
     await command('Input.dispatchKeyEvent',{type:'keyDown',key,code:key,windowsVirtualKeyCode,...(key==='Enter'?{text:'\r',unmodifiedText:'\r'}:{})});
     await command('Input.dispatchKeyEvent',{type:'keyUp',key,code:key,windowsVirtualKeyCode});
     await evaluate('window.checkTableNavigation('+JSON.stringify(key)+')');
    }
    console.log(label+' navigation '+entry+' '+JSON.stringify(await evaluate('window.finishTableNavigation()')));
   }
  }
 }finally{for(const task of pending.values())clearTimeout(task.timer);socket?.close();browser.kill();await new Promise(resolve=>server.close(resolve));}
}
main().catch(error=>{console.error(error.stack||error);process.exitCode=1;});

