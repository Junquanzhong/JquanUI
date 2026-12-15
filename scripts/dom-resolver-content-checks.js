(function checkContent({name,api,node,foreign,listeners,check}) {
 const options={
  contentOutlinePanel:{items:[{id:'one',title:'First',level:2},{id:'two',title:'Second',level:3}]},
 }[name];
 const eventNames={contentOutlinePanel:'content-outline-panel'};
 const eventName='jquan:'+eventNames[name]+':change',events=[];
 const onChange=event=>{if(event.target===node)events.push(event.detail);};
 const click=selector=>{const button=node.querySelector(selector);check(!!button,name+' button '+selector);button.click();};
 const input=(selector,value)=>{const field=node.querySelector(selector);check(!!field,name+' input '+selector);field.value=value;field.dispatchEvent(new Event('input',{bubbles:true}));};
 const expectedClick=1,expectedInput=0;
 const checkListeners=()=>{check((listeners.get('click')?.size||0)===expectedClick,name+' click listeners');check((listeners.get('input')?.size||0)===expectedInput,name+' input listeners');};
 check(api.mount(null)===null,name+' null');check(api.mount(document.createTextNode('x'))===null,name+' text');
 check(api.mount('#missing-target')===null,name+' missing');check(api.mount(node.id)===null,name+' no id fallback');
 let threw=false;try{api.mount('[');}catch(error){threw=error.name==='SyntaxError';}check(threw,name+' syntax');
 document.body.addEventListener(eventName,onChange);
 try {
  const handle=api.mount('#'+node.id,options);check(!!handle,name+' mount');check(api.mount(node)===handle,name+' stable repeated mount');
  check(handle.state().id===node.id,name+' state id');checkListeners();
  if(name==='contentOutlinePanel') {
   handle.setItems([{id:'one',title:'<b>Title</b>',meta:'<i>Meta</i>'}]);
   check(!node.querySelector('b,i') && node.textContent.includes('<b>Title</b>') && node.textContent.includes('<i>Meta</i>'),'outline uses plain text');
   handle.setItems(options.items);
   check(handle.state().active==='one','outline initial');
   click('[jq-outline-item][data-id="two"] span');check(handle.state().active==='two','outline nested click');
   check(events.at(-1)?.action==='activate'&&events.at(-1)?.itemId==='two','outline event');
   handle.setItems([{id:'three',title:'Third',level:4}]);check(handle.state().active==='three','outline update active fallback');
   check(events.at(-1)?.action==='setItems','outline update event');
   handle.setItems([]);check(handle.state().active===''&&!node.querySelector('button'),'outline empty');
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
