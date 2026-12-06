'use strict';
const assert = require('node:assert/strict');

module.exports = async ({ evaluate, expectFix }) => {
    const flags = await evaluate(`(async () => {
        const api = await JquanUI.import('dashboardStats', { install: false });
        const event = 'jquan:dashboard-stats:change';
        const initial = [{ key: 'views', label: 'Views', value: 0 }, { key: 'orders', label: 'Orders', value: 12 }];
        function mount(id = '', items = initial, root = document.createElement('section')) {
            root.id = id;
            document.body.append(root);
            return { root, handle: api.mount(root, { items }) };
        }
        const flags = {};
        {
            const a = mount('same'), b = mount('same');
            const copied = document.body.appendChild(document.createElement('section'));
            copied.dataset.dashboardStatsId = a.handle.id;
            const c = api.mount(copied);
            a.handle.destroy();
            flags.identity = a.handle !== b.handle && c !== a.handle && api.mount(b.root) === b.handle;
        }
        {
            const {root, handle} = mount();
            handle.destroy();
            const replacement = api.mount(root, { items: [{label:'Replacement'}] });
            let calls = 0;
            root.addEventListener(event, () => calls++);
            flags.retired = handle.state() === null && handle.setItems([]) === null && !handle.destroy() &&
                calls === 0 && api.mount(root) === replacement && root.textContent.includes('Replacement');
        }
        {
            const {root, handle} = mount();
            const [views, orders] = root.children;
            views.tabIndex = 0;
            views.focus();
            handle.setItems([{ ...initial[1], value: 24 }, { ...initial[0], value: 3, delta: '-1', trend: 'down' }]);
            flags.keyed = root.children[0] === orders && root.children[1] === views &&
                views.textContent.includes('3-1') && views.querySelector('.text-rose-600') &&
                orders.textContent.includes('24') && document.activeElement === views;
            flags.keyed = Boolean(flags.keyed);
        }
        {
            const root = document.createElement('section');
            root.className = 'business-host';
            const note = root.appendChild(document.createElement('button'));
            note.textContent = 'Business note';
            const { handle } = mount('', undefined, root);
            root.append(note);
            note.focus();
            handle.setItems([]);
            const preserved = root.firstElementChild === note && document.activeElement === note;
            handle.setItems([{key:'only',label:'Current'}]);
            handle.destroy();
            const old = root.querySelector('section');
            const fresh = api.mount(root, { items: [{key:'only',label:'New'}] });
            flags.owned = preserved && old.parentNode === null && root.children.length === 2 &&
                root.contains(note) && root.classList.contains('business-host') && fresh.state().items.length === 1;
        }
        {
            const {root, handle} = mount('', [{key:'zero',value:0,delta:0,trend:'down'}]);
            flags.zeroDelta = root.firstElementChild.children[2].textContent === '0' &&
                handle.state().items[0].delta === 0;
        }
        {
            const {root, handle} = mount();
            root.addEventListener(event, () => handle.setItems([{label:'Latest'}]), {once:true});
            flags.reentry = handle.setItems([{label:'Stale'}]) === null &&
                handle.state().items[0].label === 'Latest' && root.textContent.includes('Latest');
        }
        {
            const {root, handle} = mount();
            let next;
            root.addEventListener(event, () => { handle.destroy();next = api.mount(root, {items:[{label:'Remount'}]}); }, {once:true});
            flags.remount = handle.setItems([]) === null && api.mount(root) === next &&
                root.children.length === 1 && root.textContent.includes('Remount');
        }
        {
            await JquanUI.import('dashboardStats');
            const {root, handle} = mount();
            root.setAttribute('jq-dashboard-stats', '');JquanUI.enhance(root);root.remove();
            for (let i=0;i<20&&handle.state();i++) await new Promise(resolve=>setTimeout(resolve,20));
            flags.teardown = handle.state() === null && !api.destroy(root) && root.textContent.includes('Views');
        }

        const data = [{key:7, label:'<em>Text</em>', extra:{n:1}}, {key:7,label:'Duplicate'}];
        const {root, handle} = mount('', data);
        let detail;
        root.addEventListener(event, e => { detail = e.detail;e.detail.items[0].extra.n = 3; });
        const result = handle.setItems(data);
        if (root.querySelector('em') || !root.textContent.includes('<em>Text</em>')) throw Error('Plain text');
        if (result.items[0].extra.n !== 1 || result.items[0].key !== 7 || result.items.length !== 2 ||
            detail.action !== 'setItems' || detail.id !== handle.id) throw Error('Compatible event, duplicates and snapshot');
        result.items[0].extra.n=4;
        if (handle.state().items[0].extra.n !== 1) throw Error('Independent state');
        return flags;
    })()`);
    assert.equal(Object.keys(flags).length, 8);
    for (const [name, observed] of Object.entries(flags)) assert.equal(observed, expectFix, name);
    return { assertions: 11, flags, version: await evaluate('JquanUIComponents.dashboardStats.version') };
};
