'use strict';
const assert = require('node:assert/strict');

module.exports = async ({evaluate, expectFix}) => {
    const flags = {};
    let assertions = 0;
    async function probe(name, expression) {
        const result = await evaluate(expression);
        flags[name] = typeof result === 'object' ? result.ok : Boolean(result);
        assert.equal(flags[name], expectFix, name + ': ' + JSON.stringify(result));
        assertions++;
    }
    async function check(expression, name) {
        assert(await evaluate(expression), name);
        assertions++;
    }
    await evaluate(`(async()=>{
        const api=await JquanUI.import('copy');
        window.c={api,writes:[],events:[],wait:ms=>new Promise(resolve=>setTimeout(resolve,ms)),button(){
            return document.body.appendChild(document.createElement('button'));
        },declarative(description){
            const button=this.button();
            if(description) button.setAttribute('aria-describedby',description);
            button.setAttribute('jq-copy-trigger','');
            button.setAttribute('data-copy-text','example');
            JquanUI.enhance(button);
            return button;
        }};
        Object.defineProperty(navigator,'clipboard',{configurable:true,value:{
            writeText(text){return new Promise((resolve,reject)=>c.writes.push({text,resolve,reject}));}
        }});
        document.execCommand=()=>false;
    })()`);
    await probe('latestCompletion',`(async()=>{
        const node=c.button();let count=0;
        node.addEventListener('jquan:copy:success',()=>count++);
        const first=c.api.copyText('first',{trigger:node}),second=c.api.copyText('second',{trigger:node});
        c.writes.pop().resolve();await second;c.writes.pop().resolve();await first;
        return count===1&&node.dataset.copyState==='success';
    })()`);
    await probe('busyOwnership',`(async()=>{
        const node=c.button();
        const first=c.api.copyText('first',{trigger:node}),second=c.api.copyText('second',{trigger:node});
        const latest=c.writes.pop();c.writes.pop().resolve();await first;
        const pending=node.getAttribute('aria-busy')==='true'&&node.dataset.copyState==='copying';
        latest.resolve();await second;return pending;
    })()`);
    await probe('resetOwnership',`(async()=>{
        const node=c.button();
        const first=c.api.copyText('first',{trigger:node,resetDelay:20});
        c.writes.pop().resolve();await first;
        const second=c.api.copyText('second',{trigger:node,resetDelay:20});
        await c.wait(55);
        const pending=node.dataset.copyState==='copying';
        c.writes.pop().resolve();await second;return pending;
    })()`);
    await probe('syncRetry',`(async()=>{
        const node=c.button();let second;
        node.addEventListener('jquan:copy:success',()=>{second=c.api.copyText('second',{trigger:node});},{once:true});
        const first=c.api.copyText('first',{trigger:node});c.writes.pop().resolve();await first;
        const pending=node.dataset.copyState==='copying';
        c.writes.pop().resolve();await second;return pending;
    })()`);
    await probe('describedBy',`(()=>{
        const node=c.declarative('help hint');
        return node.getAttribute('aria-describedby').split(/\\s+/).slice(0,2).join(' ')==='help hint';
    })()`);
    await probe('ownedRegion',`(async()=>{
        const node=c.declarative(),id=node.getAttribute('aria-describedby');
        node.remove();await c.wait(65);
        return {ok:!document.getElementById(id)&&!node.hasAttribute('aria-describedby')&&!node.hasAttribute('data-copy-state'),id, current:node.outerHTML, regions:[...document.querySelectorAll('[jq-copy-live]')].map(el=>el.id)};
    })()`);
    await probe('pendingUnmount',`(async()=>{
        const node=c.declarative();let count=0;
        node.addEventListener('jquan:copy:success',()=>count++);
        node.click();const write=c.writes.pop();node.remove();await c.wait(65);
        write.resolve();await c.wait(20);
        return count===0&&!node.hasAttribute('aria-busy')&&!node.hasAttribute('data-copy-state');
    })()`);
    await probe('fallbackFocus',`(async()=>{
        const node=c.button();node.focus();
        document.execCommand=()=>true;
        const result=c.api.copyText('example');c.writes.pop().reject(new Error('unavailable'));
        return (await result).ok&&document.activeElement===node&&!document.querySelector('textarea');
    })()`);
    if(expectFix) {
        await check(`(async()=>{
            const node=c.button();
            const first=c.api.copyText('first',{trigger:node}),second=c.api.copyText('second',{trigger:node});
            c.writes.pop().resolve();c.writes.pop().resolve();
            return (await first).text==='first'&&(await second).text==='second';
        })()`,'overlapping callers each receive their own result');
        await check(`(async()=>{
            const area=document.body.appendChild(document.createElement('span'));area.id='copy-author-live';
            const node=c.button();node.setAttribute('data-copy-live-id',area.id);
            node.setAttribute('aria-describedby','help');node.setAttribute('jq-copy-trigger','');
            node.setAttribute('data-copy-text','example');node.setAttribute('data-copy-success','已复制');
            JquanUI.enhance(node);node.click();c.writes.pop().resolve();await c.wait(15);
            const updated=area.textContent==='已复制';
            node.remove();await c.wait(65);
            return updated&&area.isConnected&&node.getAttribute('aria-describedby')==='help';
        })()`,'custom message and externally owned live region');
        await check(`(async()=>{
            const node=c.declarative();node.click();const stale=c.writes.pop();
            node.remove();await c.wait(65);document.body.appendChild(node);JquanUI.enhance(node);
            node.click();const fresh=c.writes.pop();stale.resolve();await c.wait(5);
            const owned=node.dataset.copyState==='copying';
            fresh.resolve();await c.wait(10);return owned&&node.dataset.copyState==='success';
        })()`,'old completion leaves remounted trigger alone');
        await check(`(async()=>{
            const nodes=[c.button(),c.button()];
            for(const node of nodes){
                node.setAttribute('data-copy-live-id','shared-copy-region');node.setAttribute('jq-copy-trigger','');JquanUI.enhance(node);
            }
            const region=document.getElementById('shared-copy-region');
            nodes[0].remove();await c.wait(65);
            const alive=region.isConnected;nodes[1].remove();await c.wait(65);
            return alive&&!region.isConnected;
        })()`,'generated region is kept until the last user leaves');
        await check(`(async()=>{
            const frame=document.body.appendChild(document.createElement('iframe'));
            const doc=frame.contentDocument;doc.body.innerHTML='<input value="  sample  ">';
            const input=doc.querySelector('input');input.focus();let used=0;
            doc.execCommand=()=>{used++;return true};
            const result=c.api.copyElement(input,{documentRef:doc});c.writes.pop().reject(Error('unavailable'));
            const copied=await result;
            return used===1&&copied.target===input&&copied.text==='sample'&&doc.activeElement===input;
        })()`,'fallback uses target document and restores focus');
    }
    return {assertions,flags,version:await evaluate('JquanUIComponents.copy.version')};
};
