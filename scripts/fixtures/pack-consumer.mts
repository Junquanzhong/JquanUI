import { extractFromSource, type JquanConfig } from 'jquanui';
import { createCollection } from 'jquanui/data';
import type { ReviewModeApi } from 'jquanui/components/reviewMode';
import type { TableApi } from 'jquanui/components/table';
import type { I18nApi } from 'jquanui/components/i18n';
import type { CrudApi } from 'jquanui/components/crud';
import 'jquanui/core';
import 'jquanui/components/select';

const config: JquanConfig = {};
extractFromSource('<main class="p-4"></main>', { config }).css satisfies string;
const records = createCollection<{ id: number }>('pack');
records.insert({ id: 1 });
async function verifyBrowserTypes() {
  const review: ReviewModeApi = await JquanUI.import('reviewMode');
  review.open();
  const table = await JquanUI.import('table.js') satisfies TableApi;
  const i18n = await JquanUI.import('i18n') satisfies I18nApi;
  const crud = await JquanUI.import('crud') satisfies CrudApi;
  const fields = await JquanUI.import('formValidator');
  const tags = await JquanUI.import('tagInput.js');
  const tree = await JquanUI.import('tree');
  const date = await JquanUI.import('dateTimePicker');
  void [table.mount, i18n.setLocale, crud.mount, fields.mount, tags.mount, tree.mount, date.mount];
  const select = await JquanUI.import('select');
  select.mount(document.createElement('select'));
  // @ts-expect-error Component names use value overloads with typed handles.
  select.noSuchOperation();
}
void verifyBrowserTypes;
