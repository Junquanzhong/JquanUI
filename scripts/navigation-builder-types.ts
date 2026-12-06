import type { NavigationBuilderState, JquanRuntimeApi } from '../dist/index';

export async function mountNav(runtime: JquanRuntimeApi, root: HTMLElement) {
    const api = await runtime.import('navigationBuilder.js', { install: false });
    const handle = api.mount(root, { items: [{ id: 0, label: 'Home' }], labels: { up: '上移' } });
    const next: NavigationBuilderState | null | undefined = handle?.appendItem({ id: 1, label: 'Help' });
    root.addEventListener('jquan:navigation-builder:change', ({ detail }) => {
        if (detail.action === 'edit') return detail.itemId.toUpperCase();
    });
    // @ts-expect-error Remove accepts a string or number ID.
    handle?.removeItem({ id: 0 });
    return next?.items;
}
