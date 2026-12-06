import type {TagInputApi,TagInputHandle} from '../dist/browser-globals';
declare const api:TagInputApi;
const source=document.createElement('textarea'),handle:TagInputHandle|null=api.mount(source,{maxTags:5});
if(handle){source.value='A,B';const adopted:boolean=handle.refresh();source.dispatchEvent(new Event('change',{bubbles:true}));source.form?.reset();handle.update({labels:{count:'{{count}} tags'}});handle.destroy();const retired:boolean=handle.refresh();void adopted;void retired;}
// @ts-expect-error refresh has no invented emit option
handle?.refresh({emit:true});
// @ts-expect-error refresh is synchronous boolean
const promise:Promise<boolean>|undefined=handle?.refresh();
void promise;
