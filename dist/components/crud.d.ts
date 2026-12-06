import type { TableHandle, TableOptions, TableRemotePayload } from './table';
import type { ModalHandle, ModalOptions, ModalFormOptions } from './modal';

export type CrudResult<T> = T | Promise<T>;
export type CrudList<Row> = Row[] | { data: Row[]; total?: number } | null;
export interface CrudContext<Row extends object> {
  crud: CrudHandle<Row> | null;
  signal: AbortSignal;
}
export interface CrudSaveContext<Row extends object> extends CrudContext<Row> {
  mode: 'create' | 'edit';
  row: Row | null;
  values: Record<string, unknown>;
}
export interface CrudForm<Row extends object> extends Omit<ModalFormOptions, 'values' | 'validator'> {
  title?: string;
  values?: Record<string, unknown> | ((row: Row | null) => Record<string, unknown>);
  validator?: Record<string, unknown>;
  modal?: ModalOptions;
}
export interface CrudOptions<Row extends object = Record<string, unknown>> {
  title?: string;
  rowKey?: TableOptions<Row>['rowKey'];
  table?: TableOptions<Row>;
  modal?: ModalOptions;
  permissions?: { create?: string | string[] | null; edit?: string | string[] | null; remove?: string | string[] | null };
  messages?: { createTitle?: string; editTitle?: string; removeTitle?: string; removeContent?: string; removeOkText?: string };
  forms?: { create?: CrudForm<Row> | null; edit?: CrudForm<Row> | null };
  request?: {
    list?: string | null | ((payload: TableRemotePayload, crud: CrudHandle<Row> | null, signal: AbortSignal) => CrudResult<CrudList<Row>>);
    create?: string | null | ((values: Record<string, unknown>, crud: CrudHandle<Row> | null, signal: AbortSignal) => unknown);
    update?: string | null | ((row: Row | null, values: Record<string, unknown>, crud: CrudHandle<Row> | null, signal: AbortSignal) => unknown);
    remove?: string | null | ((row: Row, crud: CrudHandle<Row> | null, signal: AbortSignal) => unknown);
  };
  hooks?: {
    beforeCreate?: ((context: CrudContext<Row>) => CrudResult<unknown>) | null;
    beforeEdit?: ((context: CrudContext<Row> & { row: Row }) => CrudResult<Row | boolean | void>) | null;
    beforeSave?: ((context: CrudSaveContext<Row>) => CrudResult<Record<string, unknown> | boolean | void>) | null;
    afterSave?: ((context: CrudSaveContext<Row> & { result: unknown }) => unknown) | null;
    beforeRemove?: ((context: CrudContext<Row> & { row: Row }) => CrudResult<unknown>) | null;
    afterRemove?: ((context: CrudContext<Row> & { row: Row; result: unknown }) => unknown) | null;
  };
}
export interface CrudHandle<Row extends object = Record<string, unknown>> {
  readonly id: string;
  table(): TableHandle<Row> | null;
  reload(reason?: string): Promise<CrudHandle<Row> | null>;
  create(): Promise<ModalHandle | null>;
  edit(row: Row): Promise<ModalHandle | null>;
  remove(row: Row): Promise<unknown> | null;
  selectedRows(): Row[];
  destroy(): boolean;
}
export interface CrudApi {
  mount<Row extends object = Record<string, unknown>>(target: string | HTMLElement, options?: CrudOptions<Row>): Promise<CrudHandle<Row> | null>;
  get<Row extends object = Record<string, unknown>>(target: string | HTMLElement): CrudHandle<Row> | null;
  reload(target: string | HTMLElement, reason?: string): Promise<CrudHandle | null>;
  create(target: string | HTMLElement): Promise<ModalHandle | null>;
  edit<Row extends object>(target: string | HTMLElement, row: Row): Promise<ModalHandle | null>;
  remove<Row extends object>(target: string | HTMLElement, row: Row): Promise<unknown> | null;
  destroy(target: string | HTMLElement): boolean;
}
