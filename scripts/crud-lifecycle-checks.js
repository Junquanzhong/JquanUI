async ({api, check, expectFix}) => {
    const flags = {}, nodes = [], deferred = () => { let resolve, reject; const promise = new Promise((r,j) => { resolve=r; reject=j; }); return {promise,resolve,reject}; };
    const tick = () => new Promise(r=>setTimeout(r,0));
    const test = (name,value) => { flags[name]=!!value; check(flags[name]===expectFix,name); };
    const node = id => { const n=document.createElement('div'); n.id=id; document.body.append(n); nodes.push(n); return n; };
    const options = extra => Object.assign({table:{columns:[{key:'name',title:'Name'}],pagination:null},request:{list:async()=>[{id:1,name:'Seed'}]},forms:{create:{schema:[{name:'name',label:'Name',value:'Test'}]}}},extra);
    try {
        const n=node('crud-owner'), old=await api.mount(n,options());
        test('stableHandle',api.get(n)===old);
        const live=await api.mount(n,options());
        test('retiredHandle',old.table()===null);
        test('replacementRegistry',old.destroy()===false&&api.get(n)===live);
        live.destroy();

        const mountNode=node('crud-pending'), initial=deferred();
        const mounting=api.mount(mountNode,options({request:{list:()=>initial.promise}}));
        api.get(mountNode).destroy(); initial.resolve([{id:1,name:'Late'}]);
        const mounted=await mounting;
        test('pendingMountRetires',mounted===null&&mountNode.textContent==='');

        const reloadNode=node('crud-reload'), requests=[];
        const reloadHandle=await api.mount(reloadNode,options({request:{list:(payload,crud,signal)=>{
            if(payload.reason==='init')return [{id:1,name:'Seed'}];
            const d=deferred();d.signal=signal;requests.push(d);return d.promise;
        }}}));
        const pending=reloadHandle.reload();await tick();reloadHandle.destroy();
        test('listAbort',requests[0].signal?.aborted===true);
        requests[0].resolve([{id:2,name:'Late'}]);check(await pending===null,'destroyed reload returns null');

        const hookNode=node('crud-hook'), hook=deferred();
        const hookHandle=await api.mount(hookNode,options({hooks:{beforeCreate:()=>hook.promise}}));
        const opening=hookHandle.create();hookHandle.destroy();hook.resolve(true);const opened=await opening;
        test('retiredHookStopsModal',opened===null);opened?.destroy();

        const modalNode=node('crud-modal');const modalHandle=await api.mount(modalNode,options());
        const formModal=await modalHandle.create();
        check(!!formModal?.element()?.querySelector('form'),'actual modal form');
        const form=formModal.element().querySelector('form'), validator=JquanUIComponents.formValidatorApi.get(form);
        modalHandle.destroy();
        test('ownedModalReleased',formModal.state().destroyed===true);
        test('validatorReleased',validator?.state().destroyed===true);
        formModal.destroy();

        const saveNode=node('crud-save'), save=deferred();let saves=0,after=0,saveSignal;
        const saveHandle=await api.mount(saveNode,options({request:{list:async()=>[{id:1,name:'Seed'}],create:(_data,_crud,signal)=>{saves++;saveSignal=signal;return save.promise;}},hooks:{afterSave:()=>after++}}));
        const savingModal=await saveHandle.create();const saveForm=savingModal.element().querySelector('form');
        saveForm.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));
        for(let i=0;i<30&&!saves;i++)await tick();check(saves===1,'single actual form submission');
        saveHandle.destroy();save.resolve({id:2});await tick();await tick();
        test('saveAbort',saveSignal?.aborted===true);test('afterSaveSuppressed',after===0);savingModal.destroy();

        const confirmNode=node('crud-confirm'), confirmHandle=await api.mount(confirmNode,options());
        const removing=confirmHandle.remove({id:1});const modalRoots=[...document.querySelectorAll('[data-jq-modal]')];
        confirmHandle.destroy();
        // A retired confirmation must settle without waiting for customer input.
        const settled=await Promise.race([Promise.resolve(removing).then(()=>true),new Promise(r=>setTimeout(()=>r(false),30))]);
        test('confirmationReleased',settled);
        JquanUIComponents.modalApi.closeAll?.();

        const successNode=node('crud-success');let submitted, successAfter=0, listing=0;
        const success=await api.mount(successNode,options({request:{list:async()=>{listing++;return [{id:1,name:'Committed'}];},create:async values=>{submitted=values;return {id:1};}},hooks:{afterSave:()=>successAfter++}}));
        const successModal=await success.create();const successForm=successModal.element().querySelector('form');
        successForm.querySelector('[name="name"]').value='Customer';
        successForm.dispatchEvent(new Event('submit',{cancelable:true,bubbles:true}));
        for(let i=0;i<40&&!successAfter;i++)await tick();
        check(submitted?.name==='Customer'&&successAfter===1&&listing===2,'save values, hook and reload once');
        await tick();
        test('successfulSaveCloses',successModal.state().isClosing||successModal.state().destroyed);
        success.destroy();successModal.destroy();

        if(expectFix){
            const d=node('crud-identity'), identity=await api.mount(d,options()), detached=document.createElement('div');detached.id=d.id;
            check(api.get(detached)===null&&!api.destroy(detached)&&api.get(d)===identity,'same-id foreign node cannot retire owner');identity.destroy();
            const f=node('crud-init-error');check(await api.mount(f,options({request:{list:async()=>{throw Error('init failure');}}})).then(()=>false,e=>e.message==='init failure')&&api.get(f)===null&&f.textContent==='','failed initialization cleans registry and table');

            const t=node('crud-delete-success');let removed=0,removeSignal,afterRemove=0,removeLists=0;
            const deleteOwner=await api.mount(t,options({request:{list:async()=>{removeLists++;return [];},remove:async(row,_h,signal)=>{removed=row.id;removeSignal=signal;return 'deleted';}},hooks:{afterRemove:()=>afterRemove++}}));
            const deletion=deleteOwner.remove({id:9});[...document.querySelectorAll('[data-jq-modal]')].at(-1).querySelector('.jq-modal-footer button:last-child').click();
            check(await deletion==='deleted'&&removed===9&&removeSignal instanceof AbortSignal&&afterRemove===1&&removeLists===2,'confirmed delete signature, signal, hook and reload');deleteOwner.destroy();

            const e=node('crud-edit-save');let edited,editSignal;
            const editOwner=await api.mount(e,options({forms:{edit:{schema:[{name:'name',label:'Name'}]}},request:{list:async()=>[],update:async(row,values,_h,signal)=>{edited={row,values};editSignal=signal;}}}));
            const editModal=await editOwner.edit({id:8,name:'Before'});const editForm=editModal.element().querySelector('form');editForm.querySelector('[name=name]').value='After';editForm.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));
            for(let i=0;i<40&&!edited;i++)await tick();
            check(edited?.row.id===8&&edited.values.name==='After'&&editSignal instanceof AbortSignal,'edit request preserves row/values and fourth signal');editOwner.destroy();

            const b=node('crud-before-save'),before=deferred();let writes=0;
            const beforeOwner=await api.mount(b,options({request:{list:async()=>[],create:async()=>writes++},hooks:{beforeSave:()=>before.promise}}));const beforeModal=await beforeOwner.create();beforeModal.element().querySelector('form').dispatchEvent(new Event('submit',{cancelable:true,bubbles:true}));await tick();beforeOwner.destroy();before.resolve({name:'late'});await tick();
            check(writes===0,'retired beforeSave cannot start mutation');

            const x=node('crud-teardown-error');const throwing=await api.mount(x,options({modal:{onClose(){throw Error('close failure');}}}));const m1=await throwing.create(),m2=await throwing.create();let threw=false;try{throwing.destroy();}catch(error){threw=error.message==='close failure';}
            check(threw&&m1.state().destroyed&&m2.state().destroyed&&api.get(x)===null,'throwing close hook does not strand owned resources');

            const w=node('crud-close-saving'),lateWrite=deferred();let closeSignal,closeAfter=0;
            const closeOwner=await api.mount(w,options({request:{list:async()=>[],create:(_v,_h,s)=>{closeSignal=s;return lateWrite.promise;}},hooks:{afterSave:()=>closeAfter++}}));const closeModal=await closeOwner.create();closeModal.element().querySelector('form').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));for(let i=0;i<40&&!closeSignal;i++)await tick();closeModal.destroy();lateWrite.resolve(true);await tick();
            check(closeSignal?.aborted&&closeAfter===0&&api.get(w)===closeOwner,'closing a form aborts only its save');closeOwner.destroy();

            const n=node('crud-current-error');let listCount=0;
            const h=await api.mount(n,options({request:{list:async()=>{if(listCount++)throw Error('current failure');return [];}}}));
            check(await h.reload().then(()=>false,e=>e.message==='current failure'),'current list error rejects');h.destroy();
            const m=node('crud-order'),queue=[];const ordered=await api.mount(m,options({request:{list:p=>{if(p.reason==='init')return [];const d=deferred();queue.push(d);return d.promise;}}}));
            const first=ordered.reload('old');await tick();const second=ordered.reload('new');await tick();
            queue[1].resolve([{id:1,name:'Newest'}]);await second;queue[0].reject(Error('stale failure'));
            check(await first===null&&m.textContent.includes('Newest'),'stale error ignored, latest list retained');ordered.destroy();
            const p=node('crud-independent'),owner=await api.mount(p,options());
            const unrelated=JquanUIComponents.modalApi.open({content:'Independent'}),owned=await owner.create();owner.destroy();
            check(owned.state().destroyed&&!unrelated.state().destroyed,'only owned modal destroyed');unrelated.destroy();
            const nativeNode=node('crud-native');let signal;
            const native=await api.mount(nativeNode,options({request:{list:(p,_h,s)=>{if(p.reason==='init')return [];signal=s;return fetch('/slow-crud',{signal:s}).then(r=>r.json());}}}));
            const loading=native.reload();await tick();native.destroy();
            check(await loading===null&&signal.aborted,'real HTTP request aborted');
        }
        return flags;
    } finally {
        for(const n of nodes){api.get(n)?.destroy();n.remove();}
        JquanUIComponents.modalApi.closeAll?.();
    }
}
