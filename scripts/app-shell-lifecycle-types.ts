import type {AppShellApi,AppShellOptions,AppShellHandle,AppShellTab} from '../dist/browser-globals';
declare const api:AppShellApi;
const options:AppShellOptions={id:'preview',menu:[{path:'/',label:'Home',children:[]}],headerActions:[{key:'save',onClick({shell,router,button}){const same:AppShellHandle=shell;void same;router?.current();button.focus();}}]};
const handle=api.mount(document.createElement('div'),options);
if(handle){const tab:AppShellTab|undefined=handle.tabs()[0];const result:AppShellHandle|null=handle.open('/');void tab;void result;handle.router()?.replace('/');handle.destroy();}
window.JquanUIComponents?.appShellApi.get('preview');
// @ts-expect-error layout must be a supported layout
const bad:AppShellOptions={layout:'floating'};
void bad;
