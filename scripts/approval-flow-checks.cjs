'use strict';
const assert = require('node:assert/strict');
module.exports = async ({ evaluate, expectFix }) => {
    const flags = await evaluate(`(async () => {
        const api = await JquanUI.import('approvalFlow', { install: false });
        const event = 'jquan:approval-flow:change';
        function mount(options = {}, id = '', root = document.createElement('section')) {
            root.id = id;
            document.body.append(root);
            const handle = api.mount(root, { steps: [{ id: 'one' }, { id: 'two' }], ...options });
            return { root, handle };
        }
        const flags = {};
        {
            const a = mount({}, 'same'), b = mount({}, 'same');
            const copy = document.body.appendChild(document.createElement('section'));
            copy.dataset.approvalFlowId = a.handle.id;
            const c = api.mount(copy);
            a.handle.destroy();
            flags.identity = a.handle !== b.handle && a.handle !== c && b.handle === api.mount(b.root);
        }
        {
            const { root, handle } = mount();
            handle.destroy();
            const next = api.mount(root, { steps: [{ id: 'new', title: 'New mount' }] });
            let events = 0;
            root.addEventListener(event, () => events++);
            const results = [handle.state(), handle.setSteps([]), handle.approve('one'), handle.reject('one')];
            flags.retired = results.every(result => result === null) && !handle.destroy() && events === 0 &&
                api.mount(root) === next && root.textContent.includes('New mount');
        }
        {
            const { root, handle } = mount();
            const button = root.querySelector('button');
            button.focus();
            button.click();
            const [one, two] = root.querySelectorAll('article');
            flags.focus = root.querySelector('button') === button && document.activeElement === button &&
                one.getAttribute('aria-current') === null && two.getAttribute('aria-current') === 'step' &&
                handle.state().steps.map(step => step.status).join(',') === 'completed,current';
        }
        {
            const { root, handle } = mount({ steps: [{ id: 0 }, { id: 'second' }], labels: {
                approve: '通过', reject: '驳回', status: { completed: '已通过', current: '审核中' }
            } });
            let detail;
            root.addEventListener(event, e => { detail = e.detail; });
            root.querySelector('button').click();
            flags.labelsAndNumeric = detail?.stepId === '0' && handle.state().steps[0].id === 0 &&
                handle.state().steps[0].status === 'completed' &&
                ['通过', '驳回', '已通过', '审核中'].every(label => root.textContent.includes(label));
        }
        {
            const root = document.createElement('section');
            root.className = 'business-host';
            const foreign = root.appendChild(document.createElement('button'));
            foreign.setAttribute('jq-approval-approve', '');
            foreign.dataset.stepId = 'one';
            const { handle } = mount({}, '', root);
            root.append(foreign);
            foreign.click();
            const ignored = handle.state().steps[0].status === 'current';
            handle.setSteps([{ id: 'one' }]);
            const old = root.querySelector('article button');
            handle.destroy();
            const retained = old.isConnected;
            api.mount(root);
            flags.ownership = ignored && retained && !old.isConnected && root.contains(foreign) && root.classList.contains('business-host');
        }
        {
            const { handle } = mount({ steps: [{}, { id: 'step-0' }, {}] });
            const ids = handle.state().steps.map(step => step.id);
            flags.generatedIds = ids[1] === 'step-0' && new Set(ids).size === ids.length;
        }
        {
            const { root, handle } = mount();
            root.addEventListener(event, () => handle.reject('one'), { once: true });
            flags.reentry = handle.approve('one') === null && handle.state().steps[0].status === 'rejected';
        }
        {
            await JquanUI.import('approvalFlow');
            const { root, handle } = mount();
            root.setAttribute('jq-approval-flow', '');
            JquanUI.enhance(root);
            root.remove();
            for (let i = 0; i < 20 && handle.state(); i++) await new Promise(resolve => setTimeout(resolve, 20));
            flags.teardown = handle.state() === null && !api.destroy(root) && Boolean(root.querySelector('button'));
        }

        const steps = [{ id: 'one', title: '<em>Literal</em>', extra: { n: 1 } }, { id: 'two' }];
        const { root, handle } = mount({ steps });
        steps[0].extra.n = 2;
        const actions = [];
        root.addEventListener(event, ({ detail }) => {
            actions.push(detail.action);
            if (detail.steps[0]?.extra) detail.steps[0].extra.n = 3;
        });
        const state = handle.approve('one');
        if (root.querySelector('em') || !root.textContent.includes('<em>Literal</em>')) throw Error('Plain text');
        if (state.steps[0].extra.n !== 1 || state.steps[1].status !== 'current') throw Error('Snapshot and next pending step');
        state.steps[0].extra.n = 4;
        if (handle.state().steps[0].extra.n !== 1) throw Error('Isolated results');
        handle.reject('missing');handle.reject('two');handle.setSteps([]);
        if (actions.join(',') !== 'approve,reject,setSteps') throw Error('Action contract');
        return flags;
    })()`);
    assert.equal(Object.keys(flags).length, 8);
    for (const [name, observed] of Object.entries(flags)) assert.equal(observed, expectFix, name);
    return { assertions: 12, flags, version: await evaluate('JquanUIComponents.approvalFlow.version') };
};
