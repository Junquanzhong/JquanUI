import type { CommentThreadState, JquanRuntimeApi } from '../dist/index';

export async function mountThread(runtime: JquanRuntimeApi, root: HTMLElement) {
    const api = await runtime.import('commentThread.js', { install: false });
    const handle = api.mount(root, { items: [{ id: 0, content: 'Review' }], replyMode: 'request', labels: { reply: '回复' } });
    const next: CommentThreadState | null | undefined = handle?.reply(0, { content: 'Done' });
    root.addEventListener('jquan:comment-thread:reply-request', ({ detail }) => detail.commentId.toUpperCase());
    root.addEventListener('jquan:comment-thread:change', ({ detail }) => {
        if (detail.action === 'reply') return detail.commentId.toUpperCase();
    });
    // @ts-expect-error A reply must be a record.
    handle?.reply(0, 'Done');
    return next?.items;
}
