import type { JquanRuntimeApi, QuickActionLauncherState } from '../dist/index';

export async function mountLauncher(runtime: JquanRuntimeApi, root: HTMLElement) {
    const api = await runtime.import('quickActionLauncher.js', { install: false });
    const handle = api.mount(root, { items: [{ id: 0, title: 'Docs' }], labels: { search: '搜索' } });
    const state: QuickActionLauncherState | null | undefined = handle?.execute(0);
    root.addEventListener('jquan:quick-action-launcher:execute', ({ detail }) => detail.actionId.toUpperCase());
    // @ts-expect-error execute takes an ID.
    handle?.execute({ id: 0 });
    return state?.visible;
}
