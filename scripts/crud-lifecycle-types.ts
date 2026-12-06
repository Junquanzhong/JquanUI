import type { CrudApi, CrudOptions, CrudHandle } from '../dist/components/crud';
import '../dist/browser-globals';
interface Row { id: number; name: string; }
const rows: Row[] = [{ id: 1, name: 'Alpha' }];
const options: CrudOptions<Row> = {
  table: { columns: [{ key: 'name', title: '名称' }], pagination: null },
  forms: { create: { schema: [{ name: 'name', required: true }], validator: { schema: { name: ['required'] } } } },
  request: {
    list: (_payload, crud, signal) => { const h: CrudHandle<Row> | null = crud; void h; signal.throwIfAborted(); return rows; },
    create: async (values, _crud, signal) => { signal.throwIfAborted(); return values; },
    update: async (row, values, _crud, signal) => { signal.throwIfAborted(); return { ...row, ...values }; },
    remove: async (row, _crud, signal) => { signal.throwIfAborted(); return row.id; }
  },
  hooks: { beforeSave(context) { context.signal.throwIfAborted(); return context.values; } }
};
declare const api: CrudApi;
async function lifecycle() {
  const handle = await api.mount<Row>('#records', options);
  if (!handle) return;
  const current: CrudHandle<Row> | null = await handle.reload();
  current?.table()?.state();
  const dialog = await handle.edit(rows[0]);
  dialog?.destroy();
  await handle.remove(rows[0]);
  handle.destroy();
}
void lifecycle;
const globallyTyped: CrudApi = window.JquanUIComponents!.crudApi;
void globallyTyped;
