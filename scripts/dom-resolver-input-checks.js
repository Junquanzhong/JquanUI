async ({name,api,node,foreign,check,expectLifecycleFix}) => {
 const test=(value,message)=>check(value,name+' '+message);
 const error=(target,syntax=false)=>{let caught;try{api.mount(target);}catch(e){caught=e;}test(!!caught&&(syntax?caught.name==='SyntaxError':caught.message.includes('Only input')),'rejected target '+String(target));};
 for(const target of [null,undefined,document,document.createTextNode('x'),document.createDocumentFragment(),{nodeType:1},foreign,'#missing-input'])error(target);
 error('[',true);error(name==='tagInput'?'':document.createElement('div'),name==='tagInput');
 const crossInput=foreign.ownerDocument.createElement('input');foreign.append(crossInput);error(crossInput);
 error(document.createElementNS('http://www.w3.org/2000/svg','svg'));
 const source=document.createElement('input');source.id='legacy-input-'+name;source.className='text-md';node.append(source);
 source.value=name==='tagInput'?'Alpha,Beta':'2';
 const inputEvents=[],customEvents=[];
 const nativeAdd=EventTarget.prototype.addEventListener,nativeRemove=EventTarget.prototype.removeEventListener;
 const owned=new Map();
 EventTarget.prototype.addEventListener=function(type,fn,options){
  if(!owned.has(this))owned.set(this,new Map());const key=type+':'+!!(typeof options==='boolean'?options:options?.capture);
  const map=owned.get(this);if(!map.has(key))map.set(key,new Set());map.get(key).add(fn);return nativeAdd.call(this,type,fn,options);
 };
 EventTarget.prototype.removeEventListener=function(type,fn,options){
  const key=type+':'+!!(typeof options==='boolean'?options:options?.capture);owned.get(this)?.get(key)?.delete(fn);return nativeRemove.call(this,type,fn,options);
 };
 const active=target=>[...(owned.get(target)?.values()||[])].reduce((n,set)=>n+set.size,0);
 const activeAll=()=>[...owned.keys()].reduce((n,target)=>n+active(target),0);
 for(const type of ['input','change'])nativeAdd.call(source,type,e=>inputEvents.push(e.type));
 const custom='jquan:'+ (name==='tagInput'?'tag-input':'number-input')+':change';
 nativeAdd.call(source,custom,e=>customEvents.push(e.detail));
 let h;
 try{
  if(name==='tagInput'){
   h=api.mount(source.id,{maxTags:3,suggestions:['Alpha','Gamma','Delta'],validate:tag=>tag==='invalid'?'bad tag':true});
   const root=source.nextElementSibling,field=root.querySelector('[jq-tag-input-field]');
   test(!!h&&source.hidden&&root.matches('[jq-tag-input-wrap]'),'raw id fallback and wrapper');
   test(api.mount('#'+source.id).id===h.id&&api.get(root).id===h.id,'repeat and wrapper lookup');
   test(h.tags().join(',')==='Alpha,Beta','initial delimiter');
   test(h.add(' Gamma ')&&source.value==='Alpha,Beta,Gamma','add trim and source sync');
   test(!h.add('Gamma')&&!h.add('Delta'),'duplicate and max');test(h.state().remaining===0,'remaining');
   test(h.remove('Beta')&&!h.remove('missing'),'remove result');test(!h.add('invalid'),'validate callback');
   const tags=h.tags();tags.push('external');test(!h.tags().includes('external'),'array snapshot');
   const before=customEvents.length;test(h.setTags(['One','One','Two','Three','Four'],false),'silent setTags');
   test(h.tags().join(',')==='One,Two,Three'&&customEvents.length===before,'batch de-duplicate/truncate/silent');
   test(h.update({maxTags:2})===h&&h.tags().join(',')==='One,Two','update');h.clear();
   test(source.value===''&&h.state().remaining===2,'clear');
   field.value='Keyboard';field.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}));test(h.tags()[0]==='Keyboard','Enter add');
   field.value='';field.dispatchEvent(new KeyboardEvent('keydown',{key:'Backspace',bubbles:true,cancelable:true}));test(h.tags().length===0,'Backspace remove');
   test(h.focus()===true,'focus API');field.dispatchEvent(new FocusEvent('focusin',{bubbles:true}));field.value='Gam';field.dispatchEvent(new Event('input',{bubbles:true}));
   const suggestion=root.querySelector('[jq-tag-input-suggestion]');test(!!suggestion&&suggestion.dataset.value==='Gamma','suggestion filter');
   suggestion.click();test(h.tags()[0]==='Gamma','suggestion click');
   test(inputEvents.includes('input')&&inputEvents.includes('change')&&customEvents.length>0,'native/custom events');
   test(owned.get(document)?.get('pointerdown:true')?.size===1,'outside listener bound');
   if(typeof h.refresh==='function')test(owned.get(document)?.get('reset:true')?.size===1&&active(document)===2,'reset listener bound, no extras');
   else test(active(document)===1,'legacy document listener count');
   test(api.destroy(source.id)===true,'destroy raw id');
   test(!source.hidden&&!root.isConnected&&source.value==='Gamma','source restored and value retained');
   test(activeAll()===0,'all owned listeners removed');test(h.state()===null&&!h.add('stale'),'retired handle');
   test(api.get(source)===null&&api.destroy(source)===false,'absent instance');
   const again=api.mount(source);test(!!again&&again!==h,'remount');again.destroy();
  }else{
   source.setAttribute('data-number-quick-steps','-2,2');let callbacks=0;
   h=api.mount(source.id,{min:0,max:10,step:0.5,largeStep:2,precision:1,onChange:()=>callbacks++});
   const root=source.parentElement,quick=root.nextElementSibling;
   test(root.matches('[jq-number-input-wrap]')&&source.type==='number','raw id fallback and wrapper');
   test(api.mount('#'+source.id).id===h.id&&api.get(root).id===h.id&&api.get(quick).id===h.id,'repeat and root/quick lookup');
   test(h.number()===2&&h.value()==='2','initial number');
   test(h.setValue(15).number()===10&&h.setValue(-5).number()===0,'API clamp');
   h.setValue(1.26);test(h.value()==='1.3','precision');
   const before=callbacks;h.setValue(2,false);test(callbacks===before,'silent setValue');
   h.step();test(h.number()===2.5,'default step');
   source.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowUp',shiftKey:true,bubbles:true,cancelable:true}));test(h.number()===4.5,'shift step');
   source.dispatchEvent(new KeyboardEvent('keydown',{key:'End',bubbles:true,cancelable:true}));test(h.number()===10,'keyboard max');
   source.dispatchEvent(new KeyboardEvent('keydown',{key:'Home',bubbles:true,cancelable:true}));test(h.number()===0,'keyboard min');
   quick.querySelector('[data-amount="2"]').click();test(h.number()===2,'quick step');
   h.update({disabled:true});const stopped=h.number();test(h.step()===null&&h.number()===stopped,'disabled step');
   h.update({disabled:false,readonly:true});test(h.step()===null,'readonly step');h.update({readonly:false});
   source.value='3.25';source.dispatchEvent(new Event('blur'));test(h.value()==='3.3','blur normalizes');
   test(customEvents.at(-1).reason==='blur'&&inputEvents.length>0,'event reason');
   h.setValue(2,false);h.update({step:1,largeStep:3});
   source.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowUp',bubbles:true,cancelable:true}));
   source.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowUp',shiftKey:true,bubbles:true,cancelable:true}));
   const updatedKeyboard=h.number()===6;test(updatedKeyboard===expectLifecycleFix,'keyboard reads updated options');h.update({step:0.5,largeStep:2});
   // Bound synthetic re-entry at a small depth to reproduce the old bug without a stack overflow.
   const originalDispatch=source.dispatchEvent.bind(source);let depth=0,inputCount=0,changeCount=0;
   const countInput=()=>inputCount++,countChange=()=>changeCount++;
   nativeAdd.call(source,'input',countInput);nativeAdd.call(source,'change',countChange);
   source.dispatchEvent=event=>{if(event.type!=='input')return originalDispatch(event);if(depth===5)return false;depth++;try{return originalDispatch(event);}finally{depth--;}};
   h.update({commitOnInput:true});const cb=callbacks;source.value='4';source.dispatchEvent(new Event('input',{bubbles:true}));
   const committedOnce=inputCount===1&&changeCount===1&&callbacks===cb+1;
   test(committedOnce===expectLifecycleFix,'commitOnInput one event/callback contract');
   nativeRemove.call(source,'input',countInput);nativeRemove.call(source,'change',countChange);source.dispatchEvent=originalDispatch;h.update({commitOnInput:false});
   // Deterministic timer boundary; real pointer events and captured document listeners.
   const nativeTimeout=window.setTimeout,nativeClear=window.clearTimeout,timers=new Map();let sequence=900000;
   window.setTimeout=(fn,ms,...args)=>{const id=++sequence;timers.set(id,()=>fn(...args));return id;};window.clearTimeout=id=>timers.delete(id);
   try{
    h.setValue(2,false);const increment=root.querySelector('.jq-number-input-increment');
    increment.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}));test(h.number()===2.5,'pointer immediate step');
    document.dispatchEvent(new PointerEvent('pointercancel'));test(timers.size===0&&active(document)===0,'pointercancel stops repeat');
    increment.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}));
    document.dispatchEvent(new PointerEvent('pointerup'));test(timers.size===0&&active(document)===0,'pointerup stops repeat');
    h.setValue(2,false);h.update({step:1});increment.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}));
    const updatedPointer=h.number()===3;test(updatedPointer===expectLifecycleFix,'pointer reads updated step');
    document.dispatchEvent(new PointerEvent('pointerup'));h.update({step:0.5});
    h.setValue(2,false);increment.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}));
    const first=[...timers.entries()][0];timers.delete(first[0]);first[1]();test(h.number()===3,'held repeat');
    increment.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}));
    const superseded=timers.size===1&&active(document)===2;test(superseded===expectLifecycleFix,'second pointer replaces repeat');
    const late=[...timers.values()],value=source.value;
    test(api.destroy(source.id)===true,'destroy during repeat');
    const released=timers.size===0&&active(document)===0;test(released===expectLifecycleFix,'destroy releases timer/document listeners');
    for(const fn of late)fn();test(source.value===value,'stale repeat inert');
    document.dispatchEvent(new PointerEvent('pointerup'));timers.clear();test(activeAll()===0,'all owned listeners released');
    test(source.parentElement===node&&source.className==='text-md'&&!root.isConnected&&!quick.isConnected,'DOM/class restored');
    test(source.type==='number'&&source.value===value,'type/value retained');test(!source.hasAttribute('data-jq-number-input-source'),'marker cleared');
    window.numberInputResolverProbe={committedOnce,superseded,released,updatedKeyboard,updatedPointer};
   }finally{window.setTimeout=nativeTimeout;window.clearTimeout=nativeClear;}
   test(api.get(source)===null&&api.destroy(source)===false,'absent instance');
   const again=api.mount(source);test(!!again&&again!==h,'remount');again.destroy();
   let mountedCallbacks=0,committedInputs=0,committedChanges=0,level=0;
   const countMountedInput=()=>committedInputs++,countMountedChange=()=>committedChanges++,dispatch=source.dispatchEvent.bind(source);
   nativeAdd.call(source,'input',countMountedInput);nativeAdd.call(source,'change',countMountedChange);
   source.dispatchEvent=event=>{if(event.type!=='input')return dispatch(event);if(level===5)return false;level++;try{return dispatch(event);}finally{level--;}};
   const committing=api.mount(source,{commitOnInput:true,onChange:()=>mountedCallbacks++});
   try{
    source.value='5';source.dispatchEvent(new Event('input',{bubbles:true}));
    const mountedCommittedOnce=committedInputs===1&&committedChanges===1&&mountedCallbacks===1;
    test(mountedCommittedOnce===expectLifecycleFix,'mount commitOnInput avoids recursion');
    committedInputs=0;committedChanges=0;mountedCallbacks=0;committing.setValue(6);
    const apiCommittedOnce=committedInputs===1&&committedChanges===1&&mountedCallbacks===1;
    test(apiCommittedOnce===expectLifecycleFix,'API commit emits once');
    Object.assign(window.numberInputResolverProbe,{mountedCommittedOnce,apiCommittedOnce});
   }finally{committing.destroy();source.dispatchEvent=dispatch;nativeRemove.call(source,'input',countMountedInput);nativeRemove.call(source,'change',countMountedChange);}
  }
  // Invalid CSS must throw before the legacy getElementById fallback.
  const special=document.createElement('input');special.id='legacy:not-a-pseudo';node.append(special);error(special.id,true);special.remove();
  test(activeAll()===0,'final owned listener cleanup');
 }finally{EventTarget.prototype.addEventListener=nativeAdd;EventTarget.prototype.removeEventListener=nativeRemove;}
 crossInput.remove();node.remove();
}
