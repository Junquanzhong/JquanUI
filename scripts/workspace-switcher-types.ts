import type { JquanRuntimeApi, WorkspaceState } from '../dist/index';

export async function mountWorkspace(runtime: JquanRuntimeApi, root: HTMLElement) {
    const api = await runtime.import('workspaceSwitcher.js', { install: false });
    const handle = api.mount(root, { items: [{ id: 0, title: 'Design', group: 'UI' }] });
    const state: WorkspaceState | null | undefined = handle?.activate(0);
    root.addEventListener('jquan:workspace-switcher:change', ({ detail }) => {
        if (detail.action === 'activate') detail.itemId.toUpperCase();
        // @ts-expect-error The update action lacks itemId.
        detail.itemId.toUpperCase();
    });
    // @ts-expect-error Only string and numeric IDs are accepted.
    handle?.activate({ id: 0 });
    return state?.current?.id;
}
