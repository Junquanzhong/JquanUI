(async function checkSelection({name,api,node,foreign,listeners,check,expectLifecycleFix}) {
 const options={
  tree:{data:[{key:'root',label:'Root',children:[{key:'one',label:'First'},{key:'two',label:'Second'}]}]},
  schemaForm:{schema:[{name:'title',label:'Title',required:true},{name:'count',type:'number'},{name:'active',type:'switch'},{name:'tags',type:'checkbox-group',options:['a','b']}],values:{title:'Initial',count:0,active:true,tags:['a']}},
 }[name];
 const prefix={tree:'tree',schemaForm:'schema-form'}[name];
 const types=['change','select','search','filter','view','open','close','expand','check','update','submit'],events=[];
 const capture=event=>{if(event.target===node)events.push({type:event.type.split(':').at(-1),detail:event.detail});};
 const last=()=>events.at(-1),click=selector=>{const el=node.querySelector(selector);check(!!el,name+' control '+selector);el.click();};
 const input=(selector,value,type='input',checked)=>{const el=node.querySelector(selector);check(!!el,name+' input '+selector);if(checked===undefined)el.value=value;else el.checked=checked;el.dispatchEvent(new Event(type,{bubbles:true}));};
 const checkListeners=()=>{check((listeners.get('click')?.size||0)===(name==='schemaForm'?0:1),name+' click listener count');check((listeners.get('input')?.size||0)===0,name+' input listener count');check((listeners.get('change')?.size||0)===(name==='tree'?1:0),name+' change listener count');};
 for(const target of [null,undefined,false,0,'',document,document.createTextNode('x'),document.createDocumentFragment()])check(api.mount(target)===null,name+' non-target');
 check(api.mount('#missing-target')===null,name+' missing');check(api.mount(node.id)===null,name+' no id fallback');
 let threw=false;try{api.mount('[');}catch(error){threw=error.name==='SyntaxError';}check(threw,name+' invalid selector');
 for(const type of types)document.body.addEventListener('jquan:'+prefix+':'+type,capture);
 const staleForms=[];
 try {
  const handle=api.mount('#'+node.id,options);check(!!handle,name+' mount');check(api.mount(node)===handle,name+' repeated mount');
  check(handle.state().id===node.id,name+' id');checkListeners();
  if(name==='tree') {
   check(handle.state().total===3&&!node.querySelector('[jq-tree-label][data-key="one"]'),'tree collapsed');
   click('[jq-tree-toggle][data-key="root"]');check(handle.state().expandedKeys.includes('root')&&last().type==='expand','tree expand');
   click('[jq-tree-label][data-key="one"]');check(handle.state().selectedKey==='one'&&last().type==='select','tree select');
   input('[jq-tree-check][data-key="root"]','','change',true);check(handle.state().checkedKeys.length===3&&last().type==='check','tree descendant cascade');
   handle.check('one',false);check(!handle.state().checkedKeys.includes('root')&&handle.state().checkedKeys.includes('two'),'tree parent sync');
   const before=events.length;check(handle.append('missing',{key:'x'})===false&&handle.update('missing',{})===false&&handle.remove('missing')===false&&events.length===before,'tree missing no-op');
   handle.append('root',{key:'three',label:'Third'});handle.update('three',{label:'Updated'});check(node.textContent.includes('Updated')&&last().detail.action==='patch','tree append/update');
   handle.select('three');handle.remove('three');check(handle.state().total===3&&handle.state().selectedKey===null,'tree remove selected');
   handle.collapseAll();check(handle.state().expandedKeys.length===0,'tree collapse all');handle.expandAll();check(handle.state().expandedKeys.includes('root'),'tree expand all');
   handle.collapse('root');handle.toggle('root');check(handle.state().expandedKeys.includes('root'),'tree collapse/toggle');
   const data=handle.tree();data[0].label='mutated';const state=handle.state();state.checkedKeys.length=0;check(handle.tree()[0].label==='Root'&&handle.state().checkedKeys.includes('two'),'tree detached snapshots');
   handle.setData([{key:'new',label:'New'}]);check(handle.state().selectedKey===null&&handle.state().checkedKeys.length===0&&handle.state().expandedKeys.length===0,'tree data resets keys');
  } else if(name==='schemaForm') {
   check(handle.getValue('count')===0&&handle.getValue('active')===true&&handle.values().tags.join(',')==='a','schema typed values');
   input('[name="title"]','Native initial');check(last().type==='change'&&last().detail.values.title==='Native initial','schema original native input');
   const old=node.querySelector('form');staleForms.push(old);handle.setValue('title','API');const fresh=node.querySelector('form');
   check(fresh!==old&&handle.getValue('title')==='API','schema setValue replaces form');
   let before=events.length;input('[name="title"]','Rebound');const rebound=events.length===before+1;
   check(rebound===expectLifecycleFix,'schema replacement input lifecycle');
   before=events.length;old.querySelector('[name="title"]').dispatchEvent(new Event('input',{bubbles:true}));const detachedSilent=events.length===before;
   check(detachedSilent===expectLifecycleFix,'schema detached form lifecycle');
   staleForms.push(fresh);handle.setValues({title:'Second',count:4});check(handle.getValue('count')===4,'schema setValues');
   before=events.length;input('input[name="active"]','','change',false);check((events.length===before+1)===expectLifecycleFix&&handle.getValue('active')===false,'schema replaced change');
   staleForms.push(node.querySelector('form'));handle.reset();check(handle.getValue('title')==='Initial'&&handle.getValue('count')===0,'schema reset original defaults');
   staleForms.push(node.querySelector('form'));handle.patchSchema([{name:'title',required:true},{name:'count',type:'number'}]);check(handle.state().schemaSize===2&&handle.getValue('title')==='Initial','schema patch preserves values');
   before=events.length;input('[name="title"]','Patched');check((events.length===before+1)===expectLifecycleFix,'schema patched input');
   handle.setValue('title','');const invalid=await handle.validate(),requiredValidated=invalid.valid===false;check(requiredValidated===expectLifecycleFix,'schema required validator composition');
   handle.setValues({title:'Valid',count:0});const valid=await handle.validate();check(valid.valid===true,'schema valid validator');
   let nativeSubmits=0;node.querySelector('form').submit=()=>{nativeSubmits++;};
   before=events.filter(event=>event.type==='submit').length;node.querySelector('form').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));await new Promise(resolve=>setTimeout(resolve,0));
   const submitted=events.filter(event=>event.type==='submit').length===before+1;check(submitted===expectLifecycleFix,'schema replaced native submit');
   if(submitted)check(last().detail.valid===true&&last().detail.values.title==='Valid','schema submit result');
   check((nativeSubmits===0)===expectLifecycleFix,'schema event-only submission');
   window.schemaResolverProbe={rebound,detachedSilent,submitted,requiredValidated,nativeSubmits,validator:true};
   const state=handle.state();state.values.title='mutated';check(handle.getValue('title')==='Valid','schema reads current DOM');
  }
  check(events.length>0,name+' events observed');if(name!=='schemaForm')check(events.every(event=>event.detail.id===node.id),name+' bubbled state id');checkListeners();
  const button=node.querySelector('button'),field=node.querySelector('input'),count=events.length;
  check(api.destroy('#'+node.id)===true,name+' selector destroy');check(!node.hasAttribute('data-'+prefix+'-id'),name+' marker removed');check([...listeners.values()].every(set=>set.size===0),name+' root listeners removed');
  button?.dispatchEvent(new Event('click',{bubbles:true,cancelable:true}));field?.dispatchEvent(new Event('input',{bubbles:true}));check(events.length===count,name+' current controls inert');
  if(name==='schemaForm'){
   const before=events.length;for(const form of staleForms)form.querySelector('input')?.dispatchEvent(new Event('input',{bubbles:true}));
   check((events.length===before)===expectLifecycleFix,'schema all detached forms inert after destroy');
  }
  check(api.destroy(node)===false,name+' missing instance');const again=api.mount(node,options);check(again&&again!==handle,name+' remount');again.destroy();check([...listeners.values()].every(set=>set.size===0),name+' remount cleanup');
  const cross=api.mount(foreign,options);check(!!cross,name+' cross-document');cross.destroy();
  if(name==='schemaForm'){
   let callbacks=0,nativeSubmits=0,validations=0;
   const validator={schema:{title:['required']},onValidate(){validations++;},onSuccess(){callbacks++;return false;}};
   const custom=api.mount(node,{schema:[{name:'title'}],values:{title:'Custom'},validator});
   const form=node.querySelector('form');form.submit=()=>{nativeSubmits++;};
   form.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));await new Promise(resolve=>setTimeout(resolve,0));
   check((callbacks===1&&validations===1&&nativeSubmits===0)===expectLifecycleFix,'schema custom callbacks and single validation pass');
   window.schemaResolverProbe.customCallback=callbacks===1;
   custom.destroy();
   const releases=[];
   const queued=api.mount(node,{schema:[{name:'title'}],values:{title:'Pending'},validator:{schema:{title:[{validator(){return new Promise(resolve=>releases.push(resolve));}}]}}});
   const queuedForm=node.querySelector('form');queuedForm.submit=()=>{};
   let before=events.filter(event=>event.type==='submit').length;
   queuedForm.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));
   check(releases.length===(expectLifecycleFix?1:0),'schema single pending validation');
   queued.setValue('title','Replacement');for(const release of releases)release(true);await new Promise(resolve=>setTimeout(resolve,0));
   const staleIgnored=events.filter(event=>event.type==='submit').length===before;
   check(staleIgnored===expectLifecycleFix,'schema replaced pending submit ignored');
   before=events.filter(event=>event.type==='submit').length;
   node.querySelector('form').submit=()=>{};node.querySelector('form').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));
   queued.destroy();for(const release of releases)release(true);await new Promise(resolve=>setTimeout(resolve,0));
   const destroyedIgnored=events.filter(event=>event.type==='submit').length===before;
   // The old implementation has no submit listener on replacement forms.
   check(destroyedIgnored,'schema destroyed pending submit ignored');
   window.schemaResolverProbe.staleIgnored=staleIgnored;
  }
 } finally {
  for(const type of types)document.body.removeEventListener('jquan:'+prefix+':'+type,capture);
  api.destroy(node);node.remove();
 }
});
