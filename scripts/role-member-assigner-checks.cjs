'use strict';
const assert = require('node:assert/strict');

module.exports = async ({evaluate, key, expectFix}) => {
    let assertions = 0;
    const flags = {};
    async function probe(name, expression) {
        flags[name] = Boolean(await evaluate(expression));
        assert.equal(flags[name], expectFix, name);
        assertions++;
    }
    async function check(name, expression) {
        assert(await evaluate(expression), name);
        assertions++;
    }
    await evaluate(`(async()=>{
        const api = await JquanUI.import('roleMemberAssigner',{install:false});
        const options = {
            roles:[{key:'reader',label:'Reader'},{key:'editor',label:'Editor'}],
            members:[{id:'ada',name:'Ada'},{id:'lin',name:'Lin'}],
            assignments:{reader:['lin'],editor:[]}
        };
        window.a = {api,options,event:'jquan:role-member-assigner:change',mount(patch={},id=''){
            const root=document.body.appendChild(document.createElement('section'));root.id=id;
            return {root,handle:api.mount(root,{...options,...patch})};
        }};
    })()`);
    await probe('hostIdentity', `(()=>{
        const first=a.mount({},'same'),second=a.mount({},'same');
        second.root.setAttribute('data-role-member-assigner-id',first.handle.id);
        return a.api.destroy(first.root)&&a.api.mount(second.root)===second.handle&&second.handle.toggle('ada')?.assignments.reader.includes('ada');
    })()`);
    await probe('retiredHandle', `(()=>{
        const first=a.mount();first.handle.destroy();const next=a.api.mount(first.root,a.options);
        return first.handle.state()===null&&first.handle.setRole('editor')===null&&first.handle.toggle('ada')===null&&
            first.handle.setAssignments({})===null&&!first.handle.destroy()&&next.state().activeRole==='reader';
    })()`);
    await probe('knownTargets', `(()=>{
        const x=a.mount();let events=0;x.root.addEventListener(a.event,()=>events++);
        return x.handle.setRole('missing')===null&&x.handle.toggle('ghost')===null&&x.handle.state().activeRole==='reader'&&events===0;
    })()`);
    await probe('numericIds', `(()=>{
        const x=a.mount({roles:[{key:0,label:'Group'},{key:'0',label:'Duplicate'}],members:[{id:0,name:'Ada'},{id:'0',name:'Duplicate'}],assignments:{0:[0,'0']}});
        const state=x.handle.state(),next=x.handle.toggle(0);
        return state.activeRole==='0'&&state.roles.length===1&&state.members.length===1&&JSON.stringify(state.assignments[0])==='["0"]'&&next.assignments[0].length===0;
    })()`);
    await probe('localizedLabels', `(()=>{
        const x=a.mount({roles:[],labels:{members:'成员',assign:'加入',remove:'移除'}});
        return x.root.textContent.includes('成员')&&x.root.querySelector('[jq-role-member-toggle]').textContent==='加入';
    })()`);
    await evaluate(`a.demo=a.mount();a.role=a.demo.root.querySelector('[data-key="editor"]');a.role.focus()`);
    await key('Enter');
    await probe('roleFocus', `a.demo.handle.state().activeRole==='editor'&&document.activeElement===a.role&&a.role.getAttribute('aria-pressed')==='true'`);
    await evaluate(`a.member=a.demo.root.querySelector('[data-id="ada"]');a.member.focus()`);
    await key('Enter');
    await probe('memberFocus', `a.demo.handle.state().assignments.editor.includes('ada')&&document.activeElement===a.member&&a.member.textContent==='Remove'`);
    await probe('ownedControls', `(()=>{
        const x=a.mount(),foreign=x.root.appendChild(document.createElement('button'));
        foreign.setAttribute('jq-role-member-toggle','');foreign.dataset.id='ada';foreign.click();
        const untouched=!x.handle.state().assignments.reader.includes('ada');
        x.handle.setAssignments({reader:['ada']});
        return untouched&&foreign.parentNode===x.root;
    })()`);
    if(expectFix){
        await check('unlisted members and role assignments persist', `(()=>{
            const x=a.mount({assignments:{reader:['outside'],other:['lin']}});
            const state=x.handle.toggle('ada');state.assignments.reader.push('mutated');
            x.root.addEventListener(a.event,e=>e.detail.assignments.reader.push('event'));
            const next=x.handle.toggle('lin');
            return next.assignments.reader.join(',')==='outside,ada,lin'&&next.assignments.other[0]==='lin';
        })()`);
        await check('role-less controls report aria-disabled and stay inert', `(()=>{
            const x=a.mount({roles:[]});const button=x.root.querySelector('button');
            button.click();return button.getAttribute('aria-disabled')==='true'&&x.handle.toggle('ada')===null&&x.handle.state().activeRole==='';
        })()`);
        await check('assignment snapshots do not encode UI label changes', `(()=>{
            const x=a.mount({labels:{assign:'加入',remove:'移除'}});const button=x.root.querySelector('[data-id="ada"]');
            x.handle.toggle('ada');
            return button.textContent==='移除'&&x.handle.state().members[0].name==='Ada';
        })()`);
        await check('change handlers can retire and remount synchronously', `(()=>{
            const x=a.mount();let next;
            x.root.addEventListener(a.event,()=>{x.handle.destroy();next=a.api.mount(x.root,a.options)},{once:true});
            return x.handle.toggle('ada')===null&&next.state().assignments.reader.join(',')==='lin';
        })()`);
        await check('destroy leaves the static controls inert', `(()=>{
            const x=a.mount(),button=x.root.querySelector('[data-id="ada"]');let count=0;
            x.root.addEventListener(a.event,()=>count++);x.handle.destroy();button.click();
            return count===0&&button.isConnected&&x.handle.state()===null;
        })()`);
        await check('declarative removal retires the handle', `(async()=>{
            await JquanUI.import('roleMemberAssigner');
            const x=a.mount();x.root.setAttribute('jq-role-member-assigner','');JquanUI.enhance(x.root);
            x.root.remove();await new Promise(resolve=>setTimeout(resolve,80));
            return x.handle.state()===null&&a.api.destroy(x.root)===false;
        })()`);
    }
    return {assertions,flags,version:await evaluate('JquanUIComponents.roleMemberAssigner.version')};
};
