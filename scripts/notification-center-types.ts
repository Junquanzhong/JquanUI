import type { JquanRuntimeApi, NotificationPanelState } from '../dist/index';

export async function mountNotices(runtime: JquanRuntimeApi, host: HTMLElement) {
    const api = await runtime.import('notificationCenterPanel', { install: false });
    const handle = api.mount(host, {items:[{id:0,title:'Review'}], labels:{markRead:'标为已读'}});
    const state: NotificationPanelState | null | undefined = handle?.markRead(0);
    host.addEventListener('jquan:notification-center-panel:change', ({detail}) => {
        if (detail.action === 'markRead') detail.noticeId.toUpperCase();
        // @ts-expect-error Other actions omit noticeId.
        detail.noticeId.toUpperCase();
    });
    // @ts-expect-error Only string and numeric IDs are supported.
    handle?.markRead({id:0});
    return state?.unreadCount;
}
