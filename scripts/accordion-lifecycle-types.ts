import type {AccordionApi,AccordionOptions,AccordionState} from '../dist/browser-globals';
declare const api:AccordionApi;
const options:AccordionOptions={multiple:true,defaultOpen:[0,'panel-a'],onChange(state,handle){const value:AccordionState=state;void value;handle.state();}};
const handle=api.mount(document.createElement('section'),options);
if(handle){const same=handle.update({keyboard:false});const result:boolean=handle.open(0);void same;void result;handle.destroy();}
window.JquanUIComponents?.accordionApi.getState('#faq');
// @ts-expect-error state indexes are numeric
const bad:AccordionState={openIndexes:['0'],total:1,multiple:false,collapsible:true};
void bad;
