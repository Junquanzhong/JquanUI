'use strict';
const assert = require('node:assert/strict');

module.exports = async ({evaluate, key, expectFix}) => {
    const flags = {};
    let assertions = 0;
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
        const api = await JquanUI.import('workspaceSwitcher', {install:false});
        const items = [{id:'one',title:'Design',meta:'Team A',extra:{count:1}},{id:'two',title:'Docs',meta:'Team B'}];
        window.w = {api, items, event:'jquan:workspace-switcher:change', mount(options={items}, id='') {
            const root = document.body.appendChild(document.createElement('section'));
            root.id = id;
            root.className = 'business';
            return {root, handle:api.mount(root, options)};
        }};
    })()`);
    await probe('hostIdentity', `(()=>{
        const a=w.mount(undefined,'same'),b=w.mount(undefined,'same');
        b.root.setAttribute('data-workspace-switcher-id',a.handle.id);
        return w.api.destroy(a.root)&&w.api.mount(b.root)===b.handle&&b.handle.activate('two')?.active==='two';
    })()`);
    await probe('retiredHandle', `(()=>{
        const a=w.mount();a.handle.destroy();const fresh=w.api.mount(a.root,{items:w.items});
        return a.handle.activate('two')===null&&a.handle.setItems([])===null&&a.handle.state()===null&&!a.handle.destroy()&&fresh.state().active==='one';
    })()`);
    await probe('currentSnapshot', `(()=>{
        const a=w.mount(),s=a.handle.state();s.current.extra.count=2;s.items[0].title='changed';
        return a.handle.state().current.extra.count===1&&a.handle.state().current.title==='Design';
    })()`);
    await probe('plainText', `(()=>{
        const a=w.mount({items:[{title:'Design <b>Lab</b>',meta:'A & B'}]});
        return !a.root.querySelector('b')&&a.root.textContent.includes('Design <b>Lab</b>')&&a.root.textContent.includes('A & B');
    })()`);
    await probe('knownSelection', `(()=>{
        const a=w.mount({items:[{id:0},{id:'0'},{id:'two'}],active:'missing'});
        let count=0;a.root.addEventListener(w.event,()=>count++);
        const s=a.handle.state(),bad=a.handle.activate('bad');
        return s.active==='0'&&s.current.id==='0'&&s.items.length===2&&bad===null&&count===0;
    })()`);
    await evaluate(`w.demo=w.mount();w.button=w.demo.root.querySelector('[data-id="two"]');w.button.focus()`);
    await key('Enter');
    await probe('keyboardFocus', `w.demo.handle.state().active==='two'&&document.activeElement===w.button&&w.button.isConnected`);
    await probe('currentMarker', `w.button.getAttribute('aria-current')==='true'&&w.demo.root.querySelectorAll('[aria-current]').length===1`);
    await probe('ownedCleanup', `(()=>{
        const a=w.mount(),extra=a.root.appendChild(document.createElement('p'));
        a.handle.setItems(w.items.slice(1));
        return a.handle.destroy()&&extra.isConnected&&a.root.children.length===1&&a.root.className==='business';
    })()`);
    if(expectFix){
        await check('clear selection preserves activate event', `(()=>{
            const a=w.mount();let detail;
            a.root.addEventListener(w.event,e=>detail=e.detail);
            const s=a.handle.activate('');
            return s.active===''&&s.current===null&&detail.action==='activate'&&detail.itemId===''&&!a.root.querySelector('[aria-current]');
        })()`);
        await check('synchronous event can remount safely', `(()=>{
            const a=w.mount();let next;
            a.root.addEventListener(w.event,()=>{a.handle.destroy();next=w.api.mount(a.root,{items:w.items});},{once:true});
            return a.handle.activate('two')===null&&a.handle.destroy()===false&&next.state().active==='one';
        })()`);
        await check('setItems keeps valid selection and emits a snapshot', `(()=>{
            const a=w.mount();a.handle.activate('two');
            a.root.addEventListener(w.event,e=>{if(e.detail.current)e.detail.current.title='changed';e.detail.items.pop()});
            const s=a.handle.setItems([{id:'two',title:'Docs'},{id:'three'}]);
            return s.current.title==='Docs'&&s.items.length===2&&a.handle.setItems([]).current===null;
        })()`);
        await check('unowned controls stay inert', `(()=>{
            const a=w.mount();
            const extra=a.root.appendChild(document.createElement('button'));
            extra.setAttribute('jq-workspace-switcher-item','');extra.dataset.id='two';extra.click();
            return a.handle.state().active==='one';
        })()`);
        await check('Core removal retires enhanced instance', `(async()=>{
            await JquanUI.import('workspaceSwitcher');
            const a=w.mount();
            a.root.setAttribute('jq-workspace-switcher','');JquanUI.enhance(a.root);
            a.root.remove();await new Promise(resolve=>setTimeout(resolve,75));
            return a.handle.state()===null&&a.root.children.length===0;
        })()`);
    }
    return {assertions, flags, version:await evaluate('JquanUIComponents.workspaceSwitcher.version')};
};
