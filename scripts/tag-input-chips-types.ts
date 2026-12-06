import type {TagInputApi,TagInputHandle} from '../dist/browser-globals';
declare const api:TagInputApi;
const handle:TagInputHandle|null=api.mount(document.createElement('input'),{labels:{remove:'Delete {{tag}}'},allowDuplicates:true});
if(handle){const field:HTMLInputElement|null=handle.control();field?.setSelectionRange(0,0);field?.focus();field?.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft',bubbles:true}));const removed:boolean=handle.remove('Docs');void removed;handle.update({labels:{remove:'删除 {{tag}}'}});handle.setTags(['A','B','A'],false);handle.clear();handle.destroy();}
// @ts-expect-error chip focus is keyboard behavior, not an invented public API
handle?.focusChip(0);
