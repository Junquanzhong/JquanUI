'use strict';
const assert=require('assert/strict'),fs=require('fs'),http=require('http'),path=require('path');
const {spawn}=require('child_process');
const checkSelectMotion = require('./select-motion-checks.cjs');
const root=path.resolve(__dirname,'..');
const browserPath=process.env.JQUAN_BROWSER||['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
assert(browserPath,'Set JQUAN_BROWSER to Chromium.');
const snapshot=process.argv.includes('--snapshot')?process.argv[process.argv.indexOf('--snapshot')+1]:null;
if(snapshot&&!['baseline','modified','rollback-copy'].includes(snapshot))throw Error('Invalid snapshot');
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const entries={core:'/dist/core/JquanUI@Core.js',min:'/js/JquanUI@core.min.js',full:'/dist/full/JquanUI@full.js',components:'/dist/core/JquanUI@Core.js'};
const template=fs.readFileSync(path.join(root,'scripts/select-browser-fixture.html'),'utf8');
async function checkWindow() {
  const api = JquanUIComponents.selectApi;
  const options = Array.from({length:2500}, (_, i) => ({value:String(i), label:'Item '+i, disabled:i===2499}));
  const result = {};
  for (const virtual of [false, true]) {
    const source = document.createElement('select');
    source.id='large-select';
    source.add(new Option('Item 2111','2111',true,true));
    if (virtual) source.setAttribute('data-select-virtual','true');
    document.body.prepend(source);
    const h = api.mount(source,{options});
    const start = performance.now();
    h.open();
    const list = document.getElementById(h.control().getAttribute('aria-controls'));
    const count = () => list.querySelectorAll('[role=option]').length;
    const active = () => document.getElementById(list.getAttribute('aria-activedescendant'));
    const check = (value,label) => { if (!value) throw Error('Select: '+label); };
    check(list.offsetHeight>0,'opened');
    result[virtual?'virtual':'normal']={ms:Math.round(performance.now()-start),rows:count()};
    if (!virtual) check(count()===2500,'full list baseline');
    else {
      check(count()<=17 && active()?.dataset.value==='2111' && list.scrollTop>0,'selected window');
      check(active().getAttribute('aria-setsize')==='2500' && active().getAttribute('aria-posinset')==='2112','ARIA index');
      list.scrollTop=4800;
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      check(list.querySelector('[data-value="100"]') && active()?.dataset.value==='2111' && count()<=17,'scroll and active descendant');
      const key = key => list.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true,cancelable:true}));
      key('End');
      check(active()?.dataset.value==='2498' && active().getBoundingClientRect().bottom<=list.getBoundingClientRect().bottom+1,'End skips disabled');
      key('Home');
      check(active()?.dataset.value==='0' && list.scrollTop===0,'Home returns to start');
      h.search('Item 2035');
      check(count()===1 && h.state().filteredCount===1,'filtered result');
      key('ArrowDown');key('Enter');
      check(source.value==='2035' && !h.state().open,'Enter and native value');
      h.open();
      check(active()?.dataset.value==='2035','reopen selection');
      h.update({virtual:false});
      check(count()===2500,'disable window');
      h.update({virtual:true});
      check(count()<=17,'enable window');
    }
    h.destroy();
    check(!list.isConnected && !source.hidden && h.state()===null,'teardown');
    source.remove();
  }
  return result;
}
async function checkAccessibility(command, evaluate) {
  await command('Accessibility.enable');
  const tree = async () => (await command('Accessibility.getFullAXTree')).nodes.filter(n => !n.ignored);
  const property = (node, key) => node?.properties?.find(p => p.name === key)?.value;
  const key = async (key, code) => {
    for (const type of ['keyDown','keyUp']) await command('Input.dispatchKeyEvent',{type,key,code:key,windowsVirtualKeyCode:code,
      ...(type==='keyDown' && key==='Enter' ? {text:'\r'} : {})});
  };
  const frame = () => evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))))');
  await evaluate(`(() => {
    const host=document.createElement('section');
    host.id='ax-select';
    host.innerHTML='<span id="ax-label">Destination</span><span id="ax-help">Choose a city</span><select aria-labelledby="ax-label" aria-describedby="ax-help"><option value="1350" selected>City 1350</option></select>';
    document.body.prepend(host);
    const options=Array.from({length:2500},(_,i)=>({value:String(i),label:'City '+i,disabled:i===2499}));
    window.axSelect=JquanUIComponents.selectApi.mount(host.querySelector('select'),{virtual:true,options});
    axSelect.control().focus();
  })()`);
  try {
    async function active(index, focusedRole='searchbox') {
      await frame();
      const nodes = await tree();
      const box = nodes.find(n=>n.role.value==='combobox' && n.name.value==='Destination');
      assert.equal(box?.value?.value, 'City 1350', 'Clear button must not leak into the value');
      assert.equal(box.description?.value, 'Choose a city');
      const list = nodes.find(n=>n.role.value==='listbox' && n.name.value==='Destination');
      assert(list, 'List has a stable field label');
      const focused = nodes.find(n=>n.role.value===focusedRole && property(n,'focused')?.value);
      const options = nodes.filter(n=>n.role.value==='option' && n.parentId===list.nodeId);
      assert(options.length>0 && options.length<=17, 'Bounded option window in accessibility tree');
      const match = options.find(n=>n.name.value==='City '+index);
      assert(match, 'Active option has a clean name: '+index);
      assert.equal(property(match,'selected')?.value,index===1350);
      assert.equal(property(focused,'activedescendant')?.relatedNodes?.[0]?.backendDOMNodeId,match.backendDOMNodeId,'Focused element owns active option');
    }
    await key('Enter',13);
    await active(1350);
    await key('End',35);
    await active(2498);
    await key('Home',36);
    await active(0);
    await evaluate('axSelect.search("no such city")');
    await frame();
    const empty = (await tree()).find(n=>n.role.value==='searchbox' && property(n,'focused')?.value);
    assert(empty && !property(empty,'activedescendant')?.relatedNodes?.length,'Empty search clears the active descendant');
    await evaluate('axSelect.close();axSelect.setSearchable(false);axSelect.open()');
    await active(1350,'listbox');
    await key('Escape',27);
    await frame();
    assert(await evaluate('document.activeElement===axSelect.control()'),'Escape restores focus');
    await key('Enter',13);
    await active(1350,'listbox');
    await key('Home',36);
    await key('Enter',13);
    await frame();
    assert(await evaluate('axSelect.value()==="0" && !axSelect.state().open && document.activeElement===axSelect.control()'),'Keyboard selection restores focus');
    await key('Tab',9);
    assert(await evaluate('document.activeElement.matches("#ax-select [jq-select-clear]")'),'Clear is a separate tab stop');
    await key('Enter',13);
    assert(await evaluate('!axSelect.values().length && document.activeElement===axSelect.control() && !axSelect.state().open'),'Clear restores focus without opening');
    await evaluate('axSelect.destroy()');
    await frame();
    assert(!(await tree()).some(n=>n.role.value==='listbox' && n.name.value==='Destination'),'Destroy removes the custom list');
  } finally {
    await evaluate('axSelect.destroy();delete window.axSelect;document.getElementById("ax-select").remove()');
    await command('Accessibility.disable');
  }
}
async function main(){
  const server=http.createServer((request,response)=>{
    const url=new URL(request.url,'http://localhost');response.setHeader('Cache-Control','no-store');
    if(url.pathname==='/'){
      const entry=url.searchParams.get('entry');if(!entries[entry]){response.writeHead(400);response.end();return;}
      response.setHeader('Content-Type','text/html;charset=utf-8');
      const extra=entry==='components'?'<script src="/dist/components/JquanUI@components.js"></script>':'';
      response.end(template.replace('<!-- CORE_ENTRY -->',`<script src="${entries[entry]}"></script>${extra}`).replace('<!-- PROBE_SCRIPTS -->',''));return;
    }
    let relative=decodeURIComponent(url.pathname).slice(1);
    if(snapshot&&['dist/components/select.js','dist/components/modal.js'].includes(relative))relative=`verification/select-lifecycle/${snapshot}/${relative}`;
    const file=path.resolve(root,relative),fromRoot=path.relative(root,file);
    if(fromRoot.startsWith('..')||path.isAbsolute(fromRoot)||!fs.existsSync(file)||!fs.statSync(file).isFile()){response.writeHead(404);response.end();return;}
    response.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':'text/plain');fs.createReadStream(file).pipe(response);
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const port=11600+Math.floor(Math.random()*200);
  const browser=spawn(browserPath,['--headless=new','--disable-gpu','--no-sandbox',`--remote-debugging-port=${port}`,`--user-data-dir=${path.join(root,'.tmp','select-'+Date.now())}`,'about:blank'],{windowsHide:true,stdio:'ignore'});
  let socket;const pending=new Map();
  try{
    let pages;for(let i=0;i<100&&!pages;i++){try{pages=await(await fetch(`http://127.0.0.1:${port}/json/list`)).json();}catch{}if(!pages)await delay(100);}
    assert(pages,'Browser start timed out');socket=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);
    await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});let seq=0;
    socket.onmessage=event=>{const m=JSON.parse(event.data),item=pending.get(m.id);if(!item)return;clearTimeout(item.timer);pending.delete(m.id);m.error?item.reject(Error(JSON.stringify(m.error))):item.resolve(m.result);};
    const command=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq,timer=setTimeout(()=>{pending.delete(id);reject(Error(method+' timeout'));},20000);pending.set(id,{resolve,reject,timer});socket.send(JSON.stringify({id,method,params}));});
    const evaluate=async expression=>{const r=await command('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});assert(!r.exceptionDetails,JSON.stringify(r.exceptionDetails));return r.result.value;};
    const key=async key=>{for(const type of ['keyDown','keyUp'])await command('Input.dispatchKeyEvent',{type,key,code:key,windowsVirtualKeyCode:key==='Tab'?9:27});};
    await command('Runtime.enable');await command('Emulation.setFocusEmulationEnabled',{enabled:true});
    for(const entry of snapshot?['core']:Object.keys(entries)){
      const query=`?entry=${entry}`;await command('Page.navigate',{url:`http://127.0.0.1:${server.address().port}/${query}`});
      let ready=false;for(let i=0;i<100&&!ready;i++){ready=await evaluate(`location.search===${JSON.stringify(query)}&&typeof selectReady!=='undefined'`);if(!ready)await delay(100);}assert(ready,'Fixture timed out');await evaluate('selectReady');
      if(snapshot){
        const output=await evaluate(`(async()=>{const api=JquanUIComponents.selectApi,h=api.get('#single');let context;h.update({remoteMethod:(q,handle,c)=>{context=c;return []}});h.open();const input=document.querySelector('[jq-select-search]');input.value='probe';input.dispatchEvent(new Event('input',{bubbles:true}));await pause(150);return 'stable='+(api.get('#single')===h)+'; context='+!!context?.signal+'; stack='+JquanUIComponents.overlayManagerApi.stack().length;})()`);
        assert.equal(output,snapshot==='modified'?'stable=true; context=true; stack=1':'stable=false; context=false; stack=0');console.log(output);continue;
      }
      const motion = await checkSelectMotion({ command, evaluate });
      console.log('[JquanUI] 2500 options '+entry,await evaluate('('+checkWindow.toString()+')()'));
      await checkAccessibility(command,evaluate);
      console.log('[JquanUI] Select accessibility tree and keyboard ok ('+entry+')');
      console.log('[JquanUI] select motion ' + entry + ' ' + JSON.stringify(motion));
      // The lifecycle assertions below exercise animated modal exit, even on reduced-motion hosts.
      await command('Emulation.setEmulatedMedia', {features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
      const result=await evaluate('runSelectChecks()');
      const added=await evaluate('runSelectLifecycleChecks()');
      await evaluate('prepareSelectKeyboard()');await key('Escape');await delay(260);
      assert.equal(await evaluate('selectState()'),'modal=open select=closed stack=1','Native Escape dismisses one layer');
      await evaluate('selectModal.destroy()');assert.equal(await evaluate('document.body.style.overflow'),'scroll');
      // Non-searchable Select keeps keyboard navigation on the listbox.
      await evaluate(`JquanUIComponents.selectApi.get('#single').update({searchable:false});JquanUIComponents.selectApi.get('#single').open()`);
      await command('Input.dispatchKeyEvent',{type:'keyDown',key:'End',code:'End',windowsVirtualKeyCode:35});
      assert.equal(await evaluate(`document.querySelector('[jq-select-option][data-active=true]').dataset.value`),'beta');
      await command('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
      assert.equal(await evaluate(`document.querySelector('#single').value`),'beta');
      console.log(`[JquanUI] select browser ${entry} ok (${result.assertions+added.assertions} fixture assertions; native Escape/keyboard, remote, ARIA, stack)`);
    }
    if(!snapshot)console.log('[JquanUI] select browser check ok (Core, minified, Full, Components)');
  }finally{for(const item of pending.values())clearTimeout(item.timer);socket?.close();browser.kill();server.close();}
}
main().catch(error=>{console.error(error.stack||error.message);process.exitCode=1;});
