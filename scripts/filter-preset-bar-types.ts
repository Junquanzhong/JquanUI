import type { FilterPresetState, JquanRuntimeApi } from '../dist/index';

export async function mountPresets(runtime: JquanRuntimeApi, root: HTMLElement) {
    const api = await runtime.import('dataFilterPresetBar.js', { install: false });
    const handle = api.mount(root, { presets: [{ key: 0, label: 'Open', filters: { status: ['open'] } }] });
    const state: FilterPresetState | null | undefined = handle?.activate(0);
    root.addEventListener('jquan:data-filter-preset-bar:change', ({ detail }) => {
        if (detail.action === 'activate') detail.key.toUpperCase();
        // @ts-expect-error The setPresets event does not have key.
        detail.key.toUpperCase();
    });
    // @ts-expect-error Only string and numeric keys are accepted.
    handle?.activate({ key: 0 });
    return state?.preset?.filters;
}
