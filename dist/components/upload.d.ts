export type UploadStatus = 'ready' | 'uploading' | 'retrying' | 'success' | 'error';

export interface UploadChunk {
  index: number;
  total: number;
  blob: Blob;
  start: number;
  end: number;
  uploaded: boolean;
}

export interface UploadItem {
  id: string;
  file: File;
  name: string;
  size: number;
  type: string;
  status: UploadStatus;
  progress: number;
  response: unknown;
  error: unknown;
  previewUrl: string | null;
  chunks: UploadChunk[];
  uploadedChunks: number;
  retries: number;
}

export interface UploadRequestContext {
  readonly id: string;
  readonly element: Element;
  readonly options: Readonly<UploadOptions>;
  readonly files: readonly UploadItem[];
}

export interface UploadOptions {
  url?: string;
  method?: string;
  fieldName?: string;
  multiple?: boolean;
  autoUpload?: boolean;
  dragDrop?: boolean;
  paste?: boolean;
  accept?: string;
  maxFiles?: number;
  maxSize?: number;
  headers?: Record<string, string>;
  data?: Record<string, string | Blob>;
  withCredentials?: boolean;
  disabled?: boolean;
  parallel?: number;
  chunked?: boolean;
  chunkSize?: number;
  preview?: boolean;
  listType?: string;
  request?: ((item: UploadItem, record: UploadRequestContext, signal: AbortSignal) => unknown) | null;
  chunkRequest?: ((record: UploadRequestContext, item: UploadItem, chunk: UploadChunk, signal: AbortSignal) => unknown) | null;
  transformResponse?: ((response: unknown, item: UploadItem, record: UploadRequestContext) => unknown) | null;
  itemRender?: ((item: UploadItem, record: UploadRequestContext) => string) | null;
  onBeforeAdd?: ((file: File, items: UploadItem[]) => boolean | void | Promise<boolean | void>) | null;
  onChange?: ((items: UploadItem[]) => void) | null;
  onSuccess?: ((item: UploadItem, response: unknown, items: UploadItem[]) => void) | null;
  onError?: ((item: UploadItem, error: unknown, items: UploadItem[]) => void) | null;
  onRemove?: ((item: UploadItem, items: UploadItem[]) => void) | null;
  onPreview?: ((item: UploadItem, items: UploadItem[]) => void) | null;
}

export interface UploadHandle {
  readonly id: string;
  files(): UploadItem[];
  add(files: File | File[]): Promise<UploadHandle | null>;
  /** Schedules queued uploads and resolves to the current handle. */
  upload(): Promise<UploadHandle | null>;
  retry(fileId: string): UploadHandle | null;
  preview(fileId: string): UploadItem | null;
  clear(): boolean;
  remove(fileId: string): boolean;
  update(options?: UploadOptions): UploadHandle | null;
  destroy(): boolean;
}

export interface UploadApi {
  mount(target: string | HTMLElement, options?: UploadOptions): UploadHandle | null;
  get(target: string | HTMLElement): UploadHandle | null;
  destroy(target: string | HTMLElement): boolean;
}
