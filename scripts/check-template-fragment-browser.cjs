#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),{spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..'),delay=ms=>new Promise(r=>setTimeout(r,ms));
const entries={core:'dist/core/JquanUI@Core.js',min:'js/JquanUI@core.min.js',full:'dist/full/JquanUI@full.js',components:'dist/core/JquanUI@Core.js'};
async function probe(other) {
 const api = await JquanUI.import('template');
 const check = (ok,label) => { if (!ok) throw Error(label); };
 const rejects = async (run,pattern) => {
  try { await run(); } catch(e) { if (pattern.test(e.message)) return; throw e; }
  throw Error('Expected '+pattern);
 };
 const waitFor = async predicate => {
  for(let i=0;i<100;i++){ if(predicate())return; await new Promise(r=>setTimeout(r,25)); }
  throw Error('Timed out: '+predicate);
 };
 const a=api.parseFragment('<template><i>{{ title }}</i></template>');
 check(a.template==='<i>{{ title }}</i>' && api.parseFragment('<p>裸片段</p>').template.includes('裸片段'),'fallback');
 await rejects(()=>api.parseFragment('<script type="application/json" data-role="data">bad</script>'),/data/);
 await rejects(()=>api.parseFragment('<script type="application/json" data-role="meta">[]</script>'),/meta/);
 const expr='{% if a > b %}大{% endif %}';
 check(api.parseFragment(expr).template===expr,'raw expression preserved');
 const url='/card.html';
 const [one,two]=await Promise.all([api.loadFragment(url),api.loadFragment(url+'#a')]);
 check(one.name==='route' && one.version==='1' && one.meta.label==='路线' && !window.preview,'metadata');
 one.data.title='changed';
 check(two.data.title==='默认' && (await api.loadFragment(url)).data.title==='默认','cache isolation');
 const count=()=>performance.getEntriesByName(location.origin+url).length;
 check(count()===1,'dedup '+count());
 await api.loadFragment(url,{ttl:0});
 check(count()===2,'ttl');
 await api.loadFragment(url);
 check(api.invalidateFragment(url),'invalidate');
 api.registerFragment('route',two);
 check(api.render("{% include 'route' %}",{title:'北岸'}).includes('北岸'),'include');
 await rejects(()=>api.registerFragment('route',two),/Duplicate/);
 api.unregisterTemplate('route');
 api.registerFragment('loop',api.parseFragment("{% include 'loop' %}"));
 await rejects(()=>api.render("{% include 'loop' %}"),/cycle/);
 api.unregisterTemplate('loop');
 await rejects(()=>api.loadFragment(other+url),/origin denied/);
 await rejects(()=>api.loadFragment(other+url,{allowedOrigins:['*']}),/origin denied/);
 check((await api.loadFragment(other+url,{allowedOrigins:[other]})).name==='route','allowed origin');
 await rejects(()=>api.loadFragment(other+url),/origin denied/);
 await rejects(()=>api.loadFragment('/redirect'),/redirect/);
 await rejects(()=>api.loadFragment('/retry'),/503/);
 check((await api.loadFragment('/retry')).name==='route','retry');
 const host=document.createElement('section');
 document.body.append(host);
 host.textContent='fallback';
 host.setAttribute('data-props','{"title":"西线"}');
 const handle=await api.mountFragment(host,{src:url,data:{title:'东线'}});
 check(host.textContent.trim()==='东线'&&!host.querySelector('script,style,[style],[onclick]'),'override and sanitize '+host.innerHTML);
 handle.patch({title:'山顶'});
 check(host.textContent.trim()==='山顶' && handle.destroy() && host.textContent==='fallback','patch/restore');
 const slow=api.mountFragment(host,{src:'/slow'});
 check(api.destroy(host) && await slow===null && host.textContent==='fallback','late mount');
 const stale=api.mountFragment(host,{src:'/slow?old'});
 const latest=await api.mountFragment(host,{src:url,data:{title:'最新'}});
 check(await stale===null && host.textContent.trim()==='最新','newest mount wins');
 latest.destroy();
 const old=api.loadFragment('/slow?new');
 api.invalidateFragment('/slow?new');
 await rejects(()=>old,/invalidated/);
 const node=document.createElement('jq-fragment');
 node.setAttribute('src',url);
 node.setAttribute('data-props','{"title":"西线"}');
 document.body.append(node);
 await waitFor(()=>node.textContent.trim()==='西线');
 node.remove();
 await waitFor(()=>!api.get(node));
 const detached=document.createElement('jq-fragment');
 detached.setAttribute('src','/slow?detached');
 const originalFetch=window.fetch;
 let started=false;
 window.fetch=(url,opts)=>{if(String(url).endsWith('/slow?detached'))started=true;return originalFetch(url,opts);};
 try{
  document.body.append(detached);
  await waitFor(()=>started);
  detached.remove();
  await waitFor(()=>performance.getEntriesByName(location.origin+'/slow?detached').length);
  check(!api.get(detached)&&!detached.innerHTML,'late declarative response');
 }finally{window.fetch=originalFetch;}
 return 'parse/data/meta/include/cycle/dedup/ttl/origins/redirect/retry/props/cleanup';
}
async function main(){
 const serve=()=>{
  let attempt=0;
  return http.createServer((req,res)=>{
   const url=new URL(req.url,'http://localhost');
   res.setHeader('Access-Control-Allow-Origin','*');
   res.setHeader('Content-Type','text/html;charset=utf-8');
   res.setHeader('Cache-Control','no-store');
   if(url.pathname==='/redirect'){res.writeHead(302,{Location:'/card.html'});res.end();return;}
   if(url.pathname==='/retry'&&attempt++%2===0){res.writeHead(503);res.end();return;}
   const card='<script type="application/jq-template" data-name="route" data-version="1"><b style="color:red" onclick="preview=true">{{ title }}</b></script>'+
    '<script type="application/json" data-role="data">{"title":"默认"}</script><script type="application/json" data-role="meta">{"label":"路线"}</script>'+
    '<style>body {display:none}</style><script>window.preview=true</script>';
   if(url.pathname==='/slow'){setTimeout(()=>res.end(card),100);return;}
   if(['/card.html','/retry'].includes(url.pathname)){res.end(card);return;}
   if(url.pathname==='/fixture'){
    const entry=url.searchParams.get('entry');assert(entries[entry]);
    res.end('<!doctype html><html><head><script src="/'+entries[entry]+'"></script>'+(entry==='components'?'<script src="/dist/components/JquanUI@components.js"></script>':'')+'</head><body><script>window.ready=true</script></body></html>');return;
   }
   if(['/examples/trail-card.html','/examples/template-fragments.html'].includes(url.pathname)){
    fs.createReadStream(path.join(root,url.pathname)).pipe(res);return;
   }
   const relative=url.pathname.slice(1);
   if(!/^(dist\/(components|full|core)|js)\/[\w@.-]+\.js$/.test(relative)||!fs.existsSync(path.join(root,relative))){res.writeHead(404);res.end();return;}
   res.setHeader('Content-Type','text/javascript');
   fs.createReadStream(path.join(root,relative)).pipe(res);
  });
 };
 const server=serve(), other=serve();
 await new Promise(resolve=>other.listen(0,'127.0.0.1',resolve));
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const executable=process.env.JQUAN_BROWSER||['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);assert(executable);
 const profile=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'jquan-fragment-')),browser=spawn(executable,['--headless=new','--disable-gpu','--no-sandbox','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
 let socket,seq=0;const pending=new Map();
 try{
  let pages;for(let i=0;i<150&&!pages;i++){try{const port=fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0];pages=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json();}catch{}if(!pages)await delay(100);}assert(pages,'Browser startup');
  socket=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});
  socket.onmessage=e=>{const message=JSON.parse(e.data);const task=pending.get(message.id);if(task){pending.delete(message.id);clearTimeout(task.timer);message.error?task.reject(Error(JSON.stringify(message.error))):task.resolve(message.result);}};
  const command=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq,timer=setTimeout(()=>{pending.delete(id);reject(Error(method+' timeout'));},20000);pending.set(id,{resolve,reject,timer});socket.send(JSON.stringify({id,method,params}));});
  const evaluate=async expression=>{const r=await command('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});assert(!r.exceptionDetails,JSON.stringify(r.exceptionDetails));return r.result.value;};
  for(const entry of Object.keys(entries)){
   await evaluate('window.ready=false');
   await command('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/fixture?entry='+entry});
   let ready;
   for(let i=0;i<120&&!ready;i++){
    ready=await evaluate('window.ready && window.JquanUI?.isReady()');
    if(!ready)await delay(50);
   }
   assert(ready,entry);
   const origin='http://127.0.0.1:'+other.address().port;
   console.log(entry,await evaluate('('+probe.toString()+')('+JSON.stringify(origin)+')'));
  }
  for(const [page,width] of [['trail-card',390],['template-fragments',390],['template-fragments',1280]]){
   await command('Emulation.setDeviceMetricsOverride',{width,height:850,deviceScaleFactor:1,mobile:width<600});
   await evaluate('window.previous=true');
   await command('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/examples/'+page+'.html'});
   const expected=page==='trail-card'?'溪谷步道':'溪谷步道,山脊步道';
   let titles;
   for(let i=0;i<120;i++){
    titles=await evaluate('!window.previous && Array.from(document.querySelectorAll("article h2"),el=>el.textContent).join(",")');
    if(titles===expected)break;
    await delay(50);
   }
   assert.equal(titles,expected);
   await delay(200);
   assert(await evaluate('document.documentElement.scrollWidth<=innerWidth'),'horizontal overflow');
   if(page!=='trail-card'){
    assert.equal(await evaluate('performance.getEntriesByType("resource").filter(r=>r.name.endsWith("/trail-card.html")).length'),1);
    assert.equal(await evaluate('document.querySelectorAll("article")[0].offsetTop===document.querySelectorAll("article")[1].offsetTop'),width>=768);
   }
   console.log(page,width,titles);
  }
 }finally{
  for(const task of pending.values()) clearTimeout(task.timer);
  socket?.close(); browser.kill();server.close();other.close();
  if(browser.exitCode===null && browser.signalCode===null)await new Promise(resolve=>browser.once('exit',resolve));
  fs.rmSync(profile,{recursive:true,force:true,maxRetries:5,retryDelay:100});
 }
}
main().catch(error=>{console.error(error.stack||error);process.exitCode=1;});
