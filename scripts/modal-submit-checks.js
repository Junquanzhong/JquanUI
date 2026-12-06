async ({api,validator,check,expectFix}) => {
 const flags={},handles=[],forms=[],tick=()=>new Promise(r=>setTimeout(r,0));
 const test=(name,value)=>{flags[name]=!!value;check(flags[name]===expectFix,name+': '+value);};
 const deferred=()=>{let resolve;const promise=new Promise(r=>resolve=r);return{promise,resolve};};
 const open=options=>{const h=api.open({type:'form',form:{schema:[{name:'value',value:'ok'}],closeOnSubmit:false,...options.form},...options});handles.push(h);return h;};
 const submit=h=>h.element().querySelector('form').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));
 const wait=async predicate=>{for(let i=0;i<50&&!predicate();i++)await tick();};
 try{
   let calls=0,success=0,saves=0,native=0;
   const gate=deferred();const h=open({form:{schema:[{name:'value',value:'ok'}],closeOnSubmit:false,validator:{validateOnBlur:false,schema:{value:[{validator:()=>{calls++;return gate.promise;}}]},onSuccess(){success++;}}},onSubmit(){saves++;return false;}});
   h.element().querySelector('form').submit=()=>native++;
   submit(h);await tick();gate.resolve(true);await wait(()=>saves>0);
   test('oneRulePerSubmit',calls===1);test('successNotifiedOnce',success===1);check(saves===1&&native===0,'one business save, zero native submits');h.destroy();

   let errors=0,invalidSaves=0;
   const invalid=open({form:{schema:[{name:'value',value:'bad'}],validator:{validateOnBlur:false,schema:{value:[{validator:()=>false}]},onError(){errors++;}}},onSubmit(){invalidSaves++;return false;}});
   submit(invalid);await tick();await tick();test('invalidNotification',errors===1);check(invalidSaves===0,'invalid blocked');invalid.destroy();

   let triggerSaves=0;
   const triggered=open({form:{schema:[{name:'value',value:'x'}],validator:{validateOnBlur:false,schema:{value:[{trigger:'submit',validator:()=>false}]}}},onSubmit(){triggerSaves++;return false;}});
   submit(triggered);await tick();await tick();test('submitTriggerEnforced',triggerSaves===0);triggered.destroy();

   const form=document.createElement('form');form.innerHTML='<input name="value" value="ok">';document.body.append(form);forms.push(form);let hostCalls=0,hostSuccess=0;
   const host=validator.mount(form,{bindSubmit:false,validateOnBlur:false,schema:{value:[{trigger:'submit',validator:()=>{hostCalls++;return true;}}]},onSuccess(){hostSuccess++;return false;}});handles.push(host);
   form.dispatchEvent(new Event('submit',{cancelable:true}));await tick();test('hostOwnsSubmit',hostCalls===0&&hostSuccess===0);
   hostCalls=0;const result=await host.validate('submit');test('explicitSubmitTrigger',hostCalls===1&&result.valid);host.destroy();

   let repeatedCalls=0,repeatedSaves=0;const repeatedGate=deferred();
   const repeated=open({form:{schema:[{name:'value',value:'ok'}],validator:{validateOnBlur:false,schema:{value:[{validator:()=>{repeatedCalls++;return repeatedGate.promise;}}]}}},onSubmit(){repeatedSaves++;return false;}});
   submit(repeated);submit(repeated);await tick();repeatedGate.resolve(true);await wait(()=>repeatedSaves>0);test('pendingValidationDeduped',repeatedCalls===1&&repeatedSaves===1);repeated.destroy();

   let reentrySaves=0;const reentrant=open({form:{schema:[{name:'value',value:'ok'}],validator:{validateOnBlur:false,onSuccess(){reentrant.destroy();}}},onSubmit(){reentrySaves++;return false;}});
   submit(reentrant);await tick();await tick();check(reentrant.state().destroyed&&reentrySaves===0,'success reentry stops submission');reentrant.destroy();
   if(expectFix){
     let standaloneRules=0,standaloneSuccess=0,standaloneNative=0;
     const standalone=document.createElement('form');standalone.innerHTML='<input name="value" value="ok">';document.body.append(standalone);forms.push(standalone);standalone.submit=()=>standaloneNative++;
     const stand=validator.mount(standalone,{validateOnBlur:false,schema:{value:[{validator:()=>{standaloneRules++;return true;}}]},onSuccess(){standaloneSuccess++;return false;}});handles.push(stand);
     standalone.dispatchEvent(new Event('submit',{cancelable:true}));await wait(()=>standaloneSuccess===1);check(standaloneRules===1&&standaloneNative===0,'standalone default submit binding preserved');stand.destroy();

     const custom=document.createElement('form');custom.innerHTML='<input name="value" value="ok">';document.body.append(custom);forms.push(custom);let customRules=0;
     const controller=validator.mount(custom,{bindSubmit:false,validateOnInput:true,validateOnBlur:false,schema:{value:[{validator:()=>{customRules++;return true;}}]}});handles.push(controller);
     controller.updateSchema({value:[{validator:()=>{customRules++;return true;}}]});custom.dispatchEvent(new Event('submit',{cancelable:true}));await tick();check(customRules===0,'schema update retains host-owned submit');
     custom.querySelector('input').dispatchEvent(new Event('input'));await tick();check(customRules===1,'host-owned form keeps input validation');
     customRules=0;check((await validator.validate(custom,'submit')).valid&&customRules===1,'global validate forwards trigger');controller.destroy();

     let allow=false,retries=0;const retry=open({form:{schema:[{name:'value',value:'ok'}],validator:{validateOnBlur:false,schema:{value:[{validator:()=>allow}]}}},onSubmit(){retries++;return false;}});
     submit(retry);await tick();allow=true;submit(retry);await wait(()=>retries===1);check(retries===1,'invalid validation releases submit lock');retry.destroy();

     const oldGate=deferred(),newGate=deferred();let oldSaves=0,newSaves=0;
     const replacing=open({form:{schema:[{name:'value',value:'old'}],validator:{validateOnBlur:false,schema:{value:[{validator:()=>oldGate.promise}]}}},onSubmit(){oldSaves++;}});
     submit(replacing);await tick();replacing.update({form:{schema:[{name:'value',value:'new'}],validator:false},onSubmit(){newSaves++;return newGate.promise;}});submit(replacing);await tick();oldGate.resolve(true);await tick();
     check(oldSaves===0&&newSaves===1&&replacing.state().busy,'old validation cannot clear new form busy');newGate.resolve(false);await wait(()=>!replacing.state().busy);check(!replacing.state().busy,'new submission releases busy');replacing.destroy();

     let notifications=0,blocked=0;const stop=open({form:{schema:[{name:'value',value:'no'}],validator:{validateOnBlur:false,schema:{value:[{validator:()=>false}]},onError(){notifications++;stop.destroy();}}},onSubmit(){blocked++;}});
     submit(stop);await tick();check(notifications===1&&blocked===0&&stop.state().destroyed,'invalid notification reentry retires form');
   }
   return flags;
 }finally{for(const h of handles)h.destroy();for(const f of forms)f.remove();}
}
