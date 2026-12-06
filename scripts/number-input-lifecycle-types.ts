import type {NumberInputApi,NumberInputOptions,NumberInputHandle,NumberInputState} from '../dist/browser-globals';
declare const api:NumberInputApi;
const options:NumberInputOptions={min:0,max:20,step:1,onChange(value,handle,reason){const same:NumberInputHandle=handle;void same;void value;void reason;}};
const source=document.createElement('input'),handle=api.mount(source,options);
if(handle){const result:NumberInputHandle|null=handle.setValue(5,false);const state:NumberInputState|null=handle.state();void result;void state;handle.destroy();}
source.addEventListener('jquan:number-input:change',event=>{const handle:NumberInputHandle=event.detail.instance;handle.state();});
window.JquanUIComponents?.numberInputApi.get(source);
// @ts-expect-error step is numeric
const bad:NumberInputOptions={step:'fast'};
void bad;
