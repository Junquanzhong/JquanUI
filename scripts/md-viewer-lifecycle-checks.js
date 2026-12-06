async ({api,check,expectFix}) => {
 const flags={},test=(name,v)=>{flags[name]=!!v;check(flags[name]===expectFix,name);},delay=ms=>new Promise(r=>setTimeout(r,ms));
 const tasks=[],nodes=[],originalFetch=window.fetch,NativeObserver=window.MutationObserver,observers=new Set();let seq=0;
 const deferred=()=>{let resolve,reject;const promise=new Promise((r,j)=>{resolve=r;reject=j;});const task={promise,resolve,reject};tasks.push(task);return task;};
 const requests=new Map();window.fetch=(url,options={})=>{const task=requests.get(String(url));if(!task)return originalFetch(url,options);task.signal=options.signal;return task.promise;};
 window.MutationObserver=class extends NativeObserver{observe(...args){observers.add(this);return super.observe(...args);}disconnect(){observers.delete(this);return super.disconnect();}};
 const node=(id='md-life-'+(++seq))=>{const n=document.createElement('article');n.id=id;n.textContent='Initial';document.body.append(n);nodes.push(n);return n;};
 const options={autoRender:false,highlight:false,mermaid:false,math:false};
 const mount=(n,o={})=>api.mount(n,{...options,...o});
 const response=text=>({ok:true,text:async()=>text});
 const load=(name)=>{const task=deferred();requests.set(name,task);return task;};
 const settled=p=>Promise.race([p.then(()=>true,()=>true),delay(35).then(()=>false)]);
 try{
  const n=node(),old=await mount(n);test('stableHandle',api.get(n)===old);
  old.destroy();const live=await mount(n,{source:'# Live'});const updated=old.update({source:'# Stale'});
  test('retiredUpdate',updated===null&&live.options().source==='# Live');
  const staleResult=await old.render({source:'# Stale'});test('retiredRender',staleResult===null&&!n.textContent.includes('Stale'));
  test('retiredDestroy',old.destroy()===false&&api.get(n)!==null);api.destroy(n);
  const a=node('duplicate-md'),first=await mount(a),b=node('duplicate-md'),second=await mount(b);
  test('elementIdentity',api.get(a)===null);test('duplicateRetiresHandle',first.destroy()===false&&api.get(b)!==null);api.destroy(b);
  const e=node(),callbacks=[];const h=await mount(e,{onRender:r=>callbacks.push(r.markdown)});const slow=load('/controlled-old');
  const earlier=h.render({src:'/controlled-old'});await delay(0);await h.render({source:'# Latest'});
  test('supersededSettles',await settled(earlier));test('sourceFetchAborted',slow.signal?.aborted===true);
  slow.resolve(response('# Old'));await earlier;test('latestRenderWins',e.textContent.includes('Latest')&&!e.textContent.includes('Old')&&h.markdown()==='# Latest');test('staleCallbackSuppressed',callbacks.length===1&&callbacks[0]==='# Latest');h.destroy();
  const d=node(),late=load('/destroy-source');let renders=0,errors=0;const disposed=await mount(d,{onRender:()=>renders++,onError:()=>errors++});const pending=disposed.render({src:'/destroy-source'});await delay(0);disposed.destroy();
  test('destroySettles',await settled(pending));test('destroyAbortsFetch',late.signal?.aborted===true);test('destroyLoadingCleanup',!d.classList.contains('is-loading'));late.resolve(response('# Retired'));await pending;test('destroyStopsRender',d.textContent==='Initial'&&renders===0);
  const failure=node(),bad=load('/late-error');const er=await mount(failure,{onError:()=>errors++});const failing=er.render({src:'/late-error'}).catch(()=>null);await delay(0);er.destroy();bad.reject(Error('late source failure'));await failing;test('staleErrorSuppressed',errors===0&&!failure.classList.contains('is-error'));
  const m=node(),mountSource=load('/mount-source');const mounting=mount(m,{autoRender:true,autoObserve:true,src:'/mount-source'});await delay(0);api.destroy(m);mountSource.resolve(response('# Late mount'));const mounted=await mounting;
  test('retiredMountNull',mounted===null);test('noLateObserver',observers.size===0);for(const observer of [...observers])observer.disconnect();
  const up=node(),configured=await mount(up),oldSource=load('/update-source');const outdated=configured.render({src:'/update-source'});await delay(0);configured.update({source:'# Configured'});oldSource.resolve(response('# Unwanted'));const updateResult=await outdated;
  test('updateInvalidatesTask',updateResult===null&&up.textContent==='Initial'&&configured.options().source==='# Configured');configured.destroy();
  const toc=node(),article=node(),stage=deferred();let enter;const entered=new Promise(r=>enter=r),seen=[];const savedCode=JquanUIComponents.codeBlockApi;
  JquanUIComponents.codeBlockApi={render:async target=>{enter();await stage.promise;target.dataset.enhanced='true';}};
  const enhanced=await mount(article,{highlight:true,toc:true,tocSelector:'#'+toc.id,onRender:r=>seen.push(r.markdown)});const oldStage=enhanced.render({source:'# First\nCODE'});await entered;await enhanced.render({source:'# Second'});stage.resolve();await oldStage;
  test('staleEnhancementTail',seen.length===1&&seen[0]==='# Second'&&toc.textContent==='Second');check(article.textContent.includes('Second')&&!article.querySelector('[data-enhanced]'),'detached old code stays isolated');enhanced.destroy();JquanUIComponents.codeBlockApi=savedCode;
  const callbackNode=node();let reentrant;reentrant=await mount(callbackNode,{onRender:()=>reentrant.destroy()});const retiredReturn=await reentrant.render({source:'# Committed'});test('callbackDestroyReturnsNull',retiredReturn===null);check(callbackNode.textContent.includes('Committed'),'destroy retains committed DOM');
  const observedNode=node();let loops=0,observerHandle;observerHandle=await mount(observedNode,{source:'# Observed',autoObserve:true,onRender:()=>{loops++;if(loops>=4)observerHandle.destroy();}});await observerHandle.render();await delay(50);test('observerNoSelfLoop',loops===1);api.destroy(observedNode);
  const nativeNode=node(),native=await mount(nativeNode);const nativePending=native.render({src:'/slow-source'});await delay(25);native.destroy();test('nativeAbortSettles',await settled(nativePending));await nativePending.catch(()=>null);
  const positive=node(),good=await mount(positive);const returned=await good.render({source:'# Heading'});check(returned?.id===good.id&&good.markdown()==='# Heading'&&good.html().includes('Heading')&&good.toc()[0].text==='Heading','normal parse/state/TOC');const copy=good.toc();copy.pop();check(good.toc().length===1,'TOC array snapshot');good.destroy();check(api.get(positive)===null,'registry cleanup');
  const currentNode=node();let currentErrors=0;const current=await mount(currentNode,{onError:()=>currentErrors++});const currentSource=load('/current-error');const activeError=Error('current source failure');const currentWork=current.render({src:'/current-error'}).then(()=>null,e=>e);await delay(0);currentSource.reject(activeError);
  check(await currentWork===activeError&&currentErrors===1&&currentNode.classList.contains('is-error')&&!currentNode.classList.contains('is-loading'),'current error rejects and notifies once');
  await current.render({source:'# Recovery'});check(!currentNode.classList.contains('is-error')&&currentNode.textContent.includes('Recovery'),'current error can recover');
  await current.render({source:''});check(current.markdown()===''&&currentNode.classList.contains('is-empty'),'explicit empty source bypasses URL');current.destroy();
  let missing=false;try{await api.render(currentNode);}catch(error){missing=error.message.includes('Instance not found');}check(missing,'missing API render still rejects');
  return flags;
 }finally{for(const t of tasks)t.resolve(response(''));for(const n of nodes){api.get(n)?.destroy();n.remove();}for(const o of observers)o.disconnect();window.fetch=originalFetch;window.MutationObserver=NativeObserver;}
}
