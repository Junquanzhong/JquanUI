import type {TagInputApi,TagInputOptions,TagInputHandle,TagInputState} from '../dist/browser-globals';
declare const api:TagInputApi;
const options:TagInputOptions={maxTags:5,suggestions:['Docs','Review'],validate(tag,tags){void tags;return tag.length<=20;},onChange(tags,handle){const same:TagInputHandle=handle;void tags;void same;}};
const source=document.createElement('textarea'),handle=api.mount(source,options);
if(handle){const result:boolean=handle.add('Docs');const state:TagInputState|null=handle.state();void result;void state;handle.setTags(['A',2],false);handle.update({suggest:false});handle.destroy();}
source.addEventListener('jquan:tag-input:change',event=>{const handle:TagInputHandle=event.detail.instance;handle.state();});
window.JquanUIComponents?.tagInputApi.get(source);
// @ts-expect-error validation is synchronous
const bad:TagInputOptions={validate:async()=>true};
void bad;
