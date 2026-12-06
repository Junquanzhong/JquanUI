async ({api,check,expectFix})=>{
 const flags={},nodes=[],handles=[];let seq=0;
 const test=(name,v)=>{flags[name]=!!v;check(flags[name]===expectFix,name);};
 const input=(mode='date',value='2026-11-24')=>{const n=document.createElement('input');n.type='text';n.id='strict-date-'+(++seq);n.name='delivery';n.value=value;document.body.append(n);nodes.push(n);const h=api.mount(n,{mode});handles.push(h);return {n,h};};
 const throws=fn=>{try{fn();return false;}catch(e){return e instanceof RangeError;}};
 try{
  const {n,h}=input();let events=0;for(const event of ['input','change','jquan:date-time-picker:change'])n.addEventListener(event,()=>events++);
  test('invalidDatePreservesValue',h.setValue('2026-02-30')===false&&h.value()==='2026-11-24');h.setValue('2026-11-24',false);events=0;
  test('invalidStringPreservesValue',h.setValue('not-a-date')===false&&h.value()==='2026-11-24'&&events===0);h.setValue('2026-11-24',false);
  test('dateSuffixRejected',h.setValue('2026-11-25T12:00Z')===false&&h.value()==='2026-11-24');h.setValue('2026-11-24',false);
  test('invalidDateObjectRejected',h.setValue(new Date(NaN))===false&&h.value()==='2026-11-24');h.setValue('2026-11-24',false);
  test('lowYearRoundTrips',h.setValue('0099-03-01',false)&&h.value()==='0099-03-01');h.setValue('2026-11-24',false);
  test('nonLeapRejected',h.setValue('1900-02-29')===false);h.setValue('2026-11-24',false);check(h.setValue('2000-02-29',false)&&h.value()==='2000-02-29','Gregorian century leap year');
  check(h.setValue('',false)&&h.value()==='','explicit empty clears');h.setValue('2026-11-24',false);
  const time=input('time','10:15');test('clockOverflowRejected',time.h.setValue('24:75')===false&&time.h.value()==='10:15');time.h.setValue('10:15',false);
  test('clockSuffixRejected',time.h.setValue('11:30:59')===false&&time.h.value()==='10:15');check(time.h.setValue('23:59',false)&&time.h.value()==='23:59','valid end of day');
  const full=input('datetime','2026-11-24T10:15');test('datetimeNeedsTime',full.h.setValue('2026-11-25')===false&&full.h.value()==='2026-11-24T10:15');full.h.setValue('2026-11-24T10:15',false);
  test('datetimeOverflowRejected',full.h.setValue('2026-11-25T25:00')===false&&full.h.value()==='2026-11-24T10:15');full.h.setValue('2026-11-24T10:15',false);
  check(full.h.setValue('2026-11-25 09:30',false)&&full.h.value()==='2026-11-25T09:30','space separator normalized');
  const low=()=>{const x=document.createElement('input');x.type='text';nodes.push(x);document.body.append(x);return x;};
  const bad=low();test('invalidInitialFailsBeforeHide',throws(()=>api.mount(bad,{mode:'date',min:'bad'}))&&!bad.hidden&&!bad.nextElementSibling?.matches('[jq-dtp-wrap]'));api.get(bad)?.destroy();
  const bounds=low();test('reversedBoundsRejected',throws(()=>api.mount(bounds,{min:'2026-11-30',max:'2026-11-01'})));api.get(bounds)?.destroy();
  const initial=low();initial.value='2026-02-30';test('invalidInitialRejected',throws(()=>api.mount(initial))&&initial.value==='2026-02-30'&&!initial.hidden);api.get(initial)?.destroy();
  const native=low();native.type='date';native.value='2026-11-24';test('nativeModeMismatchRejected',throws(()=>api.mount(native,{mode:'time'}))&&native.value==='2026-11-24');api.get(native)?.destroy();
  const dt=low();dt.value='2026-11-24T10:30';const bounded=api.mount(dt,{mode:'datetime',min:'2026-11-24T10:00',max:'2026-11-25T11:00'});handles.push(bounded);bounded.open();
  test('boundaryDaySelectable',!dt.nextElementSibling.querySelector('[data-date="2026-11-24"]').disabled);bounded.close();
  const jan=input('date','2026-01-31');jan.h.open();jan.n.nextElementSibling.querySelector('[data-direction="next"]').click();test('monthNavigationClamps',jan.n.nextElementSibling.querySelector('[jq-dtp-heading]').textContent.includes('February'));jan.h.close();
  if(expectFix){
    const a=low();a.value='2026-11-24';const constrained=api.mount(a,{min:'2026-11-01',max:'2026-11-30'});handles.push(constrained);check(!constrained.setValue('2026-12-01')&&constrained.value()==='2026-11-24','bounds preserve current value');
    check(throws(()=>api.mount(low(),{mode:'unknown'})),'mode validation');check(throws(()=>api.mount(low(),{min:'2026-13-01'})),'invalid calendar bound');
    const empty=low();const formatted=api.mount(empty,{mode:'datetime',min:'2026-11-24 10:00',max:'2026-11-24 11:00'});handles.push(formatted);check(formatted.setValue('2026-11-24T10:30',false),'bounds canonicalize space');
    check(!formatted.setValue('2026-11-24T11:01')&&formatted.value()==='2026-11-24T10:30','minute bound applied');
    const sourceDate=new Date(2026,10,24,17,45,59,123);h.setValue(sourceDate,false);check(h.value()==='2026-11-24'&&sourceDate.getSeconds()===59,'Date input copied and date-only normalized');
    const untouched={...h.state()};check(!h.setValue(123)&&JSON.stringify(h.state())===JSON.stringify(untouched),'unsupported type rejected atomically');
    for(const invalid of ['2026-00-10','2026-13-01','0000-01-01','10000-01-01','2026-1-02','2026-11-24 trailing'])check(!h.setValue(invalid)&&h.value()==='2026-11-24','strict format: '+invalid);
    for(const valid of ['0001-01-01','0099-12-31','9999-12-31','2024-02-29'])check(h.setValue(valid,false)&&h.value()===valid,'full supported year range: '+valid);
    check(throws(()=>api.mount(low(),{min:0})),'non-string bound rejected');
    bounded.setValue('2026-11-25T10:30',false);bounded.open();dt.nextElementSibling.querySelector('[data-date="2026-11-24"]').click();check(bounded.state().draftValue==='2026-11-24T10:30','boundary day preserves allowed draft time');
    bounded.setValue('2026-11-25T09:30',false);dt.nextElementSibling.querySelector('[data-date="2026-11-24"]').click();check(bounded.state().draftValue==='2026-11-24T10:00','boundary day clamps inherited time to min');bounded.close();
    if(Intl.DateTimeFormat().resolvedOptions().timeZone==='America/New_York'){full.h.setValue('2026-03-08T01:30',false);check(!full.h.setValue('2026-03-08T02:30')&&full.h.value()==='2026-03-08T01:30','DST nonexistent local time rejected');}
  }
  return flags;
 }finally{for(const h of handles)h.destroy();for(const n of nodes){api.get(n)?.destroy();n.remove();}}
}
