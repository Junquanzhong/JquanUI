async ({name,api,node,foreign,check,expectLifecycleFix}) => {
 const test=(value,message)=>check(value,name+' '+message);
 const rejects=(target,syntax=false)=>{let error;try{api.mount(target);}catch(e){error=e;}test(!!error&&(syntax?error.name==='SyntaxError':error.message.includes(name==='select'?'Only native':'Container not found')),'target rejected '+String(target));};
 for(const target of [null,undefined,document,document.createTextNode('x'),document.createDocumentFragment(),{nodeType:1},foreign,'#absent-control'])rejects(target);
 rejects('[',true);rejects('',true);
 const source=name==='select'?document.createElement('select'):node;
 if(name==='select'){source.id='resolver-select';source.innerHTML='<option value="a">Alpha</option><option value="b">Beta</option><option value="c">Gamma</option>';node.append(source);rejects(node);const other=foreign.ownerDocument.createElement('select');foreign.append(other);rejects(other);}
 const nativeAdd=EventTarget.prototype.addEventListener,nativeRemove=EventTarget.prototype.removeEventListener;
 const owned=new Map();
 EventTarget.prototype.addEventListener=function(type,fn,options){const key=type+':'+!!(typeof options==='boolean'?options:options?.capture);if(!owned.has(this))owned.set(this,new Map());const map=owned.get(this);if(!map.has(key))map.set(key,new Set());map.get(key).add(fn);return nativeAdd.call(this,type,fn,options);};
 EventTarget.prototype.removeEventListener=function(type,fn,options){const key=type+':'+!!(typeof options==='boolean'?options:options?.capture);owned.get(this)?.get(key)?.delete(fn);return nativeRemove.call(this,type,fn,options);};
 const active=()=>[...owned.values()].reduce((n,map)=>n+[...map.values()].reduce((m,set)=>m+set.size,0),0);
 try{
  if(name==='select'){
   const events=[];nativeAdd.call(source,'jquan:select:change',e=>events.push(e.detail));
   const h=api.mount(source.id,{multiple:true,closeOnSelect:false,maxSelections:2});
   test(h===api.mount('#'+source.id)&&h===api.get(source),'stable handle/raw id');
   test(source.hidden&&h.element()===source&&h.control().getAttribute('role')==='combobox','source and ARIA');
   test(h.select('b')&&h.values().join(',')==='a,b','select');test(!h.select('c'),'selection maximum');
   test(h.deselect('a')&&h.value().join(',')==='b','deselect');
   const values=h.values();values.push('external');test(!h.values().includes('external'),'detached values');
   const before=events.length;test(h.setValue(['c'],false)&&events.length===before&&source.value==='c','silent source sync');
   test(h.search('Beta')!==false&&h.state().filteredCount===1,'local search');
   test(h.open()&&h.state().open&&h.control().getAttribute('aria-expanded')==='true','overlay open');
   test(h.close()&&!h.state().open,'overlay close');test(h.toggle()&&h.state().open,'toggle');h.close();
   test(h.setDisabled(true)&&source.disabled&&!h.open(),'disabled');test(h.setDisabled(false),'enable');
   test(h.setSearchable(false)&&!h.state().searchable,'searchable setter');test(h.setClearable(false)&&!h.state().clearable,'clearable setter');
   test(!h.setDisabled('true'),'setter validation');
   test(h.update({multiple:false,searchable:true,clearable:true})===h&&h.value()==='c','update single');
   test(h.clear()&&h.value()===''&&events.length>before,'clear event');
   const button=h.control();test(api.destroy(source.id)&&!source.hidden&&!button.isConnected,'destroy and native restoration');
   test(h.state()===null&&h.control()===null&&!h.open(),'retired handle');test(api.get(source)===null&&!api.destroy(source),'absent');
   test(active()===0,'owned listeners released');
   const replacement=api.mount(source);test(replacement!==h&&!h.destroy()&&api.get(source)===replacement,'same-id isolation');replacement.destroy();
  }else{
   const changes=[];let h=api.mount(source.id,{total:126,page:99,pageSize:10,onChange:e=>changes.push(e)});
   test(h.state().page===13&&h.state().pageCount===13,'page clamp/raw id');test(api.get('#'+source.id).id===h.id,'selector get');
   const state=h.state();state.page=100;test(h.state().page===13,'top-level state copy');
   test(source.querySelector('[aria-current="page"]').dataset.page==='13','active page');test(!!source.querySelector('.jq-pagination-ellipsis'),'ellipsis');
   source.querySelector('[data-action="prev"]').click();test(h.state().page===12&&changes.at(-1).reason==='prev','previous click');
   source.querySelector('[data-action="next"]').click();test(h.state().page===13&&changes.at(-1).reason==='next','next click');
   source.querySelector('[data-page="1"]').click();test(h.state().page===1&&changes.at(-1).reason==='page','page click');
   let select=source.querySelector('select'),input=source.querySelector('input');
   const s=JquanUIComponents.selectApi.get(select),n=JquanUIComponents.numberInputApi.get(input);
   test(!!s&&!!n,'optional children enhanced');
   select.value='20';select.dispatchEvent(new Event('change',{bubbles:true}));
   test(h.state().pageSize===20&&h.state().page===1&&changes.at(-1).reason==='pageSize','sizer change');
   test(s.state()===null&&JquanUIComponents.numberInputApi.get(input)===null,'render retires children');
   input=source.querySelector('input');input.value='4';input.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));test(h.state().page===4&&changes.at(-1).reason==='jump','jumper Enter');
   input=source.querySelector('input');input.value='99';input.dispatchEvent(new Event('change',{bubbles:true}));test(h.state().page===7,'jumper clamp');
   api.updatePage(source.id,{page:2,pageSize:5,total:31});test(h.state().page===2&&h.state().pageCount===7&&changes.at(-1).reason==='data','Data result');
   test(api.updatePage(source.id,null)===null,'invalid Data result');
   h.update({disabled:true});const before=changes.length;source.querySelector('[data-action="next"]').click();test(h.state().page===2&&changes.length===before,'disabled click');
   h.update({total:0,page:9,disabled:false,simple:true});test(h.state().page===1&&h.state().pageCount===1&&!source.querySelector('[data-page]'),'empty simple');
   h.update({total:50,simple:false});
   const finalSelect=source.querySelector('select'),finalInput=source.querySelector('input'),child=JquanUIComponents.selectApi.get(finalSelect);
   child.open();test(child.state().open,'child overlay opened');
   test(h.destroy()&&!source.hasChildNodes()&&source.onclick===null&&api.get(source)===null,'destroy parent');
   const retiredChildren=child.state()===null&&JquanUIComponents.numberInputApi.get(finalInput)===null;
   const releasedListeners=active()===0;
   // Explicit baseline cleanup prevents its known leak from contaminating later observations.
   JquanUIComponents.selectApi.destroy(finalSelect);JquanUIComponents.numberInputApi.destroy(finalInput);
   const replacement=api.mount(source,{total:30,page:2,showSizer:false,showJumper:false});
   const retiredState=h.state()===null,retiredUpdate=h.update({page:3})===null;
   const retiredDestroy=h.destroy()===false&&api.get(source)!==null&&source.hasChildNodes();
   replacement.destroy();
   h=api.mount(source,{total:99,page:4,showSizer:false,showJumper:false});
   const reset=api.mount(source,{showSizer:false,showJumper:false});test(reset.state().total===0&&reset.state().page===1,'repeat mount resets options');reset.destroy();
   // Closing an open child invokes user code synchronously; a replacement must survive.
   h=api.mount(source,{total:70});const reentrantSource=source.querySelector('select'),reentrantInput=source.querySelector('input'),reentrantChild=JquanUIComponents.selectApi.get(reentrantSource);
   let next;reentrantChild.update({onClose:()=>{next=api.mount(source,{total:80,page:3,showSizer:false,showJumper:false});}});reentrantChild.open();h.destroy();
   const replacementSurvives=!!next&&api.get(source)!==null&&source.hasChildNodes()&&next.state()?.total===80;
   if(next)next.destroy();
   if(!expectLifecycleFix){reentrantChild.update({onClose:null});reentrantChild.destroy();JquanUIComponents.numberInputApi.destroy(reentrantInput);}
   const flags={retiredChildren,releasedListeners,retiredState,retiredUpdate,retiredDestroy,replacementSurvives};
   window.paginationResolverProbe=flags;
   for(const [key,value]of Object.entries(flags))test(value===expectLifecycleFix,'lifecycle '+key+'='+value);
   test(active()===0,'all owned listeners released after cleanup');
   test(!api.destroy(source)&&api.update(source.id,{page:2})===null,'missing operations');
   test(source.hasAttribute('jq-pagination'),'declarative marker retained');
  }
 }finally{EventTarget.prototype.addEventListener=nativeAdd;EventTarget.prototype.removeEventListener=nativeRemove;}
 node.remove();
};
