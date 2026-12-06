'use strict';
const assert = require('node:assert/strict');

module.exports = async ({ evaluate, expectFix }) => {
    const flags = await evaluate(`(async () => {
        const api = await JquanUI.import('auditTimeline', { install: false });
        const event = 'jquan:audit-timeline:change';
        function mount(id = '', items = [{ title: 'Initial' }], root = document.createElement('section')) {
            root.id = id;
            document.body.append(root);
            return { root, handle: api.mount(root, { items }) };
        }
        const flags = {};
        {
            const a = mount('same'), b = mount('same');
            const copied = document.body.appendChild(document.createElement('section'));
            copied.dataset.auditTimelineId = a.handle.id;
            const c = api.mount(copied);
            a.handle.destroy();
            flags.hostIdentity = a.handle !== b.handle && c !== a.handle && api.mount(b.root) === b.handle;
        }
        {
            const { root, handle } = mount();
            handle.destroy();
            const next = api.mount(root, { items: [{ title: 'Replacement' }] });
            let changes = 0;
            root.addEventListener(event, () => changes++);
            const results = [handle.prepend({}), handle.setItems([]), handle.state()];
            flags.retired = results.every(value => value === null) && !handle.destroy() && changes === 0
                && api.mount(root) === next && root.textContent.includes('Replacement');
        }
        {
            const { root, handle } = mount();
            const first = root.firstElementChild;
            first.tabIndex = 0;
            first.focus();
            handle.prepend({ title: 'New' });
            flags.incremental = first === root.lastElementChild && document.activeElement === first
                && root.firstElementChild.textContent.includes('New');
        }
        {
            const root = document.createElement('section');
            root.classList.add('business-host');
            const note = root.appendChild(document.createElement('p'));
            const { handle } = mount('', undefined, root);
            handle.setItems([{ title: 'Replacement' }]);
            const view = root.lastElementChild;
            handle.destroy();
            const retained = view.parentNode === root;
            const next = api.mount(root, { items: [{ title: 'Remount' }] });
            flags.ownership = retained && root.firstElementChild === note && root.classList.contains('business-host')
                && root.children.length === 2 && view.parentNode === null && next.state().items[0].title === 'Remount';
        }
        {
            const { handle } = mount('', [{}, { id: 'audit-0' }, { id: 0 }, { id: 'same' }, { id: 'same' }]);
            handle.prepend({});handle.prepend({});
            const ids = handle.state().items.map(item => item.id);
            flags.ids = ids.includes(0) && ids.filter(id => id === 'audit-0').length === 1 &&
                ids.filter(id => id === 'same').length === 2 && new Set(ids).size === ids.length - 1;
        }
        {
            const { root, handle } = mount();
            root.addEventListener(event, () => handle.setItems([{ title: 'Latest' }]), { once: true });
            flags.reentry = handle.prepend({}) === null && handle.state().items[0].title === 'Latest';
        }
        {
            const { root, handle } = mount();
            let replacement;
            root.addEventListener(event, () => {
                handle.destroy();replacement = api.mount(root, { items: [{ title: 'Remount' }] });
            }, { once: true });
            flags.eventRemount = handle.prepend({}) === null && api.mount(root) === replacement
                && root.children.length === 1 && root.textContent.includes('Remount');
        }
        {
            await JquanUI.import('auditTimeline');
            const { root, handle } = mount();
            root.setAttribute('jq-audit-timeline', '');JquanUI.enhance(root);root.remove();
            for (let i = 0; i < 20 && handle.state(); i++) await new Promise(resolve => setTimeout(resolve, 20));
            flags.teardown = handle.state() === null && !api.destroy(root) && root.textContent.includes('Initial');
        }
        const item = { title: '<em>Text</em>', actor: '系统', target: '业务页', extra: { value: 1 } };
        const { root, handle } = mount('', [item]);
        item.extra.value = 2;
        const actions = [];
        root.addEventListener(event, ({ detail }) => { actions.push(detail.action);detail.items.length = 0; });
        const snapshot = handle.prepend({ title: '发布完成' });
        if (snapshot.items[1].extra.value !== 1 || !root.textContent.includes('<em>Text</em>') || root.querySelector('em'))
            throw Error('Plain text and cloned inputs');
        snapshot.items[1].extra.value = 3;
        if (handle.state().items[1].extra.value !== 1) throw Error('Independent snapshots');
        handle.setItems([]);
        if (actions.join(',') !== 'prepend,setItems') throw Error('Event compatibility');
        const frame = document.body.appendChild(document.createElement('iframe'));
        const foreign = frame.contentDocument.body.appendChild(frame.contentDocument.createElement('section'));
        const foreignHandle = api.mount(foreign, { items: [{ title: 'Foreign' }] });
        if (!foreignHandle || foreign.firstChild.ownerDocument !== foreign.ownerDocument) throw Error('Cross-document mount');
        foreignHandle.destroy();
        frame.remove();
        return flags;
    })()`);
    assert.equal(Object.keys(flags).length, 8);
    for (const [name, observed] of Object.entries(flags)) assert.equal(observed, expectFix, name);
    return { assertions: 12, flags, version: await evaluate('JquanUIComponents.auditTimeline.version') };
};
