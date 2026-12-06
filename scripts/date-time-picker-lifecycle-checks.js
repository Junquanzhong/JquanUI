async ({api,check,expectFix}) => {
 const flags={},test=(name,value)=>{flags[name]=!!value;check(flags[name]===expectFix,name);};
 let seed=0;const owners=[];
 const input=(id='dtp-lifecycle-'+(++seed),value='2026-11-19')=>{const n=document.createElement('input');n.type='date';n.name='delivery';n.id=id;n.value=value;document.body.append(n);owners.push(n);return n;};
 const mount=(n,options={})=>api.mount(n,options);
 const cleanup=()=>{for(const n of owners){api.get(n)?.destroy();n.nextElementSibling?.matches('[jq-dtp-wrap]')&&n.nextElementSibling.remove();n.remove();}};
 try{
  const form=document.createElement('form');document.body.append(form);const n=input();form.append(n);const h=mount(n);let events=0;n.addEventListener('input',()=>events++);n.addEventListener('change',()=>events++);n.addEventListener('jquan:date-time-picker:change',()=>events++);
  h.setValue('2026-11-20',false);
  test('silentSourceSync',n.value==='2026-11-20'&&h.value()==='2026-11-20');test('silentFormSync',new FormData(form).get('delivery')==='2026-11-20');check(events===0,'silent emits no events');
  test('stableHandle',api.get(n)===h&&mount(n)===h);
  h.destroy();check(h.state()===null&&h.value()==='','retired state before replacement');
  const replacement=mount(n);const before=n.value;
  test('retiredWrites',h.setValue('2026-11-24')===false&&n.value===before);
  test('retiredOpen',h.open()===false&&!replacement.state().open);
  test('retiredDestroy',h.destroy()===false&&api.get(n)!==null);
  api.get(n)?.destroy();form.remove();
  const a=input('duplicate-dtp'),old=mount(a),oldWrap=a.nextElementSibling,b=input('duplicate-dtp');const current=mount(b);
  test('duplicateIdRetiresOwner',!oldWrap.isConnected&&!a.hidden&&api.get(a)===null&&api.get(b)!==null);
  // Baseline leaks the old wrapper/listener; explicitly close it through the captured old handle only after observation.
  if(!expectFix){oldWrap.remove();a.hidden=false;}current.destroy();
  const s=input();let tail=0,callback=0;const disposed=mount(s,{onChange:()=>callback++});
  s.addEventListener('input',()=>disposed.destroy(),{once:true});s.addEventListener('change',()=>tail++);s.addEventListener('jquan:date-time-picker:change',()=>tail++);
  disposed.setValue('2026-11-22');test('destroyStopsEventTail',tail===0&&callback===0);
  const r=input();let once=true;const valueEvents=[];const nested=mount(r);
  r.addEventListener('input',()=>{if(once){once=false;nested.setValue('2026-11-23',false);}});r.addEventListener('change',()=>valueEvents.push(r.value));
  nested.setValue('2026-11-22');test('latestValueWins',r.value==='2026-11-23'&&nested.value()==='2026-11-23');test('supersededEventTail',valueEvents.length===0);nested.destroy();
  const d=input(),v=mount(d);const detached=d.nextElementSibling;v.destroy();const live=mount(d);detached.querySelector('[jq-dtp-trigger]').click();check(!live.state().open,'retired controls remain inert');live.destroy();
  const x=input(),y=input(),z=input();const third=mount(z);const first=mount(x,{onClose:()=>third.open()}),second=mount(y);first.open();second.open();
  test('closeReentryWins',third.state().open&&!second.state().open);first.destroy();second.destroy();third.destroy();
  const k=input();let opens=0;const repeat=mount(k,{onOpen:()=>opens++});repeat.open();repeat.open();test('openEdgeOnly',opens===1);repeat.destroy();
  const hidden=input();hidden.hidden=true;hidden.setAttribute('data-jq-date-time-picker-source','original');const marked=mount(hidden);marked.destroy();test('originalMarkerRestored',hidden.hidden&&hidden.getAttribute('data-jq-date-time-picker-source')==='original');
  const visible=input();let coherent=false;const sequence=[];const observed=mount(visible,{onChange:(value,handle)=>{sequence.push('callback');check(value===visible.value&&handle.id===observed.id,'callback payload');}});
  visible.addEventListener('input',()=>{sequence.push('input');coherent=observed.state().draftValue===visible.value&&visible.nextElementSibling.querySelector('[jq-dtp-value]').textContent.includes('20');});
  visible.addEventListener('change',()=>sequence.push('change'));visible.addEventListener('jquan:date-time-picker:change',e=>{sequence.push('custom');check(e.detail.date instanceof Date&&e.detail.mode==='date','event payload');});
  observed.setValue('2026-11-20');test('eventSeesCommittedView',coherent);check(sequence.join(',')==='input,change,custom,callback','normal event order preserved');observed.destroy();
  const reopen=input();let reopenHandle;reopenHandle=mount(reopen,{onChange:()=>{reopenHandle.close();reopenHandle.open();}});reopenHandle.open();
  reopen.nextElementSibling.querySelector('[jq-dtp-clear]').click();test('callbackReopenPreserved',reopenHandle.state().open);reopenHandle.destroy();
  const t=input();const bounded=mount(t,{min:'2026-11-01',max:'2026-11-30'});check(!bounded.setValue('2026-12-01')&&t.value==='2026-11-19','min max preserved');bounded.destroy();
  const time=input();time.type='time';time.value='10:15';const clock=mount(time,{minuteStep:15});check(clock.setValue('11:30')&&clock.value()==='11:30','time setter');clock.destroy();
  const datetime=input();datetime.type='datetime-local';datetime.value='2026-11-19T10:15';const full=mount(datetime);check(full.setValue('2026-11-20T12:30')&&full.value()==='2026-11-20T12:30','datetime setter');full.destroy();
  return flags;
 }finally{cleanup();}
}
