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
        const api = await JquanUI.import('notificationCenterPanel',{install:false});
        const items = [{id:'one',title:'Release',details:{version:1}},{id:'two',title:'Review'}];
        window.n = {api,items,event:'jquan:notification-center-panel:change',mount(options={items},id='') {
            const root=document.body.appendChild(document.createElement('section'));root.id=id;
            return {root,handle:api.mount(root,options)};
        }};
    })()`);
    await probe('hostIdentity', `(()=>{
        const a=n.mount(undefined,'same'),b=n.mount(undefined,'same');
        b.root.setAttribute('data-notification-center-panel-id',a.handle.id);
        return n.api.destroy(a.root)&&n.api.mount(b.root)===b.handle&&b.handle.markRead('two')?.unreadCount===1;
    })()`);
    await probe('retiredHandle', `(()=>{
        const a=n.mount();a.handle.destroy();const next=n.api.mount(a.root,{items:n.items});
        return a.handle.markRead('one')===null&&a.handle.prepend({})===null&&a.handle.setItems([])===null&&a.handle.state()===null&&!a.handle.destroy()&&next.state().unreadCount===2;
    })()`);
    await probe('localizedLabels', `(()=>{
        const a=n.mount({items:n.items,labels:{markRead:'标为已读',read:'已读'}});
        const button=a.root.querySelector('button');const initial=button.textContent;
        a.handle.markRead('one');
        return initial==='标为已读'&&a.root.querySelector('button').textContent==='已读';
    })()`);
    await probe('uniqueNoticeIds', `(()=>{
        const a=n.mount({items:[{id:0,title:'First'},{id:'0',title:'Duplicate'},{}]});
        a.handle.prepend({}); const state=a.handle.markRead(0);
        return state.items.length===3&&new Set(state.items.map(item=>item.id)).size===3&&state.items.find(item=>item.id==='0').unread===false;
    })()`);
    await evaluate(`n.sample=n.mount();n.button=n.sample.root.querySelector('button');n.button.focus()`);
    await key('Enter');
    await probe('keyboardFocus', `n.sample.handle.state().unreadCount===1&&document.activeElement===n.button&&n.button.textContent==='Read'`);
    await probe('prependPreservesButtons', `(()=>{
        const a=n.mount(),button=a.root.querySelector('button');button.focus();a.handle.prepend({id:'fresh'});
        return a.root.querySelectorAll('button')[1]===button&&document.activeElement===button;
    })()`);
    await probe('readIdempotent', `(()=>{
        const a=n.mount();let count=0;a.root.addEventListener(n.event,e=>{if(e.detail.action==='markRead')count++});
        a.handle.markRead('one');return a.handle.markRead('one').unreadCount===1&&count===1;
    })()`);
    await probe('ownedNodes', `(()=>{
        const a=n.mount(),foreign=a.root.appendChild(document.createElement('button'));
        foreign.setAttribute('jq-notice-read','');foreign.dataset.noticeId='one';foreign.click();
        const unchanged=a.handle.state().unreadCount===2;a.handle.setItems(n.items.slice(1));
        return unchanged&&foreign.parentNode===a.root;
    })()`);
    if(expectFix){
        await check('delegation ignores a bubbled event from a text node', `(()=>{
            const a=n.mount(),text=a.root.appendChild(document.createTextNode('Notice summary'));
            let thrown=false;const listener=()=>{thrown=true};
            window.addEventListener('error',listener);
            try { text.dispatchEvent(new MouseEvent('click',{bubbles:true})); }
            finally { window.removeEventListener('error',listener); }
            return !thrown&&a.handle.state().unreadCount===2;
        })()`);
        await check('state and event expose detached data', `(()=>{
            const a=n.mount();const state=a.handle.state();state.items[0].details.version=2;
            a.root.addEventListener(n.event,e=>{e.detail.items[0].details.version=3});
            return a.handle.markRead('one').items[0].details.version===1;
        })()`);
        await check('synchronous remount invalidates previous operation', `(()=>{
            const a=n.mount();let next;
            a.root.addEventListener(n.event,()=>{a.handle.destroy();next=n.api.mount(a.root,{items:n.items})},{once:true});
            return a.handle.markRead('one')===null&&next.state().unreadCount===2&&!a.handle.destroy();
        })()`);
        await check('prepend of an existing ID skips duplication', `(()=>{
            const a=n.mount();let fired=0;a.root.addEventListener(n.event,()=>fired++);
            return a.handle.prepend({id:'one',title:'Duplicate'}).items[0].title==='Release'&&a.handle.state().items.length===2&&fired===0;
        })()`);
        await check('destroy leaves visible cards inert', `(()=>{
            const a=n.mount();const button=a.root.querySelector('button');let count=0;
            a.root.addEventListener(n.event,()=>count++);a.handle.destroy();button.click();
            return a.root.contains(button)&&count===0;
        })()`);
        await check('declarative removal retires the handle', `(async()=>{
            await JquanUI.import('notificationCenterPanel');
            const a=n.mount();a.root.setAttribute('jq-notification-center-panel','');JquanUI.enhance(a.root);
            a.root.remove();await new Promise(resolve=>setTimeout(resolve,80));
            return a.handle.state()===null&&n.api.destroy(a.root)===false;
        })()`);
    }
    return {assertions,flags,version:await evaluate('JquanUIComponents.notificationCenterPanel.version')};
};
