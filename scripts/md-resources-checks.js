async ({api,code,phase,check,expectFix})=>{
 const flags={},nodes=[],handles=[],tick=()=>new Promise(r=>setTimeout(r,0));
 const test=(name,value)=>{flags[name]=!!value;check(flags[name]===expectFix,name);};
 const node=()=>{const n=document.createElement('article');document.body.append(n);nodes.push(n);return n;};
 const mount=async options=>{const n=node(),h=await api.mount(n,{autoRender:false,highlight:false,mermaid:false,math:false,...options});handles.push(h);return h;};
 const pre=()=>{const p=document.createElement('pre');p.innerHTML='<code data-language="javascript" class="language-javascript">const value = 1;</code>';document.body.append(p);nodes.push(p);return p;};
 const fail=async name=>{await fetch('/control?name='+name+'&count=1');};
 try{
  if(['marked','purifier'].includes(phase)){
   await fail(phase);check(await api.parse('# First').then(()=>false,()=>true),'initial required dependency fails');
   test(phase+'Retry',await api.parse('# Retry').then(r=>r.html.includes('Retry'),()=>false));
  }else if(['mermaid','math'].includes(phase)){
   await fail(phase);const h=await mount({[phase]:true});const source=phase==='mermaid'?'MERMAID':'$$x$$';await h.render({source});await h.render({source});
   test(phase+'Retry',!!h.element().querySelector(phase==='mermaid'?'[data-mermaid-ready]':'[data-math-ready]'));
  }else if(['core','language'].includes(phase)){
   await fail(phase);const first=pre();handles.push(await code.mount(first.querySelector('code'),{autoDetect:false}));
   const second=pre();handles.push(await code.mount(second.querySelector('code'),{autoDetect:false}));
   test(phase+'Retry',(window.__highlights||0)>0);
  }else if(phase==='mermaidInit'){
   window.__failMermaidInit=true;const h=await mount({mermaid:true});await h.render({source:'MERMAID'});await h.render({source:'MERMAID'});test('mermaidInitializationRetries',window.__mermaidInits===2);
  }else if(phase==='mathConfig'){
   window.MathJax={tex:{inlineMath:[['$','$']]}};const h=await mount({math:true}),work=h.render({source:'$$x$$'});
   const done=await Promise.race([work.then(()=>true),new Promise(r=>setTimeout(()=>r(false),100))]);test('configuredMathInitializes',done&&!!h.element().querySelector('[data-math-ready]'));h.destroy();await work;
  }else if(phase==='mathCleanup'){
   const h=await mount({math:true});await h.render({source:'$$x$$'});check(!!h.element().querySelector('[data-math-ready]'),'math runs');h.destroy();test('mathReleased',(window.__mathClears||0)>0);
  }else{
   const integrated=await mount({highlight:true});await integrated.render({source:'CODE'});test('realCodeBlockIntegration',!!integrated.element().querySelector('[jq-code-rendered]'));integrated.destroy();
   // Adapt only the missing legacy method so both versions exercise real child lifetimes.
   const originalRender=code.render;code.render=(...args)=>code.mount(...args);
   try{
    const h=await mount({highlight:true});await h.render({source:'CODE'});const oldPre=h.element().querySelector('pre');check(!!code.getState(oldPre),'actual child mounted');
    await h.render({source:'# Replaced'});test('replacementReleasesChild',code.getState(oldPre)===null);
    await h.render({source:'CODE'});const ownedPre=h.element().querySelector('pre'),independent=pre(),independentHandle=await code.mount(independent.querySelector('code'));handles.push(independentHandle);
    h.destroy();test('destroyReleasesChild',code.getState(ownedPre)===null);check(independentHandle.state()!==null,'unrelated code remains live');
    const originalMount=code.mount;let enter,resolve;const entered=new Promise(r=>enter=r),gate=new Promise(r=>resolve=r);
    code.mount=async(...args)=>{enter();await gate;return originalMount(...args);};
    try{const late=await mount({highlight:true}),work=late.render({source:'CODE'});await entered;const latePre=late.element().querySelector('pre');late.destroy();resolve();await work;await tick();await tick();test('lateChildReleased',code.getState(latePre)===null);}finally{code.mount=originalMount;}
   }finally{if(originalRender)code.render=originalRender;else delete code.render;}
   const old=pre(),newer=pre();old.id='same-code';newer.id='same-code';const a=await code.mount(old),b=await code.mount(newer);handles.push(a,b);
   test('codeHandleIdentity',a.destroy()===false&&b.state()!==null);
   const copyPre=pre(),copy=await code.mount(copyPre);handles.push(copy);let writes=0;const saved=navigator.clipboard.writeText;navigator.clipboard.writeText=async()=>{writes++;};
   try{copy.destroy();copyPre.querySelector('[jq-code-copy]').click();await tick();test('copyListenerReleased',writes===0);}finally{navigator.clipboard.writeText=saved;}
   if(expectFix){
    const auto=await mount({highlight:true});JquanUI.use(JquanUIComponents.codeBlock);await auto.render({source:'CODE'});await new Promise(r=>setTimeout(r,30));check(!!code.getState(auto.element().querySelector('pre')),'automatic enhancement preserves owned child');auto.destroy();
    const declarative=pre();JquanUI.enhance(declarative);await new Promise(r=>setTimeout(r,40));check(!!code.getState(declarative),'declarative code tracks persistent host');declarative.remove();await new Promise(r=>setTimeout(r,20));check(code.getState(declarative)===null,'declarative host removal releases child');
    const removedWhileMounting=pre();JquanUI.enhance(removedWhileMounting);removedWhileMounting.remove();await new Promise(r=>setTimeout(r,30));check(code.getState(removedWhileMounting)===null,'host removed during automatic mount retires late handle');
    const simultaneous=pre();const [first,second]=await Promise.all([code.mount(simultaneous),code.mount(simultaneous)]);handles.push(first,second);check(first===second&&simultaneous.querySelectorAll('[jq-code-shell]').length===1,'concurrent CodeBlock mounts share work');
    const retiring=pre();const retired=await code.mount(retiring,{onRender(){code.destroy(retiring);}});check(retired===null,'onRender retirement returns null');
    const pendingCopyPre=pre(),pendingCopy=await code.mount(pendingCopyPre);handles.push(pendingCopy);const button=pendingCopyPre.querySelector('[jq-code-copy]'),before=button.innerHTML;let finish;const native=navigator.clipboard.writeText;navigator.clipboard.writeText=()=>new Promise(r=>finish=r);
    try{button.click();pendingCopy.destroy();finish();await tick();check(button.innerHTML===before,'late clipboard response cannot change retired button');}finally{navigator.clipboard.writeText=native;}
   }
  }
  return flags;
 }finally{for(const h of handles)h?.destroy();for(const n of nodes){api.get(n)?.destroy();n.remove();}}
}
