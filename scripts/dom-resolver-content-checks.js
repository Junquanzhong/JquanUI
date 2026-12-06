(function checkContent({name,api,node,foreign,listeners,check}) {
 const options={
  contentOutlinePanel:{items:[{id:'one',title:'First',level:2},{id:'two',title:'Second',level:3}]},
  mediaLibraryPanel:{items:[{id:'one',title:'Alpha'},{id:'two',title:'Beta',type:'file'}],selected:['one']},
  revisionCompare:{left:'<b>previous</b>\nsame',right:'current\nsame'},
  publishScheduler:{value:'2026-11-19T09:00',timezone:'Asia/Shanghai',status:'scheduled'},
  kanbanBoard:{columns:[{key:'todo',title:'Todo',cards:[{id:'one',title:'First'}]},{key:'doing',title:'Doing'},{key:'done',title:'Done'}]}
 }[name];
 const eventNames={contentOutlinePanel:'content-outline-panel',mediaLibraryPanel:'media-library-panel',revisionCompare:'revision-compare',publishScheduler:'publish-scheduler',kanbanBoard:'kanban-board'};
 const eventName='jquan:'+eventNames[name]+':change',events=[];
 const onChange=event=>{if(event.target===node)events.push(event.detail);};
 const click=selector=>{const button=node.querySelector(selector);check(!!button,name+' button '+selector);button.click();};
 const input=(selector,value)=>{const field=node.querySelector(selector);check(!!field,name+' input '+selector);field.value=value;field.dispatchEvent(new Event('input',{bubbles:true}));};
 const expectedClick=name==='revisionCompare'?0:1,expectedInput=['mediaLibraryPanel','publishScheduler'].includes(name)?1:0;
 const checkListeners=()=>{check((listeners.get('click')?.size||0)===expectedClick,name+' click listeners');check((listeners.get('input')?.size||0)===expectedInput,name+' input listeners');};
 check(api.mount(null)===null,name+' null');check(api.mount(document.createTextNode('x'))===null,name+' text');
 check(api.mount('#missing-target')===null,name+' missing');check(api.mount(node.id)===null,name+' no id fallback');
 let threw=false;try{api.mount('[');}catch(error){threw=error.name==='SyntaxError';}check(threw,name+' syntax');
 document.body.addEventListener(eventName,onChange);
 try {
  const handle=api.mount('#'+node.id,options);check(!!handle,name+' mount');check(api.mount(node)===handle,name+' stable repeated mount');
  check(handle.state().id===node.id,name+' state id');checkListeners();
  if(name==='contentOutlinePanel') {
   check(handle.state().active==='one','outline initial');
   click('[jq-outline-item][data-id="two"] span');check(handle.state().active==='two','outline nested click');
   check(events.at(-1)?.action==='activate'&&events.at(-1)?.itemId==='two','outline event');
   handle.setItems([{id:'three',title:'Third',level:4}]);check(handle.state().active==='three','outline update active fallback');
   check(events.at(-1)?.action==='setItems','outline update event');
   handle.setItems([]);check(handle.state().active===''&&!node.querySelector('button'),'outline empty');
  } else if(name==='mediaLibraryPanel') {
   check(handle.values()[0]?.id==='one','media initial selection');
   click('[jq-media-library-item][data-id="two"]');check(handle.state().selected.length===2,'media toggle');
   check(events.at(-1)?.action==='toggle'&&events.at(-1)?.id==='two','media asset id event');
   input('[jq-media-library-search]','Alpha');check(handle.state().visible.length===1&&handle.state().visible[0].id==='one','media search');
   check(events.at(-1)?.action==='search'&&events.at(-1)?.keyword==='Alpha','media search event');
   click('[jq-media-library-clear]');check(handle.state().selected.length===0&&handle.state().keyword==='Alpha','media clear keeps search');
   handle.setItems([{id:'three',title:'Alpha replacement'}]);handle.select('three');check(handle.values()[0]?.id==='three','media update and select');
   check(events.at(-1)?.action==='select'&&events.at(-1)?.id==='three','media select event');
   handle.clear();check(handle.values().length===0,'media API clear');
  } else if(name==='revisionCompare') {
   check(handle.state().diff.length===2&&!handle.state().diff[0].same&&handle.state().diff[1].same,'revision initial diff');
   check(node.textContent.includes('<b>previous</b>')&&!node.querySelector('b'),'revision preserves literal text');
   handle.setValues('same\nlast','same\nchanged');check(handle.state().left==='same\nlast'&&handle.state().diff[0].same&&!handle.state().diff[1].same,'revision update');
   check(events.at(-1)?.action==='setValues'&&events.at(-1)?.id===node.id,'revision event');
   handle.setValues('','');check(handle.state().diff.length===1&&handle.state().diff[0].same,'revision empty diff');
  } else if(name==='publishScheduler') {
   check(handle.state().payload.publishAt==='2026-11-19T09:00','schedule initial payload');
   input('[jq-publish-scheduler-date]','2026-11-20T10:30');
   input('[jq-publish-scheduler-timezone]','UTC');
   input('[jq-publish-scheduler-status]','published');
   check(handle.state().payload.publishAt==='2026-11-20T10:30'&&handle.state().timezone==='UTC'&&handle.state().status==='published','schedule edits');
   check(events.at(-1)?.action==='edit','schedule edit event');
   click('[jq-publish-scheduler-apply]');check(events.at(-1)?.action==='apply'&&events.at(-1)?.payload.timezone==='UTC','schedule apply event');
   handle.setValue({value:'2026-11-21T11:00'});check(handle.state().status==='published'&&handle.state().timezone==='UTC','schedule partial update');
   check(events.at(-1)?.action==='setValue','schedule update event');
   click('[jq-publish-scheduler-clear]');check(handle.state().value===''&&handle.state().status==='draft'&&handle.state().timezone==='UTC','schedule clear');
   check(events.at(-1)?.action==='clear','schedule clear event');
  } else if(name==='kanbanBoard') {
   click('[jq-kanban-prev][data-card-id="one"]');check(events.length===0&&handle.state().columns[0].cards.length===1,'kanban left boundary');
   click('[jq-kanban-next][data-card-id="one"]');check(handle.state().columns[1].cards[0]?.id==='one','kanban next');
   check(events.at(-1)?.action==='moveNext'&&events.at(-1)?.cardId==='one','kanban next event');
   click('[jq-kanban-next][data-card-id="one"]');const count=events.length;
   click('[jq-kanban-next][data-card-id="one"]');check(events.length===count&&handle.state().columns[2].cards.length===1,'kanban right boundary');
   handle.moveCard('one','prev');check(handle.state().columns[1].cards[0]?.id==='one'&&events.at(-1)?.action==='moveCard','kanban API move');
   handle.appendCard('todo',{id:'two',title:'Second'});check(handle.state().columns[0].cards[0]?.id==='two'&&events.at(-1)?.action==='appendCard','kanban append');
   handle.setColumns([{key:'new',cards:[{id:'three',title:'Third'}]}]);check(handle.state().columns.length===1&&events.at(-1)?.action==='setColumns','kanban replace columns');
  }
  check(events.length>0,name+' events bubble');checkListeners();
  const lastButton=node.querySelector('button'),lastInput=node.querySelector('input'),stateBefore=JSON.stringify(handle.state()),eventCount=events.length;
  check(api.destroy('#'+node.id)===true,name+' selector destroy');check([...listeners.values()].every(set=>set.size===0),name+' listeners cleaned');
  lastButton?.click();if(lastInput){lastInput.value='after-destroy';lastInput.dispatchEvent(new Event('input',{bubbles:true}));}
  check(JSON.stringify(handle.state())===stateBefore&&events.length===eventCount,name+' destroyed controls inert');
  check(api.destroy(node)===false,name+' missing instance');
  const again=api.mount(node,options);check(again&&again!==handle,name+' remount');again.destroy();
  check([...listeners.values()].every(set=>set.size===0),name+' remount cleanup');
  const cross=api.mount(foreign,options);check(!!cross,name+' cross-document');cross.destroy();
 } finally {document.body.removeEventListener(eventName,onChange);api.destroy(node);node.remove();}
});
