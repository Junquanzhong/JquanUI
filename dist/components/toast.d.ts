export type ToastType = 'info' | 'success' | 'warning' | 'error' | 'loading';
export type ToastPlacement = `${'top' | 'bottom'}-${'left' | 'center' | 'right'}`;

export interface ToastConfig {
  placement?: ToastPlacement;
  duration?: number;
  maxCount?: number;
  gap?: number;
  offset?: number;
}

export interface ToastOptions extends ToastConfig {
  id?: string;
  type?: ToastType;
  title?: string;
  description?: string;
  autoClose?: boolean;
  actionText?: string;
  onAction?: () => void;
  closeOnAction?: boolean;
  onClose?: () => void;
}

export type ToastInput = string | ToastOptions;

export interface ToastHandle {
  readonly id: string;
  close(): boolean;
  update(input: ToastInput): ToastHandle | null;
}

export interface ToastApi {
  show(input?: ToastInput): ToastHandle;
  info(input?: ToastInput): ToastHandle;
  success(input?: ToastInput): ToastHandle;
  warning(input?: ToastInput): ToastHandle;
  error(input?: ToastInput): ToastHandle;
  loading(input?: ToastInput): ToastHandle;
  update(id: string, input: ToastInput): ToastHandle | null;
  close(id: string): boolean;
  closeAll(placement?: ToastPlacement): void;
  config(options?: ToastConfig): Required<ToastConfig>;
  promise<T>(promise: Promise<T>, states?: Partial<Record<'loading' | 'success' | 'error', ToastOptions>>): Promise<T>;
}
