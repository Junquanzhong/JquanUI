import type {TagInputApi,TagInputHandle,TagInputState} from '../dist/browser-globals';
declare const api:TagInputApi;
const source=document.createElement('input');
const handle=api.mount(source,{suggestions:['Review','Remote'],onChange(tags,owner){const stable:TagInputHandle=owner;void tags;stable.control()?.focus();}});
if(handle){const field:HTMLInputElement|null=handle.control();field?.setAttribute('aria-describedby','hint');const snapshot:TagInputState|null=handle.state();if(snapshot){const open:boolean=snapshot.expanded;const chosen:string|null=snapshot.activeSuggestion;void open;void chosen;}handle.update({suggest:false});handle.destroy();const retired:HTMLInputElement|null=handle.control();void retired;}
// @ts-expect-error active suggestion is a value rather than an index
const wrong:TagInputState={tags:[],maxTags:0,remaining:null,focused:false,expanded:true,activeSuggestion:0};
void wrong;
