'use strict';
const assert = require('node:assert/strict');

module.exports = async ({ evaluate, expectFix }) => {
    const flags = await evaluate(`(async () => {
        const api = await JquanUI.import('reviewQueuePanel', { install: false });
        const event = 'jquan:review-queue-panel:change';
        function host(id = '') {
            const root = document.createElement('section');
            root.id = id;
            document.body.append(root);
            return root;
        }
        function mount(root = host(), items = [{ id: 'one', title: 'Pending' }], options = {}) {
            return { root, handle: api.mount(root, { items, ...options }) };
        }
        const flags = {};
        {
            const a = mount(host('duplicate')), b = mount(host('duplicate'));
            a.handle.destroy();
            const copied = host();
            copied.dataset.reviewQueuePanelId = b.handle.id;
            flags.hostIdentity = a.handle !== b.handle && api.mount(b.root) === b.handle && api.mount(copied) !== b.handle;
        }
        {
            const { root, handle } = mount();
            handle.destroy();
            const next = api.mount(root, { items: [{ id: 'one' }] });
            let calls = 0;
            root.addEventListener(event, () => calls++);
            const results = [handle.approve('one'), handle.reject('one'), handle.focus('one'), handle.setItems([]), handle.state()];
            flags.retired = results.every(result => result === null) && !handle.destroy() && calls === 0
                && api.mount(root) === next && next.state().items[0].status === 'pending';
        }
        {
            const { root, handle } = mount();
            const button = root.querySelector('button');
            button.focus();
            button.click();
            flags.focus = document.activeElement === button && root.querySelector('button') === button
                && handle.state().items[0].status === 'approved' && root.textContent.includes('approved');
        }
        {
            const root = host();
            root.className = 'business-host';
            const sibling = root.appendChild(document.createElement('button'));
            sibling.setAttribute('jq-review-action', 'reject');
            sibling.dataset.reviewId = 'one';
            const { handle } = mount(root);
            root.append(sibling);
            sibling.click();
            const ignored = handle.state().items[0].status === 'pending';
            handle.setItems([{id:'one'}]);
            handle.destroy();
            flags.ownership = ignored && root.childNodes.length === 1 && root.firstChild === sibling
                && root.className === 'business-host';
        }
        {
            const { root, handle } = mount(host(), [{ id: 0, title: 'Zero', meta: '摘要' }],
                { labels: { approve: '通过', reject: '驳回', status: { approved: '已通过' } } });
            const buttons = root.querySelectorAll('button');
            buttons[0].click();
            flags.numericAndLabels = buttons[0].textContent === '通过' && buttons[1].textContent === '驳回'
                && root.textContent.includes('摘要 · 已通过') && handle.state().items[0].id === 0
                && handle.state().items[0].status === 'approved';
        }
        {
            const { root, handle } = mount();
            root.addEventListener(event, () => handle.reject('one'), { once: true });
            flags.reentry = handle.approve('one') === null && handle.state().items[0].status === 'rejected';
        }
        {
            const { root, handle } = mount();
            let calls = 0;
            root.addEventListener(event, () => calls++);
            handle.approve('one');
            handle.approve('one');
            flags.repeat = calls === 1;
        }
        {
            await JquanUI.import('reviewQueuePanel');
            const { root, handle } = mount();
            root.setAttribute('jq-review-queue-panel', '');
            JquanUI.enhance(root);
            root.remove();
            for (let i = 0; i < 20 && handle.state(); i++) await new Promise(resolve => setTimeout(resolve, 20));
            flags.teardown = handle.state() === null && !api.destroy(root) && !root.querySelector('button');
        }

        const { root, handle } = mount(host(), [{ id: 'one', title: '<em>Text</em>', extra: { value: 1 } }]);
        const actions = [];
        root.addEventListener(event, ({ detail }) => { actions.push(detail.action); detail.items[0].extra.value = 2; });
        const approved = handle.approve('one');
        if (approved.items[0].extra.value !== 1 || !root.textContent.includes('<em>Text</em>') || root.querySelector('em'))
            throw Error('Plain text and snapshots');
        approved.items[0].extra.value = 3;
        if (handle.state().items[0].extra.value !== 1) throw Error('Independent snapshots');
        handle.reject('one'); handle.focus('unloaded');
        if (actions.join(',') !== 'approve,reject,focus' || handle.state().focused !== 'unloaded')
            throw Error('Existing event and logical selection semantics');
        return flags;
    })()`);
    for (const [name, observed] of Object.entries(flags)) assert.equal(observed, expectFix, name);
    return { assertions: Object.keys(flags).length + 3, flags, version: await evaluate('JquanUIComponents.reviewQueuePanel.version') };
};
