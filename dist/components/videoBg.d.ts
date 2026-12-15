export interface VideoBgOptions {
  src?: string;
  poster?: string;
  overlay?: string;
  mobile?: 'play' | 'poster';
  autoplay?: boolean;
  loop?: boolean;
  timeout?: number;
}
export interface VideoBgState {
  status: 'idle' | 'playing' | 'loading' | 'paused' | 'fallback' | 'ended';
  mode: 'video' | 'poster' | 'background';
  reason: '' | 'manual' | 'hidden' | 'offscreen' | 'mobile' | 'offline' | 'network' | 'reduced-motion' | 'error' | 'blocked' | 'decode' | 'timeout';
  requested: boolean;
  visible: boolean;
}
export interface VideoBgHandle {
  element(): HTMLElement | null;
  state(): VideoBgState | null;
  play(): boolean;
  pause(): boolean;
  destroy(): boolean;
}
export interface VideoBgApi {
  mount(target: string | HTMLElement, options?: VideoBgOptions): VideoBgHandle | null;
  get(target: string | HTMLElement): VideoBgHandle | null;
  destroy(target: string | HTMLElement): boolean;
}
