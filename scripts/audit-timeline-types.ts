import type { AuditTimelineState, JquanRuntimeApi } from '../dist/index';

export async function mountAudit(runtime: JquanRuntimeApi, root: HTMLElement) {
    const api = await runtime.import('auditTimeline.js', { install: false });
    const handle = api.mount(root, { items: [{ id: 0, actor: 'Ada' }] });
    const snapshot: AuditTimelineState | null | undefined = handle?.prepend({ title: 'Published' });
    root.addEventListener('jquan:audit-timeline:change', ({ detail }) => {
        const action: 'setItems' | 'prepend' = detail.action;
        return action;
    });
    // @ts-expect-error prepend accepts a record.
    handle?.prepend('text');
    return snapshot?.items;
}
