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
    async function check(expression, message) {
        assert(await evaluate(expression), message);
        assertions++;
    }
    await evaluate(`(async () => {
        const api = await JquanUI.import('siteLocaleSwitcher', {install:false});
        const items = [{id:'zh-CN',title:'中文',status:'已发布'},{id:'en-US',title:'English',status:'Draft'}];
        const event = 'jquan:site-locale-switcher:change';
        window.l = {api, items, event, mount(options = {items}, id = '') {
            const root = document.body.appendChild(document.createElement('section'));
            root.id = id;
            const handle = api.mount(root, options);
            return {root, handle};
        }};
    })()`);
    await probe('foreignMarker', `(() => {
        const a=l.mount(), b=l.mount();
        b.root.setAttribute('data-site-locale-switcher-id',a.handle.id);
        return l.api.mount(b.root)===b.handle;
    })()`);
    await probe('duplicateHostId', `(() => {
        const a=l.mount({items:l.items},'same'),b=l.mount({items:l.items},'same');
        l.api.destroy(a.root);b.handle.activate('en-US');
        return l.api.mount(b.root)===b.handle&&b.handle.state()?.active==='en-US';
    })()`);
    await probe('retirement', `(() => {
        const a=l.mount();a.handle.destroy();let calls=0;
        a.root.addEventListener(l.event,()=>calls++);
        return a.handle.state()===null&&a.handle.activate('en-US')===null&&a.handle.setItems([])===null&&a.handle.destroy()===false&&calls===0;
    })()`);
    await probe('plainText', `(() => {
        const a=l.mount({items:[{id:'en-US',title:'<strong>English</strong>',meta:'B & C',status:'<em>Draft</em>'}]});
        return !a.root.querySelector('strong,em')&&a.root.textContent.includes('<strong>English</strong>')&&a.root.textContent.includes('B & C');
    })()`);
    await probe('knownSelection', `(() => {
        const a=l.mount({items:l.items,active:'missing'});let calls=0;
        a.root.addEventListener(l.event,()=>calls++);
        return a.handle.state().active==='zh-CN'&&a.handle.activate('missing')===null&&a.handle.state().active==='zh-CN'&&calls===0;
    })()`);
    await probe('currentLocale', `(() => {
        const a=l.mount();a.handle.activate('en-US');
        return a.root.querySelector('[aria-current=true]')?.dataset.localeId==='en-US'&&a.root.querySelectorAll('[aria-current]').length===1;
    })()`);
    await evaluate(`l.focused=l.mount();l.button=l.focused.root.querySelector('[data-locale-id="en-US"]');l.button.focus()`);
    await key('Enter');
    await probe('keyboardFocus', `l.focused.handle.state().active==='en-US'&&document.activeElement===l.button&&l.button.isConnected`);
    await probe('ownedCleanup', `(() => {
        const a=l.mount();const extra=a.root.appendChild(document.createElement('b'));
        return a.handle.destroy()&&a.root.children.length===1&&a.root.firstElementChild===extra;
    })()`);

    if (expectFix) {
        await check(`(() => {
            const a=l.mount({items:[{id:3,title:'Three'},{id:'3',title:'Duplicate'},{id:'en-US',title:'English'}],active:3});
            const snapshot=a.handle.state();snapshot.items[0].title='Changed';
            return a.handle.state().items.length===2&&a.handle.state().active==='3'&&a.handle.state().items[0].title==='Three';
        })()`, 'normalized IDs and isolated state');
        await check(`(() => {
            const a=l.mount();let next;
            a.root.addEventListener(l.event,()=>{a.handle.destroy();next=l.api.mount(a.root,{items:l.items});},{once:true});
            const result=a.handle.activate('en-US');
            return result===null&&a.handle.destroy()===false&&next.state().active==='zh-CN'&&a.root.children.length===2;
        })()`, 'event remount wins over retired handle');
        await check(`(() => {
            const a=l.mount();const extra=a.root.appendChild(document.createElement('button'));
            extra.setAttribute('jq-site-locale-item','');extra.dataset.localeId='en-US';extra.click();
            a.handle.setItems([{id:'fr',title:'Français'}]);
            const one=extra.isConnected&&a.handle.state().active==='fr';
            return one&&a.handle.setItems([]).active===''&&a.root.children.length===1;
        })()`, 'owned buttons and list updates');
        await check(`(() => {
            const a=l.mount();l.api.mount(a.root,{items:[]});const event=[];
            a.root.addEventListener(l.event,e=>event.push(e.detail));
            a.handle.activate('en-US');a.handle.setItems(l.items.slice(0,1));
            return event.length===2&&event[0].itemId==='en-US'&&event[0].active==='en-US'&&event[1].action==='setItems'&&event[1].active==='zh-CN';
        })()`, 'idempotent mount and compatible event payload');
        await check(`(async () => {
            const a=l.mount();await JquanUI.import('siteLocaleSwitcher');
            a.root.setAttribute('jq-site-locale-switcher','');
            JquanUI.enhance(a.root);a.root.remove();
            await new Promise(resolve=>setTimeout(resolve,80));
            return a.handle.state()===null;
        })()`, 'declarative enhancement cleans owned record on removal');
    }
    return {assertions, flags, version: await evaluate('JquanUIComponents.siteLocaleSwitcher.version')};
};
