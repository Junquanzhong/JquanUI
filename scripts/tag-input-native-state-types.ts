import type {TagInputApi,TagInputHandle} from '../dist/browser-globals';
declare const api:TagInputApi;
const source=document.createElement('textarea');source.disabled=true;source.readOnly=true;
const handle:TagInputHandle|null=api.mount(source,{maxTags:5});
if(handle){handle.control()?.setSelectionRange(0,0);source.disabled=false;source.readOnly=false;handle.update({});const disabled:boolean|undefined=handle.control()?.disabled;const readonly:boolean|undefined=handle.control()?.readOnly;void disabled;void readonly;handle.setTags(['Program'],false);handle.destroy();}
// @ts-expect-error native state is configured on source, not as TagInput options
api.mount(source,{disabled:true});
