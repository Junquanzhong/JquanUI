#!/usr/bin/env node
'use strict';
const fs = require('node:fs'), path = require('node:path'), http = require('node:http'), assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const option = key => process.argv.includes(key) ? process.argv[process.argv.indexOf(key) + 1] : null;
const batches={
 workflow:['taskInbox','notificationCenterPanel','workspaceSwitcher','dataFilterPresetBar','roleMemberAssigner'],
 content:['contentOutlinePanel','mediaLibraryPanel','revisionCompare','publishScheduler','kanbanBoard'],
 collaboration:['approvalFlow','commentThread','navigationBuilder','dashboardStats','auditTimeline'],
 admin:['permissionMatrix','collectionFieldDesigner','recordMetaPanel','batchActions','queryToolbar'],
 selection:['filterBuilder','tree','schemaForm','mediaPicker','relationPicker'],
 output:['watermark','export','video','audio'],
 input:['tagInput','numberInput'],
 controls:['select','pagination'],
 shell:['router','appShell'],
 remaining:['mdViewer','table','upload','crud','dateTimePicker']
};
const batch=option('--batch');assert(!batch||Object.hasOwn(batches,batch),'Unknown resolver batch');
const specialized=!!batch,evidence=path.join(root,batch?`verification/dom-resolver-${batch}-${batch==='remaining'?'2026-11-19':'2026-11-18'}`:'verification/dom-resolver-2026-11-18');
const consumers=batch?batches[batch]:['recentActivityFeed','quickActionLauncher','siteLocaleSwitcher','reviewQueuePanel','assetFolderTree'];
const batchChecks=batch?fs.readFileSync(path.join(root,`scripts/dom-resolver-${batch}-checks.js`),'utf8').trim().replace(/;$/,''):null;
const serviceMethod=['input','controls','shell','remaining'].includes(batch)?'query':'resolveElement';
const snapshot = option('--snapshot'); assert(!snapshot || ['baseline','rollback-copy'].includes(snapshot));
const label = snapshot === 'baseline' ? 'BASELINE' : snapshot ? 'ROLLBACK' : 'MODIFIED';
const entries = { core:'dist/core/JquanUI@Core.js', min:'js/JquanUI@core.min.js', full:'dist/full/JquanUI@full.js', components:'dist/core/JquanUI@Core.js' };
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
async function main() {
 const server = http.createServer((req,res) => {
  const url = new URL(req.url, 'http://localhost');
  if(url.pathname === '/fixture') {
   const entry=url.searchParams.get('entry'); assert(entries[entry]);
   res.setHeader('Content-Type','text/html;charset=utf-8');
   res.end(`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><script src="/${entries[entry]}"></script>${entry==='components'?'<script src="/dist/components/JquanUI@components.js"></script>':''}</head><body><main class="grid gap-4 p-4"></main><script>window.fixtureReady=true;</script></body></html>`);return;
  }
  const relative=decodeURIComponent(url.pathname).slice(1);let file=path.resolve(root,relative);
  if(path.relative(root,file).startsWith('..')||path.isAbsolute(path.relative(root,file))) {res.writeHead(404);res.end();return;}
  if(snapshot&&fs.existsSync(path.join(evidence,snapshot,relative))) file=path.join(evidence,snapshot,relative);
  if(!fs.existsSync(file)||!fs.statSync(file).isFile()) {res.writeHead(404);res.end();return;}
  res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':file.endsWith('.html')?'text/html;charset=utf-8':'text/plain');fs.createReadStream(file).pipe(res);
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const executable=process.env.JQUAN_BROWSER||['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
 assert(executable,'Set JQUAN_BROWSER');
 const profile=path.join(root,'.tmp','dom-resolver-'+Date.now());
 const browser=spawn(executable,['--headless=new','--disable-gpu','--no-sandbox','--remote-debugging-port=0',`--user-data-dir=${profile}`,'about:blank'],{windowsHide:true,stdio:'ignore'});
 let socket,seq=0;const pending=new Map();
 try {
  let pages;
  for(let i=0;i<150&&!pages;i++) {try {const port=fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0];pages=await(await fetch(`http://127.0.0.1:${port}/json/list`)).json();}catch{}if(!pages)await delay(100);}
  assert(pages,'Browser startup timed out');socket=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});
  socket.onmessage=event=>{const message=JSON.parse(event.data),task=pending.get(message.id);if(!task)return;pending.delete(message.id);clearTimeout(task.timer);message.error?task.reject(Error(JSON.stringify(message.error))):task.resolve(message.result);};
  const command=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq,timer=setTimeout(()=>{pending.delete(id);reject(Error(method+' timeout'));},20000);pending.set(id,{resolve,reject,timer});socket.send(JSON.stringify({id,method,params}));});
  const evaluate=async expression=>{const result=await command('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});assert(!result.exceptionDetails,JSON.stringify(result.exceptionDetails));return result.result.value;};
  for(const entry of snapshot?['core']:Object.keys(entries)) {
   for(const mode of entry==='components'?['import']:['import','manual','older-dom','late-dom']) {
    await evaluate('window.previousResolverPage=true');
    await command('Page.navigate',{url:`http://127.0.0.1:${server.address().port}/fixture?entry=${entry}&mode=${mode}`});
    let ready=false;for(let i=0;i<150&&!ready;i++){ready=await evaluate('!window.previousResolverPage&&window.fixtureReady&&JquanUI.isReady()');if(!ready)await delay(50);}assert(ready,'Fixture readiness');
    const result=await evaluate(`(async()=>{
     const names=${JSON.stringify(consumers)},mode=${JSON.stringify(mode)};let assertions=0;
     const check=(value,message)=>{if(!value)throw Error(message);assertions++;};
     const load=name=>new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='/dist/components/'+name+'.js';script.onload=resolve;script.onerror=reject;document.head.append(script);});
     if(mode==='older-dom'){await load('dom');delete JquanUIComponents.domApi[${JSON.stringify(serviceMethod)}];}
     if(${batch==='input'}&&mode==='import'&&${entry!=='components'}){await JquanUI.import('numberInput');check(!window.JquanUIComponents?.domApi,'numberInput keeps DOM optional');}
     if(${batch==='selection'}&&mode!=='import'){if(!window.JquanUIComponents?.formValidatorApi)await load('formValidator');JquanUI.use(JquanUIComponents.formValidator);}
     if(${batch==='controls'}&&mode!=='import'&&!window.JquanUIComponents?.overlayManagerApi)await load('overlayManager');
     const apis=mode==='import'?await JquanUI.import(names,${['controls','remaining'].includes(batch)}?{install:false}:{}):await(async()=>{for(const name of names){await load(name);if(!${['controls','remaining'].includes(batch)})JquanUI.use(JquanUIComponents[name]);}return names.map(name=>JquanUIComponents[name+'Api']);})();
     if(${batch==='controls'}){if(!window.JquanUIComponents?.numberInputApi)await load('numberInput');check(!JquanUI.hasPlugin('jquanui-pagination'),'command fixture does not install pagination behavior');}
     const autoDom=!!window.JquanUIComponents?.domApi;
     if(mode==='late-dom')await load('dom');
     let sharedCalls=0;const dom=window.JquanUIComponents?.domApi,original=dom?.[${JSON.stringify(serviceMethod)}];
     if(original)dom[${JSON.stringify(serviceMethod)}]=(...args)=>{sharedCalls++;return original(...args);};
     const frame=document.createElement('iframe');document.body.append(frame);const foreign=frame.contentDocument.createElement('section');frame.contentDocument.body.append(foreign);
     if(original&&${serviceMethod==='resolveElement'}){
      const button=document.createElement('button');button.id='resolver-probe';document.body.append(button);
      check(original('#resolver-probe')===button,'selector identity');check(original(button)===button,'element identity');check(original(foreign)===foreign,'cross-realm nodeType');
      for(const target of [null,undefined,false,0,'',window,document,document.createTextNode('x'),document.createDocumentFragment(),[],42])check(original(target)===null,'non-element input');
      const shaped={nodeType:1};check(original(shaped)===shaped,'structural compatibility');check(original('#missing-target')===null,'missing selector');check(original('resolver-probe')===null,'no id fallback');
      let threw=false;try{original('[');}catch(error){threw=error.name==='SyntaxError';}check(threw,'invalid selector');button.remove();
     }
     for(let index=0;index<names.length;index++){
      const name=names[index],api=apis[index],node=document.createElement('section');node.id='consumer-'+index;document.querySelector('main').append(node);
      const listeners=new Map(),add=node.addEventListener.bind(node),remove=node.removeEventListener.bind(node);
      node.addEventListener=(type,fn,opts)=>{if(!listeners.has(type))listeners.set(type,new Set());listeners.get(type).add(fn);add(type,fn,opts);};
      node.removeEventListener=(type,fn,opts)=>{listeners.get(type)?.delete(fn);remove(type,fn,opts);};
      if(${specialized}){
       const before=sharedCalls;
       await (${batchChecks})({name,api,node,foreign,listeners,check,expectLifecycleFix:${!snapshot}});
       if(original&&${!snapshot})check(sharedCalls>before,name+' uses shared resolver');
       continue;
      }
      check(api.mount(null)===null,name+' null');check(api.mount(document.createTextNode('x'))===null,name+' text');check(api.mount('#missing-target')===null,name+' missing');
      let threw=false;try{api.mount('[');}catch(error){threw=error.name==='SyntaxError';}check(threw,name+' syntax');
      const handle=api.mount('#'+node.id,{items:[{id:'one',title:'One',label:'One'}]});check(!!handle,name+' mount');check(api.mount(node)===handle,name+' repeated mount');
      check(handle.state().items.length===1,name+' state');handle.setItems([{id:'two',title:'Two',label:'Two'}]);check(handle.state().items[0].id==='two',name+' update');
      check(api.destroy(node)===true,name+' destroy');check([...listeners.values()].every(set=>set.size===0),name+' listeners cleaned');check(api.destroy(node)===false,name+' missing instance');
      const again=api.mount(node);check(again&&again!==handle,name+' remount');again.destroy();
      const cross=api.mount(foreign);check(!!cross,name+' cross-document');cross.destroy();node.remove();
     }
     frame.remove();
     if(original)dom[${JSON.stringify(serviceMethod)}]=original;
     return {assertions,api:typeof original,autoDom,sharedCalls,review:!!window.JquanUIComponents?.reviewMode,...(${batch==='selection'}?{schemaLifecycle:window.schemaResolverProbe}:{}),...(${batch==='input'}?{numberInputLifecycle:window.numberInputResolverProbe}:{}),...(${batch==='controls'}?{paginationLifecycle:window.paginationResolverProbe}:{}),...(${batch==='shell'}?{shellRouting:window.shellResolverProbe}:{})};
    })()`);
    assert.equal(result.review,false);assert(result.assertions>=65);
    if(!snapshot){
     const optional=['controls','shell','remaining'].includes(batch),aggregate=entry==='components';
     assert.equal(result.autoDom,optional?aggregate||mode==='older-dom':mode==='import'||mode==='older-dom');
     assert.equal(result.api,(optional?aggregate||mode==='late-dom':mode==='import'||mode==='late-dom')?'function':'undefined');
     assert.equal(result.sharedCalls>0,optional?aggregate||mode==='late-dom':mode==='import'||mode==='late-dom');
    } else if(specialized){assert.equal(result.sharedCalls,0);assert.equal(result.autoDom,mode==='older-dom');assert.equal(result.api,mode==='late-dom'?'function':'undefined');}
    else assert.equal(result.api,'undefined');
    console.log(`${label} ${entry}/${mode} ${JSON.stringify(result)}`);
   }
  }
  if(!snapshot&&!specialized)for(const width of [1280,390]) {
   await command('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<600});
   await evaluate('window.previousResolverPage=true');
   await command('Page.navigate',{url:`http://127.0.0.1:${server.address().port}/examples/dom-resolver.html`});
   const until=async expression=>{for(let i=0;i<150;i++){if(await evaluate(expression))return;await delay(50);}throw Error('Example timeout: '+expression);};
   await until('!window.previousResolverPage && document.readyState==="complete" && window.JquanUI?.isReady()');
   assert(await evaluate('!window.JquanUIComponents?.recentActivityFeedApi && !performance.getEntriesByType("resource").some(r=>r.name.includes("/dist/components/"))'),'No eager component requests');
   await evaluate(`window.exampleImport=JquanUI.import; JquanUI.import=(...args)=>new Promise((resolve,reject)=>{window.releaseExample=()=>exampleImport(...args).then(resolve,reject);}); document.getElementById('load').click(); document.getElementById('destroy').click();`);
   await evaluate('window.releaseExample()');
   await until('!!window.JquanUIComponents?.recentActivityFeedApi');
   assert(await evaluate('document.getElementById("status").textContent==="已销毁" && !document.getElementById("feed").hasChildNodes()'),'Cancelled load does not mount');
   await evaluate('JquanUI.import=window.exampleImport; document.getElementById("load").click()');
   await until('document.getElementById("status").textContent==="加载完成"');
   assert(await evaluate('document.getElementById("feed").textContent.includes("共享解析已接入")'),'Example loaded');
   await evaluate('document.getElementById("destroy").click()');
   assert(await evaluate('document.getElementById("status").textContent==="已销毁" && !document.getElementById("feed").hasAttribute("data-recent-activity-feed-id")'),'Example destroy');
   await evaluate('document.getElementById("load").click()');
   await until('document.getElementById("status").textContent==="加载完成"');
   assert(await evaluate('document.documentElement.scrollWidth <= innerWidth'),'Example fits viewport');
   await evaluate('dispatchEvent(new Event("pagehide"))');
   assert(await evaluate('document.getElementById("status").textContent==="已销毁" && !document.getElementById("feed").hasAttribute("data-recent-activity-feed-id")'),'Example pagehide cleanup');
   console.log(`MODIFIED example/${width} {"lazy":true,"cancel":true,"destroy":true,"reload":true,"pagehide":true,"fits":true}`);
  }
 } finally {for(const task of pending.values())clearTimeout(task.timer);socket?.close();browser.kill();await new Promise(resolve=>server.close(resolve));}
}
main().catch(error=>{console.error(error.stack||error);process.exitCode=1;});
