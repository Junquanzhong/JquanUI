import type { MdViewerApi, CodeBlockApi, CodeBlockHandle, MdViewerOptions } from '../dist/browser-globals';
declare const markdown: MdViewerApi, code: CodeBlockApi;
const options: MdViewerOptions={autoRender:false,highlight:true,onRender(result){result.toc[0]?.text;}};
async function documentView() {
  const viewer=await markdown.mount('#article',options);
  if(!viewer)return;
  await viewer.render({source:'# Guide'});
  viewer.destroy();
  const nodes:CodeBlockHandle[]=await code.mount('pre');
  nodes.forEach(handle=>handle.destroy());
  const handle=await code.mount(document.createElement('pre'),{lineNumbers:true,copyButton:true});
  handle?.state()?.language;handle?.destroy();
}
void documentView;
window.JquanUIComponents?.mdViewerApi.get('#article')?.destroy();
