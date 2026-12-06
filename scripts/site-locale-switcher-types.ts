import type { JquanRuntimeApi, SiteLocaleState } from '../dist/index';

declare const runtime: JquanRuntimeApi;
declare const container: HTMLElement;
async function demo() {
  const api = await runtime.import('siteLocaleSwitcher', {install: false});
  const handle = api.mount(container, {items: [{id: 3, title: 'English', draftId: 24}]});
  const state: SiteLocaleState | null | undefined = handle?.activate(3);
  state?.items[0]?.id.toUpperCase();
  container.addEventListener('jquan:site-locale-switcher:change', ({detail}) => {
    if (detail.action === 'activate') detail.itemId.toUpperCase();
    // @ts-expect-error Accessing itemId requires narrowing the event action.
    detail.itemId.toUpperCase();
  });
  // @ts-expect-error An object is outside the supported locale ID type.
  handle?.activate({id: 'en-US'});
}
void demo;
