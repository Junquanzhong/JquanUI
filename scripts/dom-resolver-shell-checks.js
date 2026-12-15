async ({name,api,node,foreign,check,expectLifecycleFix}) => {
 const test=(value,message)=>check(value,name+' '+message),pause=()=>new Promise(resolve=>setTimeout(resolve,0));
 const until=async predicate=>{for(let i=0;i<100;i++){if(predicate())return;await pause();}throw Error(name+' async state timeout');};
 const title=document.title,url=location.href,permission=JquanUIComponents.permissionApi;
 const nativeAdd=EventTarget.prototype.addEventListener,nativeRemove=EventTarget.prototype.removeEventListener,owned=new Map();
 EventTarget.prototype.addEventListener=function(type,fn,options){const key=type+':'+!!(typeof options==='boolean'?options:options?.capture);if(!owned.has(this))owned.set(this,new Map());const map=owned.get(this);if(!map.has(key))map.set(key,new Set());map.get(key).add(fn);return nativeAdd.call(this,type,fn,options);};
 EventTarget.prototype.removeEventListener=function(type,fn,options){const key=type+':'+!!(typeof options==='boolean'?options:options?.capture);owned.get(this)?.get(key)?.delete(fn);return nativeRemove.call(this,type,fn,options);};
 const active=()=>[...owned.values()].reduce((n,map)=>n+[...map.values()].reduce((m,set)=>m+set.size,0),0);
 try{
  if(name==='router'){
   for(const root of [null,undefined,document,document.createTextNode('x'),document.createDocumentFragment(),{nodeType:1},foreign,'#missing-root','[','']){
    const h=api.create({root,mode:'history',routes:[{path:'/',component:'Home'}]});let error;
    try{await h.replace('/');}catch(e){error=e;}
    test(!!error&&((root==='['||root==='')?error.name==='SyntaxError':error.message.includes('root container not found')),'invalid root');h.destroy();
   }
   let destroyed=0;const loading=[],after=[];
   const routes=[{path:'/',name:'home',title:'Home',component:'<p>Home</p>'},
    {path:'/users/:id',name:'user',component:to=>'<p>User '+to.params.id+'</p>'},
    {path:'/teams/:team/users/:id',name:'team-user',component:'Team'},
    {path:'/literal.v1+file',name:'literal',component:'Literal'},
    {path:'/parent',component:'Parent',children:[{path:'/child',component:'Child'}]},
    {path:'/a',name:'a',meta:{keepAlive:true},component:()=>({content:'<input value="A">',destroy:()=>destroyed++})},
    {path:'/b',name:'b',meta:{keepAlive:true},component:()=>({content:'B',destroy:()=>destroyed++})},
    {path:'/blocked',component:'Blocked'}, {path:'/redirect',redirect:'/'},
    {path:'/permission',meta:{permission:'view'},component:'Allowed'}];
   let h=api.create({id:'resolver-router',root:node.id,mode:'history',routes,cacheLimit:1,
    notFound:{component:'<p>Missing</p>'},beforeEach:to=>to.path!=='/blocked',loading:value=>loading.push(value),afterEach:to=>after.push(to)});
   await h.replace('/');test(api.get(h.id).id===h.id&&api.get('absent')===null,'lookup');
   test(node.textContent==='Home'&&h.current().path==='/'&&document.title==='Home','raw id and first view');
   const target=h.resolve('/users/A%20B?tag=x&tag=y&zero=0');
   const dynamicSegment=target.route?.name==='user',decodedParameter=target.params.id==='A B';
   test(dynamicSegment===expectLifecycleFix&&decodedParameter===expectLifecycleFix,'dynamic route observations');
   test((h.resolve('/teams/red/users/42').params.team==='red')===expectLifecycleFix,'multiple parameter segments');
   test(h.resolve('/literal.v1+file').route.name==='literal'&&h.resolve('/literalXv1file').route.name!=='literal','literal regexp characters');
   test(Array.isArray(target.query.tag)&&target.query.tag.join(',')==='x,y'&&target.query.zero==='0','query parsing');
   if(expectLifecycleFix){await h.replace('/users/A%20B');test(node.textContent==='User A B','dynamic component');}
   const child=h.resolve('/child');test(child.route.parent.path==='/parent','nested parent');
   await h.replace('/child');test(h.current().matched.length===2,'matched chain');
   test(h.routes().length===11,'flatten children');const list=h.routes();list.pop();test(h.routes().length===11,'detached route list');
   await h.push({path:'/a',query:{tag:['x','y'],empty:null,zero:0}});test(h.current().query.zero==='0'&&h.current().query.tag.length===2,'object location');
   const input=node.querySelector('input');input.value='kept';await h.replace('/');await h.replace('/a');
   test(node.querySelector('input')===input&&input.value==='kept','keepAlive node retention');
   await h.replace('/b');test(destroyed===1&&!input.isConnected,'LRU eviction and destroy');
   test(h.clearCache('/b')&&destroyed===2&&!h.clearCache('/b'),'clear path cache');
   await h.replace('/a');test(h.clearCache()&&destroyed===3,'clear all cache');
   await h.replace('/');const before=h.current();test(await h.replace('/blocked')===false&&h.current()===before,'guard veto');
   test(location.pathname==='/blocked','location is written before guard');
   JquanUIComponents.permissionApi={has:()=>false};test(await h.replace('/permission')===false,'permission when present');
   JquanUIComponents.permissionApi=undefined;await h.replace('/permission');test(node.textContent==='Allowed','permission optional');
   JquanUIComponents.permissionApi=permission;
   await h.replace('/missing');test(node.textContent==='Missing'&&h.current().path==='/missing','notFound view');
   await h.replace('/redirect');test(h.current().path==='/'&&node.textContent==='Home','redirect');
   test(loading.includes(true)&&loading.at(-1)===false&&after.length>5,'loading and afterEach');
   await h.replace('/a');test(h.destroy()&&api.get(h.id)===null&&destroyed===4,'destroy cache hooks and registry');
   test(active()===0,'window listener released');test(!node.hasChildNodes(),'destroy releases owned rendered views');
   h=api.create({root:'#'+node.id,mode:'hash',routes:[{path:'/',component:'Hash Home'}]});await h.replace('/');test(node.textContent==='Hash Home'&&location.hash==='#/','hash replacement');h.destroy();
   test(active()===0,'hash listener released');
   for (const mode of ['hash','history']) {
    for (const root of [node,'#'+node.id]) {
     const router=api.create({root,mode,routes:[{path:'/board',component:'Board'}]});
     await router.replace('/board');
     test(node.textContent==='Board','renders after remount');
     test(!!api.get(router.id),'registry after remount');
     test(router.current()?.path==='/board','current route');
     test(router.resolve('/board').path==='/board','resolve remounted route');
     test(router.destroy(),'destroy remounted router');
     test(router.destroy()===false,'idempotent destroy');
     test(router.current()===null,'destroyed router retired');
     test(!api.get(router.id),'registry released');
     test(!node.hasChildNodes(),'DOM released');
     test(active()===0,'remount listeners released');
    }
   }
   window.shellResolverProbe={dynamicSegment,decodedParameter};
  }
 }finally{EventTarget.prototype.addEventListener=nativeAdd;EventTarget.prototype.removeEventListener=nativeRemove;JquanUIComponents.permissionApi=permission;document.title=title;history.replaceState({},'',url);}
 node.remove();
};
