(function checkCollaboration({name,api,node,foreign,listeners,check}) {
 const options={
  approvalFlow:{steps:[{id:'one',title:'Review'},{id:'two',title:'Publish'}]},
  commentThread:{items:[{id:'one',author:'Ada',content:'<b>literal</b>',replies:[{id:'nested',author:'Lin',content:'Nested'}]}]},
  navigationBuilder:{items:[{id:'one',label:'First',path:'/first'},{id:'two',label:'Second',path:'/second'}]},
  dashboardStats:{items:[{key:'one',label:'First',value:0,trend:'down',delta:'-2',description:'Initial'}]},
  auditTimeline:{items:[{id:'one',title:'Created',actor:'Ada',target:'Page',time:'09:00',description:'Initial'}]}
 }[name];
 const eventNames={approvalFlow:'approval-flow',commentThread:'comment-thread',navigationBuilder:'navigation-builder',dashboardStats:'dashboard-stats',auditTimeline:'audit-timeline'};
 const eventName='jquan:'+eventNames[name]+':change',events=[];
 const onChange=event=>{if(event.target===node)events.push(event.detail);};
 const click=selector=>{const button=node.querySelector(selector);check(!!button,name+' button '+selector);button.click();};
 const input=(selector,value)=>{const field=node.querySelector(selector);check(!!field,name+' input '+selector);field.value=value;field.dispatchEvent(new Event('input',{bubbles:true}));};
 const interactive=['approvalFlow','commentThread','navigationBuilder'].includes(name);
 const checkListeners=()=>{check((listeners.get('click')?.size||0)===(interactive?1:0),name+' click listeners');check((listeners.get('input')?.size||0)===(name==='navigationBuilder'?1:0),name+' input listeners');};
 for(const value of [null,false,0,'',document,document.createTextNode('x'),document.createDocumentFragment()])check(api.mount(value)===null,name+' rejects non-target');
 check(api.mount('#missing-target')===null,name+' missing');check(api.mount(node.id)===null,name+' no id fallback');
 let threw=false;try{api.mount('[');}catch(error){threw=error.name==='SyntaxError';}check(threw,name+' syntax');
 document.body.addEventListener(eventName,onChange);
 try {
  const handle=api.mount('#'+node.id,options);check(!!handle,name+' mount');check(api.mount(node)===handle,name+' stable repeated mount');
  check(handle.state().id===node.id,name+' state id');checkListeners();
  const list=name==='approvalFlow'?'steps':'items',snapshot=handle.state();snapshot[list].length=0;check(handle.state()[list].length>0,name+' detached list state');
  if(name==='approvalFlow') {
   check(handle.state().steps[0].status==='current'&&handle.state().steps[1].status==='pending','approval initial');
   click('[jq-approval-approve][data-step-id="one"]');check(handle.state().steps[0].status==='completed'&&handle.state().steps[1].status==='current','approval advance');
   check(events.at(-1)?.action==='approve'&&events.at(-1)?.stepId==='one','approval event');
   click('[jq-approval-reject][data-step-id="two"]');check(handle.state().steps[1].status==='rejected','approval reject');
   check(events.at(-1)?.action==='reject'&&events.at(-1)?.stepId==='two','reject event');
   const count=events.length;handle.approve('missing');handle.reject('missing');check(events.length===count,'approval missing no-op');
   handle.setSteps([{id:'three',title:'Replacement'}]);check(handle.state().steps[0].id==='three'&&events.at(-1)?.action==='setSteps','approval replace');
  } else if(name==='commentThread') {
   check(node.textContent.includes('<b>literal</b>')&&!node.querySelector('b'),'comment literal text');
   click('[jq-comment-reply][data-comment-id="nested"]');
   check(handle.state().items[0].replies[0].replies[0].author==='You','nested reply action');
   check(events.at(-1)?.action==='reply'&&events.at(-1)?.commentId==='nested','nested reply event');
   handle.reply('one',{id:'two',author:'Mia',content:'API reply'});check(handle.state().items[0].replies.at(-1).id==='two','API reply');
   const count=events.length;handle.reply('missing',{content:'ignored'});check(events.length===count,'missing reply no-op');
   handle.appendComment({id:'three',content:'Appended'});check(handle.state().items.at(-1).id==='three'&&events.at(-1)?.action==='appendComment','comment append');
   handle.setItems([{id:'four',content:'Replaced'}]);check(handle.state().items.length===1&&events.at(-1)?.action==='setItems','comment replace');
  } else if(name==='navigationBuilder') {
   click('[jq-navigation-builder-up][data-item-id="one"]');check(events.length===0,'navigation first boundary');
   click('[jq-navigation-builder-down][data-item-id="one"]');check(handle.items()[1].id==='one'&&events.at(-1)?.action==='moveDown','navigation down');
   const count=events.length;click('[jq-navigation-builder-down][data-item-id="one"]');check(events.length===count,'navigation last boundary');
   click('[jq-navigation-builder-up][data-item-id="one"]');check(handle.items()[0].id==='one'&&events.at(-1)?.action==='moveUp','navigation up');
   input('[jq-navigation-builder-label][data-item-id="one"]','Edited');input('[jq-navigation-builder-path][data-item-id="one"]','/edited');input('[jq-navigation-builder-icon][data-item-id="one"]','star');
   check(handle.items()[0].label==='Edited'&&handle.items()[0].path==='/edited'&&handle.items()[0].icon==='star','navigation edits');
   check(events.at(-1)?.action==='edit'&&events.at(-1)?.itemId==='one','navigation edit event');
   click('[jq-navigation-builder-add]');check(handle.items().length===3&&events.at(-1)?.action==='appendItem','navigation add');
   click('[jq-navigation-builder-remove][data-item-id="two"]');check(!handle.items().some(item=>item.id==='two')&&events.at(-1)?.action==='removeItem','navigation remove');
   handle.setItems([{id:'three',label:'Replacement',path:'/new'}]);check(handle.items()[0].id==='three'&&events.at(-1)?.action==='setItems','navigation replace');
   const items=handle.items();items[0].label='mutated';check(handle.items()[0].label==='Replacement','navigation detached items');
  } else if(name==='dashboardStats') {
   check(node.textContent.includes('First')&&node.textContent.includes('0')&&node.textContent.includes('-2'),'stats renders zero and delta');
   check(!!node.querySelector('.text-rose-600'),'stats down trend');
   handle.setItems([{key:'two',label:'Changed',value:12,trend:'up',delta:'+3'}]);check(node.textContent.includes('Changed')&&node.textContent.includes('12')&&!!node.querySelector('.text-emerald-600'),'stats update');
   check(events.at(-1)?.action==='setItems','stats event');
   handle.setItems([]);check(node.children.length===0,'stats empty');
  } else if(name==='auditTimeline') {
   check(node.textContent.includes('Ada · Page')&&node.textContent.includes('09:00'),'audit renders metadata');
   handle.prepend({id:'two',title:'Updated',actor:'Lin'});check(handle.state().items[0].id==='two'&&events.at(-1)?.action==='prepend','audit prepend');
   handle.setItems([{id:'three',title:'Replaced'}]);check(handle.state().items.length===1&&node.textContent.includes('Replaced')&&events.at(-1)?.action==='setItems','audit replace');
   handle.setItems([]);check(node.children.length===0,'audit empty');
  }
  check(events.length>0&&events.every(event=>event.id===node.id),name+' bubbled state events');checkListeners();
  const button=node.querySelector('button'),field=node.querySelector('input'),state=JSON.stringify(handle.state()),count=events.length;
  check(api.destroy('#'+node.id)===true,name+' selector destroy');check([...listeners.values()].every(set=>set.size===0),name+' listeners cleaned');
  button?.click();if(field){field.value='after-destroy';field.dispatchEvent(new Event('input',{bubbles:true}));}
  const retiresHandle = ['auditTimeline','dashboardStats','navigationBuilder','commentThread','approvalFlow'].includes(name) && JquanUIComponents[name].version!=='1.0.1';
  const retiredState = retiresHandle ? handle.state()===null : JSON.stringify(handle.state())===state;
  check(retiredState&&events.length===count,name+' destroyed controls inert');check(api.destroy(node)===false,name+' missing instance');
  const again=api.mount(node,options);check(again&&again!==handle,name+' remount');again.destroy();check([...listeners.values()].every(set=>set.size===0),name+' remount cleanup');
  const cross=api.mount(foreign,options);check(!!cross,name+' cross-document');cross.destroy();
 } finally {document.body.removeEventListener(eventName,onChange);api.destroy(node);node.remove();}
});
