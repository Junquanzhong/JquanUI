'use strict';
const assert = require('node:assert/strict');
module.exports = async ({evaluate, expectFix}) => {
    const flags = await evaluate(`(async () => {
        const api = await JquanUI.import('commentThread', {install:false});
        const event = 'jquan:comment-thread:change';
        const request = 'jquan:comment-thread:reply-request';
        const target = (root, id) => root.querySelector('button[data-comment-id="' + id + '"]');
        function mount(options = {}, id = '', root = document.createElement('section')) {
            root.id = id;
            document.body.append(root);
            return { root, handle: api.mount(root, { items:[{id:'one',content:'Original'}], ...options }) };
        }
        const flags = {};
        {
            const a = mount({},'same'), b = mount({},'same');
            const copy = document.body.appendChild(document.createElement('section'));
            copy.dataset.commentThreadId = a.handle.id;
            const c = api.mount(copy);
            a.handle.destroy();
            flags.identity = a.handle !== b.handle && a.handle !== c && b.handle === api.mount(b.root);
        }
        {
            const {root,handle} = mount();
            handle.destroy();
            const next = api.mount(root, {items:[{id:'next',content:'New mount'}]});
            let events = 0;root.addEventListener(event,()=>events++);
            const results = [handle.state(),handle.setItems([]),handle.appendComment({}),handle.reply('one',{})];
            flags.retired = results.every(value=>value===null) && !handle.destroy() && events===0 &&
                api.mount(root)===next && root.textContent.includes('New mount');
        }
        {
            const {root,handle} = mount();
            const button = target(root,'one');button.focus();button.click();
            const child = handle.state().items[0].replies[0];
            handle.reply(child.id,{content:'Nested'});
            handle.appendComment({content:'Top'});
            flags.incremental = button===target(root,'one') && document.activeElement===button &&
                root.textContent.includes('Nested') && root.textContent.includes('Top');
        }
        {
            const {root,handle} = mount({replyMode:'request',labels:{reply:'回复'},items:[{id:0,content:'Numeric'}]});
            let detail, changes=0;root.addEventListener(request,e=>{detail=e.detail});root.addEventListener(event,()=>changes++);
            const button=target(root,0);button.click();
            const requested = detail?.commentId==='0' && handle.state().items[0].replies.length===0 && changes===0;
            handle.reply(0,{content:'Real reply'});
            flags.request = requested && changes===1 && button.textContent==='回复' && root.textContent.includes('Real reply');
        }
        {
            const root=document.createElement('section');root.className='business-host';
            const foreign=root.appendChild(document.createElement('button'));
            foreign.setAttribute('jq-comment-reply','');foreign.dataset.commentId='one';
            const {handle}=mount({},'',root);root.append(foreign);foreign.click();
            const ignored=handle.state().items[0].replies.length===0;
            handle.setItems([{id:'one',content:'Replacement'}]);
            const old=root.querySelector('article button');handle.destroy();old.click();
            const next=api.mount(root,{items:[{id:'new'}]});
            flags.ownership=ignored && root.contains(foreign) && !old.isConnected && root.classList.contains('business-host') && next.state().items.length===1;
        }
        {
            const {handle}=mount({items:[{}, {id:'comment-0',replies:[{},{}]}]});
            handle.appendComment({replies:[{}]});
            const ids=[];const visit=items=>items.forEach(item=>{ids.push(item.id);visit(item.replies)});
            visit(handle.state().items);
            handle.reply('comment-0',{});handle.reply('comment-0',{});
            ids.length=0;visit(handle.state().items);
            flags.uniqueIds=ids.length===8 && new Set(ids).size===ids.length;
        }
        {
            const {root,handle}=mount();
            root.addEventListener(event,()=>handle.setItems([{id:'new',content:'Latest'}]),{once:true});
            flags.reentry=handle.reply('one',{})===null && handle.state().items[0].id==='new' && root.textContent.includes('Latest');
        }
        {
            await JquanUI.import('commentThread');
            const {root,handle}=mount();
            root.setAttribute('jq-comment-thread','');JquanUI.enhance(root);root.remove();
            for(let i=0;i<20&&handle.state();i++) await new Promise(resolve=>setTimeout(resolve,20));
            flags.teardown=handle.state()===null && !api.destroy(root) && root.textContent.includes('Original');
        }

        const data=[{id:'one',content:'<em>Literal</em>',extra:{n:1}}];
        const {root,handle}=mount({items:data});
        data[0].extra.n=2;
        const actions=[];
        root.addEventListener(event,({detail})=>{actions.push(detail.action);detail.items.length=0;});
        const state=handle.reply('one',{content:'First'});
        if (root.querySelector('em') || !root.textContent.includes('<em>Literal</em>')) throw Error('Plain text');
        if (state.items[0].extra.n!==1) throw Error('Input snapshot');
        state.items[0].extra.n=3;
        if (handle.state().items[0].extra.n!==1) throw Error('Result snapshot');
        handle.reply('missing',{});handle.appendComment({});handle.setItems([]);
        if (actions.join(',')!=='reply,appendComment,setItems') throw Error('Compatible action names');
        return flags;
    })()`);
    assert.equal(Object.keys(flags).length,8);
    for (const [name,observed] of Object.entries(flags)) assert.equal(observed,expectFix,name);
    return {assertions:12,flags,version:await evaluate('JquanUIComponents.commentThread.version')};
};
