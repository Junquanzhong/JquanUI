import type { PaginationApi, PaginationHandle, PaginationState, JquanRuntimeApi } from '../dist/index';
import '../dist/browser-globals';
declare const runtime: JquanRuntimeApi;
declare const container: HTMLElement;
async function consumer() {
  const api: PaginationApi = await runtime.import('pagination', {install:false});
  const alias: PaginationApi = await runtime.import('pagination.js');
  const handle = api.mount(container, {total:120, labels:{total: ({total}) => 'Total '+total}, onChange(payload) {
    const page: number = payload.page;
    const reason: string = payload.reason;
    void [page,reason];
  }});
  if (!handle) return;
  const state: PaginationState | null = handle.state();
  if (state) { state.pageSizes.push(200);state.classes.root='flex';state.labels.next='Next'; }
  const same: PaginationHandle | null = api.updatePage(handle,{page:2,pageSize:20,total:42});
  api.update(handle.id,{disabled:true}); alias.get(handle); api.destroy(container);
  const done: boolean = handle.destroy();void [same,done];
  // @ts-expect-error A same-ID object is not an authentic handle target.
  api.update({id:handle.id},{page:3});
  // @ts-expect-error No invented network request API.
  api.fetchPage('/items');
  // @ts-expect-error Pagination onChange takes one payload argument.
  api.mount(container,{onChange:(page:number, pager:PaginationHandle)=>{}});
  // @ts-expect-error state is nullable for retired instances.
  const active: PaginationState = handle.state();
  // @ts-expect-error No general focus restoration API.
  handle.focus();
}
const globalApi: PaginationApi | undefined=window.JquanUIComponents?.paginationApi;void [consumer,globalApi];
