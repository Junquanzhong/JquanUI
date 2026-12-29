// 在 print 媒体下截图（Edge 打印预览的真实效果），用于核对打印版式
const fs = require('fs');
const PORT = process.env.CDP_PORT || 9350;

async function main() {
  const url = process.argv[2];
  const out = process.argv[3];
  const width = Number(process.argv[4] || 794);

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
  await send('Emulation.setDeviceMetricsOverride', { width, height: 1123, deviceScaleFactor: 1, mobile: false });
  await send('Emulation.setEmulatedMedia', { media: 'print' });
  await send('Page.navigate', { url });
  await new Promise((r) => setTimeout(r, 3500));

  const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
  fs.writeFileSync(out, Buffer.from(shot.data, 'base64'));
  console.log('saved ' + out);

  ws.close();
  await fetch(`http://127.0.0.1:${PORT}/json/close/${target.id}`);
}

main().catch((error) => {
  console.error('capture failed:', error.message);
  process.exit(1);
});
