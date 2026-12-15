'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http');
const {spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..'),fixture=path.join(root,'verification/review-mode-typography-2026-11-09');
const arg=k=>process.argv.includes(k)?process.argv[process.argv.indexOf(k)+1]:null;
const snapshot=arg('--snapshot'),probe=process.argv.includes('--probe');
assert(!snapshot||['baseline','modified','rollback-copy'].includes(snapshot));
const old=snapshot==='baseline'||snapshot==='rollback-copy';
const entries={core:'/dist/core/JquanUI@Core.js',min:'/js/JquanUI@core.min.js',full:'/dist/full/JquanUI@full.js',components:'/dist/core/JquanUI@Core.js'};
const config={theme:{fontFamily:{reading:['Georgia','serif'],basefont:'monospace',invalid:null,'bad_name':'serif'},extend:{fontFamily:{brand:['Courier New','monospace'],reading:['Arial','sans-serif'],conflict:'serif',errorfont:'serif'},colors:{brand:'#596be8'}}},customUtilities:{'font-conflict':{css:'font-weight',val:'800'}}};
for(let i=0;i<70;i++)config.theme.fontFamily['limit'+String(i).padStart(3,'0')]='serif';
const delay=ms=>new Promise(r=>setTimeout(r,ms));
async function main(){
 const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');
  if(url.pathname==='/fixture'){
   const entry=url.searchParams.get('entry');assert(entries[entry]);
   res.setHeader('Content-Type','text/html;charset=utf-8');
   res.end(`<!doctype html><html lang="zh-CN"><head><meta name="viewport" content="width=device-width,initial-scale=1"><script>localStorage.clear();window.tokenErrors=[];addEventListener('error',e=>tokenErrors.push(e.message));addEventListener('unhandledrejection',e=>tokenErrors.push(String(e.reason)));window.JQUAN_CONFIG=${JSON.stringify(config)};</script><script src="${entries[entry]}"></script>${entry==='components'?'<script src="/dist/components/JquanUI@components.js"></script>':''}</head><body><main id="preview"><h1 id="title" data-jq-review-key="title" class="text-md font-sans no-underline whitespace-normal md:font-serif hover:underline md:whitespace-nowrap font-semibold">客户审查标题</h1><p id="paragraph" data-jq-review-key="paragraph" class="whitespace-normal">第一行\n第二行    保留空白</p><p id="truncated" data-jq-review-key="truncated" class="truncate">省略组合类</p></main><script>JquanUI.addUtility('font-errorfont',{raw(){throw Error('fixture resolver error')}});window.tokenReady=JquanUI.import('reviewMode').then(api=>window.review=api);</script></body></html>`);return;
  }
  let rel=decodeURIComponent(url.pathname).slice(1);
  if(snapshot){const saved=path.join(fixture,snapshot,rel);if(fs.existsSync(saved))rel=path.relative(root,saved)}
  const file=path.resolve(root,rel);if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return}
  res.setHeader('Content-Type',file.endsWith('.js')||file.endsWith('.mjs')?'text/javascript':'text/html;charset=utf-8');fs.createReadStream(file).pipe(res);
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browserPath=process.env.JQUAN_BROWSER||['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);assert(browserPath);
 const port=17200+Math.floor(Math.random()*400),browser=spawn(browserPath,['--headless=new','--disable-gpu','--no-sandbox',`--remote-debugging-port=${port}`,`--user-data-dir=${path.join(root,'.tmp','review-typography-'+Date.now())}`,'about:blank'],{windowsHide:true,stdio:'ignore'});
 let socket,seq=0;const pending=new Map();
 try{
  let pages;for(let i=0;i<100&&!pages;i++){try{pages=await(await fetch(`http://127.0.0.1:${port}/json/list`)).json()}catch{}if(!pages)await delay(100)}assert(pages);
  socket=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);await new Promise((r,j)=>{socket.onopen=r;socket.onerror=j});
  socket.onmessage=e=>{const m=JSON.parse(e.data),p=pending.get(m.id);if(!p)return;clearTimeout(p.timer);pending.delete(m.id);m.error?p.j(Error(JSON.stringify(m.error))):p.r(m.result)};
  const command=(method,params={})=>new Promise((r,j)=>{const id=++seq,timer=setTimeout(()=>{pending.delete(id);j(Error(method+' timeout'))},20000);pending.set(id,{r,j,timer});socket.send(JSON.stringify({id,method,params}))});
  const evaluate=async expression=>{const r=await command('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});assert(!r.exceptionDetails,JSON.stringify(r.exceptionDetails));return r.result.value};
  await command('Page.enable');
  for(const entry of Object.keys(entries)){
   await evaluate('window.previousTokenPage=true');await command('Page.navigate',{url:`http://127.0.0.1:${server.address().port}/fixture?entry=${entry}`});
   let ready=false;for(let i=0;i<120&&!ready;i++){ready=await evaluate('!window.previousTokenPage&&typeof tokenReady!=="undefined"');if(!ready)await delay(30)}assert(ready);await evaluate('tokenReady');
   if(probe){
    const result=await evaluate(`(()=>{const has=(field,token)=>review.utilities().find(x=>x.field===field)?.options.some(x=>x.token===token)||false;const found={version:JquanUIComponents.reviewMode.version,fields:review.utilities().length,family:has('font-family','font-brand'),decoration:has('text-decoration-line','underline'),whiteSpace:has('white-space','whitespace-pre-wrap')};review.configure({enabled:true,root:'#preview'});review.open();review.select('#title');found.fontEdit=review.setUtility('font-family','font-brand');if(found.fontEdit)review.undo();review.select('#truncated');review.setUtility('overflow','overflow-auto');found.truncateRetained=document.getElementById('truncated').classList.contains('truncate');review.destroy();return found})()`);
    assert.deepEqual(result,{version:old?'0.14.0':'0.22.0',fields:old?32:35,family:!old,decoration:!old,whiteSpace:!old,fontEdit:!old,truncateRetained:!old});
    console.log(`${old?snapshot==='baseline'?'BASELINE':'ROLLBACK':'MODIFIED'} ${entry} ${JSON.stringify(result)}`);
   }else{
    const result=await evaluate(fs.readFileSync(path.join(root,'scripts/review-mode-typography-checks.js'),'utf8'));
    console.log('MODIFIED '+entry+' '+JSON.stringify(result));
    if(entry==='core' && !snapshot){
     for(const width of [1280,390]){
      await command('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});
      await evaluate(`(()=>{
        review.configure({enabled:true,root:'#preview'});review.open();
        const title=document.getElementById('title');
        title.innerHTML='前段<strong>保留</strong>后段';
      })()`);
      await delay(100);
      const point=await evaluate(`(()=>{const range=document.createRange();range.selectNodeContents(document.getElementById('title').lastChild);const r=range.getBoundingClientRect();return {x:r.left+4,y:r.top+r.height/2}})()`);
      const doubleClick=async()=>{
       for(const clickCount of [1,2])for(const type of ['mousePressed','mouseReleased']){
        await command('Input.dispatchMouseEvent',{...point,type,button:'left',clickCount});
       }
       await delay(100);
       assert.equal(await evaluate('document.querySelector("[data-review-inline] textarea")?.value'),'后段');
       assert.equal(await evaluate('document.activeElement.matches("[data-review-inline] textarea")'),true);
       assert.equal(await evaluate('document.querySelector("[data-review-inline]").getBoundingClientRect().right <= innerWidth'),true);
      };
      await doubleClick();
      await command('Input.insertText',{text:'取消'});
      for(const type of ['keyDown','keyUp'])await command('Input.dispatchKeyEvent',{type,key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
      await delay(100);
      assert.equal(await evaluate('review.state().active && !document.querySelector("[data-review-inline]") && !review.changes().length'),true);
      await doubleClick();
      await command('Input.insertText',{text:'已确认'});
      await evaluate('document.querySelector("[data-review-confirm]").click()');
      assert.equal(await evaluate('document.getElementById("title").innerHTML'),'前段<strong>保留</strong>已确认');
      assert.equal(await evaluate('review.undo() && document.getElementById("title").lastChild.data==="后段"'),true);
      await evaluate('review.destroy()');
      console.log('[JquanUI] native double-click, Escape, text fragment and undo ok at '+width);
     }
    }
   }
  }
  if(!probe&&!snapshot){
   await command('Page.navigate',{url:`http://127.0.0.1:${server.address().port}/examples/review-mode-typography.html`});
   for(let i=0;i<120;i++){if(await evaluate('location.pathname.endsWith("review-mode-typography.html")&&document.readyState==="complete"&&!!window.JquanUI'))break;await delay(30)}
   assert.equal(await evaluate('!!window.JquanUIComponents?.reviewMode'),false,'Example is on-demand');
   await evaluate('document.getElementById("open-review").click()');
   for(let i=0;i<120;i++){if(await evaluate('!!window.JquanUIComponents?.reviewModeApi?.state().active'))break;await delay(30)}
   for(const width of [1280,390]){
    await command('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});
    const result=await evaluate(`(async()=>{const api=JquanUIComponents.reviewModeApi;api.select('#sample-title');const select=document.querySelector('[data-review-edit="utility:font-family"]');select.value='font-brand';select.dispatchEvent(new Event('change',{bubbles:true}));await JquanUI.compile('font-brand');await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));return {font:getComputedStyle(document.getElementById('sample-title')).fontFamily,options:Array.from(select.options).some(x=>x.value==='font-reading'),overflow:document.documentElement.scrollWidth>innerWidth}})()`);
    assert.deepEqual(result,{font:'Georgia, serif',options:true,overflow:false});
    await evaluate('document.querySelector("[type=range]").focus()');
    await command('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowRight',code:'ArrowRight',windowsVirtualKeyCode:39});
    await command('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowRight',code:'ArrowRight',windowsVirtualKeyCode:39});
    assert.equal(await evaluate('document.getElementById("sample-title").classList.contains("text-3xl")'),true);
    assert.equal(await evaluate('JquanUIComponents.reviewModeApi.undo()'),true);
    assert.equal(await evaluate('Array.from(document.querySelectorAll("[data-review-group]")).every(group=>{group.open=true;return group.scrollWidth<=group.clientWidth+1})'),true);
    assert.equal(await evaluate('document.querySelector("[data-jq-review-ui] aside").scrollWidth<=document.querySelector("[data-jq-review-ui] aside").clientWidth+1'),true);

   }
   fs.mkdirSync(fixture, {recursive:true});
   await evaluate('document.querySelector("[type=range]").scrollIntoView({block:"start"})');
   fs.writeFileSync(path.join(fixture,'example-390.png'),Buffer.from((await command('Page.captureScreenshot',{format:'png'})).data,'base64'));
   await evaluate('JquanUIComponents.reviewModeApi.destroy()');console.log('[JquanUI] typography example ok (on-demand, real dropdown, 1280/390px)');
  }
 }finally{for(const p of pending.values())clearTimeout(p.timer);socket?.close();browser.kill();await new Promise(r=>server.close(r))}
 console.log('[JquanUI] review typography ok');
}
main().catch(e=>{console.error(e.stack||e);process.exitCode=1});

