import type { JquanRuntimeApi, TaskInboxState } from '../dist/index';

export async function mountTasks(runtime: JquanRuntimeApi, host: HTMLElement) {
    const api = await runtime.import('taskInbox', { install: false });
    const handle = api.mount(host, {
        items: [{ id: 0, title: 'Review', status: 'pending' }],
        labels: { snooze: '稍后处理', status: { pending: '待处理' } }
    });
    const state: TaskInboxState | null | undefined = handle?.snooze(0);
    host.addEventListener('jquan:task-inbox:change', ({detail}) => {
        if (detail.action === 'snooze') detail.taskId.toUpperCase();
        // @ts-expect-error Only markDone and snooze changes have a taskId.
        detail.taskId.toUpperCase();
    });
    // @ts-expect-error The API accepts a task ID.
    handle?.markDone({ id: 0 });
    return state?.items[0]?.status;
}
