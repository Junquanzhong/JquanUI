'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),{spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..'),evidence=path.join(root,'verification/md-resources-2026-11-23');
const arg=process.argv.indexOf('--snapshot'),snapshot=arg<0?null:process.argv[arg+1];assert(!snapshot||['baseline','rollback-copy'].includes(snapshot));
const label=snapshot==='baseline'?'BASELINE':snapshot?'ROLLBACK':'MODIFIED';
const entries={core:'dist/core/JquanUI@Core.js',min:'js/JquanUI@core.min.js',full:'dist/full/JquanUI@full.js',components:'dist/core/JquanUI@Core.js'};
const probe=fs.readFileSync(path.join(root,'scripts/md-resources-checks.js'),'utf8').trim().replace(/;$/,'');
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const marked="export const marked={Renderer:class{},use(options){this.options=options;},parse(source,options=this.options){const r=options.renderer,lines=source.split('\\n'),out=[];let fence=false,lang='',code=[];for(const line of lines){if(line.startsWith(String.fromCharCode(96).repeat(3))){if(fence){out.push(r.code(code.join('\\n'),lang));code=[];}else lang=line.slice(3);fence=!fence;continue;}if(fence){code.push(line);continue;}out.push(line.startsWith('# ')?r.heading(line.slice(2),1):line==='CODE'?r.code('const value = 1;','javascript'):line==='MERMAID'?r.code('graph TD; A-->B','mermaid'):'<p>'+line+'</p>');}return out.join('');}};";
const fixtures={marked,purifier:'export default {sanitize:html=>html};',mermaid:'export default {initialize(){window.__mermaidInits=(window.__mermaidInits||0)+1;if(window.__failMermaidInit){window.__failMermaidInit=false;throw Error("init failure");}},async run({nodes}){nodes.forEach(n=>n.dataset.mermaidReady="true");}};',core:'const languages=new Set();export default {getLanguage:n=>languages.has(n),registerLanguage:n=>languages.add(n),highlight(code){window.__highlights=(window.__highlights||0)+1;return{value:"<span class=\\"hljs-keyword\\">"+code+"</span>"};},highlightAuto(code){return{language:"plaintext",value:code};}};',language:'export default function(){};',math:'const ready=window.MathJax?.startup?.ready;window.MathJax=Object.assign(window.MathJax||{},{startup:{promise:Promise.resolve(),defaultReady(){}},async typesetPromise(nodes){nodes.forEach(n=>n.dataset.mathReady="true");},typesetClear(nodes){window.__mathClears=(window.__mathClears||0)+nodes.length;}});ready?.();'};
async function main(){
 let failures={};
 const server=http.createServer((req,res)=>{const url=new URL(req.url,'http://localhost');
  if(url.pathname==='/control'){failures[url.searchParams.get('name')]=Number(url.searchParams.get('count'));res.end('ok');return;}
  if(url.pathname==='/example'){failures={};const name=url.searchParams.get('name');assert(['mdViewer','codeBlock'].includes(name));const source=fs.readFileSync(path.join(root,'content/components/'+name+'.js'),'utf8'),doc=JSON.parse(source.replace(/^\/\/[^\n]*\nexport default /,'').replace(/;\s*$/,''));res.setHeader('Content-Type','text/html;charset=utf-8');res.end(doc.examples.find(e=>e.id==='resource-lifecycle').code.replace('<head>','<head><base href="/">'));return;}
  if(url.pathname==='/fixture'){failures={};const entry=url.searchParams.get('entry');assert(entries[entry]);res.setHeader('Content-Type','text/html;charset=utf-8');res.end('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><script src="/'+entries[entry]+'"></script>'+(entry==='components'?'<script src="/dist/components/JquanUI@components.js"></script>':'')+'</head><body><script>window.fixtureReady=true;</script></body></html>');return;}
  const relative=decodeURIComponent(url.pathname).slice(1);let file=path.resolve(root,relative);if(path.relative(root,file).startsWith('..')){res.writeHead(404);res.end();return;}
  if(snapshot&&fs.existsSync(path.join(evidence,snapshot,relative)))file=path.join(evidence,snapshot,relative);
  if(!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
  res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':'text/plain');fs.createReadStream(file).pipe(res);
 });await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const exe=process.env.JQUAN_BROWSER||['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);assert(exe);
 const profile=path.join(root,'.tmp','md-resources-'+Date.now()),browser=spawn(exe,['--headless=new','--disable-gpu','--no-sandbox','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
 let socket,seq=0;const pending=new Map();
 try{
  let pages;for(let i=0;i<150&&!pages;i++){try{const port=fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0];pages=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json();}catch{}if(!pages)await delay(100);}assert(pages);
  socket=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);await new Promise((r,j)=>{socket.onopen=r;socket.onerror=j;});
  socket.onmessage=e=>{const message=JSON.parse(e.data);if(message.method==='Fetch.requestPaused'){
    const event=message.params,url=event.request.url;
    const name=url.includes('/marked@')?'marked':url.includes('/dompurify@')?'purifier':url.includes('/mermaid@')?'mermaid':url.includes('/mathjax/')?'math':url.includes('/languages/')?'language':'core';
    const fail=(failures[name]||0)>0;if(fail)failures[name]--;
    socket.send(JSON.stringify({id:++seq,method:'Fetch.fulfillRequest',params:{requestId:event.requestId,responseCode:fail?503:200,responseHeaders:[{name:'Content-Type',value:'text/javascript'},{name:'Access-Control-Allow-Origin',value:'*'},{name:'Cache-Control',value:'no-store'}],body:Buffer.from(fail?'temporary dependency failure':fixtures[name]).toString('base64')}}));return;
  }const task=pending.get(message.id);if(task){pending.delete(message.id);clearTimeout(task.timer);message.error?task.reject(Error(JSON.stringify(message.error))):task.resolve(message.result);}};
  const command=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq,timer=setTimeout(()=>{pending.delete(id);reject(Error(method+' timeout'));},20000);pending.set(id,{resolve,reject,timer});socket.send(JSON.stringify({id,method,params}));});
  const evaluate=async expression=>{const result=await command('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});assert(!result.exceptionDetails,JSON.stringify(result.exceptionDetails));return result.result.value;};
  await command('Network.enable');await command('Network.setCacheDisabled',{cacheDisabled:true});
  await command('Fetch.enable',{patterns:[{urlPattern:'https://unpkg.com/*'},{urlPattern:'https://cdnjs.cloudflare.com/ajax/libs/mathjax/*'}]});
  if(process.argv.includes('--examples')){
   for(const name of ['mdViewer','codeBlock'])for(const width of [1280,390]){
    await command('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<600});await evaluate('window.previousPage=true');await command('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/example?name='+name});
    let ready=false;for(let i=0;i<150&&!ready;i++){ready=await evaluate('!window.previousPage&&!!window.resourceExample?.handle');if(!ready)await delay(20);}assert(ready,'exact example ready');
    assert(await evaluate('(()=>{window.examplePre=document.querySelector("[jq-code-rendered]");return !!window.examplePre&&!!JquanUIComponents.codeBlockApi.getState(window.examplePre)&&document.documentElement.scrollWidth<=innerWidth;})()'),'example highlights and fits');
    assert(await evaluate('!JquanUIComponents.reviewModeApi&&!performance.getEntriesByType("resource").some(r=>r.name.includes("/reviewMode.js"))'),'review stays on demand');
    await evaluate('dispatchEvent(new Event("pagehide"))');assert(await evaluate('resourceExample.handle.element()===null&&JquanUIComponents.codeBlockApi.getState(examplePre)===null&&examplePre.isConnected'),'example releases registry and retains HTML');
    console.log('MODIFIED example/'+name+'/'+width+' {"highlight":true,"released":true,"retainedHTML":true,"overflow":false,"dependencies":"local-fixtures"}');
   }
   return;
  }
  for(const entry of snapshot?['core']:Object.keys(entries)){
    let assertions=0,flags={};
    for(const phase of ['marked','purifier','mermaid','math','core','language','mermaidInit','mathConfig','ownership','mathCleanup']){
      await evaluate('window.previousPage=true');await command('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/fixture?entry='+entry});let ready;
      for(let i=0;i<150&&!ready;i++){ready=await evaluate('!window.previousPage&&window.fixtureReady&&window.JquanUI?.isReady()');if(!ready)await delay(20);}assert(ready,'fixture ready');
      const result=await evaluate('(async()=>{let assertions=0;const check=(v,m)=>{if(!v)throw Error(m);assertions++;};const api=await JquanUI.import("mdViewer",{install:false}),code=await JquanUI.import("codeBlock",{install:false});const flags=await ('+probe+')({api,code,phase:'+JSON.stringify(phase)+',check,expectFix:'+!snapshot+'});return{assertions,flags,version:JquanUIComponents.mdViewer.version,codeVersion:JquanUIComponents.codeBlock.version};})()');
      assertions+=result.assertions;Object.assign(flags,result.flags);if(phase==='mathCleanup')console.log(label+' '+entry+' '+JSON.stringify({assertions,version:result.version,codeVersion:result.codeVersion,flags}));
    }
  }
 }finally{for(const task of pending.values())clearTimeout(task.timer);socket?.close();browser.kill();await new Promise(r=>server.close(r));}
}
main().catch(error=>{console.error(error.stack||error);process.exitCode=1;});
