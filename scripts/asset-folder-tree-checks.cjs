'use strict';
const assert = require('node:assert/strict');

module.exports = async ({ evaluate, expectFix }) => {
    const flags = await evaluate(`(async () => {
        const api = await JquanUI.import('assetFolderTree', { install: false });
        const event = 'jquan:asset-folder-tree:change';
        const items = [{ id: 'media', title: 'Media', children: [{ id: 0, title: 'Images', children: [{ id: 'draft', title: 'Draft' }] }] }];
        function mount(options = {}, id = '', root = document.createElement('aside')) {
            root.id = id;
            document.body.append(root);
            const handle = api.mount(root, {items, ...options});
            return {root, handle, button: key => root.querySelector('[jq-asset-folder-item][data-folder-id="' + key + '"]')};
        }
        const flags = {};
        {
            const a = mount({}, 'same'), b = mount({}, 'same');
            const copied = document.body.appendChild(document.createElement('aside'));
            copied.dataset.assetFolderTreeId = a.handle.id;
            const c = api.mount(copied);
            a.handle.destroy();
            flags.hostIdentity = a.handle !== b.handle && c !== a.handle && api.mount(b.root) === b.handle;
        }
        {
            const {root,handle} = mount();
            handle.destroy();
            const next = api.mount(root, {items});
            const results = [handle.activate('media'),handle.toggle('media'),handle.setItems([]),handle.state()];
            flags.retired = results.every(value => value === null) && !handle.destroy() && api.mount(root) === next;
        }
        {
            const { root, button } = mount();
            const original = button('media');
            original.focus();original.click();
            flags.activationFocus = original === button('media') && document.activeElement === original &&
                original.getAttribute('aria-current') === 'true' && Boolean(root.querySelector('[data-folder-id="0"]'));
        }
        {
            const {root,handle,button} = mount();
            const disclosure = root.querySelector('[jq-asset-folder-toggle]');
            if (!disclosure) flags.disclosure = false;
            else {
                disclosure.focus();disclosure.click();
                const open = disclosure.getAttribute('aria-expanded') === 'true' && Boolean(button(0));
                button(0).focus();
                handle.toggle('media');
                flags.disclosure = open && document.activeElement === disclosure &&
                    disclosure.getAttribute('aria-expanded') === 'false' && !button(0);
            }
        }
        {
            const { handle,button } = mount();
            const state = handle.activate('draft');
            flags.ancestors = state.active === 'draft' && state.expanded.join(',') === 'media,0' &&
                button('draft')?.getAttribute('aria-current') === 'true' && button(0)?.textContent === 'Images';
        }
        {
            const { handle } = mount({ expanded:['media', 0] });
            const initial = handle.activate(0);
            handle.toggle('missing');handle.toggle('draft');
            const next = handle.setItems([{ id:'new' }]);
            flags.validState = initial.active === '0' && !next.expanded.length && next.active === 'new';
        }
        {
            const { handle } = mount({ items: [{ id:'folder-0', children: [{}, {}] }, {}] });
            const tree = handle.state().items;
            const ids = tree.flatMap(item => [item.id, ...item.children.map(child => child.id)]);
            flags.uniqueIds = new Set(ids).size === ids.length;
        }
        {
            const root = document.createElement('aside');
            root.className = 'business-host';
            const foreign = root.appendChild(document.createElement('button'));
            foreign.setAttribute('jq-asset-folder-item', '');
            foreign.dataset.folderId = 'other';
            const { handle } = mount({items:[{id:'media'},{id:'other'}]}, '', root);
            root.append(foreign);foreign.click();
            const skipped = handle.state().active === 'media';
            handle.setItems(items);handle.destroy();
            flags.owned = skipped && root.firstChild === foreign && root.childNodes.length === 1 && root.className === 'business-host';
        }
        {
            const {root,handle} = mount();
            root.addEventListener(event,()=>handle.activate('draft'),{once:true});
            flags.reentry = handle.toggle('media') === null && handle.state().active === 'draft';
        }
        {
            await JquanUI.import('assetFolderTree');
            const {root,handle} = mount();
            root.setAttribute('jq-asset-folder-tree','');JquanUI.enhance(root);
            root.remove();
            for(let i=0;i<20&&handle.state();i++) await new Promise(resolve=>setTimeout(resolve,20));
            flags.teardown = handle.state() === null && !api.destroy(root) && !root.firstChild;
        }
        const {root,handle} = mount({ items:[{id:'top',title:'<em>Top</em>',children:[{id:'leaf', custom:{n:1}}]}] });
        const actions = [];
        root.addEventListener(event, ({detail}) => { actions.push(detail.action);detail.items.length=0; });
        const snapshot = handle.toggle('top');
        if (root.querySelector('em') || !root.textContent.includes('<em>Top</em>')) throw Error('Text escaped');
        snapshot.items[0].children[0].custom.n = 2;
        if (handle.state().items[0].children[0].custom.n !== 1) throw Error('Snapshot isolation');
        handle.activate('leaf');handle.setItems([]);
        if (actions.join(',') !== 'toggle,activate,setItems') throw Error('Event compatibility');
        return flags;
    })()`);
    assert.equal(Object.keys(flags).length, 10);
    for (const [name, observed] of Object.entries(flags)) assert.equal(observed, expectFix, name);
    return { assertions: 13, flags, version: await evaluate('JquanUIComponents.assetFolderTree.version') };
};
