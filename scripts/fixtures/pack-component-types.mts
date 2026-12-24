import type { FilePreviewApi } from 'jquanui/components/filePreview';
import type { ComponentSource, JquanConfig } from 'jquanui';
const componentSource: ComponentSource = 'jsdelivr';
const loaderConfig: JquanConfig = { componentLoader: { source: componentSource } };
window.JQUAN_CONFIG = loaderConfig;
void JquanUI.import('dom', { source: 'local' });
// @ts-expect-error Custom directories use baseURL, not source.
void JquanUI.import('dom', { source: 'https://example.test/' });
import type { VideoBgApi } from 'jquanui/components/videoBg';
import type { MdBlocksApi } from 'jquanui/components/mdBlocks';
import type { SelectApi } from 'jquanui/components/select';
import type { TableApi } from 'jquanui/components/table';
import type { ModalApi } from 'jquanui/components/modal';
import type { TabsApi } from 'jquanui/components/tabs';
import type { DropdownPlugin } from 'jquanui/components/dropdown';
import type { TagInputApi } from 'jquanui/components/tagInput';
import type { DateTimePickerApi } from 'jquanui/components/dateTimePicker';
import type { UploadApi } from 'jquanui/components/upload';
import type { TreeApi } from 'jquanui/components/tree';
import type { FormValidatorApi } from 'jquanui/components/formValidator';
import type { SchemaFormApi } from 'jquanui/components/schemaForm';
import type { CrudApi } from 'jquanui/components/crud';
import type { PaginationApi } from 'jquanui/components/pagination';
import type { ReviewModeApi } from 'jquanui/components/reviewMode';
import type { ToastApi } from 'jquanui/components/toast';
import type { I18nApi } from 'jquanui/components/i18n';
import 'jquanui/core';
import type { JquanCapabilities } from 'jquanui';
const capabilities: JquanCapabilities = JquanUI.capabilities;
const reducedMotion: boolean = capabilities.reducedMotion;
// @ts-expect-error Capability flags are read-only.
capabilities.popover = reducedMotion;

type IsAny<T> = 0 extends (1 & T) ? true : false;
type Assert<T extends true> = T;
type Same<A, B> = IsAny<A> extends true ? false : IsAny<B> extends true ? false
  : [A, B] extends [B, A] ? true : false;

async function verifyHighFrequencyTypes() {
  const preview: FilePreviewApi = await JquanUI.import('filePreview');
  const card = preview.mount('#attachment',{src:'readme.md', mode:'manual', office:true, pdfBase:'/vendor/pdfjs/'});
  card?.setSrc(new File(['text'], 'sample.txt'));
  (await card?.render())?.bytes satisfies number | undefined;
  // @ts-expect-error Only File objects and URL strings are supported.
  card?.setSrc(12);
  card?.destroy();
  const background: VideoBgApi = await JquanUI.import('videoBg');
  const clip = background.mount('#lake', {src:'lake.webm', mobile:'poster'});
  clip?.state()?.requested satisfies boolean | undefined;
  clip?.destroy();
  // @ts-expect-error Mobile choices are play and poster.
  background.mount('#lake', {mobile:'auto'});
  const carousel = await JquanUI.import('carousel');
  const hero = carousel.mount('#hero',{videoAdvance:'end',videoTimeout:5000,videoAutoplayDelay:80,videoResetOnLeave:true,pauseOnOffscreen:true});
  const offscreen: boolean | undefined = hero?.state()?.offscreen;
  hero?.state()?.videoIndex satisfies number | undefined;
  // @ts-expect-error Video advance must be end or interval.
  hero?.update({videoAdvance:'instant'});
  const templates = await JquanUI.import('template');
  const fragment = await templates.loadFragment('./route.html', {ttl:1000});
  templates.registerFragment('route', fragment);
  const view = await templates.mountFragment('#route', {src:'./route.html', data:{title:'Route'}});
  view?.patch({title:'Trail'})?.destroy();
  // @ts-expect-error Origins must be a list.
  await templates.loadFragment('./route.html', {allowedOrigins:'*'});
  const blocks: MdBlocksApi = await JquanUI.import('mdBlocks');
  const nodes = blocks.parse('::: cards\n:::');
  if (nodes[0].type === 'cards') {
    nodes[0].attrs.cols = 3;
    // @ts-expect-error At most four columns.
    nodes[0].attrs.cols = 5;
  }
  const md = await JquanUI.import('mdViewer');
  await md.parse(blocks.serialize(nodes), { blocks: true });
  const select = await JquanUI.import('select');
  type SelectApiCheck = Assert<Same<typeof select, SelectApi>>;
  select.mount('#large-list', { virtual: true });
  const table = await JquanUI.import('table.js');
  type TableApiCheck = Assert<Same<typeof table, TableApi>>;
  const modal = await JquanUI.import('modal');
  type ModalApiCheck = Assert<Same<typeof modal, ModalApi>>;
  const tabs = await JquanUI.import('tabs.js');
  type TabsApiCheck = Assert<Same<typeof tabs, TabsApi>>;
  const dropdown = await JquanUI.import('dropdown');
  type DropdownPluginCheck = Assert<Same<typeof dropdown, DropdownPlugin>>;
  const tagInput = await JquanUI.import('tagInput.js');
  type TagInputApiCheck = Assert<Same<typeof tagInput, TagInputApi>>;
  const dateTimePicker = await JquanUI.import('dateTimePicker');
  type DateTimePickerApiCheck = Assert<Same<typeof dateTimePicker, DateTimePickerApi>>;
  const upload = await JquanUI.import('upload.js');
  type UploadApiCheck = Assert<Same<typeof upload, UploadApi>>;
  const tree = await JquanUI.import('tree');
  type TreeApiCheck = Assert<Same<typeof tree, TreeApi>>;
  const formValidator = await JquanUI.import('formValidator.js');
  type FormValidatorApiCheck = Assert<Same<typeof formValidator, FormValidatorApi>>;
  const schemaForm = await JquanUI.import('schemaForm');
  type SchemaFormApiCheck = Assert<Same<typeof schemaForm, SchemaFormApi>>;
  const crud = await JquanUI.import('crud.js');
  type CrudApiCheck = Assert<Same<typeof crud, CrudApi>>;
  const pagination = await JquanUI.import('pagination');
  type PaginationApiCheck = Assert<Same<typeof pagination, PaginationApi>>;
  const reviewMode = await JquanUI.import('reviewMode.js');
  type ReviewModeApiCheck = Assert<Same<typeof reviewMode, ReviewModeApi>>;
  const toast = await JquanUI.import('toast');
  type ToastApiCheck = Assert<Same<typeof toast, ToastApi>>;
  const i18n = await JquanUI.import('i18n.js');
  type I18nApiCheck = Assert<Same<typeof i18n, I18nApi>>;
  const windowed = await table.mount('#table', { data: [{ id: 1 }], virtual: { height: 360, rowHeight: 48, overscan: 4 } });
  windowed?.update({ virtual: false });
  const tasks = await table.mount('#tasks', {
    data: [{ id: 1, owner: 'p1', labels: ['qa'], file: './notes.txt' }],
    columns: [
      { key: 'owner', type: 'person', editable: true, options: [{ value: 'p1', avatar: './user.webp' }] },
      { key: 'name', width: 180, resizable: true, pinned: 'left' },
      { key: 'labels', type: 'tags', editable: true, options: [{ value: 'qa', label: 'QA' }] },
      { key: 'file', type: 'attachment', editable: true }
    ],
    cellEditorLabels: { editAttachment: 'Change file', invalidAttachment: 'Invalid path' },
    clipboard: true,
    onPaste(edits, handle, signal) {
      signal satisfies AbortSignal;
      handle.state();
      for (const edit of edits) {
        if (edit.type === 'tags') edit.value satisfies string[];
        if (edit.type === 'boolean') edit.value satisfies boolean;
        if (edit.type === 'number') edit.value satisfies number | null;
      }
    },
    onPasteError(error, handle) {
      error.row satisfies number | undefined;
      error.column satisfies number | undefined;
      error.code satisfies 'format' | 'limit' | 'bounds' | 'readonly' | 'busy' | 'value' | 'save';
      handle.state();
    },
    onCellEdit(edit) {
      if (edit.type === 'tags') {
        type TagValues = Assert<Same<typeof edit.value, string[]>>;
      } else if (edit.type === 'person' || edit.type === 'attachment') {
        type SingleValue = Assert<Same<typeof edit.value, string | null>>;
      }
    }
  });
  tasks?.destroy();
  dropdown.name satisfies 'jquanui-dropdown';
  document.body.addEventListener('jquan:dropdown:select', event => {
    event.detail.action satisfies string;
    event.detail.item satisfies Element;
  });
  const uploader = upload.mount('#upload', { request: (item, _record, signal) => {
    item.file satisfies File;
    signal satisfies AbortSignal;
    return { data: item.name };
  }});
  const uploaded = await uploader?.upload();
  uploaded?.files()[0]?.progress satisfies number | undefined;
  schemaForm.mount('#form', { schema: [{ name: 'title' }] })?.values().title satisfies unknown;
  const result = await toast.promise(Promise.resolve(42));
  result satisfies number;
  // @ts-expect-error Dropdown returns its plugin descriptor.
  dropdown.mount('#dropdown');
  // @ts-expect-error Upload expects browser File inputs.
  await uploader?.add('photo.jpg');
  // @ts-expect-error A toast handle only accepts supported methods.
  toast.show('Done').destroy();
}
void verifyHighFrequencyTypes;

