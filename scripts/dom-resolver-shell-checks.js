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
   window.shellResolverProbe={dynamicSegment,decodedParameter};
  }else{
   for(const target of [null,undefined,document,document.createTextNode('x'),document.createDocumentFragment(),{nodeType:1},foreign,'#missing-root','[','']){
    let error;try{api.mount(target);}catch(e){error=e;}test(!!error&&((target==='['||target==='')?error.name==='SyntaxError':error.message.includes('Container not found')),'invalid container');
   }
   let actions=0,denyHome=false,failHome=false;const after=[];
   const options={id:'resolver-shell',title:'Admin',brand:'<Brand>',layout:'mixed',
    menu:[{label:'Home',path:'/'},{label:'Group',path:'/group',children:[{label:'About',path:'/about'}]},{label:'Restricted',path:'/secret',permission:'secret'}],
    headerActions:[{key:'save',label:'Save',onClick:({shell,router,button})=>{test(shell.id==='resolver-shell'&&!!router&&button.textContent==='Save','action payload');actions++;}}],
    router:{mode:'history',routes:[{path:'/',title:'Home',component:'<p>Home</p>'},{path:'/about',title:'About',component:'<p>About</p>'},{path:'/group',component:'Group'}],beforeEach:to=>{if(to.path==='/'){if(failHome)throw Error('fixture navigation failure');if(denyHome)return false;}return true;},afterEach:to=>after.push(to.path)}};
   JquanUIComponents.permissionApi={has:key=>key!=='secret'};
   const h=api.mount(node.id,options);await h.router().replace('/');
   test(api.get(h.id).id===h.id&&api.get('absent')===null,'get by runtime id');test(node.querySelector('[jq-app-shell]').dataset.layout==='mixed','layout');
   test(node.querySelector('strong').textContent==='<Brand>'&&!node.querySelector('brand'),'escaped brand');
   test(!node.querySelector('a[data-path="/secret"]'),'permission menu filter');test(node.querySelector('[data-role="shell-title"]').textContent==='Admin','title');
   const home=node.querySelector('a[data-path="/"]');
   test(h.open('/about')===h,'open chain result');await until(()=>h.router().current()?.path==='/about');
   test(h.tabs().some(tab=>tab.path==='/about'),'tab opened');const breadcrumbReconciled=node.querySelector('[jq-app-breadcrumb]').textContent==='Group/About';test(breadcrumbReconciled===expectLifecycleFix,'breadcrumb reconciliation');
   test(node.querySelector('a[data-path="/"]')===home,'menu node retained');
   const snapshot=h.tabs();snapshot.pop();test(h.tabs().length===2,'tab array detached');
   test(!h.closeTab('/')&&!h.closeTab('/absent'),'protected home and missing');
   h.closeTab('/about');await pause();await pause();
   const apiActiveClose=h.router().current().path==='/'&&!h.tabs().some(tab=>tab.path==='/about');
   test(apiActiveClose===expectLifecycleFix,'active API tab close');
   await h.router().replace('/');h.closeTab('/about');test(!h.tabs().some(tab=>tab.path==='/about'),'inactive tab close');
   node.querySelector('a[data-path="/about"]').click();await until(()=>h.router().current()?.path==='/about');
   test(node.querySelector('[jq-app-tab][data-active="true"]').dataset.tabKey==='/about','native menu navigation');
   node.querySelector('button[data-close-path="/about"]').click();await pause();await pause();
   const buttonActiveClose=h.router().current().path==='/'&&!h.tabs().some(tab=>tab.path==='/about');test(buttonActiveClose===expectLifecycleFix,'active button tab close');
   await h.router().replace('/about');denyHome=true;h.closeTab('/about');await pause();await pause();
   test(h.router().current().path==='/about'&&h.tabs().some(tab=>tab.path==='/about'),'guard veto retains active tab');denyHome=false;
   failHome=true;h.closeTab('/about');await pause();await pause();test(h.router().current().path==='/about'&&h.tabs().some(tab=>tab.path==='/about'),'failed navigation restores active tab');failHome=false;
   h.update({menu:[options.menu[1],options.menu[0]]});const keyedMenuOrder=node.querySelector('[jq-app-menu] > div').dataset.menuKey==='/group';
   test(keyedMenuOrder===expectLifecycleFix,'keyed menu reorder');test(node.querySelector('a[data-path="/"]')===home,'reorder retains source link');
   node.querySelector('button[data-action="save"]').click();test(actions===1,'header action');
   test(h.update({title:'Updated',layout:'topbar',tabs:false})===h,'update chain');test(node.querySelector('[data-role="tabs"]').hidden&&node.querySelector('[jq-app-shell]').dataset.layout==='topbar','update layout and tabs');
   h.update({tabs:true,menu:[{path:'/',label:'Only Home'}]});test(node.querySelectorAll('[jq-app-menu] a').length===1,'menu replacement');
   test(after.includes('/about')&&after.includes('/'),'composed router callback');
   await h.router().replace('/');const routerId=h.router().id,oldButton=node.querySelector('button[data-action="save"]');
   test(h.destroy()&&!node.hasChildNodes()&&api.get(h.id)===null,'destroy shell');test(JquanUIComponents.routerApi.get(routerId)===null&&active()===0,'router and shell listener cleanup');oldButton.click();test(actions===1,'retired button inert');
   const again=api.mount('#'+node.id,{title:'Again',router:{mode:'history',routes:[{path:'/',component:'Again'}]}});await again.router().replace('/');test(again.id!==h.id&&node.textContent.includes('Again'),'remount');again.destroy();
   // Router is optional; a standalone shell still renders its navigation scaffold.
   const routerApi=JquanUIComponents.routerApi;JquanUIComponents.routerApi=undefined;
   try{const standalone=api.mount(node,{title:'Standalone'});test(standalone.router()===undefined&&node.textContent.includes('Standalone'),'optional router fallback');standalone.destroy();}finally{JquanUIComponents.routerApi=routerApi;}
   test(active()===0,'all owned listeners released');
   Object.assign(window.shellResolverProbe,{apiActiveClose,buttonActiveClose,breadcrumbReconciled,keyedMenuOrder});
  }
 }finally{EventTarget.prototype.addEventListener=nativeAdd;EventTarget.prototype.removeEventListener=nativeRemove;JquanUIComponents.permissionApi=permission;document.title=title;history.replaceState({},'',url);}
 node.remove();
};
