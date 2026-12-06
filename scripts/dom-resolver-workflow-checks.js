(function checkWorkflow({name,api,node,foreign,listeners,check}) {
 const isRole=name==='roleMemberAssigner',isPreset=name==='dataFilterPresetBar';
 const options=isRole?{roles:[{key:'reader',label:'Reader'},{key:'editor',label:'Editor'}],members:[{id:'one',name:'Ada'}]}:
  isPreset?{presets:[{key:'one',label:'One',filters:{status:'open'}},{key:'two',label:'Two',filters:{status:'closed'}}]}:
  {items:[{id:'one',title:'One'},{id:'two',title:'Two'}]};
 const eventNames={taskInbox:'task-inbox',notificationCenterPanel:'notification-center-panel',workspaceSwitcher:'workspace-switcher',dataFilterPresetBar:'data-filter-preset-bar',roleMemberAssigner:'role-member-assigner'};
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
  const initial=handle.state(),list=isRole?'members':isPreset?'presets':'items';
  initial[list].length=0;check(handle.state()[list].length>0,name+' detached list state');
  if(name==='taskInbox') {
   click('[jq-task-inbox-done][data-task-id="one"]');check(handle.state().items[0].status==='done','task done');
   check(events.at(-1)?.action==='markDone'&&events.at(-1)?.taskId==='one','task done event');
   click('[jq-task-inbox-snooze][data-task-id="two"]');check(handle.state().items[1].status==='snoozed','task snooze');
   check(events.at(-1)?.action==='snooze','task snooze event');
   handle.setItems([{id:'three',title:'Three'}]);check(handle.state().items[0].id==='three','task update');
   check(events.at(-1)?.action==='setItems','task update event');
   handle.prepend({id:'four',title:'Four'});check(handle.state().items[0].id==='four','task prepend');
  } else if(name==='notificationCenterPanel') {
   check(handle.state().unreadCount===2,'notification initial unread');
   click('[jq-notice-read][data-notice-id="one"]');check(handle.state().unreadCount===1,'notification read');
   check(events.at(-1)?.action==='markRead'&&events.at(-1)?.noticeId==='one','notification read event');
   handle.setItems([{id:'three',title:'Three',unread:false}]);check(handle.state().unreadCount===0,'notification update');
   check(events.at(-1)?.action==='setItems','notification update event');
   handle.prepend({id:'four',title:'Four'});check(handle.state().unreadCount===1,'notification prepend');
  } else if(name==='workspaceSwitcher') {
   check(handle.state().active==='one','workspace initial');
   click('[jq-workspace-switcher-item][data-id="two"]');check(handle.state().active==='two'&&handle.state().current.id==='two','workspace switch');
   check(events.at(-1)?.action==='activate'&&events.at(-1)?.itemId==='two','workspace event');
   handle.setItems([{id:'three',title:'Three'}]);check(handle.state().active==='three','workspace update active fallback');
   check(events.at(-1)?.action==='setItems','workspace update event');
   handle.activate('');check(handle.state().current===null,'workspace clear');
  } else if(isPreset) {
   check(handle.state().active==='','preset initial');
   click('[jq-filter-preset-item][data-key="one"]');check(handle.state().preset.filters.status==='open','preset activation');
   check(events.at(-1)?.action==='activate'&&events.at(-1)?.key==='one','preset event');
   handle.setPresets([{key:'three',label:'Three',filters:{status:'done'}}]);check(handle.state().active===''&&handle.state().preset===null,'preset update clears missing active');
   check(events.at(-1)?.action==='setPresets','preset update event');
   handle.activate('three');check(handle.state().preset.filters.status==='done','preset replacement filters');
  } else if(isRole) {
   check(handle.state().activeRole==='reader','role initial');
   click('[jq-role-member-role][data-key="editor"]');check(handle.state().activeRole==='editor','role switch');
   check(events.at(-1)?.action==='setRole'&&events.at(-1)?.key==='editor','role event');
   click('[jq-role-member-toggle][data-id="one"]');check(handle.state().assignments.editor.includes('one'),'member assign');
   check(events.at(-1)?.action==='toggle'&&events.at(-1)?.role==='editor','member event');
   click('[jq-role-member-toggle][data-id="one"]');check(handle.state().assignments.editor.length===0,'member unassign');
   handle.setAssignments({reader:['one']});check(handle.state().assignments.reader[0]==='one','member update');
   check(events.at(-1)?.action==='setAssignments','member update event');
  }
  check(events.every(event=>event.id===node.id),name+' bubbled state events');
  check(listeners.get('click')?.size===1,name+' rerender retains one listener');
  const lastButton=node.querySelector('button'),stateBefore=JSON.stringify(handle.state()),eventCount=events.length;
  check(api.destroy('#'+node.id)===true,name+' selector destroy');
  check([...listeners.values()].every(set=>set.size===0),name+' listeners cleaned');
  lastButton?.click();
  const retired = (isRole||isPreset||name==='taskInbox'||name==='workspaceSwitcher'||name==='notificationCenterPanel') && JquanUIComponents[name].version!=='1.0.1';
  check((retired ? handle.state()===null : JSON.stringify(handle.state())===stateBefore)&&events.length===eventCount,name+' destroyed UI inert');
  check(api.destroy(node)===false,name+' missing instance');
  const again=api.mount(node,options);check(again&&again!==handle,name+' remount');
  again.destroy();check([...listeners.values()].every(set=>set.size===0),name+' remount cleanup');
  const cross=api.mount(foreign,options);check(!!cross,name+' cross-document');cross.destroy();
 } finally {document.body.removeEventListener(eventName,onChange);api.destroy(node);node.remove();}
});
