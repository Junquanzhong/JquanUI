'use strict';
const assert = require('node:assert/strict');

module.exports = async ({evaluate, key, type, expectFix}) => {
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
    await evaluate(`(async () => {
        const api = await JquanUI.import('quickActionLauncher', {install:false});
        const items = [{id:'docs',title:'Docs',meta:'Guides',description:'Read guides'},{id:'preview',title:'Preview'}];
        window.launch = {api,items,mount(options={},id='') {
            const root = document.createElement('section');
            root.id = id;
            document.body.append(root);
            return {root,handle:api.mount(root,{items,...options})};
        }};
    })()`);
    await evaluate(`launch.typing=launch.mount();launch.input=launch.typing.root.querySelector('input');launch.input.focus()`);
    await type('d');
    await type('o');
    await probe('continuousTyping', `launch.typing.handle.state().keyword==='do'&&document.activeElement===launch.input&&launch.typing.handle.state().visible.join(',')==='docs'`);
    await probe('hostIdentity', `(()=>{
        const a=launch.mount({},'duplicate'),b=launch.mount({},'duplicate');
        b.root.dataset.quickActionLauncherId=a.handle.id;
        a.handle.destroy();
        return launch.api.mount(b.root)===b.handle&&b.handle.execute('docs')?.lastAction==='docs';
    })()`);
    await probe('retiredHandle', `(()=>{
        const first=launch.mount();first.handle.destroy();
        const next=launch.api.mount(first.root,{items:launch.items});
        return first.handle.search('docs')===null&&first.handle.execute('docs')===null&&first.handle.setItems([])===null&&
            first.handle.state()===null&&!first.handle.destroy()&&next.state().items.length===2;
    })()`);
    await probe('plainText', `(()=>{
        const x=launch.mount({items:[{title:'<em>Docs</em>',description:'A & B'}]});
        return !x.root.querySelector('em')&&x.root.textContent.includes('<em>Docs</em>')&&x.root.textContent.includes('A & B');
    })()`);
    await probe('localizedLabels', `(()=>{
        const x=launch.mount({items:[],labels:{search:'搜索动作',empty:'无匹配'}});
        const input=x.root.querySelector('input');
        return input.placeholder==='搜索动作'&&input.getAttribute('aria-label')==='搜索动作'&&x.root.textContent.includes('无匹配');
    })()`);
    await probe('knownActions', `(()=>{
        const x=launch.mount();let emitted=0;x.root.addEventListener('jquan:quick-action-launcher:execute',()=>emitted++);
        return x.handle.execute('missing')===null&&x.handle.state().lastAction===''&&emitted===0;
    })()`);
    await probe('normalizedIds', `(()=>{
        const x=launch.mount({items:[{}, {id:'action-0'}, {id:0,title:'Zero'}, {id:'0',title:'Duplicate'}]});
        const state=x.handle.execute(0);
        return state.lastAction==='0'&&state.visible.length===3&&new Set(state.visible).size===3&&state.items.find(i=>i.id==='0').title==='Zero';
    })()`);
    await probe('ownedControls', `(()=>{
        const x=launch.mount(),foreign=x.root.appendChild(document.createElement('button'));
        foreign.setAttribute('jq-quick-action-item','');foreign.dataset.actionId='preview';foreign.click();
        const unchanged=x.handle.state().lastAction==='';x.handle.search('doc');
        return unchanged&&foreign.parentNode===x.root;
    })()`);
    if (expectFix) {
        await check('programmatic execute still accepts an item hidden by search', `(()=>{
            const x=launch.mount();let detail;
            x.root.addEventListener('jquan:quick-action-launcher:execute',e=>{detail=e.detail;e.detail.items.length=0});
            x.handle.search('preview');
            return x.handle.execute('docs').items.length===2&&detail.actionId==='docs'&&detail.visible.join(',')==='preview';
        })()`);
        await check('replace items keeps search node and caret', `(()=>{
            const x=launch.mount({keyword:'docs'}),input=x.root.querySelector('input');
            input.focus();input.setSelectionRange(2,2);x.handle.setItems(launch.items);
            return document.activeElement===input&&input.selectionStart===2&&x.handle.state().visible[0]==='docs';
        })()`);
        await check('composing input survives an interim input and commit', `(()=>{
            const x=launch.mount({items:[{id:'zh',title:'文档'}]}),input=x.root.querySelector('input');
            input.focus();input.dispatchEvent(new CompositionEvent('compositionstart',{bubbles:true}));
            input.value='w';input.dispatchEvent(new InputEvent('input',{bubbles:true,isComposing:true}));
            input.value='文';input.dispatchEvent(new InputEvent('input',{bubbles:true,isComposing:true}));
            input.dispatchEvent(new CompositionEvent('compositionend',{bubbles:true,data:'文'}));
            return document.activeElement===input&&input.isConnected&&x.handle.state().visible[0]==='zh';
        })()`);
        await check('nested search supersedes the outer operation', `(()=>{
            const x=launch.mount();
            x.root.addEventListener('jquan:quick-action-launcher:search',()=>x.handle.search('preview'),{once:true});
            return x.handle.search('docs')===null&&x.handle.state().visible.join(',')==='preview';
        })()`);
        await evaluate(`launch.keys=launch.mount();launch.keys.root.querySelector('button').focus()`);
        await key('Enter');
        await check('keyboard activates a native action button', `launch.keys.handle.state().lastAction==='docs'`);
        await check('declarative removal retires both listeners', `(async()=>{
            await JquanUI.import('quickActionLauncher');
            const x=launch.mount();x.root.setAttribute('jq-quick-action-launcher','');JquanUI.enhance(x.root);
            let calls=0;x.root.addEventListener('jquan:quick-action-launcher:search',()=>calls++);
            x.root.remove();await new Promise(resolve=>setTimeout(resolve,80));
            x.root.querySelector('input').dispatchEvent(new InputEvent('input',{bubbles:true}));
            return x.handle.state()===null&&calls===0&&launch.api.destroy(x.root)===false;
        })()`);
    }
    return {assertions,flags,version:await evaluate('JquanUIComponents.quickActionLauncher.version')};
};
