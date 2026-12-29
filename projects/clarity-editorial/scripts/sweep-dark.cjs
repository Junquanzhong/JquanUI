// 深色模式全站抽检：一个 CDP 会话里遍历 18 页，切到深色、截图、并回报实际计算色。
// 用法：node scripts/sweep-dark.cjs [输出前缀，默认 verification/dark]
const fs = require('fs');
const path = require('path');

const PORT = process.env.CDP_PORT || 9350;
const BASE = process.argv[2] || 'http://127.0.0.1:5181/projects/clarity-editorial/pages';
const OUT_PREFIX = process.argv[3] || path.join(__dirname, '..', 'verification', 'dark');
const PAGES = [
  'dashboard', 'content', 'editor', 'articles', 'blog', 'article-detail',
  'media-library', 'author-list', 'author-detail', 'taxonomy', 'comments',
  'subscribers', 'profile', 'settings', 'search', 'login', 'signup', '404'
];

async function main() {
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
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

  const rows = [];
  for (const page of PAGES) {
    await send('Page.navigate', { url: `${BASE}/${page}.html?nc=dark${Date.now() % 100000}` });
    await new Promise((r) => setTimeout(r, 2300));
    const probe = await send('Runtime.evaluate', {
      expression: `(function(){
        document.documentElement.classList.add('dark');
        try { localStorage.setItem('clarity-theme','dark'); } catch (e) {}
        var pick = function (sel) {
          var el = document.querySelector(sel);
          if (!el) return null;
          var cs = getComputedStyle(el);
          return cs.backgroundColor + ' / ' + cs.color;
        };
        return JSON.stringify({
          dark: document.documentElement.classList.contains('dark'),
          screen: pick('.ce-screen'),
          panel: pick('.ce-panel-padded'),
          title: (document.querySelector('h1') || {}).textContent || '',
          titleColor: document.querySelector('h1') ? getComputedStyle(document.querySelector('h1')).color : null,
          bodyText: document.body.innerText.trim().length
        });
      })()`,
      returnByValue: true
    });
    await new Promise((r) => setTimeout(r, 350));
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    const file = `${OUT_PREFIX}-${page}.png`;
    fs.writeFileSync(file, Buffer.from(shot.data, 'base64'));
    const info = JSON.parse(probe.result.value);
    rows.push({ page, ...info });
    console.log(`${page}: dark=${info.dark} screen=${info.screen} title=${info.titleColor} text=${info.bodyText}`);
  }

  const shallow = rows.filter((row) => !row.dark || !/rgb\(14, 22, 30\)|rgb\(10, 17, 24\)/.test(row.screen || ''));
  console.log(`\n深色抽检: ${rows.length} 页，疑似未套用深色 ${shallow.length} 页` + (shallow.length ? ' → ' + shallow.map((r) => r.page).join(', ') : ''));

  ws.close();
  await fetch(`http://127.0.0.1:${PORT}/json/close/${target.id}`);
}

main().catch((error) => {
  console.error('dark sweep failed:', error.message);
  process.exit(1);
});
