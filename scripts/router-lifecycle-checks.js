async ({api,shellApi,check,expectFix}) => {
 const pause=()=>new Promise(resolve=>setTimeout(resolve,0)),settle=async()=>{await pause();await pause();};
 const deferred=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b;});return {promise,resolve,reject};};
 const flags={},originalURL=location.href,originalTitle=document.title;let seed=0;
 const nativeAdd=window.addEventListener.bind(window),nativeRemove=window.removeEventListener.bind(window),listeners=new Map();
 window.addEventListener=(type,fn,options)=>{if(!listeners.has(type))listeners.set(type,new Set());listeners.get(type).add(fn);return nativeAdd(type,fn,options);};
 window.removeEventListener=(type,fn,options)=>{listeners.get(type)?.delete(fn);return nativeRemove(type,fn,options);};
 const active=()=>[...listeners.values()].reduce((n,set)=>n+set.size,0);
 const create=options=>{const root=document.createElement('section');root.id='lifecycle-root-'+(++seed);document.body.append(root);const h=api.create({id:'lifecycle-'+seed,root,mode:'history',routes:[{path:'/base',component:'BASE'},...(options?.routes||[])],...options});return {root,h};};
 try{
  {
   const gate=deferred(),after=[];let disposed=0,settled=false;
   const {root,h}=create({routes:[{path:'/base',component:'BASE'},{path:'/slow',title:'STALE TITLE',component:()=>gate.promise},{path:'/fast',title:'FAST TITLE',component:'FAST'}],afterEach:to=>after.push(to.path)});
   await h.replace('/base');const pending=h.replace('/slow').then(result=>{settled=true;return result;});await settle();await h.replace('/fast');await settle();flags.cancelSettlesPromptly=settled;
   gate.resolve({content:'SLOW',destroy:()=>disposed++});const result=await pending;await settle();
   flags.latestResultWins=root.textContent==='FAST'&&h.current().path==='/fast'&&document.title==='FAST TITLE'&&!after.includes('/slow');
   flags.staleViewReleased=disposed===1;flags.cancelledReturnsNull=result===null;
   check(h.resolve('/fast').path==='/fast','resolve remains synchronous');check(Array.isArray(h.routes()),'routes array');h.destroy();root.remove();
  }
  {
   const gate=deferred();let slowCalls=0;
   const {root,h}=create({routes:[{path:'/base',component:'BASE'},{path:'/slow',component:()=>{slowCalls++;return 'SLOW';}},{path:'/fast',component:'FAST'}],beforeEach:to=>to.path==='/slow'?gate.promise:true});
   await h.replace('/base');const pending=h.replace('/slow');await settle();await h.replace('/fast');gate.resolve(true);await pending;
   flags.staleGuardIgnored=slowCalls===0&&root.textContent==='FAST';h.destroy();root.remove();
  }
  {
   const gate=deferred();let disposed=0,after=0;
   const {root,h}=create({routes:[{path:'/base',component:'BASE'},{path:'/slow',component:()=>gate.promise}],afterEach:()=>after++});
   await h.replace('/base');const pending=h.replace('/slow');await settle();h.destroy();const before=after;root.textContent='EXTERNAL';
   gate.resolve({content:'LATE',destroy:()=>disposed++});const result=await pending;
   flags.destroyCancelsPending=result===null&&root.textContent==='EXTERNAL'&&after===before&&disposed===1;
   root.remove();
  }
  {
   let disposed=0;const {root,h}=create({routes:[{path:'/base',component:'BASE'},{path:'/temp',component:()=>({content:'TEMP',destroy:()=>disposed++})},{path:'/next',component:'NEXT'}]});
   await h.replace('/temp');await h.replace('/next');flags.transientReleasedOnLeave=disposed===1;
   await h.replace('/temp');const marker=document.createElement('aside');marker.textContent='EXTERNAL';root.append(marker);h.destroy();
   flags.ownedViewsRemoved=disposed===2&&root.childNodes.length===1&&root.firstChild===marker;root.remove();
  }
  {
   const {root,h}=create({routes:[{path:'/base',component:'BASE'},{path:'/evil',component:'EVIL'}]});await h.replace('/base');const id=h.id;
   flags.stableHandle=api.get(id)===h;h.destroy();const fresh=api.create({id,root,mode:'history',routes:[{path:'/base',component:'NEW'}]});await fresh.replace('/base');
   flags.retiredReads=h.current()===null&&h.routes().length===0&&h.resolve('/evil')===null;
   const before=location.href,result=await h.replace('/evil');flags.retiredWrites=result===null&&location.href===before&&root.textContent==='NEW'&&h.clearCache()===false;
   flags.retiredDestroy=h.destroy()===false&&api.get(id)!==null;fresh.destroy();root.remove();
  }
  {
   let first=0,second=0,throwCleanup=true;
   const {root,h}=create({routes:[{path:'/base',component:'BASE'},{path:'/a',meta:{keepAlive:true},component:()=>({content:'A',destroy:()=>{first++;if(throwCleanup)throw Error('cleanup fixture');}})},{path:'/b',meta:{keepAlive:true},component:()=>({content:'B',destroy:()=>second++})}]});
   await h.replace('/a');await h.replace('/b');let error;try{h.destroy();}catch(e){error=e;}
   flags.teardownSurvivesError=!!error&&api.get(h.id)===null&&first===1&&second===1;
   throwCleanup=false;if(api.get(h.id))h.destroy();root.remove();
  }
  {
   let disposed=0;const {root,h}=create({routes:[{path:'/cache',meta:{keepAlive:true},component:()=>({content:'OLD',destroy:()=>disposed++})}]});await h.replace('/cache');
   const fresh=api.create({id:h.id,root,mode:'history',routes:[{path:'/new',component:'NEW'}]});await fresh.replace('/new');
   flags.duplicateCreateRetiresOwner=disposed===1&&h.current()===null&&active()===1&&root.textContent==='NEW';h.destroy();fresh.destroy();root.remove();
  }
  {
   let next,builds=0,reentered=false;const {root,h}=create({routes:[{path:'/cache',meta:{keepAlive:true},component:()=>({content:'CACHE'+(++builds),destroy:()=>{if(!reentered){reentered=true;next=h.replace('/cache');}}})}]});
   await h.replace('/cache');check(h.clearCache('/cache')===true,'clear selected cache result');if(next)await next;
   flags.clearCallbackReentry=builds===2&&root.textContent==='CACHE2';h.destroy();root.remove();
  }
  {
   let builds=0;const {root,h}=create({routes:[{path:'/base',component:'BASE'},{path:'/victim',component:()=>{builds++;return 'VICTIM';}}],loading:(busy,to)=>{if(busy&&to.path==='/victim')h.destroy();}});
   await h.replace('/base');const result=await h.replace('/victim');flags.loadingReentryStopsRender=result===null&&builds===0&&!root.hasChildNodes();h.destroy();root.remove();
  }
  {
   const loading=[];const {root,h}=create({routes:[{path:'/base',component:'BASE'},{path:'/fail',component:async()=>{throw Error('view fixture');}}],loading:value=>loading.push(value)});
   await h.replace('/base');loading.length=0;let error;try{await h.replace('/fail');}catch(e){error=e;}
   check(error?.message==='view fixture','active loader error rejects');flags.loadingBalanced=loading.join(',')==='true,false';h.destroy();root.remove();
  }
  {
   const gate=deferred();const {root,h}=create({routes:[{path:'/base',component:'BASE'},{path:'/slow',component:()=>gate.promise},{path:'/fast',component:'FAST'}]});
   await h.replace('/base');const pending=h.replace('/slow').then(value=>({value}),error=>({error}));await settle();await h.replace('/fast');gate.reject(Error('stale view fixture'));const result=await pending;
   flags.staleRejectionIgnored=result.value===null&&!result.error&&root.textContent==='FAST';h.destroy();root.remove();
  }
  {
   const gate=deferred();let disposed=0;const {root,h}=create({routes:[{path:'/base',component:'BASE'},{path:'/cache',meta:{keepAlive:true},component:()=>gate.promise}]});
   await h.replace('/base');const pending=h.replace('/cache');await settle();check(h.clearCache()===true,'clear all result');gate.resolve({content:'CACHE',destroy:()=>disposed++});await pending;
   flags.clearInvalidatesPending=disposed===1&&!root.textContent.includes('CACHE');h.destroy();root.remove();
  }
  {
   let winner;const {root,h}=create({routes:[{path:'/base',component:'BASE'},{path:'/temp',component:()=>({content:'TEMP',destroy:()=>{winner=h.replace('/winner');}})},{path:'/next',component:'NEXT'},{path:'/winner',component:'WINNER'}]});
   await h.replace('/temp');const result=await h.replace('/next');if(winner)await winner;
   flags.teardownNavigationWins=result===null&&root.textContent==='WINNER'&&h.current().path==='/winner';h.destroy();root.remove();
  }
  {
   let replacement;const {root,h}=create({routes:[{path:'/base',component:'BASE'},{path:'/cache',meta:{keepAlive:true},component:()=>({content:'CACHE',destroy:()=>{replacement=api.create({id:h.id,root,mode:'history',routes:[{path:'/new',component:'NEW'}]});}})}]});
   await h.replace('/cache');h.destroy();check(!!replacement,'reentrant replacement created');await replacement.replace('/new');
   flags.teardownReplacementSurvives=api.get(h.id)!==null&&root.textContent==='NEW';replacement.destroy();root.remove();
  }
  {
   const {root,h}=create({routes:[{path:'/base',component:'BASE'}]});await h.replace('/base');let builds=0,after=0;
   h.destroy();const hash=api.create({root,mode:'hash',routes:[{path:'/hash',component:()=>{builds++;return 'HASH';}},{path:'/users/:id',component:'User'}],afterEach:()=>after++});await settle();builds=0;after=0;await hash.push('/hash');await new Promise(resolve=>setTimeout(resolve,30));
   flags.hashPushRunsOnce=builds===1&&after===1;let browserErrors=0;const onError=()=>browserErrors++;nativeAdd('error',onError);location.hash='/users/%ZZ';await new Promise(resolve=>setTimeout(resolve,30));nativeRemove('error',onError);check(browserErrors===0,'location listener contains malformed URI errors');
   hash.destroy();root.remove();history.replaceState({},'',originalURL);
  }
  {
   const gate=deferred();let calls=0;const root=document.createElement('section');document.body.append(root);
   const shell=shellApi.mount(root,{router:{mode:'history',routes:[{path:'/slow',component:()=>gate.promise}],afterEach:()=>calls++}});
   const pending=shell.router().replace('/slow');await settle();shell.destroy();const before=calls;root.textContent='EXTERNAL';gate.resolve('LATE');await pending;
   flags.shellDisposalIsolated=root.textContent==='EXTERNAL'&&calls===before;root.remove();
  }
  if(expectFix){
   const {root,h}=create({cacheLimit:-2,routes:[{path:'/a',meta:{keepAlive:true},component:'A'},{path:'/b',meta:{keepAlive:true},component:'B'}]});await h.replace('/a');await h.replace('/b');check(root.querySelectorAll('[data-route-cache-key]').length===1,'invalid cache limit normalized');h.destroy();root.remove();
   const {root:other,h:router}=create({routes:[{path:'/base',component:'BASE'},{path:'/loop',redirect:'/loop'}]});let error;try{await router.replace('/loop');}catch(e){error=e;}check(error instanceof RangeError,'redirect cycle bounded');router.destroy();other.remove();
  }
  for(const [key,value]of Object.entries(flags))check(value===expectFix,key+'='+value);
  check(active()===0,'all window listeners released');check(!window.JquanUIComponents.reviewModeApi,'Review stays on demand');
  return flags;
 }finally{window.addEventListener=nativeAdd;window.removeEventListener=nativeRemove;history.replaceState({},'',originalURL);document.title=originalTitle;}
};
