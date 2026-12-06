import type { PaginationApi, PaginationLabels } from '../dist/index';

declare const pagination: PaginationApi;
declare const host: HTMLElement;
const labels: PaginationLabels = {
  navigation: 'Product pages',
  page: ({page}) => `Product page ${page}`,
  sizeControl: 'Items per page',
  jumpControl: 'Go to product page'
};
const handle = pagination.mount(host, {total: 42, labels});
if (handle) pagination.updatePage(handle, {total: 30});
// @ts-expect-error Misspelled accessible name key
const invalid: PaginationLabels = {jumpName: 'Go'};
void invalid;
