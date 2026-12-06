import type { JquanRuntimeApi, RecentActivityFeedState } from '../dist/index';

export async function mountFeed(runtime: JquanRuntimeApi, root: HTMLElement) {
    const api = await runtime.import('recentActivityFeed.js', { install: false });
    const handle = api.mount(root, { items: [{ id: 0, title: 'Release' }], classes: { badge: 'text-xs' } });
    const state: RecentActivityFeedState | null | undefined = handle?.prepend({ title: 'New activity' });
    root.addEventListener('jquan:recent-activity-feed:change', ({ detail }) => {
        const operation: 'setItems' | 'prepend' | 'append' | 'clear' = detail.action;
        return operation;
    });
    // @ts-expect-error Items must be objects.
    handle?.append('title');
    return state?.items;
}
