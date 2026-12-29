// 用真实键盘事件（Tab）触发 :focus-visible，截图证明键盘焦点可见
const fs = require('fs');
const PORT = process.env.CDP_PORT || 9350;

async function main() {
  const [url, out, pressCount = '3'] = process.argv.slice(2);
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
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 620, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url });
  await new Promise((r) => setTimeout(r, 3500));

  for (let i = 0; i < Number(pressCount); i += 1) {
    await send('Input.dispatchKeyEvent', {
      type: 'rawKeyDown',
      key: 'Tab',
      code: 'Tab',
      windowsVirtualKeyCode: 9,
      nativeVirtualKeyCode: 9
    });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
    await new Promise((r) => setTimeout(r, 220));
  }

  const probe = await send('Runtime.evaluate', {
    expression: `(function(){
      var el=document.activeElement;
      var cs=getComputedStyle(el);
      return JSON.stringify({
        tag:el.tagName,
        label:(el.getAttribute('aria-label')||el.textContent||'').trim().slice(0,24),
        focusVisible:el.matches(':focus-visible'),
        outline:cs.outlineStyle+' '+cs.outlineWidth+' '+cs.outlineColor,
        offset:cs.outlineOffset
      });
    })()`,
    returnByValue: true
  });
  console.log('FOCUS => ' + probe.result.value);

  const shot = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(out, Buffer.from(shot.data, 'base64'));
  console.log('saved ' + out);

  ws.close();
  await fetch(`http://127.0.0.1:${PORT}/json/close/${target.id}`);
}

main().catch((error) => {
  console.error('focus shot failed:', error.message);
  process.exit(1);
});
