import type { JquanRuntimeApi } from './index';
import type { DomApi } from './components/dom';
export type { DomApi } from './components/dom';
import type { SelectApi, SelectUpdateDetail } from './components/select';
import type { ModalApi } from './components/modal';
import type { CrudApi } from './components/crud';
export type { CrudApi, CrudHandle, CrudOptions, CrudForm } from './components/crud';
import type { DrawerApi } from './components/drawer';
import type { PopoverApi } from './components/popover';
import type { OverlayManagerApi } from './components/overlayManager';
import type { CarouselApi, CarouselChangeDetail, CarouselPlayDetail, CarouselPauseDetail, CarouselUpdateDetail } from './components/carousel';
import type { TabsApi, TabsChangeDetail } from './components/tabs';
import type { ReviewModeApi } from './components/reviewMode';
export type { ReviewApplyOptions, ReviewApplyResult, ReviewApplyIssue, ReviewApplyIssueCode } from './components/reviewMode';
export type { ReviewModeApi, ReviewModeOptions, ReviewModeSelection, ReviewModeState, ReviewUtilityField, ReviewAttribute, ReviewPlanFormat, ReviewChange, ReviewPlan, ReviewUtilityDescriptor, ReviewNavigationDirection, ReviewCarouselOptions, ReviewTabsOptions, ReviewSelectOptions, ReviewPopoverOptions, ReviewComponentOption } from './components/reviewMode';
export type { SelectApi, SelectHandle, SelectOptions, SelectRemoteContext, SelectState, SelectUpdateDetail } from './components/select';
export type { ModalApi, ModalHandle, ModalState } from './components/modal';
export type { DrawerApi, DrawerHandle, DrawerOptions } from './components/drawer';
export type { PopoverApi, PopoverHandle, PopoverOptions } from './components/popover';
export type { ComponentImportOptions } from './index';
export type { CarouselApi, CarouselHandle, CarouselOptions, CarouselState, CarouselTarget, CarouselChangeDetail, CarouselPlayDetail, CarouselPauseDetail, CarouselUpdateDetail } from './components/carousel';
export type { TabsApi, TabsHandle, TabsOptions, TabsClassOptions, TabsState, TabsTarget, TabsGoToOptions, TabsChangeDetail } from './components/tabs';

export interface FaviconSource {
  href?: string;
  svg?: string;
  canvas?: HTMLCanvasElement;
}

export interface FaviconSetOptions { type?: string; }
export interface FaviconBadgeOptions {
  base?: string | FaviconSource;
  color?: string;
  textColor?: string;
  background?: string;
}
export interface FaviconStatusOptions {
  color?: string;
  background?: string;
  label?: string;
  strokeWidth?: number;
  animate?: boolean;
  interval?: number;
}
export interface FaviconWatchOptions extends FaviconSetOptions {
  light?: string | FaviconSource;
  dark?: string | FaviconSource;
}
export interface FaviconInstance {
  readonly id: string;
  set(source: string | FaviconSource, options?: FaviconSetOptions): FaviconInstance;
  badge(value: string | number | boolean | null, options?: FaviconBadgeOptions): FaviconInstance;
  status(state: 'idle' | 'loading' | 'success' | 'error' | 'warning' | 'info', options?: FaviconStatusOptions): FaviconInstance;
  clear(): FaviconInstance;
  restore(): FaviconInstance;
  watch(options: FaviconWatchOptions): () => void;
  state(): { id: string; destroyed: boolean; baseHref: string | null; currentHref: string | null; watching: boolean; managed: boolean };
  destroy(): void;
}
export interface FaviconApi extends FaviconInstance {
  create(options?: FaviconStatusOptions): FaviconInstance;
}

export interface IframeBridgeContext {
  origin: string;
  role: 'parent' | 'child';
  name: string;
  id: string;
}

export interface IframeBridgeRequestOptions { timeout?: number; }
export interface IframeBridgeOptions {
  iframe?: string | HTMLIFrameElement;
  parentWindow?: Window;
  targetOrigin?: string;
  allowedOrigins?: string[];
  allowAnyOrigin?: boolean;
  namespace?: string;
  timeout?: number;
  handshakeInterval?: number;
  channel?: boolean;
  onError?: (error: unknown) => void;
}
export interface IframeBridge {
  readonly role: 'parent' | 'child';
  readonly namespace: string;
  readonly connected: boolean;
  readonly readyState: boolean;
  ready(): Promise<{ role: 'parent' | 'child'; peerOrigin: string; channel: boolean }>;
  send(name: string, payload?: unknown): boolean;
  request<T = unknown>(name: string, payload?: unknown, options?: IframeBridgeRequestOptions): Promise<T>;
  on(name: string, handler: (payload: unknown, context: IframeBridgeContext) => unknown): () => void;
  off(name: string, handler: Function): IframeBridge;
  state(): { role: 'parent' | 'child'; namespace: string; connected: boolean; ready: boolean; peerOrigin: string; channel: boolean; pending: number };
  destroy(): void;
}
export interface IframeBridgeApi {
  createParent(options: IframeBridgeOptions & { iframe: string | HTMLIFrameElement }): IframeBridge;
  createChild(options?: Omit<IframeBridgeOptions, 'iframe'>): IframeBridge;
}

export interface OverlayPresetValues {
  classes: Record<string, string>;
  tones: Record<'info' | 'success' | 'warning' | 'error' | 'loading', string>;
  icons: Record<'info' | 'success' | 'warning' | 'error' | 'loading', string>;
}
export interface OverlayPreset extends OverlayPresetValues {
  mode: 'legacy' | 'semantic';
  presets: { legacy: OverlayPresetValues; semantic: OverlayPresetValues };
}

export interface DateTimePickerState { open: boolean; mode: 'date' | 'time' | 'datetime'; value: string; draftValue: string; }
export interface DateTimePickerLabels {
  date: string; time: string; datetime: string; hour: string; minute: string;
  today: string; now: string; cancel: string; apply: string; clear: string;
  previousMonth: string; nextMonth: string;
}
export interface DateTimePickerOptions {
  mode?: DateTimePickerState['mode'];
  placeholder?: string;
  /** Regular candidates: floor/clamp to 1..60; zero/NaN uses 5. Legal boundary endpoints are also included. */
  minuteStep?: number;
  clearable?: boolean;
  disabled?: boolean;
  min?: string;
  max?: string;
  locale?: string;
  labels?: Partial<DateTimePickerLabels>;
  onChange?: (value: string, handle: DateTimePickerHandle) => void;
  onOpen?: (handle: DateTimePickerHandle) => void;
  onClose?: (handle: DateTimePickerHandle) => void;
}
/** Nonmodal popup: open focuses date/hour; close returns to trigger. */
export interface DateTimePickerHandle {
  readonly id: string;
  open(): boolean;
  close(): boolean;
  clear(): boolean;
  setValue(value: string | Date | null | undefined, emit?: boolean): boolean;
  setLocale(locale: string, labels?: Partial<DateTimePickerLabels>): boolean;
  value(): string;
  state(): DateTimePickerState | null;
  destroy(): boolean;
}
export interface DateTimePickerApi {
  mount(target: string | HTMLInputElement, options?: DateTimePickerOptions): DateTimePickerHandle;
  get(target: string | HTMLElement): DateTimePickerHandle | null;
  destroy(target: string | HTMLElement): boolean;
}

export interface CodeBlockOptions {
  autoDetect?: boolean;
  lineNumbers?: boolean;
  copyButton?: boolean;
  langLabel?: boolean;
  smartIndent?: boolean;
  tabSize?: number;
  maxHeight?: number;
  wrapLines?: boolean;
  onRender?: (result: { id: string; code: string; language: string; element: HTMLElement }) => void;
}
export interface CodeBlockState { language: string; code: string; options: CodeBlockOptions; }
export interface CodeBlockHandle {
  readonly id: string;
  state(): CodeBlockState | null;
  element(): HTMLElement | null;
  refresh(options?: CodeBlockOptions): Promise<CodeBlockHandle | null>;
  destroy(): boolean;
}
export interface CodeBlockApi {
  mount(target: string, options?: CodeBlockOptions): Promise<CodeBlockHandle[]>;
  mount(target: HTMLElement, options?: CodeBlockOptions): Promise<CodeBlockHandle | null>;
  refresh(target: string | HTMLElement, options?: CodeBlockOptions): Promise<CodeBlockHandle | null>;
  destroy(target: string | HTMLElement): boolean;
  getState(target: string | HTMLElement): CodeBlockState | null;
}
export interface MdHeading { id: string; text: string; level: number; }
export interface MdViewerOptions {
  source?: string;
  src?: string;
  autoRender?: boolean;
  autoObserve?: boolean;
  highlight?: boolean;
  mermaid?: boolean;
  math?: boolean;
  sanitize?: boolean;
  toc?: boolean;
  tocSelector?: string;
  onRender?: (result: { id: string; element: HTMLElement; html: string; markdown: string; toc: MdHeading[] }) => void;
  onError?: (error: unknown) => void;
  [option: string]: unknown;
}
export interface MdViewerHandle {
  readonly id: string;
  element(): HTMLElement | null;
  options(): MdViewerOptions | null;
  html(): string;
  markdown(): string;
  toc(): MdHeading[];
  render(options?: MdViewerOptions): Promise<MdViewerHandle | null>;
  update(options?: MdViewerOptions): MdViewerHandle | null;
  destroy(): boolean;
}
export interface MdViewerApi {
  mount(target: string | HTMLElement, options?: MdViewerOptions): Promise<MdViewerHandle | null>;
  get(target: string | HTMLElement): MdViewerHandle | null;
  render(target: string | HTMLElement, options?: MdViewerOptions): Promise<MdViewerHandle | null>;
  update(target: string | HTMLElement, options?: MdViewerOptions): MdViewerHandle | null;
  destroy(target: string | HTMLElement): boolean;
  parse(markdown: string, options?: MdViewerOptions): Promise<{ html: string; toc: MdHeading[] }>;
}

export interface FormValidationResult {
  valid: boolean;
  cancelled?: boolean;
  fields: Array<{ name: string; valid: boolean; errors: unknown[]; cancelled?: boolean; trigger?: string }>;
  values: Record<string, unknown>;
  trigger: string;
}
export interface FormValidatorHandle {
  readonly id: string;
  form(): HTMLFormElement | null;
  values(): Record<string, unknown> | null;
  state(): { fields: Record<string, unknown>; destroyed: boolean };
  validate(trigger?: string): Promise<FormValidationResult>;
  validateField(name: string, trigger?: string): Promise<{ name: string; valid: boolean; cancelled?: boolean; errors: unknown[] }>;
  reset(): boolean;
  updateSchema(patch?: Record<string, unknown>): FormValidatorHandle | null;
  destroy(): boolean;
}
export interface FormValidatorOptions {
  schema?: Record<string, unknown>;
  bindSubmit?: boolean;
  nativeValidation?: boolean;
  validateOnInput?: boolean;
  validateOnBlur?: boolean;
  focusOnError?: boolean;
  scrollToError?: boolean;
  onSuccess?: (context: { form: HTMLFormElement; values: Record<string, unknown>; results: FormValidationResult; instance: FormValidatorHandle }) => unknown;
  onError?: FormValidatorOptions['onSuccess'];
  onValidate?: (result: FormValidationResult) => void;
  [option: string]: unknown;
}
export interface FormValidatorApi {
  mount(target: string | HTMLFormElement, options?: FormValidatorOptions): FormValidatorHandle;
  get(target: string | HTMLFormElement): FormValidatorHandle | null;
  validate(target: string | HTMLFormElement, trigger?: string): Promise<FormValidationResult>;
  validateField(target: string | HTMLFormElement, name: string, trigger?: string): ReturnType<FormValidatorHandle['validateField']>;
  values(target: string | HTMLFormElement): Record<string, unknown> | null;
  destroy(target: string | HTMLFormElement): boolean;
  registerRule(name: string, validator: (value: unknown, rule: Record<string, unknown>, context: Record<string, unknown>) => unknown): boolean;
}

export interface AccordionState { openIndexes: number[]; total: number; multiple: boolean; collapsible: boolean; }
export type AccordionItemTarget = number | string | HTMLElement;
export interface AccordionOptions {
  multiple?: boolean; collapsible?: boolean; keyboard?: boolean; duration?: number;
  defaultOpen?: (number | string)[] | number | string | null;
  onChange?: ((state: AccordionState, handle: AccordionHandle) => void) | null;
}
export interface AccordionHandle {
  readonly id: string;
  open(item: AccordionItemTarget): boolean;
  close(item: AccordionItemTarget): boolean;
  toggle(item: AccordionItemTarget): boolean;
  openAll(): boolean; closeAll(): boolean;
  update(options?: AccordionOptions): AccordionHandle | null;
  destroy(): boolean; state(): AccordionState | null; element(): HTMLElement | null;
}
export interface AccordionApi {
  mount(target: string | HTMLElement, options?: AccordionOptions): AccordionHandle | null;
  open(target: string | HTMLElement, item: AccordionItemTarget): boolean;
  close(target: string | HTMLElement, item: AccordionItemTarget): boolean;
  toggle(target: string | HTMLElement, item: AccordionItemTarget): boolean;
  openAll(target: string | HTMLElement): boolean; closeAll(target: string | HTMLElement): boolean;
  update(target: string | HTMLElement, options?: AccordionOptions): AccordionHandle | null;
  destroy(target: string | HTMLElement): boolean; getState(target: string | HTMLElement): AccordionState | null;
}

export interface TreeNode { key: string | number; label?: string; disabled?: boolean; children?: TreeNode[]; }
export interface TreeState { id: string; selectedKey: string | null; expandedKeys: string[]; checkedKeys: string[]; total: number; }
export interface TreeOptions {
  data?: TreeNode[]; checkable?: boolean; selectable?: boolean;
  expandedKeys?: (string | number)[]; checkedKeys?: (string | number)[]; selectedKey?: string | number | null;
  classes?: Partial<Record<'root' | 'node' | 'row' | 'rowActive' | 'rowHover' | 'toggle' | 'togglePlaceholder' | 'checkbox' | 'label' | 'children' | 'toolbar', string>>;
}
export interface TreeHandle {
  readonly id: string;
  expand(key: string | number): TreeState | false;
  collapse(key: string | number): TreeState | false;
  toggle(key: string | number): TreeState | false;
  expandAll(): TreeState | false; collapseAll(): TreeState | false;
  select(key: string | number): TreeState | false | null;
  check(key: string | number, checked?: boolean): TreeState | false | null;
  append(parentKey: string | number | null, node: TreeNode): TreeState | false | null;
  remove(key: string | number): TreeState | false | null;
  update(key: string | number, patch?: Partial<TreeNode>): TreeState | false | null;
  setData(data: TreeNode[]): TreeState | false;
  state(): TreeState | null; tree(): TreeNode[] | null; destroy(): boolean;
}
export interface TreeApi {
  mount(target: string | Element, options?: TreeOptions): TreeHandle | null;
  destroy(target: string | Element): boolean;
}

export interface AppShellRouter {
  readonly id: string;
  current(): { path: string; [key: string]: unknown } | null;
  push(location: string | { path: string; query?: Record<string, unknown> }): Promise<unknown>;
  replace(location: string | { path: string; query?: Record<string, unknown> }): Promise<unknown>;
  destroy(): boolean;
}
export interface AppShellTab { path: string; title: string; closable: boolean; }
export interface AppShellMenuItem {
  path?: string; label?: string; permission?: string | string[]; permissionMode?: string; children?: AppShellMenuItem[];
}
export interface AppShellOptions {
  id?: string; title?: string; brand?: string; layout?: 'sidebar' | 'topbar' | 'mixed';
  menu?: AppShellMenuItem[]; router?: Record<string, unknown> | null;
  headerActions?: { key?: string; label?: string; className?: string; onClick?: (context: { event: MouseEvent; button: HTMLButtonElement; router: AppShellRouter | null | undefined; shell: AppShellHandle }) => unknown }[];
  homePath?: string; tabs?: boolean; cacheableTabsOnly?: boolean; classes?: Record<string, string>;
  sidebarWidth?: number; loadingText?: string;
}
export interface AppShellHandle {
  readonly id: string;
  router(): AppShellRouter | null | undefined; tabs(): AppShellTab[];
  open(path: string): AppShellHandle | null; closeTab(path: string): boolean;
  update(patch?: AppShellOptions): AppShellHandle | null; destroy(): boolean;
}
export interface AppShellApi {
  mount(target: string | HTMLElement, options?: AppShellOptions): AppShellHandle | null;
  get(id: string): AppShellHandle | null;
}

export interface NumberInputState {
  value: string; number: number | null; min: number | null; max: number | null;
  step: number; largeStep: number; disabled: boolean; readonly: boolean;
}
export interface NumberInputOptions {
  step?: number; largeStep?: number; min?: number | null; max?: number | null; precision?: number | null;
  disabled?: boolean; readonly?: boolean; commitOnInput?: boolean;
  labels?: Partial<Record<'decrease' | 'increase', string | ((params: Record<string, unknown>) => string)>>;
  classes?: Partial<Record<'root' | 'decrement' | 'increment' | 'input' | 'quick', string>>;
  onChange?: ((value: number | null, handle: NumberInputHandle, reason: string) => void) | null;
}
export interface NumberInputHandle {
  readonly id: string;
  value(): string | null; number(): number | null; state(): NumberInputState | null;
  setValue(value: number | string | null | undefined, emit?: boolean): NumberInputHandle | null;
  step(amount?: number): NumberInputHandle | null;
  update(patch?: NumberInputOptions): NumberInputHandle | null; destroy(): boolean;
}
export interface NumberInputChangeDetail { value: string; number: number | null; reason: string; instance: NumberInputHandle; }
export interface NumberInputApi {
  mount(target: string | HTMLInputElement, options?: NumberInputOptions): NumberInputHandle | null;
  get(target: string | HTMLElement): NumberInputHandle | null; destroy(target: string | HTMLElement): boolean;
}

export interface TagInputState { tags: string[]; maxTags: number; remaining: number | null; focused: boolean; expanded: boolean; activeSuggestion: string | null; }
export interface TagInputLabels { input?: string; suggestions?: string; remove?: string; count?: string; countLimited?: string; }
export interface TagInputOptions {
  labels?: TagInputLabels;
  delimiter?: string; maxTags?: number; allowDuplicates?: boolean; placeholder?: string;
  suggestions?: readonly (string | number)[]; suggest?: boolean; trim?: boolean;
  maxTagsText?: string; duplicateText?: string; invalidText?: string;
  validate?: ((tag: string, tags: string[]) => boolean | string | void) | null;
  onChange?: ((tags: string[], handle: TagInputHandle) => void) | null;
  onMax?: ((value: string, handle: TagInputHandle) => void) | null;
  onInvalid?: ((value: string, message: string, handle: TagInputHandle) => void) | null;
}
export interface TagInputHandle {
  readonly id: string;
  add(tag: string): boolean; remove(tag: string): boolean; clear(): boolean;
  setTags(tags: readonly unknown[] | null, emit?: boolean): boolean;
  tags(): string[]; focus(): boolean; control(): HTMLInputElement | null; refresh(): boolean; state(): TagInputState | null;
  update(patch?: TagInputOptions): TagInputHandle | null; destroy(): boolean;
}
export interface TagInputChangeDetail { tags: string[]; instance: TagInputHandle; }
export interface TagInputApi {
  mount(target: string | HTMLInputElement | HTMLTextAreaElement, options?: TagInputOptions): TagInputHandle | null;
  get(target: string | HTMLElement): TagInputHandle | null;
  destroy(target: string | HTMLElement): boolean;
}

export type PaginationClassName = 'root' | 'total' | 'pages' | 'button' | 'buttonDefault' | 'buttonHover' | 'buttonActive' | 'buttonDisabled' | 'ellipsis' | 'sizer' | 'jumper' | 'jumperInput';
export type PaginationLabels = Partial<Record<'total' | 'prev' | 'next' | 'pageSize' | 'go' | 'navigation' | 'page' | 'sizeControl' | 'jumpControl', string | ((params: Partial<Record<'total' | 'size' | 'page', number>>) => string)>>;
export interface PaginationChange { page: number; pageSize: number; total: number; pageCount: number; reason: string; }
export interface PaginationOptions {
  total?: number; page?: number; pageSize?: number; pageSizes?: number[]; maxButtons?: number;
  showJumper?: boolean; showSizer?: boolean; showTotal?: boolean; showPrevNext?: boolean; simple?: boolean; disabled?: boolean;
  labels?: PaginationLabels; classes?: Partial<Record<PaginationClassName, string>>;
  onChange?: ((payload: PaginationChange) => void) | null;
}
export interface PaginationState extends PaginationOptions {
  total: number; page: number; pageSize: number; pageSizes: number[]; maxButtons: number; pageCount: number;
  labels: PaginationLabels; classes: Record<PaginationClassName, string>;
}
/** Stable per owner; a repeated explicit mount retires this handle. */
export interface PaginationHandle {
  readonly id: string;
  state(): PaginationState | null;
  update(patch?: PaginationOptions, reason?: string): PaginationHandle | null;
  destroy(): boolean;
}
export type PaginationTarget = string | HTMLElement | PaginationHandle;
export interface PaginationPageResult { page?: number; pageSize?: number; total?: number; }
export interface PaginationApi {
  mount(target: string | HTMLElement, options?: PaginationOptions): PaginationHandle | null;
  get(target: PaginationTarget): PaginationHandle | null;
  /** String targets for update/updatePage are runtime IDs, not selectors. */
  update(target: PaginationTarget, patch?: PaginationOptions, reason?: string): PaginationHandle | null;
  updatePage(target: PaginationTarget, result: PaginationPageResult, reason?: string): PaginationHandle | null;
  destroy(target: PaginationTarget): boolean;
}

export interface SiteLocaleItem {
  id?: string | number;
  title?: string;
  meta?: string;
  status?: string;
  [key: string]: unknown;
}
export interface SiteLocaleState {
  id: string;
  active: string;
  items: (SiteLocaleItem & {id: string})[];
}
export type SiteLocaleChange = SiteLocaleState & ({action: 'activate'; itemId: string} | {action: 'setItems'});
export interface SiteLocaleSwitcherHandle {
  readonly id: string;
  activate(id: string | number): SiteLocaleState | null;
  setItems(items: SiteLocaleItem[]): SiteLocaleState | null;
  state(): SiteLocaleState | null;
  destroy(): boolean;
}
export interface SiteLocaleSwitcherApi {
  mount(target: string | Element, options?: {
    items?: SiteLocaleItem[];
    active?: string | number;
    classes?: Partial<Record<'root' | 'item' | 'itemActive' | 'title' | 'meta' | 'status', string>>;
  }): SiteLocaleSwitcherHandle | null;
  destroy(target: string | Element): boolean;
}

export interface CopyOptions {
  trigger?: HTMLElement;
  documentRef?: Document;
  successMessage?: string;
  errorMessage?: string;
  emptyMessage?: string;
  resetDelay?: number;
}
export type CopyResult = {text: string; target: HTMLElement | null} &
  ({ok: true; reason: null} | {ok: false; reason: 'empty' | 'clipboard'});
export interface CopyApi {
  copyText(text: string, options?: CopyOptions): Promise<CopyResult>;
  copyElement(target: string | HTMLElement, options?: CopyOptions): Promise<CopyResult>;
}

export interface WorkspaceItem {
  id?: string | number;
  title?: string;
  meta?: string;
  [key: string]: unknown;
}
export interface WorkspaceState {
  id: string;
  active: string;
  current: WorkspaceState['items'][number] | null;
  items: (WorkspaceItem & { id: string; title: string; meta: string })[];
}
export type WorkspaceChange = WorkspaceState & ({ action: 'activate'; itemId: string } | { action: 'setItems' });
export interface WorkspaceSwitcherHandle {
  readonly id: string;
  activate(id: string | number): WorkspaceState | null;
  setItems(items: WorkspaceItem[]): WorkspaceState | null;
  state(): WorkspaceState | null;
  destroy(): boolean;
}
export interface WorkspaceSwitcherApi {
  mount(target: string | Element, options?: {
    items?: WorkspaceItem[];
    active?: string | number;
    classes?: Partial<Record<'root' | 'list' | 'item' | 'itemActive' | 'meta', string>>;
  }): WorkspaceSwitcherHandle | null;
  destroy(target: string | Element): boolean;
}

export interface FilterPreset {
  key?: string | number;
  label?: string;
  filters?: Record<string, unknown>;
  [field: string]: unknown;
}
export interface FilterPresetState {
  id: string;
  active: string;
  preset: FilterPresetState['presets'][number] | null;
  presets: (FilterPreset & { key: string })[];
}
export type FilterPresetChange = FilterPresetState & ({ action: 'activate'; key: string } | { action: 'setPresets' });
export interface FilterPresetBarHandle {
  readonly id: string;
  activate(key: string | number): FilterPresetState | null;
  setPresets(presets: FilterPreset[]): FilterPresetState | null;
  state(): FilterPresetState | null;
  destroy(): boolean;
}
export interface DataFilterPresetBarApi {
  mount(target: string | Element, options?: {
    presets?: FilterPreset[];
    active?: string | number;
    classes?: Partial<Record<'root' | 'item' | 'itemActive', string>>;
  }): FilterPresetBarHandle | null;
  destroy(target: string | Element): boolean;
}

export interface NotificationItem {
  id?: string | number;
  title?: string;
  meta?: string;
  body?: string;
  unread?: boolean;
  [field: string]: unknown;
}
export interface NotificationPanelState {
  id: string;
  unreadCount: number;
  items: (NotificationItem & { id: string })[];
}
export type NotificationPanelChange = NotificationPanelState &
  ({ action: 'markRead'; noticeId: string } | { action: 'setItems' | 'prepend' });
export interface NotificationCenterPanelHandle {
  readonly id: string;
  state(): NotificationPanelState | null;
  setItems(items: NotificationItem[]): NotificationPanelState | null;
  markRead(id: string | number): NotificationPanelState | null;
  prepend(item: NotificationItem): NotificationPanelState | null;
  destroy(): boolean;
}
export interface NotificationCenterPanelApi {
  mount(target: string | Element, options?: {
    items?: NotificationItem[];
    labels?: { markRead?: string; read?: string };
    classes?: Partial<Record<'root' | 'item' | 'itemUnread' | 'head' | 'title' | 'meta' | 'body' | 'actions' | 'action', string>>;
  }): NotificationCenterPanelHandle | null;
  destroy(target: string | Element): boolean;
}

export interface TaskInboxItem {
  id?: string | number;
  title?: string;
  meta?: string;
  description?: string;
  status?: string;
  [field: string]: unknown;
}
export interface TaskInboxState {
  id: string;
  items: (TaskInboxItem & { id: string; status: string })[];
}
export type TaskInboxChange = TaskInboxState &
  ({ action: 'markDone' | 'snooze'; taskId: string } | { action: 'setItems' | 'prepend' });
export interface TaskInboxHandle {
  readonly id: string;
  state(): TaskInboxState | null;
  setItems(items: TaskInboxItem[]): TaskInboxState | null;
  markDone(id: string | number): TaskInboxState | null;
  snooze(id: string | number): TaskInboxState | null;
  prepend(item: TaskInboxItem): TaskInboxState | null;
  destroy(): boolean;
}
export interface TaskInboxApi {
  mount(target: string | Element, options?: {
    items?: TaskInboxItem[];
    labels?: { done?: string; snooze?: string; status?: Record<string, string> };
    classes?: Partial<Record<'root' | 'item' | 'head' | 'title' | 'meta' | 'desc' | 'actions' | 'action', string>>;
  }): TaskInboxHandle | null;
  destroy(target: string | Element): boolean;
}

export interface RoleMemberAssignerOptions {
  roles?: { key?: string | number; label?: string; [field: string]: unknown }[];
  members?: { id?: string | number; name?: string; meta?: string; [field: string]: unknown }[];
  assignments?: Record<string, (string | number)[]>;
  labels?: { members?: string; assign?: string; remove?: string };
  classes?: Partial<Record<'root' | 'sidebar' | 'role' | 'roleActive' | 'panel' | 'grid' | 'member' | 'memberActive' | 'title' | 'meta' | 'action', string>>;
}
export interface RoleMemberAssignerState {
  id: string;
  activeRole: string;
  assignments: Record<string, string[]>;
  roles: (NonNullable<RoleMemberAssignerOptions['roles']>[number] & { key: string })[];
  members: (NonNullable<RoleMemberAssignerOptions['members']>[number] & { id: string })[];
}
export type RoleMemberAssignerChange = RoleMemberAssignerState &
  ({ action: 'setRole'; key: string } | { action: 'toggle'; memberId: string; role: string } | { action: 'setAssignments' });
export interface RoleMemberAssignerHandle {
  readonly id: string;
  state(): RoleMemberAssignerState | null;
  setRole(key: string | number): RoleMemberAssignerState | null;
  toggle(id: string | number): RoleMemberAssignerState | null;
  setAssignments(assignments: RoleMemberAssignerOptions['assignments']): RoleMemberAssignerState | null;
  destroy(): boolean;
}
export interface RoleMemberAssignerApi {
  mount(target: string | Element, options?: RoleMemberAssignerOptions): RoleMemberAssignerHandle | null;
  destroy(target: string | Element): boolean;
}

export interface ApprovalFlowStep {
  id?: string | number;
  title?: string;
  actor?: string;
  time?: string;
  description?: string;
  status?: string;
  [field: string]: unknown;
}
export interface ApprovalFlowState {
  id: string;
  steps: (ApprovalFlowStep & { id: string | number; status: string })[];
}
export type ApprovalFlowChange = ApprovalFlowState & (
  { action: 'setSteps'; stepId?: never } |
  { action: 'approve' | 'reject'; stepId: string }
);
export interface ApprovalFlowHandle {
  readonly id: string;
  state(): ApprovalFlowState | null;
  setSteps(steps: ApprovalFlowStep[]): ApprovalFlowState | null;
  approve(id: string | number): ApprovalFlowState | null;
  reject(id: string | number): ApprovalFlowState | null;
  destroy(): boolean;
}
export interface ApprovalFlowApi {
  mount(target: string | Element, options?: {
    steps?: ApprovalFlowStep[];
    labels?: { approve?: string; reject?: string; status?: Record<string, string> };
    classes?: Partial<Record<'root' | 'surface' | 'list' | 'step' | 'head' | 'title' | 'badge' | 'badgeDone' |
      'badgeWarn' | 'badgeDanger' | 'meta' | 'desc' | 'actions' | 'action', string>>;
  }): ApprovalFlowHandle | null;
  destroy(target: string | Element): boolean;
}

export interface CommentThreadItem {
  id?: string | number;
  author?: string;
  time?: string;
  content?: string;
  replies?: CommentThreadItem[];
  [field: string]: unknown;
}
export interface CommentThreadEntry extends CommentThreadItem {
  id: string | number;
  replies: CommentThreadEntry[];
}
export interface CommentThreadState {
  id: string;
  items: CommentThreadEntry[];
}
export interface CommentThreadReplyRequest {
  id: string;
  commentId: string;
}
export type CommentThreadChange = CommentThreadState & (
  { action: 'reply'; commentId: string } |
  { action: 'setItems' | 'appendComment'; commentId?: never }
);
export interface CommentThreadHandle {
  readonly id: string;
  state(): CommentThreadState | null;
  setItems(items: CommentThreadItem[]): CommentThreadState | null;
  appendComment(comment: CommentThreadItem): CommentThreadState | null;
  reply(id: string | number, comment: CommentThreadItem): CommentThreadState | null;
  destroy(): boolean;
}
export interface CommentThreadApi {
  mount(target: string | Element, options?: {
    items?: CommentThreadItem[];
    replyMode?: 'demo' | 'request';
    labels?: { reply?: string };
    classes?: Partial<Record<'root' | 'item' | 'head' | 'author' | 'time' | 'body' | 'replies' | 'actions' | 'action', string>>;
  }): CommentThreadHandle | null;
  destroy(target: string | Element): boolean;
}

export interface NavigationBuilderItem {
  id?: string | number;
  label?: string;
  path?: string;
  icon?: string;
  [field: string]: unknown;
}
export type NavigationBuilderEntry = NavigationBuilderItem & { id: string | number };
export interface NavigationBuilderState {
  id: string;
  items: NavigationBuilderEntry[];
  tree: NavigationBuilderEntry[];
}
export type NavigationBuilderChange = NavigationBuilderState & (
  { action: 'edit' | 'removeItem'; itemId: string } |
  { action: 'appendItem' | 'moveUp' | 'moveDown' | 'setItems'; itemId?: never }
);
export interface NavigationBuilderHandle {
  readonly id: string;
  state(): NavigationBuilderState | null;
  items(): NavigationBuilderEntry[] | null;
  appendItem(item?: NavigationBuilderItem): NavigationBuilderState | null;
  removeItem(id: string | number): NavigationBuilderState | null;
  setItems(items: NavigationBuilderItem[]): NavigationBuilderState | null;
  destroy(): boolean;
}
export interface NavigationBuilderApi {
  mount(target: string | Element, options?: {
    items?: NavigationBuilderItem[];
    labels?: Partial<Record<'add' | 'label' | 'path' | 'icon' | 'up' | 'down' | 'remove' | 'help', string>>;
    classes?: Partial<Record<'root' | 'surface' | 'toolbar' | 'list' | 'row' | 'control' | 'action' | 'danger' | 'help', string>>;
  }): NavigationBuilderHandle | null;
  destroy(target: string | Element): boolean;
}

export interface DashboardStatItem {
  key?: string | number;
  label?: string;
  value?: string | number;
  delta?: string | number;
  trend?: 'up' | 'down';
  description?: string;
  [field: string]: unknown;
}
export interface DashboardStatsState {
  id: string;
  items: (DashboardStatItem & { key: string | number })[];
}
export interface DashboardStatsChange extends DashboardStatsState {
  action: 'setItems';
}
export interface DashboardStatsHandle {
  readonly id: string;
  state(): DashboardStatsState | null;
  setItems(items: DashboardStatItem[]): DashboardStatsState | null;
  destroy(): boolean;
}
export interface DashboardStatsApi {
  mount(target: string | Element, options?: {
    items?: DashboardStatItem[];
    classes?: Partial<Record<'root' | 'card' | 'label' | 'value' | 'deltaUp' | 'deltaDown' | 'desc', string>>;
  }): DashboardStatsHandle | null;
  destroy(target: string | Element): boolean;
}

export interface AuditTimelineItem {
  id?: string | number;
  title?: string;
  actor?: string;
  time?: string;
  description?: string;
  target?: string;
  [field: string]: unknown;
}
export interface AuditTimelineState {
  id: string;
  items: (AuditTimelineItem & { id: string | number })[];
}
export interface AuditTimelineChange extends AuditTimelineState {
  action: 'setItems' | 'prepend';
}
export interface AuditTimelineHandle {
  readonly id: string;
  state(): AuditTimelineState | null;
  setItems(items: AuditTimelineItem[]): AuditTimelineState | null;
  prepend(item: AuditTimelineItem): AuditTimelineState | null;
  destroy(): boolean;
}
export interface AuditTimelineApi {
  mount(target: string | Element, options?: {
    items?: AuditTimelineItem[];
    classes?: Partial<Record<'root' | 'item' | 'head' | 'title' | 'time' | 'meta' | 'desc', string>>;
  }): AuditTimelineHandle | null;
  destroy(target: string | Element): boolean;
}

export interface AssetFolderItem {
  id?: string | number;
  title?: string;
  meta?: string;
  children?: AssetFolderItem[];
  [field: string]: unknown;
}
export interface AssetFolderEntry extends AssetFolderItem {
  id: string;
  children: AssetFolderEntry[];
}
export interface AssetFolderTreeState {
  id: string;
  active: string;
  expanded: string[];
  items: AssetFolderEntry[];
}
export type AssetFolderTreeChange = AssetFolderTreeState & (
  { action: 'setItems'; itemId?: never } |
  { action: 'activate' | 'toggle'; itemId: string }
);
export interface AssetFolderTreeHandle {
  readonly id: string;
  state(): AssetFolderTreeState | null;
  activate(id: string | number): AssetFolderTreeState | null;
  toggle(id: string | number): AssetFolderTreeState | null;
  setItems(items: AssetFolderItem[]): AssetFolderTreeState | null;
  destroy(): boolean;
}
export interface AssetFolderTreeApi {
  mount(target: string | Element, options?: {
    items?: AssetFolderItem[];
    active?: string | number;
    expanded?: (string | number)[];
    labels?: { expand?: string; collapse?: string };
    classes?: Partial<Record<'root' | 'item' | 'row' | 'button' | 'meta' | 'children' | 'toggle', string>>;
  }): AssetFolderTreeHandle | null;
  destroy(target: string | Element): boolean;
}

export interface ReviewQueueItem {
  id?: string | number;
  title?: string;
  meta?: string;
  body?: string;
  status?: string;
  [field: string]: unknown;
}
export interface ReviewQueueState {
  id: string;
  focused: string | number;
  items: (ReviewQueueItem & { id: string | number; status: string })[];
}
export type ReviewQueueChange = ReviewQueueState & (
  { action: 'setItems'; reviewId?: never } |
  { action: 'approve' | 'reject' | 'focus'; reviewId: string | number }
);
export interface ReviewQueueHandle {
  readonly id: string;
  state(): ReviewQueueState | null;
  approve(id: string | number): ReviewQueueState | null;
  reject(id: string | number): ReviewQueueState | null;
  focus(id: string | number): ReviewQueueState | null;
  setItems(items: ReviewQueueItem[]): ReviewQueueState | null;
  destroy(): boolean;
}
export interface ReviewQueuePanelApi {
  mount(target: string | Element, options?: {
    items?: ReviewQueueItem[];
    labels?: { approve?: string; reject?: string; status?: Record<string, string> };
    classes?: Partial<Record<'root' | 'item' | 'head' | 'title' | 'meta' | 'body' | 'actions' | 'action', string>>;
  }): ReviewQueueHandle | null;
  destroy(target: string | Element): boolean;
}

export interface RecentActivityItem {
  id?: string | number;
  title?: string;
  meta?: string;
  body?: string;
  type?: string;
  [field: string]: unknown;
}
export interface RecentActivityFeedState {
  id: string;
  items: (RecentActivityItem & { id: string | number })[];
}
export interface RecentActivityFeedChange extends RecentActivityFeedState {
  action: 'setItems' | 'prepend' | 'append' | 'clear';
}
export interface RecentActivityFeedHandle {
  readonly id: string;
  state(): RecentActivityFeedState | null;
  setItems(items: RecentActivityItem[]): RecentActivityFeedState | null;
  prepend(item: RecentActivityItem): RecentActivityFeedState | null;
  append(item: RecentActivityItem): RecentActivityFeedState | null;
  clear(): RecentActivityFeedState | null;
  destroy(): boolean;
}
export interface RecentActivityFeedApi {
  mount(target: string | Element, options?: {
    items?: RecentActivityItem[];
    classes?: Partial<Record<'root' | 'item' | 'head' | 'title' | 'meta' | 'body' | 'badge', string>>;
  }): RecentActivityFeedHandle | null;
  destroy(target: string | Element): boolean;
}

export interface QuickActionItem {
  id?: string | number;
  title?: string;
  meta?: string;
  description?: string;
  [field: string]: unknown;
}
export interface QuickActionLauncherState {
  id: string;
  keyword: string;
  lastAction: string;
  visible: string[];
  items: (QuickActionItem & { id: string })[];
}
export interface QuickActionLauncherHandle {
  readonly id: string;
  state(): QuickActionLauncherState | null;
  search(keyword: string): QuickActionLauncherState | null;
  execute(id: string | number): QuickActionLauncherState | null;
  setItems(items: QuickActionItem[]): QuickActionLauncherState | null;
  destroy(): boolean;
}
export interface QuickActionLauncherApi {
  mount(target: string | Element, options?: {
    items?: QuickActionItem[];
    keyword?: string;
    labels?: { search?: string; empty?: string };
    classes?: Partial<Record<'root' | 'search' | 'grid' | 'item' | 'title' | 'meta' | 'body' | 'empty', string>>;
  }): QuickActionLauncherHandle | null;
  destroy(target: string | Element): boolean;
}

declare const JquanUIComponents: {
  approvalFlowApi: ApprovalFlowApi;
  commentThreadApi: CommentThreadApi;
  navigationBuilderApi: NavigationBuilderApi;
  dashboardStatsApi: DashboardStatsApi;
  auditTimelineApi: AuditTimelineApi;
  assetFolderTreeApi: AssetFolderTreeApi;
  reviewQueuePanelApi: ReviewQueuePanelApi;
  recentActivityFeedApi: RecentActivityFeedApi;
  quickActionLauncherApi: QuickActionLauncherApi;
  roleMemberAssignerApi: RoleMemberAssignerApi;
  taskInboxApi: TaskInboxApi;
  notificationCenterPanelApi: NotificationCenterPanelApi;
  dataFilterPresetBarApi: DataFilterPresetBarApi;
  workspaceSwitcherApi: WorkspaceSwitcherApi;
  copyApi: CopyApi;
  siteLocaleSwitcherApi: SiteLocaleSwitcherApi;
  paginationApi: PaginationApi;
  tagInputApi: TagInputApi;
  numberInputApi: NumberInputApi;
  appShellApi: AppShellApi;
  treeApi: TreeApi;
  accordionApi: AccordionApi;
  dateTimePickerApi: DateTimePickerApi;
  mdViewerApi: MdViewerApi;
  codeBlockApi: CodeBlockApi;
  formValidatorApi: FormValidatorApi;
  crudApi: CrudApi;
  domApi: DomApi;
  selectApi: SelectApi;
  modalApi: ModalApi;
  drawerApi: DrawerApi;
  popoverApi: PopoverApi;
  overlayManagerApi: OverlayManagerApi;
  carouselApi: CarouselApi;
  tabsApi: TabsApi;
  reviewModeApi: ReviewModeApi;
  reviewMode: { name: 'jquanui-review-mode'; version: string; requires: string[]; install(): void; teardown(): void };
  overlayPreset: OverlayPreset;
  faviconApi: FaviconApi;
  favicon: { name: 'jquanui-favicon'; version: string; requires: string[]; install(): void; teardown(): void };
  iframeBridgeApi: IframeBridgeApi;
  iframeBridge: { name: 'jquanui-iframe-bridge'; version: string; requires: string[]; install(): void; teardown(): void };
  [key: string]: unknown;
};

declare global {
  const JquanDOM: DomApi;
  const JquanUI: JquanRuntimeApi;
  interface HTMLElementEventMap {
    'jquan:approval-flow:change': CustomEvent<ApprovalFlowChange>;
    'jquan:comment-thread:change': CustomEvent<CommentThreadChange>;
    'jquan:comment-thread:reply-request': CustomEvent<CommentThreadReplyRequest>;
    'jquan:navigation-builder:change': CustomEvent<NavigationBuilderChange>;
    'jquan:dashboard-stats:change': CustomEvent<DashboardStatsChange>;
    'jquan:audit-timeline:change': CustomEvent<AuditTimelineChange>;
    'jquan:asset-folder-tree:change': CustomEvent<AssetFolderTreeChange>;
    'jquan:review-queue-panel:change': CustomEvent<ReviewQueueChange>;
    'jquan:recent-activity-feed:change': CustomEvent<RecentActivityFeedChange>;
    'jquan:quick-action-launcher:search': CustomEvent<QuickActionLauncherState>;
    'jquan:quick-action-launcher:execute': CustomEvent<QuickActionLauncherState & { actionId: string }>;
    'jquan:quick-action-launcher:change': CustomEvent<QuickActionLauncherState & { action: 'setItems' }>;
    'jquan:role-member-assigner:change': CustomEvent<RoleMemberAssignerChange>;
    'jquan:task-inbox:change': CustomEvent<TaskInboxChange>;
    'jquan:notification-center-panel:change': CustomEvent<NotificationPanelChange>;
    'jquan:data-filter-preset-bar:change': CustomEvent<FilterPresetChange>;
    'jquan:workspace-switcher:change': CustomEvent<WorkspaceChange>;
    'jquan:site-locale-switcher:change': CustomEvent<SiteLocaleChange>;
    'jquan:tag-input:change': CustomEvent<TagInputChangeDetail>;
    'jquan:number-input:change': CustomEvent<NumberInputChangeDetail>;
    'jquan:carousel:change': CustomEvent<CarouselChangeDetail>;
    'jquan:carousel:play': CustomEvent<CarouselPlayDetail>;
    'jquan:carousel:pause': CustomEvent<CarouselPauseDetail>;
    'jquan:carousel:update': CustomEvent<CarouselUpdateDetail>;
    'jquan:tabs:change': CustomEvent<TabsChangeDetail>;
    'jquan:select:update': CustomEvent<SelectUpdateDetail>;
  }
  interface Window {
    JquanDOM?: DomApi;
    JquanUI?: JquanRuntimeApi;
    JquanUIComponents?: typeof JquanUIComponents;
  }
}

export {};
