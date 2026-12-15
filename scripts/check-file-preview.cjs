#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),{spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..'),delay=ms=>new Promise(r=>setTimeout(r,ms));
const entries={core:'dist/core/JquanUI@Core.js',min:'js/JquanUI@core.min.js',full:'dist/full/JquanUI@full.js',components:'dist/core/JquanUI@Core.js'};
const real=process.argv.includes('--real-parser');
const modules=process.env.JQUAN_MD_MODULES;
if(real){
 assert(modules,'Set JQUAN_MD_MODULES');
 for(const [name,version] of [['marked','12.0.2'],['dompurify','3.1.6']])assert.equal(JSON.parse(fs.readFileSync(path.join(modules,name,'package.json'))).version,version);
}
const bytes=require('node:zlib').gzipSync(fs.readFileSync(path.join(root,'dist/components/filePreview.js'))).length;
assert(bytes<=4352,'filePreview gzip '+bytes);
const docs=process.argv.includes('--real-docs');
const docsDir=process.env.JQUAN_DOC_MODULES;
const zlib=require('node:zlib');
const adapterBytes=zlib.gzipSync(fs.readFileSync(path.join(root,'dist/adapters/filePreview.mjs'))).length;
assert(adapterBytes<=4608,'adapter gzip '+adapterBytes);

function zip(items){
 const local=[],central=[];
 let offset=0;
 for(const [file,xml] of Object.entries(items)){
  const name=Buffer.from(file),data=Buffer.from(xml),deflated=zlib.deflateRawSync(data);
  const head=Buffer.alloc(30);
  head.writeUInt32LE(0x04034b50);head.writeUInt16LE(20,4);head.writeUInt16LE(8,8);
  head.writeUInt32LE(zlib.crc32(data),14);head.writeUInt32LE(deflated.length,18);
  head.writeUInt32LE(data.length,22);head.writeUInt16LE(name.length,26);
  const entry=Buffer.alloc(46);
  entry.writeUInt32LE(0x02014b50);head.copy(entry,6,4);entry.writeUInt32LE(offset,42);
  local.push(head,name,deflated);central.push(entry,name);
  offset+=head.length+name.length+deflated.length;
 }
 const end=Buffer.alloc(22);
 end.writeUInt32LE(0x06054b50);end.writeUInt16LE(local.length/3,8);end.writeUInt16LE(local.length/3,10);
 end.writeUInt32LE(Buffer.concat(central).length,12);end.writeUInt32LE(offset,16);
 return Buffer.concat([...local,...central,end]);
}

async function documentFixtures(){
 const word=body=>zip({'word/document.xml':body});
 const sheet=rows=>zip({
  'xl/workbook.xml':'<workbook><sheet id="a" name="路线"/><sheet id="b" name="备注"/></workbook>',
  'xl/_rels/workbook.xml.rels':'<Relationships><Relationship Id="a" Target="worksheets/a.xml"/><Relationship Id="b" Target="worksheets/b.xml"/></Relationships>',
  'xl/worksheets/a.xml':'<worksheet>'+'<row><c r="C1" t="inlineStr"><is><t>北岸</t></is></c></row>'.repeat(rows)+'</worksheet>',
  'xl/worksheets/b.xml':'<worksheet><row><c><f>2+3</f><v>5</v></c></row></worksheet>'
 });
 const corrupt=word('<document><t>test</t></document>');
 corrupt[corrupt.lastIndexOf(Buffer.from([80,75,1,2]))+16]^=1;
 const files={
  '/corrupt.docx':corrupt,
  '/sample.docx':word('<document><p><t>北岸 &lt;img&gt;</t></p></document>'),
  '/sample.xlsx':sheet(51),'/large.xlsx':sheet(5001),
  '/large.docx':word('<document><t>'+'x'.repeat(8388608)+'</t></document>'),
  '/bad.docx':word('<!DOCTYPE document><document><t>bad</t></document>'),
  '/sample.pdf':Buffer.from('%PDF-1.7')
 };
 if(docs){
  assert(docsDir,'Set JQUAN_DOC_MODULES');
  const {Document,Packer,Paragraph}=require(path.join(docsDir,'docx'));
  files['/sample.docx']=await Packer.toBuffer(new Document({sections:[{children:[new Paragraph('北岸 <img>')]}]}));
  const book=new (require(path.join(docsDir,'exceljs')).Workbook)();
  const first=book.addWorksheet('路线');
  for(let i=1;i<=51;i++)first.getCell('C'+i).value='北岸';
  book.addWorksheet('备注').getCell('A1').value={formula:'2+3',result:5};
  files['/sample.xlsx']=Buffer.from(await book.xlsx.writeBuffer());
  const {PDFDocument}=require(path.join(docsDir,'pdf-lib'));
  const pdf=await PDFDocument.create();
  for(const width of [200,300])pdf.addPage([width,250]).drawRectangle({x:0,y:0,width:90,height:90});
  files['/sample.pdf']=Buffer.from(await pdf.save());
  for(const lib of ['pdf.mjs','pdf.worker.mjs'])files['/vendor/'+lib]=fs.readFileSync(path.join(docsDir,'pdfjs-dist/build',lib));
  files['/broken/pdf.mjs']=files['/vendor/pdf.mjs'];
 }
 return files;
}
async function documents(real){
 const api=window.JquanUIComponents.filePreviewApi;
 const area=document.body.appendChild(document.createElement('div'));
 const check=(ok,msg)=>{if(!ok)throw Error(msg+' '+area.innerHTML.slice(0,600));};
 const until=async fn=>{for(let i=0;i<200;i++){if(fn())return;await new Promise(r=>setTimeout(r,20));}check(false,String(fn));};
 const seen=re=>performance.getEntriesByType('resource').some(e=>re.test(e.name));
 const h=api.mount(area,{src:'/sample.docx',office:true,pdfBase:'/vendor'});
 check(!seen(/adapters|vendor|sample\.docx/),'lazy documents');
 for(const [name,mib] of [['docx',8],['xlsx',12],['pdf',8]]){
  h.setSrc({src:'/large.'+name,size:mib*1048576+1});
  check(h.getState().fallbackReason==='size','file cap');
 }
 for(const src of ['/large.xlsx','/large.docx','/bad.docx','/corrupt.docx']){
  h.setSrc(src);
  check((await h.render()).fallbackReason===(src.includes('large')?'size':'unsupported'),'xml limit '+src);
 }
 h.setSrc('/sample.docx');
 check((await h.render()).status==='ready'&&area.textContent.includes('北岸 <img>')&&!area.querySelector('img'),'word');
 h.setSrc('/sample.xlsx');
 check((await h.render()).status==='ready'&&area.querySelectorAll('tr').length===51&&area.querySelectorAll('td')[2].textContent==='北岸','excel');
 const next=()=>area.querySelector('section button:last-child');
 next().click();await until(()=>area.querySelectorAll('tr').length===2);
 const select=area.querySelector('select');select.selectedIndex=1;select.dispatchEvent(new Event('change'));
 await until(()=>area.querySelector('td')?.textContent==='5');
 check(!area.textContent.includes('2+3')&&!seen(/vendor/),'cached cell');
 h.destroy();
 const missing=api.mount(area,{src:'/sample.pdf',pdfBase:'/missing/'});
 check((await missing.render()).status==='fallback'&&area.querySelector('a[download]'),'missing PDF.js');
 missing.destroy();
 if(real){
  const broken=api.mount(area,{src:'/sample.pdf',pdfBase:'/broken/'});
  check((await broken.render())?.status==='fallback','missing worker');
  broken.destroy();
  const Native=window.Worker;
  let live=0;
  window.Worker=class extends Native{constructor(...args){super(...args);live++;} terminate(){live--;super.terminate();}};
  const card=api.mount(area,{src:'/sample.pdf',pdfBase:'/vendor/'});
  check((await card.render()).status==='ready'&&live===1,'PDF worker');
  const canvas=area.querySelector('canvas');
  check(canvas.width===400&&canvas.getContext('2d').getImageData(5,490,1,1).data[0]===0,'paint PDF');
  next().click();await until(()=>canvas.width===600&&!area.textContent.includes('正在加载'));
  card.setSrc('/sample.txt');await until(()=>live===0);
  check(canvas.width===0&&(await card.render()).status==='ready','replace PDF');
  card.setSrc('/sample.pdf');const old=card.render();
  await until(()=>live===1);
  card.destroy();await until(()=>live===0);
  check(!area.childNodes.length,'destroy worker');
  await old;
  window.Worker=Native;
 }
 area.remove();
 return 'DOCX/XLSX + limits + '+(real?'PDF worker':'PDF fallback');
}
async function probe(real) {
 const check=(ok,msg)=>{if(!ok)throw Error(msg);};
 const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 const until=async fn=>{
  for(let i=0;i<120;i++){if(fn())return;await delay(20);}
  throw Error('Timeout '+fn);
 };
 check(!window.JquanUIComponents?.filePreviewApi,'unexpected bundle');
 const api=await JquanUI.import('filePreview');
 const area=document.createElement('section');
 const saved=document.createElement('strong');saved.textContent='原内容';
 area.append(saved);document.body.append(area);
 const created=new Set();
 const create=URL.createObjectURL,revoke=URL.revokeObjectURL;
 URL.createObjectURL=blob=>{const u=create(blob);created.add(u);return u;};
 URL.revokeObjectURL=u=>{created.delete(u);revoke(u);};
 const seen=re=>performance.getEntriesByType('resource').some(e=>re.test(e.name));
 const h=api.mount(area,{src:'/sample.txt',maxBytes:512});
 const status=()=>h.getState()?.status;
 check(h===api.getHandle(area)&&status()==='idle'&&!seen(/sample\.txt|mdViewer\.js|unpkg/),'manual preload');
 area.querySelector('button').click();await until(()=>status()==='ready');
 check(area.querySelector('pre').textContent==='<b>原文</b>'&&!area.querySelector('b'),'text');
 h.setSrc({src:'/ignored.txt',size:9000});check(status()==='fallback'&&!seen(/ignored/),'preflight');
 h.setSrc('https://other.invalid/doc.txt');check(!area.querySelector('a[href]'),'external');
 h.setSrc('javascript:void(0)');check(!area.querySelector('a[href]'),'scheme');
 for(const path of ['/report.pdf','/picture.svg','/test.html','/unknown']){
  h.setSrc(path);check(status()==='fallback'&&area.querySelector('a[download]')&&!area.querySelector('iframe,svg'),'download only');
 }
 h.setSrc('/huge.txt');check((await h.render()).fallbackReason==='size','stream cap');
 h.setSrc('/redirect.txt');check((await h.render()).status==='fallback','redirect');
 h.setSrc('/missing.txt');check((await h.render()).status==='fallback','missing');
 const jobs=[];
 for(let i=0;i<5;i++){h.setSrc('/slow.txt?n='+i);jobs.push(h.render());}
 h.setSrc(new File(['最后'],'本地.txt'));
 check((await h.render()).status==='ready'&&(await Promise.all(jobs)).every(v=>v===null),'cancel');
 await delay(180);
 check(area.querySelector('pre').textContent==='最后'&&created.size===1,'late content');
 h.setSrc(new File(['<svg/>'],'fake.png'));
 check((await h.render()).status==='fallback' && !area.querySelector('img'),'signature');
 h.setSrc('/small.png');check((await h.render()).status==='ready'&&area.querySelector('img').naturalWidth===1,'bitmap');
 check(created.size===1,'image URL');
 h.setSrc('/sample.md');
 check(!created.size&&!seen(/marked@|dompurify@/),'library requested too soon');
 const result=await h.render();
 if(real){
  check(result.status==='ready' && area.querySelector('h1')?.textContent==='路线','markdown '+area.innerHTML);
  check(!area.querySelector('script,style,[style],a[href]:not([download]),img,svg,[jq-template]')&&!seen(/remote\.png/),'passive markdown');
 }else check(result.status==='fallback'&&area.querySelector('a[download]'),'missing parser');
 h.setSrc('/slow.txt');const late=h.render();h.destroy();
 check(await late===null && saved===area.firstChild&&!created.size,'teardown');
 const next=api.mount(area,{src:'/sample.txt',mode:'auto'});
 await until(()=>next.getState().status==='ready');
 check(!h.destroy() && !h.getState() && next.destroy(),'retired handle');
 const slot=document.createElement('div');
 slot.setAttribute('jq-file-preview','');
 slot.setAttribute('data-file-preview-src','/sample.txt');
 area.append(slot);await until(()=>api.getHandle(slot)?.getState().status==='idle');
 slot.remove();await until(()=>!api.getHandle(slot));
 area.remove();URL.createObjectURL=create;URL.revokeObjectURL=revoke;
 return 'manual/size/text/bitmap/cancel/cleanup + '+(real?'real parser':'parser unavailable');
}
async function main(){
 const fixtures=await documentFixtures();
 const server=http.createServer((req,res)=>{
   const url=new URL(req.url,'http://localhost');
   res.setHeader('Content-Type','text/html;charset=utf-8');
   if(url.pathname==='/fixture'){
    const entry=url.searchParams.get('entry');assert(entries[entry]);
    res.end('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">'+(url.searchParams.has("md")?'<script>window.JQUAN_CONFIG={theme:{extend:{breakpoints:{md:"960px"}}}}</script>':"")+'<script src="/'+entries[entry]+'"></script>'+(entry==='components'?'<script src="/dist/components/JquanUI@components.js"></script>':'')+'</head><body><script>window.ready=true</script></body></html>');return;
   }
   const route=url.pathname;
   if(Object.hasOwn(fixtures,route)){
    res.setHeader('Content-Type',route.endsWith('.mjs')?'text/javascript':'application/octet-stream');
    res.end(fixtures[route]);return;
   }
   if(route==='/dist/adapters/filePreview.mjs'){
    res.setHeader('Content-Type','text/javascript');
    fs.createReadStream(path.join(root,route)).pipe(res);return;
   }
   if(route==='/redirect.txt'){res.writeHead(302,{Location:'/sample.txt'});res.end();return;}
   if(route==='/small.png'){
    res.setHeader('Content-Type','image/png');
    res.end(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64'));return;
   }
   if(['/sample.txt','/sample.md','/huge.txt','/slow.txt'].includes(route)){
    res.setHeader('Content-Type','text/plain;charset=utf-8');
    if(route==='/sample.md')res.end('# 路线\n\n[链接](https://example.org)\n\n![照片](/remote.png)\n\n<div style="position:fixed" jq-template>说明</div>');
    if(route==='/sample.txt')res.end('<b>原文</b>');
    if(route==='/huge.txt'){res.write('a'.repeat(300));res.end('b'.repeat(300));}
    if(route==='/slow.txt')setTimeout(()=>res.end('late'),120);
    return;
   }
   if(['/examples/file-preview.html','/examples/trail-notes.md','/examples/trail-list.txt','/examples/video-bg-lake.webp'].includes(route)){
    if(!route.endsWith('.html'))res.setHeader('Content-Type',route.endsWith('.webp')?'image/webp':'text/plain');
    fs.createReadStream(path.join(root,route)).pipe(res);return;
   }
   const relative=url.pathname.slice(1);
   if(!/^(dist\/(components|full|core)|js)\/[\w@.-]+\.js$/.test(relative)||!fs.existsSync(path.join(root,relative))){res.writeHead(404);res.end();return;}
   res.setHeader('Content-Type','text/javascript');
   fs.createReadStream(path.join(root,relative)).pipe(res);
  });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const executable=process.env.JQUAN_BROWSER||['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);assert(executable);
 const profile=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'jquan-files-')),browser=spawn(executable,['--headless=new','--disable-gpu','--no-sandbox','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
 let socket,seq=0;const pending=new Map();
 try{
  let pages;for(let i=0;i<150&&!pages;i++){try{const port=fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0];pages=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json();}catch{}if(!pages)await delay(100);}assert(pages,'Browser startup');
  socket=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});
  socket.onmessage=e=>{const message=JSON.parse(e.data);if(message.method==='Fetch.requestPaused'){
   const {requestId,request}=message.params;
   const file=request.url.includes('/marked@')?'marked/lib/marked.esm.js':'dompurify/dist/purify.es.mjs';
   socket.send(JSON.stringify({id:++seq,method:'Fetch.fulfillRequest',params:{requestId,responseCode:real?200:503,responseHeaders:[{name:'Content-Type',value:'text/javascript'},{name:'Access-Control-Allow-Origin',value:'*'}],body:real?fs.readFileSync(path.join(modules,file)).toString('base64'):''}}));return;
  }const task=pending.get(message.id);if(task){pending.delete(message.id);clearTimeout(task.timer);message.error?task.reject(Error(JSON.stringify(message.error))):task.resolve(message.result);}};
  const command=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq,timer=setTimeout(()=>{pending.delete(id);reject(Error(method+' timeout'));},20000);pending.set(id,{resolve,reject,timer});socket.send(JSON.stringify({id,method,params}));});
  const evaluate=async expression=>{const r=await command('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});assert(!r.exceptionDetails,JSON.stringify(r.exceptionDetails));return r.result.value;};
  await command('Fetch.enable',{patterns:[{urlPattern:'https://unpkg.com/marked@*'},{urlPattern:'https://unpkg.com/dompurify@*'}]});
  for(const entry of Object.keys(entries)){
   await evaluate('window.ready=false');
   await command('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/fixture?entry='+entry});
   let ready;
   for(let i=0;i<120&&!ready;i++){
    ready=await evaluate('window.ready && window.JquanUI?.isReady()');
    if(!ready)await delay(50);
   }
   assert(ready,entry);
   console.log(entry,await evaluate('('+probe.toString()+')('+real+')'));
   console.log(entry,await evaluate('('+documents.toString()+')('+docs+')'));
  }
  for(const width of [1280,390]){
   await command('Emulation.setDeviceMetricsOverride',{width,height:850,deviceScaleFactor:1,mobile:width<600});
   await evaluate('window.previous=true');
   await command('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/examples/file-preview.html'});
   let ready;
   for(let i=0;i<120&&!ready;i++){
    ready=await evaluate('!window.previous && document.querySelectorAll("[jq-file-preview] button").length===3');
    if(!ready)await delay(50);
   }
   assert(ready,'file preview example');
   assert(await evaluate('!performance.getEntriesByType("resource").some(e=>/trail-list|trail-notes|lake.webp|mdViewer/.test(e.name))'),'eager request');
   const states=await evaluate(`(async()=>{
     const cards=Array.from(document.querySelectorAll('[jq-file-preview]'));
     const api=JquanUIComponents.filePreviewApi;
     return Promise.all(cards.map(async card=>(await api.getHandle(card).render()).status));
   })()`);
   assert.deepEqual(states,['ready',real?'ready':'fallback','ready']);
   await delay(200);
   assert(await evaluate('document.documentElement.scrollWidth<=innerWidth'),'example overflow');
   if(process.env.JQUAN_FILE_SHOTS)fs.writeFileSync(path.join(process.env.JQUAN_FILE_SHOTS,'preview-'+width+'.png'),Buffer.from((await command('Page.captureScreenshot',{format:'png'})).data,'base64'));
   const documentNode=await command('DOM.getDocument');
   const input=await command('DOM.querySelector',{nodeId:documentNode.root.nodeId,selector:'#local'});
   await evaluate('performance.clearResourceTimings()');
   await command('DOM.setFileInputFiles',{nodeId:input.nodeId,files:[path.join(root,'examples/trail-list.txt')]});
   await delay(180);
   assert(await evaluate('document.querySelector("#selected pre")?.textContent.includes("确认天气") && !performance.getEntriesByType("resource").length'),'local file preview');
   console.log('file preview example',width,states);
  }
 }finally{
  for(const task of pending.values()) clearTimeout(task.timer);
  socket?.close(); browser.kill();server.close();
  if(browser.exitCode===null && browser.signalCode===null)await new Promise(resolve=>browser.once('exit',resolve));
  fs.rmSync(profile,{recursive:true,force:true,maxRetries:5,retryDelay:100});
 }
}
main().catch(error=>{console.error(error.stack||error);process.exitCode=1;});
