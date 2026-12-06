import type { DashboardStatsState, JquanRuntimeApi } from '../dist/index';

export async function mountStats(runtime: JquanRuntimeApi, root: HTMLElement) {
    const api = await runtime.import('dashboardStats.js', { install: false });
    const handle = api.mount(root, { items: [{ key: 0, value: 12, delta: 0, trend: 'down' }] });
    const snapshot: DashboardStatsState | null | undefined = handle?.setItems([{ key: 0, value: 14, delta: '+2' }]);
    root.addEventListener('jquan:dashboard-stats:change', ({ detail }) => {
        const action: 'setItems' = detail.action;
        return action;
    });
    // @ts-expect-error setItems requires an array of metrics.
    handle?.setItems({ value: 0 });
    return snapshot?.items;
}
