import type {TreeApi,TreeOptions,TreeState} from '../dist/browser-globals';
declare const api:TreeApi;
const options:TreeOptions={data:[{key:1,label:'Parent',children:[{key:'b'}]}],expandedKeys:[1],classes:{root:'grid gap-2'}};
const handle=api.mount(document.createElement('section'),options);
if(handle){const result:TreeState|false|null=handle.select(1);const snapshot:TreeState|null=handle.state();void result;void snapshot;handle.destroy();}
window.JquanUIComponents?.treeApi.destroy('#tree');
// @ts-expect-error key required
const bad:TreeOptions={data:[{label:'No key'}]};
void bad;
