import type { CopyResult, JquanRuntimeApi } from '../dist/index';

export async function copy(runtime: JquanRuntimeApi, trigger: HTMLElement) {
    const api = await runtime.import('copy', { install: false });
    const result: CopyResult = await api.copyText('JquanUI', { trigger, successMessage: '已复制' });
    if (result.ok) {
        const reason: null = result.reason;
        return reason;
    }
    // @ts-expect-error A text option must be a string.
    await api.copyText(12);
    return result.reason;
}
