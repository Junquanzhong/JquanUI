import type { JquanRuntimeApi, ReviewQueueState } from '../dist/index';

export async function mountQueue(runtime: JquanRuntimeApi, root: HTMLElement) {
    const api = await runtime.import('reviewQueuePanel.js', { install: false });
    const handle = api.mount(root, { items: [{ id: 0 }], labels: { approve: '通过', status: { pending: '待审核' } } });
    const state: ReviewQueueState | null | undefined = handle?.approve(0);
    root.addEventListener('jquan:review-queue-panel:change', ({ detail }) => {
        if (detail.action !== 'setItems') return String(detail.reviewId);
    });
    // @ts-expect-error Review IDs are strings or numbers.
    handle?.reject({ id: 0 });
    return state?.items;
}
