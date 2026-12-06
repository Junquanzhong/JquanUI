import type { AssetFolderTreeState, JquanRuntimeApi } from '../dist/index';

export async function mountTree(runtime: JquanRuntimeApi, root: HTMLElement) {
    const api = await runtime.import('assetFolderTree.js', { install: false });
    const handle = api.mount(root, {
        items: [{ id: 'media', children: [{ id: 0 }] }],
        labels: { expand: '展开', collapse: '折叠' }
    });
    const state: AssetFolderTreeState | null | undefined = handle?.activate(0);
    root.addEventListener('jquan:asset-folder-tree:change', ({ detail }) => {
        if (detail.action === 'toggle') return detail.itemId.toUpperCase();
    });
    // @ts-expect-error Toggle needs a folder ID.
    handle?.toggle({ id: 'media' });
    return state?.items[0].children[0].id;
}
