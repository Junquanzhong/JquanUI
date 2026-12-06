'use strict';
const assert = require('node:assert/strict');

module.exports = async ({ evaluate, expectFix }) => {
    const flags = await evaluate(`(async () => {
        const api = await JquanUI.import('navigationBuilder', { install: false });
        const event = 'jquan:navigation-builder:change';
        const items = [{ id: 'one', label: 'First' }, { id: 'two', label: 'Second' }];
        function mount(id = '', options = {}, root = document.createElement('section')) {
            root.id = id;
            document.body.append(root);
            return { root, handle: api.mount(root, { items, ...options }) };
        }
        const control = (root, name, id) => root.querySelector('[jq-navigation-builder-' + name + ']' + (id == null ? '' : '[data-item-id="' + id + '"]'));
        const flags = {};
        {
            const a = mount('same'), b = mount('same');
            const copied = document.body.appendChild(document.createElement('section'));
            copied.dataset.navigationBuilderId = a.handle.id;
            const c = api.mount(copied);
            a.handle.destroy();
            flags.identity = a.handle !== b.handle && c !== a.handle && api.mount(b.root) === b.handle;
        }
        {
            const { root, handle } = mount();
            handle.destroy();
            const next = api.mount(root, { items });
            let changes = 0;
            root.addEventListener(event, () => changes++);
            const results = [handle.state(), handle.items(), handle.setItems([]), handle.appendItem(), handle.removeItem('one')];
            flags.retired = results.every(value => value === null) && !handle.destroy() && changes === 0 &&
                api.mount(root) === next && next.items().length === 2;
        }
        {
            const { root, handle } = mount();
            const input = control(root, 'label', 'one');
            input.focus();input.setSelectionRange(2,2);
            handle.appendItem({ id: 'three' });
            handle.setItems([items[1], items[0], { id: 'three' }]);
            flags.stableEditing = input === control(root, 'label', 'one') && document.activeElement === input &&
                input.selectionStart === 2 && handle.items()[0].id === 'two';
        }
        {
            const { root, handle } = mount();
            const down = control(root, 'down', 'one');
            down.focus();down.click();
            const moved = handle.items()[1].id === 'one' && document.activeElement === down && down === control(root, 'down', 'one') &&
                down.getAttribute('aria-disabled') === 'true';
            const remove = control(root, 'remove', 'one');
            remove.focus();remove.click();
            flags.actions = moved && document.activeElement === control(root, 'remove', 'two');
        }
        {
            const root = document.createElement('section');
            root.className = 'business-host';
            const foreign = root.appendChild(document.createElement('button'));
            foreign.setAttribute('jq-navigation-builder-add', '');
            const { handle } = mount('', {}, root);
            root.append(foreign);foreign.click();
            const ignored = handle.items().length === 2;
            handle.destroy();
            const old = control(root,'add');
            const next = api.mount(root, { items });
            flags.ownership = ignored && root.contains(foreign) && root.classList.contains('business-host') &&
                root.children.length === 2 && !old.isConnected && next.items().length === 2;
        }
        {
            const { root, handle } = mount('', { items: [{ id: 0, label: 'Zero' }, {}],
                labels: { add: '添加', label: '名称', help: '编辑菜单' } });
            const input = control(root, 'label', 0);
            input.value = 'Edited';input.dispatchEvent(new Event('input', { bubbles: true }));
            handle.appendItem({});handle.appendItem({});
            const rows = handle.items();
            flags.numericAndLabels = rows[0].id === 0 && rows[0].label === 'Edited' &&
                new Set(rows.map(row => row.id)).size === rows.length && control(root, 'add').textContent === '添加' &&
                input.getAttribute('aria-label') === '名称' && root.textContent.includes('编辑菜单');
        }
        {
            const { root, handle } = mount();
            root.addEventListener(event, () => handle.setItems(items), { once: true });
            flags.reentry = handle.appendItem() === null && handle.items().length === 2;
        }
        {
            await JquanUI.import('navigationBuilder');
            const { root, handle } = mount();
            root.setAttribute('jq-navigation-builder', '');JquanUI.enhance(root);root.remove();
            for (let i=0;i<20&&handle.state();i++) await new Promise(resolve=>setTimeout(resolve,20));
            flags.teardown = handle.state() === null && !api.destroy(root) && Boolean(control(root,'add'));
        }
        const { root, handle } = mount('', { items: [{ id:'one', label:'<em>Text</em>', extra:{n:1} }, {id:'two'}] });
        const input = control(root, 'label', 'one');
        if (root.querySelector('em') || input.value !== '<em>Text</em>') throw Error('Plain text');
        let detail;
        root.addEventListener(event, event => { detail=event.detail;detail.items[0].extra.n=2; }, { once:true });
        input.value='Edited';input.dispatchEvent(new Event('input', { bubbles:true }));
        const state=handle.state();
        if (detail.action !== 'edit' || detail.itemId !== 'one' || state.items[0].extra.n !== 1 ||
            state.tree[0].label !== 'Edited' || state.tree === state.items) throw Error('Event and independent tree snapshot');
        state.items[0].extra.n=3;
        if (handle.items()[0].extra.n !== 1) throw Error('Read isolation');
        return flags;
    })()`);
    assert.equal(Object.keys(flags).length, 8);
    for (const [name, observed] of Object.entries(flags)) assert.equal(observed, expectFix, name);
    return { assertions: 11, flags, version: await evaluate('JquanUIComponents.navigationBuilder.version') };
};
