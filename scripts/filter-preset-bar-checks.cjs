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
        const api = await JquanUI.import('dataFilterPresetBar',{install:false});
        const presets = [{key:'open',label:'Open',filters:{status:['open']}},{key:'review',label:'In review',filters:{status:['review']}}];
        window.p = {api,presets,event:'jquan:data-filter-preset-bar:change',mount(options={presets},id='') {
            const root = document.body.appendChild(document.createElement('section'));
            root.id = id;
            return {root,handle:api.mount(root,options)};
        }};
    })()`);
    await probe('hostIdentity', `(()=>{
        const a=p.mount(undefined,'same'), b=p.mount(undefined,'same');
        b.root.setAttribute('data-filter-preset-bar-id',a.handle.id);
        return p.api.destroy(a.root)&&p.api.mount(b.root)===b.handle&&b.handle.activate('review')?.active==='review';
    })()`);
    await probe('retiredHandle', `(()=>{
        const a=p.mount();a.handle.destroy();const fresh=p.api.mount(a.root,{presets:p.presets});
        return a.handle.activate('review')===null&&a.handle.setPresets([])===null&&a.handle.state()===null&&!a.handle.destroy()&&fresh.state().presets.length===2;
    })()`);
    await probe('filterSnapshot', `(()=>{
        const a=p.mount();a.handle.activate('open');
        const state=a.handle.state();state.preset.filters.status.push('other');
        return a.handle.state().preset.filters.status.length===1;
    })()`);
    await probe('eventSnapshot', `(()=>{
        const a=p.mount();a.root.addEventListener(p.event,e=>e.detail.preset.filters.status.push('other'));
        return a.handle.activate('open').preset.filters.status.length===1;
    })()`);
    await probe('knownKey', `(()=>{
        const a=p.mount({presets:[{key:0,label:'Zero'},{key:'0',label:'Duplicate'},{key:'review'}],active:'missing'});
        const initial=a.handle.state();a.handle.activate(0);
        return initial.active===''&&a.handle.activate('missing')===null&&a.handle.state().preset.label==='Zero'&&a.handle.state().presets.length===2;
    })()`);
    await evaluate(`p.demo=p.mount();p.button=p.demo.root.querySelector('[data-key="review"]');p.button.focus()`);
    await key('Enter');
    await probe('keyboardFocus', `p.demo.handle.state().active==='review'&&document.activeElement===p.button&&p.button.isConnected`);
    await probe('pressedState', `p.button.getAttribute('aria-pressed')==='true'&&p.demo.root.querySelector('[data-key="open"]').getAttribute('aria-pressed')==='false'`);
    await probe('ownedButtons', `(()=>{
        const a=p.mount(),foreign=a.root.appendChild(document.createElement('button'));
        foreign.setAttribute('jq-filter-preset-item','');foreign.dataset.key='review';foreign.click();
        const unchanged=a.handle.state().active==='';a.handle.setPresets(p.presets.slice(1));
        return unchanged&&foreign.parentNode===a.root;
    })()`);
    if(expectFix){
        await check('clear selection retains original event shape', `(()=>{
            const a=p.mount();a.handle.activate('review');let detail;
            a.root.addEventListener(p.event,e=>detail=e.detail);
            const state=a.handle.activate('');
            return state.active===''&&state.preset===null&&detail.action==='activate'&&detail.key==='';
        })()`);
        await check('setPresets keeps or clears current key', `(()=>{
            const a=p.mount();a.handle.activate('review');
            return a.handle.setPresets(p.presets.slice(1)).active==='review'&&a.handle.setPresets(p.presets.slice(0,1)).active==='';
        })()`);
        await check('synchronous event remount retires the old operation', `(()=>{
            const a=p.mount();let next;
            a.root.addEventListener(p.event,()=>{a.handle.destroy();next=p.api.mount(a.root,{presets:p.presets});},{once:true});
            return a.handle.activate('review')===null&&a.handle.state()===null&&next.state().active==='';
        })()`);
        await check('destroy keeps the visible buttons inert', `(()=>{
            const a=p.mount();const button=a.root.firstElementChild;let count=0;
            a.root.addEventListener(p.event,()=>count++);a.handle.destroy();button.click();
            return a.root.contains(button)&&count===0;
        })()`);
        await check('declarative removal retires the registered handle', `(async()=>{
            await JquanUI.import('dataFilterPresetBar');
            const a=p.mount();a.root.setAttribute('jq-data-filter-preset-bar','');JquanUI.enhance(a.root);
            a.root.remove();await new Promise(resolve=>setTimeout(resolve,75));
            return a.handle.state()===null&&p.api.destroy(a.root)===false;
        })()`);
    }
    return {assertions,flags,version:await evaluate('JquanUIComponents.dataFilterPresetBar.version')};
};
