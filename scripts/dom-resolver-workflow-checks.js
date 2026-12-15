(function checkWorkflow({name,api,node,foreign,listeners,check}) {
 const options={items:[{id:'one',title:'One'},{id:'two',title:'Two'}]};
 const eventNames={notificationCenterPanel:'notification-center-panel'};
 const eventName='jquan:'+eventNames[name]+':change',events=[];
 const onChange=event=>{if(event.target===node)events.push(event.detail);};
 const click=selector=>{const button=node.querySelector(selector);check(!!button,name+' button '+selector);button.click();};
 check(api.mount(null)===null,name+' null');
 check(api.mount(document.createTextNode('x'))===null,name+' text');
 check(api.mount('#missing-target')===null,name+' missing');
 check(api.mount(node.id)===null,name+' no id fallback');
 let threw=false;try{api.mount('[');}catch(error){threw=error.name==='SyntaxError';}check(threw,name+' syntax');
 document.body.addEventListener(eventName,onChange);
 try {
  const handle=api.mount('#'+node.id,options);
  check(!!handle,name+' mount');check(api.mount(node)===handle,name+' stable repeated mount');
  check(listeners.get('click')?.size===1,name+' single delegated listener');
  check(handle.state().id===node.id,name+' state id');
  const initial=handle.state(),list='items';
  initial[list].length=0;check(handle.state()[list].length>0,name+' detached list state');
  if(name==='notificationCenterPanel') {
   check(handle.state().unreadCount===2,'notification initial unread');
   click('[jq-notice-read][data-notice-id="one"]');check(handle.state().unreadCount===1,'notification read');
   check(events.at(-1)?.action==='markRead'&&events.at(-1)?.noticeId==='one','notification read event');
   handle.setItems([{id:'three',title:'Three',unread:false}]);check(handle.state().unreadCount===0,'notification update');
   check(events.at(-1)?.action==='setItems','notification update event');
   handle.prepend({id:'four',title:'Four'});check(handle.state().unreadCount===1,'notification prepend');
  }
  check(events.every(event=>event.id===node.id),name+' bubbled state events');
  check(listeners.get('click')?.size===1,name+' rerender retains one listener');
  const lastButton=node.querySelector('button'),stateBefore=JSON.stringify(handle.state()),eventCount=events.length;
  check(api.destroy('#'+node.id)===true,name+' selector destroy');
  check([...listeners.values()].every(set=>set.size===0),name+' listeners cleaned');
  lastButton?.click();
  const retired = JquanUIComponents[name].version!=='1.0.1';
  check((retired ? handle.state()===null : JSON.stringify(handle.state())===stateBefore)&&events.length===eventCount,name+' destroyed UI inert');
  check(api.destroy(node)===false,name+' missing instance');
  const again=api.mount(node,options);check(again&&again!==handle,name+' remount');
  again.destroy();check([...listeners.values()].every(set=>set.size===0),name+' remount cleanup');
  const cross=api.mount(foreign,options);check(!!cross,name+' cross-document');cross.destroy();
 } finally {document.body.removeEventListener(eventName,onChange);api.destroy(node);node.remove();}
});
