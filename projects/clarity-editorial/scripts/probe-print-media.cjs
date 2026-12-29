// print 媒体下，找出占据左上角的小元素（定位打印时冒出来的残影/控制件）
const fs = require('fs');
const PORT = process.env.CDP_PORT || 9350;

async function main() {
  const version = await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json();
  const target = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  let id = 0;
  const pending = new Map();
  const send = (method, params = {}) =>
    new Promise((resolve) => {
      const msgId = ++id;
      pending.set(msgId, resolve);
      ws.send(JSON.stringify({ id: msgId, method, params }));
    });

  ws.addEventListener('message', (event) => {
    const data = JSON.parse(event.data);
    if (data.id && pending.has(data.id)) {
      pending.get(data.id)(data.result);
      pending.delete(data.id);
    }
  });

  await new Promise((resolve) => ws.addEventListener('open', resolve));
  await send('Page.enable');
  await send('Emulation.setEmulatedMedia', { media: 'print' });
  await send('Page.navigate', { url: process.argv[2] });
  await new Promise((r) => setTimeout(r, 3500));

  const expression = `(function(){
    function chain(el){
      var out=[];
      while(el && el!==document.documentElement){
        out.push(el.tagName.toLowerCase()+(el.getAttribute('class')?'.'+el.getAttribute('class').split(/\\s+/).join('.'):''));
        el=el.parentElement;
      }
      return out.join(' < ');
    }
    var picked=[];
    [[4,4],[8,8],[12,12],[20,20]].forEach(function(pt){
      var el=document.elementFromPoint(pt[0],pt[1]);
      if(el)picked.push(pt.join(',')+' => '+chain(el)+' | text='+JSON.stringify((el.textContent||'').trim().slice(0,20)));
    });
    var tops=[];
    document.querySelectorAll('body *').forEach(function(el){
      var cs=getComputedStyle(el);
      if(cs.display==='none'||cs.visibility==='hidden')return;
      var r=el.getBoundingClientRect();
      if(r.width===0||r.height===0)return;
      if(r.top>40||r.left>200)return;
      tops.push({tag:el.tagName,cls:(el.getAttribute('class')||'').slice(0,60),rect:[Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)],icon:(el.textContent||'').trim().slice(0,12)});
    });
    var kids=[];
    Array.prototype.slice.call(document.body.childNodes,0,6).forEach(function(node){
      if(node.nodeType===3){
        var t=node.textContent.trim();
        if(t)kids.push('TEXT('+JSON.stringify(t.slice(0,40))+')');
      } else if(node.nodeType===1){
        kids.push('EL '+node.tagName+' class='+JSON.stringify((node.getAttribute('class')||'').slice(0,40)));
      } else {
        kids.push('NODE type='+node.nodeType);
      }
    });
    return JSON.stringify({bodyKids:kids,picked:picked,tops:tops.slice(0,6)},null,1);
  })()`;
  const res = await send('Runtime.evaluate', { expression, returnByValue: true });
  console.log(res.result.value);
  ws.close();
  await fetch(`http://127.0.0.1:${PORT}/json/close/${target.id}`);
}

main().catch((error) => {
  console.error('probe failed:', error.message);
  process.exit(1);
});
