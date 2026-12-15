import type { DropdownPlugin } from './components/dropdown';
import type { UploadApi } from './components/upload';
import type { SchemaFormApi } from './components/schemaForm';
import type { ToastApi } from './components/toast';
import type { I18nApi } from './components/i18n';
import type { TableApi } from './components/table';
import type { JquanRuntimeApi } from './index';
import type { ThemeChangeDetail } from './index';
import type { DomApi } from './components/dom';
export type { DomApi } from './components/dom';
import type { SelectApi, SelectUpdateDetail } from './components/select';
import type { ModalApi } from './components/modal';
import type { CrudApi } from './components/crud';
export type { CrudApi, CrudHandle, CrudOptions, CrudForm } from './components/crud';
import type { DrawerApi } from './components/drawer';
import type { PopoverApi } from './components/popover';
import type { OverlayManagerApi } from './components/overlayManager';
import type { CarouselApi, CarouselChangeDetail, CarouselPlayDetail, CarouselPauseDetail, CarouselMediaDetail, CarouselUpdateDetail } from './components/carousel';
import type { TabsApi, TabsChangeDetail } from './components/tabs';
import type { ReviewModeApi } from './components/reviewMode';
export type { ReviewApplyOptions, ReviewApplyResult, ReviewApplyIssue, ReviewApplyIssueCode } from './components/reviewMode';
export type { ReviewModeApi, ReviewModeOptions, ReviewModeSelection, ReviewModeState, ReviewUtilityField, ReviewAttribute, ReviewPlanFormat, ReviewChange, ReviewPlan, ReviewUtilityDescriptor, ReviewNavigationDirection, ReviewCarouselOptions, ReviewTabsOptions, ReviewSelectOptions, ReviewPopoverOptions, ReviewComponentOption } from './components/reviewMode';
export type { SelectApi, SelectHandle, SelectOptions, SelectRemoteContext, SelectState, SelectUpdateDetail } from './components/select';
export type { ModalApi, ModalHandle, ModalState } from './components/modal';
export type { DrawerApi, DrawerHandle, DrawerOptions } from './components/drawer';
export type { PopoverApi, PopoverHandle, PopoverOptions } from './components/popover';
export type { ComponentImportOptions } from './index';
export type { CarouselApi, CarouselHandle, CarouselOptions, CarouselState, CarouselTarget, CarouselChangeDetail, CarouselPlayDetail, CarouselPauseDetail, CarouselMediaDetail, CarouselUpdateDetail } from './components/carousel';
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
  /** Loading animates only when the system allows motion. Set false to keep it static. */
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
export interface OutlineOptions {
  root?: HTMLElement | null;
  offset?: number;
  levels?: readonly number[];
}
export interface OutlineItem {
  id?: string; title?: string; text?: string; level?: number; meta?: string;
}
export interface OutlineState { id: string; active: string; items: OutlineItem[]; }
export interface OutlineHandle {
  readonly id: string;
  element(): HTMLElement | null;
  observe(options?: OutlineOptions & {content?: HTMLElement}): boolean;
  unobserve(): boolean;
  activate(id: string): OutlineState | null;
  setItems(items: OutlineItem[]): OutlineState | null;
  state(): OutlineState;
  destroy(): boolean;
}
export interface ContentOutlinePanelApi {
  mount(target: string | HTMLElement, options?: { items?: OutlineItem[]; active?: string; classes?: Record<string,string> }): OutlineHandle | null;
  destroy(target: string | HTMLElement): boolean;
}
export interface TemplateFragment {
  template: string;
  name: string;
  version: string;
  data: Record<string, unknown>;
  meta: Record<string, unknown>;
}
export interface TemplateFragmentOptions {
  allowedOrigins?: readonly string[];
  ttl?: number;
}
type TemplateData = Record<string, unknown>;
type TemplateTarget = HTMLElement | string;
export interface TemplateHandle {
  readonly id: string;
  patch(data: TemplateData, rerender?: boolean): this | null;
  setData(data: TemplateData, rerender?: boolean): this | null;
  update(options?: TemplateData): this | null;
  render(data?: TemplateData): string;
  renderAsync(data?: TemplateData): Promise<string>;
  data(): TemplateData;
  template(): string;
  html(): string;
  state(): TemplateData | null;
  destroy(): boolean;
}
export interface TemplateApi {
  parseFragment(source: string): TemplateFragment;
  loadFragment(src: string, options?: TemplateFragmentOptions): Promise<TemplateFragment>;
  invalidateFragment(src: string, options?: TemplateFragmentOptions): boolean;
  registerFragment(name: string, fragment: Pick<TemplateFragment, 'template'>): this;
  mountFragment(target: TemplateTarget, options?: TemplateFragmentOptions & { src?: string; data?: TemplateData }): Promise<TemplateHandle | null>;
  mount(target: TemplateTarget, options?: TemplateData): TemplateHandle;
  mountAsync(target: TemplateTarget, options?: TemplateData): Promise<TemplateHandle>;
  get(target: TemplateTarget): TemplateHandle | null;
  destroy(target: TemplateTarget): boolean;
  render(template: string, data?: TemplateData, options?: TemplateData): string;
  renderAsync(template: string, data?: TemplateData, options?: TemplateData): Promise<string>;
  renderToString: TemplateApi['render'];
  renderToStringAsync: TemplateApi['renderAsync'];
  registerTemplate(name: string, value: string): this;
  registerTemplates(values: Record<string, string>): this;
  unregisterTemplate(name: string): this;
  registerFilter(name: string, filter: (...args: any[]) => unknown): this;
  unregisterFilter(name: string): this;
  templates(): string[];
  filters(): string[];
  clearCache(): this;
  cacheSize(): number;
  compile(source: string, options?: TemplateData): unknown;
  ast: TemplateApi['compile'];
  dependencies: TemplateApi['compile'];
  dependencyGraph(name: string, options?: TemplateData): Promise<unknown>;
  createFileLoader(options?: TemplateData): unknown;
  useLoader(loader: unknown): this;
  clearLoader(): this;
  preload(names: string | string[], options?: TemplateData): Promise<string[]>;
  clearTemplateCache(name?: string): this;
  templateCacheSize(): number;
  inspectTemplate(name: string): TemplateData | null;
  inspect(name: string): TemplateData | null;
  invalidate(names?: string | string[]): unknown;
  refresh(names?: string | string[]): Promise<unknown>;
}
export interface MdViewerOptions {
  blocks?: boolean;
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
  mountToc(target: string | HTMLElement, handle: MdViewerHandle, options?: OutlineOptions): Promise<OutlineHandle | null>;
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
  /** Scroll to the first invalid field on submit. Reduced motion uses instant scrolling. */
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
  assetFolderTreeApi: AssetFolderTreeApi;
  quickActionLauncherApi: QuickActionLauncherApi;
  notificationCenterPanelApi: NotificationCenterPanelApi;
  copyApi: CopyApi;
  siteLocaleSwitcherApi: SiteLocaleSwitcherApi;
  paginationApi: PaginationApi;
  tagInputApi: TagInputApi;
  numberInputApi: NumberInputApi;
  treeApi: TreeApi;
  accordionApi: AccordionApi;
  dateTimePickerApi: DateTimePickerApi;
  mdBlocksApi: import('./components/mdBlocks').MdBlocksApi;
  templateApi: TemplateApi;
  videoBgApi: import('./components/videoBg').VideoBgApi;
  filePreviewApi: import('./components/filePreview').FilePreviewApi;
  mdViewerApi: MdViewerApi;
  contentOutlinePanelApi: ContentOutlinePanelApi;
  codeBlockApi: CodeBlockApi;
  formValidatorApi: FormValidatorApi;
  crudApi: CrudApi;
  dropdown: DropdownPlugin;
  uploadApi: UploadApi;
  schemaFormApi: SchemaFormApi;
  toastApi: ToastApi;
  i18nApi: I18nApi;
  tableApi: TableApi;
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
  faviconApi: FaviconApi;
  favicon: { name: 'jquanui-favicon'; version: string; requires: string[]; install(): void; teardown(): void };
  iframeBridgeApi: IframeBridgeApi;
  iframeBridge: { name: 'jquanui-iframe-bridge'; version: string; requires: string[]; install(): void; teardown(): void };
  [key: string]: unknown;
};

declare global {
  const JquanDOM: DomApi;
  const JquanUI: JquanRuntimeApi;
  interface DocumentEventMap {
    'jquan:theme:change': CustomEvent<ThemeChangeDetail>;
  }
  interface HTMLElementEventMap {
    'jquan:asset-folder-tree:change': CustomEvent<AssetFolderTreeChange>;
    'jquan:quick-action-launcher:search': CustomEvent<QuickActionLauncherState>;
    'jquan:quick-action-launcher:execute': CustomEvent<QuickActionLauncherState & { actionId: string }>;
    'jquan:quick-action-launcher:change': CustomEvent<QuickActionLauncherState & { action: 'setItems' }>;
    'jquan:notification-center-panel:change': CustomEvent<NotificationPanelChange>;
    'jquan:site-locale-switcher:change': CustomEvent<SiteLocaleChange>;
    'jquan:tag-input:change': CustomEvent<TagInputChangeDetail>;
    'jquan:number-input:change': CustomEvent<NumberInputChangeDetail>;
    'jquan:carousel:change': CustomEvent<CarouselChangeDetail>;
    'jquan:carousel:play': CustomEvent<CarouselPlayDetail>;
    'jquan:carousel:pause': CustomEvent<CarouselPauseDetail>;
    'jquan:video-bg:loading': CustomEvent<import('./components/videoBg').VideoBgState>;
    'jquan:video-bg:paused': CustomEvent<import('./components/videoBg').VideoBgState>;
    'jquan:video-bg:playing': CustomEvent<import('./components/videoBg').VideoBgState>;
    'jquan:video-bg:fallback': CustomEvent<import('./components/videoBg').VideoBgState>;
    'jquan:video-bg:ended': CustomEvent<import('./components/videoBg').VideoBgState>;
    'jquan:file-preview:idle': CustomEvent<import('./components/filePreview').FilePreviewState>;
    'jquan:file-preview:loading': CustomEvent<import('./components/filePreview').FilePreviewState>;
    'jquan:file-preview:ready': CustomEvent<import('./components/filePreview').FilePreviewState>;
    'jquan:file-preview:fallback': CustomEvent<import('./components/filePreview').FilePreviewState>;
    'jquan:carousel:media': CustomEvent<CarouselMediaDetail>;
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
