import type { ApprovalFlowState, JquanRuntimeApi } from '../dist/index';

export async function mountFlow(runtime: JquanRuntimeApi, root: HTMLElement) {
    const api = await runtime.import('approvalFlow.js', { install: false });
    const handle = api.mount(root, { steps: [{ id: 0 }], labels: { status: { current: '审核中' } } });
    const state: ApprovalFlowState | null | undefined = handle?.approve(0);
    root.addEventListener('jquan:approval-flow:change', ({ detail }) => {
        if (detail.action === 'approve') return detail.stepId.toUpperCase();
    });
    // @ts-expect-error A step ID must be a string or number.
    handle?.reject({ id: 0 });
    return state?.steps;
}
