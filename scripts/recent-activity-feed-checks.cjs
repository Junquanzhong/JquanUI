'use strict';
const assert = require('node:assert/strict');

module.exports = async ({ evaluate, expectFix }) => {
    const flags = await evaluate(`(async () => {
        const api = await JquanUI.import('recentActivityFeed', { install: false });
        const event = 'jquan:recent-activity-feed:change';
        function host(id = '') {
            const root = document.createElement('section');
            root.id = id;
            document.body.append(root);
            return root;
        }
        function mount(items = [{ title: 'Initial' }], root = host()) {
            return { root, feed: api.mount(root, { items }) };
        }
        const flags = {};
        {
            const a = mount(undefined, host('duplicate'));
            const b = mount(undefined, host('duplicate'));
            a.feed.destroy();
            const c = host();
            c.setAttribute('data-recent-activity-feed-id', b.feed.id);
            flags.hostIdentity = api.mount(b.root) === b.feed && api.mount(c) !== b.feed
                && api.destroy(b.root) && !api.destroy(b.root);
        }
        {
            const { root, feed } = mount();
            feed.destroy();
            const replacement = api.mount(root, { items: [{ title: 'Replacement' }] });
            let events = 0;
            root.addEventListener(event, () => events++);
            const results = [feed.append({}), feed.prepend({}), feed.setItems([]), feed.clear(), feed.state(), feed.destroy()];
            flags.retiredHandle = results.slice(0, 5).every(r => r === null) && results[5] === false
                && events === 0 && root.textContent.includes('Replacement') && api.mount(root) === replacement;
        }
        {
            const { root, feed } = mount();
            const article = root.querySelector('article');
            article.tabIndex = 0;
            article.focus();
            feed.prepend({ title: 'First' });
            feed.append({ title: 'Last' });
            const cards = root.querySelectorAll('article');
            flags.incremental = cards[1] === article && document.activeElement === article
                && cards[0].textContent.includes('First') && cards[2].textContent.includes('Last');
        }
        {
            const root = host();
            root.classList.add('business-host');
            const sibling = root.appendChild(document.createElement('article'));
            sibling.dataset.activityId = 'activity-0';
            const { feed } = mount(undefined, root);
            feed.setItems([{ title: 'Replacement' }]);
            const survivedReplace = sibling.parentNode === root;
            feed.clear();
            feed.append({});
            feed.destroy();
            flags.ownedNodes = survivedReplace && root.childNodes.length === 1 && root.firstChild === sibling
                && root.className === 'business-host';
        }
        {
            const { feed } = mount([{}, { id: 'activity-0' }, { id: 0 }, { id: 'other' }, { id: 'other' }]);
            feed.prepend({});
            feed.append({});
            const ids = feed.state().items.map(i => i.id);
            flags.generatedIds = ids.filter(id => id === 'activity-0').length === 1 &&
                ids.includes(0) && ids.filter(id => id === 'other').length === 2 && new Set(ids).size === ids.length - 1;
        }
        {
            const { root, feed } = mount();
            root.addEventListener(event, () => feed.clear(), { once: true });
            flags.nestedUpdate = feed.append({}) === null && feed.state().items.length === 0;
        }
        {
            const { root, feed } = mount();
            let replacement;
            root.addEventListener(event, () => {
                feed.destroy();
                replacement = api.mount(root, { items: [{ title: 'Remount' }] });
            }, { once: true });
            flags.eventRemount = feed.prepend({}) === null && api.mount(root) === replacement
                && root.querySelectorAll('article').length === 1 && root.textContent.includes('Remount');
        }
        {
            await JquanUI.import('recentActivityFeed');
            const { root, feed } = mount();
            root.setAttribute('jq-recent-activity-feed', '');
            JquanUI.enhance(root);
            root.remove();
            for (let i = 0; i < 20 && feed.state(); i++) await new Promise(resolve => setTimeout(resolve, 20));
            flags.declarativeTeardown = feed.state() === null && !api.destroy(root) && !root.querySelector('article');
        }
        const item = { title: '<em>Plain</em>', body: 'A & B', extra: { number: 1 } };
        const { root, feed } = mount([item]);
        item.extra.number = 2;
        const actions = [];
        root.addEventListener(event, ({ detail }) => {
            actions.push(detail.action);
            detail.items.length = 0;
        });
        const snapshot = feed.append({});
        if (!root.textContent.includes('<em>Plain</em>') || root.querySelector('em') || snapshot.items[0].extra.number !== 1)
            throw Error('Plain text and independent snapshots');
        snapshot.items[0].extra.number = 3;
        if (feed.state().items[0].extra.number !== 1) throw Error('Snapshot isolation');
        feed.prepend({}); feed.setItems([]); feed.clear();
        if (actions.join(',') !== 'append,prepend,setItems,clear') throw Error('Event compatibility');
        const frame = document.body.appendChild(document.createElement('iframe'));
        const foreign = frame.contentDocument.body.appendChild(frame.contentDocument.createElement('section'));
        const foreignFeed = api.mount(foreign, { items: [{ title: 'Foreign' }] });
        if (!foreignFeed || foreign.firstChild.ownerDocument !== foreign.ownerDocument) throw Error('Cross-document mount');
        foreignFeed.destroy();
        frame.remove();
        return flags;
    })()`);
    for (const [name, observed] of Object.entries(flags)) assert.equal(observed, expectFix, name);
    return { assertions: Object.keys(flags).length + 4, flags, version: await evaluate('JquanUIComponents.recentActivityFeed.version') };
};

