export interface FilePreviewSource {
  src: string | File;
  name?: string;
  size?: number;
}
export interface FilePreviewOptions extends Partial<FilePreviewSource> {
  mode?: 'manual' | 'auto';
  /** Optional tighter byte limit for documents. */
  maxBytes?: number;
  /** Enable passive DOCX and XLSX previews. Default false. */
  office?: boolean;
  /** Trusted same-origin directory containing pdf.mjs and pdf.worker.mjs. */
  pdfBase?: string;
  allowedOrigins?: readonly string[];
}
export interface FilePreviewState {
  name: string;
  adapter: 'text' | 'markdown' | 'image' | 'pdf' | 'docx' | 'xlsx' | 'download';
  status: 'idle' | 'loading' | 'ready' | 'fallback';
  bytes: number;
  fallbackReason: '' | 'address' | 'size' | 'unsupported' | 'timeout' | 'error';
}
export interface FilePreviewHandle {
  render(): Promise<FilePreviewState | null>;
  setSrc(input: FilePreviewSource | string | File): this | null;
  getState(): FilePreviewState | null;
  destroy(): boolean;
}
export interface FilePreviewApi {
  mount(target: HTMLElement | string, options?: FilePreviewOptions): FilePreviewHandle | null;
  getHandle(target: HTMLElement | string): FilePreviewHandle | null;
  destroy(target: HTMLElement | string): boolean;
}
