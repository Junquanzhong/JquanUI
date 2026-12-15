#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),{spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..'), delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function main(){
 const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');
  if(url.pathname==='/fixture'){
   res.setHeader('Content-Type','text/html;charset=utf-8');
   res.end('<!doctype html><script src="/dist/core/JquanUI@Core.js"></script><body><script>window.fixtureReady=true;</script></body>');return;
  }
  const relative=decodeURIComponent(url.pathname).slice(1);let file=path.resolve(root,relative);if(path.relative(root,file).startsWith('..')){res.writeHead(404);res.end();return;}
  if(!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
  // Capture the existing instance map only in the served browser fixture.
  if(/^dist\/components\/\w+\.js$/.test(relative)){
   const name=path.basename(file,'.js');
   res.setHeader('Content-Type','text/javascript');res.end(fs.readFileSync(file,'utf8').replace('runtime.instances.set(', '(window.__audit ||= {})["'+name+'"]=runtime.instances;runtime.instances.set('));return;
  }
  res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':'text/plain');fs.createReadStream(file).pipe(res);
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const executable=process.env.JQUAN_BROWSER||['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);assert(executable);
 const profile=path.join(root,'.tmp','boolean-options-'+Date.now()),browser=spawn(executable,['--headless=new','--disable-gpu','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
 let socket,seq=0;const pending=new Map();
 try{
  let pages;for(let i=0;i<150&&!pages;i++){try{const port=fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0];pages=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json();}catch{}if(!pages)await delay(100);}assert(pages,'Browser startup');
  socket=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});
  socket.onmessage=e=>{const message=JSON.parse(e.data);const task=pending.get(message.id);if(task){pending.delete(message.id);clearTimeout(task.timer);message.error?task.reject(Error(JSON.stringify(message.error))):task.resolve(message.result);}};
  const command=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq,timer=setTimeout(()=>{pending.delete(id);reject(Error(method+' timeout'));},20000);pending.set(id,{resolve,reject,timer});socket.send(JSON.stringify({id,method,params}));});
  const evaluate=async expression=>{const r=await command('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});assert(!r.exceptionDetails,JSON.stringify(r.exceptionDetails));return r.result.value;};
  await command('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/fixture?entry=core'});
  for(let i=0;i<150;i++){if(await evaluate('!!window.fixtureReady&&!!window.JquanUI?.isReady()'))break;await delay(30);}
  const matrix=await evaluate('('+checkFlags.toString()+')()');
  assert.equal(Object.keys(matrix).length,10);
  for(const [name,values] of Object.entries(matrix)){
   assert.equal(values,10,name+' case count');
  }
  console.log('[JquanUI] boolean options ok (10 components, 26 fields, 10 cases each)');
 }finally{for(const task of pending.values())clearTimeout(task.timer);socket?.close();browser.kill();await new Promise(resolve=>server.close(resolve));}
}
main().catch(error=>{console.error(error.stack||error);process.exitCode=1;});

async function checkFlags(){
 const samples={
 carousel:['div','<div jq-carousel-item>A</div><div jq-carousel-item>B</div>',{autoplay:'carousel-autoplay',pauseOnHover:'carousel-pause-hover',arrows:'carousel-arrows',indicators:'carousel-indicators',keyboard:'carousel-keyboard',drag:'carousel-drag',infinite:'carousel-infinite'}],
 tabs:['div','<div jq-tab-list><button jq-tab>A</button></div><div jq-tab-content><div jq-tab-panel>A</div></div>',{keyboard:'tabs-keyboard',swipeable:'tabs-swipe',pauseOnHover:'tabs-pause-hover',loop:'tabs-loop'}],
 accordion:['div','<div jq-accordion-item><button jq-accordion-trigger>A</button><div jq-accordion-panel>B</div></div>',{collapsible:'collapsible',keyboard:'keyboard'}],
 infiniteScroll:['div','<ul><li>A</li><li>B</li></ul>',{autoScroll:'infinite-autoscroll',pauseOnHover:'infinite-pause-hover',drag:'infinite-drag'}],
 select:['select','<option>A</option>',{searchable:'select-searchable',clearable:'select-clearable',closeOnSelect:'select-close-on-select'}],
 upload:['div','',{multiple:'upload-multiple',autoUpload:'upload-auto',paste:'upload-paste'}],
 dateTimePicker:['input','',{clearable:'clearable'}],
 formValidator:['form','',{validateOnBlur:'validate-on-blur'}],
 popover:['div','<button jq-popover-trigger>A</button><div jq-popover-panel>B</div>',{autoFocus:'popover-autofocus'}],
 tagInput:['input','',{suggest:'tag-suggest'}]
 };
 const out={};
 for(const [name,[tag,html,fields]] of Object.entries(samples)){
  const api=await JquanUI.import(name,{install:false});
  let setup;
  JquanUIComponents[name].install({addBase(){},addComponents(){},addBehaviors(b){setup=b.setup}});
  const n=document.createElement(tag);n.id='probe-'+name;
  if(name==='accordion')n.setAttribute('jq-accordion','');
  if(name==='dateTimePicker')n.type='date';
  document.body.append(n);
  const results=[];
  for(const [mode,value,override] of [['setup',null],['setup',''],['setup','true'],['setup','false'],['setup','off'],['setup','0'],['mount','true',false],['mount','false',true],['mount','false'],['setup','false']]){
   if(tag!=='input')n.innerHTML=html;
   for(const attr of Object.values(fields))value===null?n.removeAttribute('data-'+attr):n.setAttribute('data-'+attr,value);
   const opts=override===undefined?{}:Object.fromEntries(Object.keys(fields).map(k=>[k,override]));
   const cleanup=mode==='setup'?setup(n):api.mount(n,opts);
   const record=window.__audit[name].get(n.id);
   if(!record)throw Error('missing '+name+' '+mode+' '+n.id);
   const actual=Object.keys(fields).map(k=>(record.options||record)[k]);
   if(actual.some(v=>typeof v!=='boolean'||v!==actual[0]))throw Error(name+' '+JSON.stringify(actual));
   const setupOnly=mode==='mount' && ['upload','formValidator'].includes(name);
   const expected=override ?? (setupOnly || value!=='false');
   if(actual[0]!==expected)throw Error(name+' '+mode+' '+value+' expected '+expected);
   results.push(actual[0]);
   if(typeof cleanup==='function')cleanup();else cleanup.destroy();
   if(window.__audit[name].has(n.id))throw Error('leak '+name);
  }
  n.remove();out[name]=results.length;
 }
 return out;
}