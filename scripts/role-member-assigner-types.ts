import type { JquanRuntimeApi, RoleMemberAssignerState } from '../dist/index';

export async function mountAssignments(runtime: JquanRuntimeApi, host: HTMLElement) {
    const api = await runtime.import('roleMemberAssigner', { install: false });
    const handle = api.mount(host, {
        roles: [{ key: 0, label: 'Editor' }],
        members: [{ id: 1, name: 'Ada' }],
        assignments: { 0: [1] },
        labels: { assign: '分配', remove: '移除' }
    });
    const state: RoleMemberAssignerState | null | undefined = handle?.toggle(1);
    host.addEventListener('jquan:role-member-assigner:change', ({detail}) => {
        if (detail.action === 'toggle') detail.memberId.toUpperCase();
        // @ts-expect-error Only toggle has a memberId.
        detail.memberId.toUpperCase();
    });
    // @ts-expect-error The API accepts a member ID.
    handle?.toggle({ id: 1 });
    return state?.assignments['0'];
}
