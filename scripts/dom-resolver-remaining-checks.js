async ({name,api,node,foreign,check}) => {
 const test=(value,message)=>check(value,name+' '+message);
 const options=name==='mdViewer'?{autoRender:false,mermaid:false,highlight:false}:name==='upload'?{autoUpload:false,preview:false}:name==='crud'?{table:{columns:[{key:'name',title:'Name'}],pagination:null},request:{list:async()=>[{id:1,name:'Alpha'}]}}:name==='table'?{columns:[{key:'name',title:'Name',sortable:true}],data:[{id:1,name:'Alpha'},{id:2,name:'Beta'}],selectable:true}:{};
 for(const target of [null,undefined,document,document.createTextNode('x'),document.createDocumentFragment(),{nodeType:1},foreign,'#absent-remaining','[','']){
  let error;try{await api.mount(target,options);}catch(e){error=e;}
  test(!!error,'invalid target rejected');
  test(error.name===((target==='['||(target===''&&name!=='dateTimePicker'))?'SyntaxError':'Error'),'error type preserved');
 }
 const source=name==='dateTimePicker'?document.createElement('input'):node;
 if(name==='dateTimePicker'){
  source.id='remaining-date';source.type='date';source.value='2026-11-19';node.append(source);
  let error;try{api.mount(node);}catch(e){error=e;}test(error?.message.includes('Only input'),'source type restriction');
 }
 const handle=await api.mount(source.id,options);
 test(!!handle&&handle.id===source.id,'raw id fallback');test(api.get('#'+source.id)?.id===handle.id,'CSS get');test(api.get(source)?.id===handle.id,'element get');
 if(name==='mdViewer'){
  test(handle.element()===source&&handle.html()===''&&handle.markdown()==='','deferred mount without external parser');
  const update=handle.update({source:'# Later',toc:true,tocSelector:node.id});test(update.options().source==='# Later'&&update.options().toc,'configuration update');
  const copy=handle.options();copy.source='external';test(handle.options().source==='# Later','options snapshot');test(handle.toc().length===0,'deferred TOC');
 }else if(name==='table'){
  test(source.querySelectorAll('tbody tr').length===2,'local rows');
  handle.setFilter('name','Alpha');test(source.querySelectorAll('tbody tr').length===1&&source.textContent.includes('Alpha'),'filter');
  handle.setFilter('name','');const box=source.querySelector('[data-role="row-select"]');box.checked=true;box.dispatchEvent(new Event('change'));
  test(handle.selectedRows().length===1,'row selection');handle.clearSelection();test(handle.selectedRows().length===0,'selection clear');
  const sort=source.querySelector('[data-sort-key]');test(!!sort,'sort control');sort.click();test(handle.state().sort.key==='name','native sort');
  handle.update({data:[{id:3,name:'Gamma'}]});test(source.textContent.includes('Gamma')&&!source.textContent.includes('Alpha'),'data update');await handle.reload();test(source.querySelectorAll('tbody tr').length===1,'reload');
 }else if(name==='upload'){
  await handle.add([new File(['sample'],'sample.txt',{type:'text/plain'})]);test(handle.files().length===1&&handle.files()[0].file.name==='sample.txt','local queue');
  const copy=handle.files();copy.pop();test(handle.files().length===1,'queue array detached');
  handle.update({disabled:true});test(source.querySelector('[data-action="pick"]').disabled&&source.querySelector('[data-role="dropzone"]').getAttribute('aria-disabled')==='true','disabled toolbar/dropzone update');
  test(handle.remove(handle.files()[0].id)&&handle.files().length===0,'remove queued file');
  await handle.add(new File(['other'],'other.txt'));test(handle.clear()&&handle.files().length===0,'clear queue');
 }else if(name==='crud'){
  test(!!handle.table()&&source.textContent.includes('Alpha'),'real Table composition/local request');
  await handle.reload();test(source.textContent.includes('Alpha'),'list reload');test(handle.selectedRows().length===0,'selection delegation');
 }else{
  const wrap=source.nextElementSibling,events=[];source.addEventListener('jquan:date-time-picker:change',e=>events.push(e.detail.value));
  test(source.hidden&&wrap.matches('[jq-dtp-wrap]'),'enhanced input');test(handle.value()==='2026-11-19'&&handle.state().mode==='date','initial date');
  wrap.querySelector('[jq-dtp-trigger]').click();test(handle.state().open,'native open');
  wrap.querySelector('[jq-dtp-day][data-date="2026-11-20"]').click();test(handle.value()==='2026-11-20'&&!handle.state().open&&events.at(-1)==='2026-11-20','native date commit');
  test(handle.setValue('2026-11-21')&&handle.value()==='2026-11-21','public setValue');
  handle.open();document.body.dispatchEvent(new Event('pointerdown',{bubbles:true}));test(!handle.state().open,'outside close');
  test(handle.clear()&&handle.value()==='','clear');
 }
 test(api.destroy('#'+source.id),'destroy by selector');test(api.get(source)===null,'registry removed');test(!api.destroy(source),'missing instance');
 if(name==='mdViewer')test(!source.hasAttribute('data-md-rendered'),'deferred view stays unrendered');
 else if(name==='dateTimePicker')test(!source.hidden&&!source.nextElementSibling?.matches('[jq-dtp-wrap]'),'source restored');
 else test(!source.hasChildNodes(),'owned view emptied');
 const again=await api.mount(source,options);test(!!again&&again!==handle,'remount');again.destroy();
 node.remove();
}
