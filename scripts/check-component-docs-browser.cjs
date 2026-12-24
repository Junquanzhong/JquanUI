'use strict';

const fs = require('fs');
const http = require('http');
const path = require('path');
const { spawn } = require('child_process');

const root = path.resolve(__dirname, '..');
const expectedDocIds = Array.from(fs.readFileSync(path.join(root, 'content/components/index.js'), 'utf8')
  .matchAll(/import\s+doc\d+\s+from\s+'\.\/([^']+)\.js'/g), match => match[1]).sort();
const expectedUiShowcaseCount = expectedDocIds.filter(id => {
  const source = fs.readFileSync(path.join(root, 'content/components', id + '.js'), 'utf8');
  const doc = JSON.parse(source.replace(/^\/\/[^\n]*\nexport default /, '').replace(/;\s*$/, ''));
  return doc.kind === 'ui';
}).length;
const expectedBlockCategories = ['全部区块', ...new Set(Array.from(
  fs.readFileSync(path.join(root, 'js/admin-blocks.js'), 'utf8').matchAll(/["']?category["']?\s*:\s*['"]([^'"]+)['"]/g),
  match => match[1]
)), ...(expectedUiShowcaseCount ? ['UI 组件'] : [])].sort();
const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const sleep = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds));
const assert = (condition, message) => { if (!condition) throw new Error(message); };

if (!fs.existsSync(edge)) throw new Error('Microsoft Edge is required for the component documentation browser check.');
assert(expectedDocIds.length > 0 && new Set(expectedDocIds).size === expectedDocIds.length, 'Component documentation index must have unique modules.');

function startServer() {
  const server = http.createServer((request, response) => {
    const requestPath = decodeURIComponent(String(request.url || '/').split('?')[0]);
    const relative = requestPath === '/' ? 'components.html' : requestPath.replace(/^\/+/, '');
    const file = path.resolve(root, relative);
    if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      response.writeHead(404);
      response.end();
      return;
    }
    const contentType = /\.(?:txt|md)$/i.test(file) ? 'text/plain; charset=utf-8' :
      /\.webp$/i.test(file) ? 'image/webp' : /\.webm$/i.test(file) ? 'video/webm' : /\.(?:js|mjs)$/i.test(file) ? 'text/javascript; charset=utf-8' : /\.css$/i.test(file) ? 'text/css; charset=utf-8' : 'text/html; charset=utf-8';
    response.writeHead(200, { 'Content-Type': contentType });
    fs.createReadStream(file).pipe(response);
  });
  return new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve(server)));
}

async function waitForJson(url, timeout = 10000) {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    try {
      const response = await fetch(url);
      if (response.ok) return response.json();
    } catch {}
    await sleep(100);
  }
  throw new Error(`Timed out waiting for ${url}`);
}

async function main() {
  const server = await startServer();
  const port = server.address().port;
  const debugPort = 9800 + Math.floor(Math.random() * 300);
  const profile = path.join(root, '.tmp', `edge-component-docs-check-${Date.now()}`);
  const browser = spawn(edge, [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    `--remote-debugging-port=${debugPort}`,
    `--user-data-dir=${profile}`,
    'about:blank'
  ], { windowsHide: true, stdio: 'ignore' });

  let socket;
  try {
    const version = await waitForJson(`http://127.0.0.1:${debugPort}/json/version`, 20000);
    const pages = await waitForJson(`http://127.0.0.1:${debugPort}/json/list`, 20000);
    const page = pages.find(item => item.type === 'page' && !String(item.url).startsWith('chrome-extension:')) || pages.find(item => item.type === 'page');
    assert(page && page.webSocketDebuggerUrl, 'No Edge page was available.');
    socket = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
    let sequence = 0;
    const pending = new Map();
    const consoleErrors = [];
    socket.onmessage = event => {
      const message = JSON.parse(event.data);
      if (message.method === 'Runtime.consoleAPICalled' && ['error', 'assert'].includes(message.params.type)) {
        consoleErrors.push(message.params.args?.map(item => item.value || item.description).join(' '));
      }
      if (message.id && pending.has(message.id)) {
        pending.get(message.id)(message);
        pending.delete(message.id);
      }
    };
    const command = (method, params = {}) => new Promise((resolve, reject) => {
      const id = ++sequence;
      const timer = setTimeout(() => {
        if (pending.delete(id)) reject(new Error(`CDP timeout: ${method} ${params.expression?.slice(0, 85) || ''}`));
      }, 30000);
      pending.set(id, message => { clearTimeout(timer); resolve(message); });
      socket.send(JSON.stringify({ id, method, params }));
    });
    const evaluate = async expression => {
      const result = await command('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
      if (result.result?.exceptionDetails) throw new Error(result.result.exceptionDetails.exception?.description || 'Browser evaluation failed.');
      return result.result?.result?.value;
    };

    await command('Runtime.enable');
    await command('Page.enable');
    // The documentation must not collapse into the loader when the optional
    // syntax highlighter CDN is slow or unavailable. This deliberately tests
    // the offline-first rendering path used by local demos and restricted nets.
    await command('Network.enable');
    await command('Network.setBlockedURLs', { urls: ['https://unpkg.com/@highlightjs/*'] });
    await command('Page.navigate', { url: `http://127.0.0.1:${port}/index.html?browser-check=${Date.now()}` });
    await evaluate(`new Promise(resolve => { const started = Date.now(); const poll = () => { const heading = document.querySelector('#app-container > * h1'); const enhanced = heading && getComputedStyle(heading).fontSize !== '0px' && Boolean(document.adoptedStyleSheets?.length || document.querySelector('style')?.sheet?.cssRules?.length); if (enhanced || Date.now() - started > 9000) resolve(); else setTimeout(poll, 100); }; poll(); })`);
    const introInitial = await evaluate(`({
      sidebarItems: document.querySelectorAll('#sidebar-nav .nav-item').length,
      appChildren: document.querySelector('#app-container')?.children.length || 0,
      headingSize: document.querySelector('#app-container h1') ? getComputedStyle(document.querySelector('#app-container h1')).fontSize : '0px',
      hasRules: Boolean(document.adoptedStyleSheets?.length || document.querySelector('style')?.sheet?.cssRules?.length),
      metrics: typeof window.JquanUI?.getMetrics === 'function' ? window.JquanUI.getMetrics() : null,
      introCodeBlock: Boolean(document.querySelector('#app-container pre code'))
    })`);
    assert(introInitial.sidebarItems > 0, 'CSS documentation sidebar was not rendered.');
    assert(introInitial.appChildren === 1 && introInitial.headingSize !== '0px' && introInitial.hasRules, `CSS documentation intro was not synchronously enhanced: ${JSON.stringify(introInitial)}`);
    assert(introInitial.introCodeBlock, `CSS documentation intro code block was not rendered while the optional highlighter CDN was blocked: ${JSON.stringify(introInitial)}`);
    assert(introInitial.metrics && typeof introInitial.metrics.totalResolves === 'number' && introInitial.metrics.performance, 'Runtime metrics API was not exposed in the browser Core.');

    await evaluate(`window.docApp.loadComponent('align')`);
    await sleep(450);
    assert(await evaluate(`document.querySelector('#align-playground-target')?.textContent.includes('JquanUI')`), 'Alignment playground was not rendered.');
    await evaluate(`document.querySelector('[data-align-value="text-start"]').click(); document.querySelector('[data-align-direction="rtl"]').click()`);
    const alignState = await evaluate(`({
      className: document.querySelector('#align-playground-target')?.className || '',
      direction: document.querySelector('#align-playground-target')?.getAttribute('dir') || '',
      code: document.querySelector('#align-playground-code')?.textContent || '',
      status: document.querySelector('#align-playground-status')?.textContent || ''
    })`);
    assert(alignState.className.includes('text-start') && alignState.direction === 'rtl' && alignState.code.includes('text-start') && /RTL/.test(alignState.status), `Alignment playground interaction failed: ${JSON.stringify(alignState)}`);

    await evaluate(`window.docApp.loadComponent('display')`);
    await sleep(150);
    await evaluate(`document.querySelector('[data-display="inline-block"]').click()`);
    const inlineDisplay = await evaluate(`({
      display: getComputedStyle(document.querySelector('#demo-box-1')).display,
      code: document.querySelector('#display-live-code')?.textContent || '',
      behavior: document.querySelector('#display-behavior')?.textContent || ''
    })`);
    assert(inlineDisplay.display === 'inline-block' && inlineDisplay.code.includes('inline-block') && /并排/.test(inlineDisplay.behavior), `Display inline-block interaction failed: ${JSON.stringify(inlineDisplay)}`);
    await evaluate(`document.querySelector('[data-display="hidden"]').click()`);
    const hiddenDisplay = await evaluate(`({
      display: getComputedStyle(document.querySelector('#demo-box-1')).display,
      code: document.querySelector('#display-live-code')?.textContent || '',
      behavior: document.querySelector('#display-behavior')?.textContent || ''
    })`);
    assert(hiddenDisplay.display === 'none' && hiddenDisplay.code.includes('hidden') && /渲染树/.test(hiddenDisplay.behavior), `Display hidden interaction failed: ${JSON.stringify(hiddenDisplay)}`);

    await evaluate(`window.docApp.loadComponent('bgcolor')`);
    await sleep(150);
    await evaluate(`document.querySelector('[data-bg-choice="bg-success"]').click()`);
    const bgState = await evaluate(`({
      className: document.querySelector('#bg-playground-surface')?.className || '',
      code: document.querySelector('#bg-playground-code')?.textContent || '',
      status: document.querySelector('#bg-playground-status')?.textContent || ''
    })`);
    assert(bgState.className.includes('bg-success') && bgState.code.includes('bg-success') && bgState.status === 'bg-success', `Background color playground interaction failed: ${JSON.stringify(bgState)}`);

    await evaluate(`window.docApp.loadComponent('textcolor')`);
    await sleep(150);
    await evaluate(`document.querySelector('[data-text-choice="text-danger"]').click()`);
    const textState = await evaluate(`({
      className: document.querySelector('#text-playground-target')?.className || '',
      code: document.querySelector('#text-playground-code')?.textContent || '',
      status: document.querySelector('#text-playground-status')?.textContent || ''
    })`);
    assert(textState.className.includes('text-danger') && textState.code.includes('text-danger') && textState.status === 'text-danger', `Text color playground interaction failed: ${JSON.stringify(textState)}`);

    await evaluate(`window.docApp.loadComponent('spacing')`);
    await sleep(150);
    await evaluate(`document.querySelector('[data-type="m"][data-class="m-8"]').click(); document.querySelector('[data-type="space-y"][data-class="space-y-8"]').click()`);
    const spacingState = await evaluate(`({
      box: document.querySelector('#demo-mp-box')?.className || '',
      column: document.querySelector('#demo-space-y')?.className || '',
      code: document.querySelector('#spacing-playground-code-host')?.textContent || '',
      status: document.querySelector('#spacing-playground-status')?.textContent || '',
      codeBlock: Boolean(document.querySelector('#spacing-playground-code-host pre.group')),
      copyButton: Boolean(document.querySelector('#spacing-playground-code-host button[title="复制代码"]'))
    })`);
    assert(spacingState.box.includes('m-8') && spacingState.column.includes('space-y-8') && spacingState.code.includes('m-8') && spacingState.status.includes('space-y-8') && spacingState.codeBlock && spacingState.copyButton, `Spacing playground interaction failed: ${JSON.stringify(spacingState)}`);

    await evaluate(`window.docApp.loadComponent('flexbox')`);
    await sleep(250);
    const flexCode = await evaluate(`document.querySelector('#code-container')?.textContent || ''`);
    assert(flexCode.includes('<div class="flex gap-2') && flexCode.includes('flex-wrap'), 'Flexbox code preview was not escaped and highlighted as source text.');

    await evaluate(`window.docApp.loadComponent('grid')`);
    await sleep(250);
    const gridCode = await evaluate(`document.querySelector('#code-container')?.textContent || ''`);
    assert(gridCode.includes('<div class="grid p-2') && gridCode.includes('grid-cols-4'), 'Grid code preview was not escaped and highlighted as source text.');

    await evaluate(`window.docApp.loadComponent('background-image')`);
    await sleep(250);
    const backgroundCode = await evaluate(`document.querySelector('#code-container')?.textContent || ''`);
    assert(backgroundCode.includes('<div class="w-64 h-64 p-8 border-16') && backgroundCode.includes("bg-[url('https://www.jquan.win/upload/20250626/2a170408a3db79.webp')]"), 'Background image code preview was not escaped and highlighted as source text.');

    await evaluate(`window.docApp.loadComponent('size')`);
    await sleep(250);
    await evaluate(`document.querySelector('[data-type="w"][data-class="w-48"]').click(); document.querySelector('[data-aspect="aspect-square"]').click()`);
    const sizeState = await evaluate(`({
      demo: document.querySelector('#demo-box')?.className || '',
      aspect: document.querySelector('#aspect-demo-box')?.className || '',
      code: document.querySelector('#size-playground-code-host')?.textContent || '',
      status: document.querySelector('#size-playground-status')?.textContent || '',
      codeBlock: Boolean(document.querySelector('#size-playground-code-host pre.group')),
      copyButton: Boolean(document.querySelector('#size-playground-code-host button[title="复制代码"]'))
    })`);
    assert(sizeState.demo.includes('w-48') && sizeState.aspect.includes('aspect-square') && sizeState.code.includes('w-48') && sizeState.status.includes('aspect-square') && sizeState.codeBlock && sizeState.copyButton, `Size playground interaction failed: ${JSON.stringify(sizeState)}`);

    const visitCssDoc = async id => {
      await evaluate(`window.docApp.loadComponent(${JSON.stringify(id)})`);
      await sleep(250);
    };
    const assertSharedCodeBlock = async (id, codeId) => {
      const state = await evaluate(`({
        code: document.querySelector(${JSON.stringify(`#${codeId}`)})?.textContent || '',
        rendered: Boolean(document.querySelector(${JSON.stringify(`#${codeId}.group`)})),
        copyButton: Boolean(document.querySelector(${JSON.stringify(`#${codeId} button[title="复制代码"]`)}))
      })`);
      assert(state.rendered && state.copyButton && state.code.trim().length > 0, `${id} shared code block was not rendered: ${JSON.stringify(state)}`);
      return state;
    };

    await visitCssDoc('font-vf');
    const fontVfBefore = await evaluate(`({
      className: document.querySelector('#mona-preview')?.className || '',
      code: document.querySelector('#font-vf-code')?.textContent || '',
      variation: getComputedStyle(document.querySelector('#mona-preview') || document.body).fontVariationSettings,
      sliderHeight: getComputedStyle(document.querySelector('#opsz')).height,
      sliderClass: document.querySelector('#opsz')?.getAttribute('data-vf-axis') || ''
    })`);
    await evaluate(`(() => {
      const opsz = document.querySelector('#opsz');
      const wght = document.querySelector('#wght');
      if (opsz) { opsz.value = '32'; opsz.dispatchEvent(new Event('input', { bubbles: true })); }
      if (wght) { wght.value = '700'; wght.dispatchEvent(new Event('input', { bubbles: true })); }
    })()`);
    await sleep(450);
    const fontVfAfter = await evaluate(`({
      className: document.querySelector('#mona-preview')?.className || '',
      code: document.querySelector('#font-vf-code')?.textContent || '',
      variation: getComputedStyle(document.querySelector('#mona-preview') || document.body).fontVariationSettings
    })`);
    assert(fontVfBefore.code.includes('font-mona') && fontVfBefore.sliderClass === 'opsz' && parseFloat(fontVfBefore.sliderHeight) >= 24 && fontVfAfter.code.includes('[--opsz:32]') && fontVfAfter.code.includes('[--wght:700]') && fontVfAfter.className.includes('[--opsz:32]') && /opsz.*32/.test(fontVfAfter.variation) && /wght.*700/.test(fontVfAfter.variation), `Variable font interaction failed: ${JSON.stringify({ before: fontVfBefore, after: fontVfAfter })}`);
    await assertSharedCodeBlock('font-vf', 'font-vf-code');

    await visitCssDoc('fontsize');
    await evaluate(`(() => { const slider = document.querySelector('#fs-slider'); slider.value = '42'; slider.dispatchEvent(new Event('input', { bubbles: true })); })()`);
    await sleep(120);
    const fontSizeState = await evaluate(`({
      className: document.querySelector('#fs-preview-text')?.className || '',
      display: document.querySelector('#fs-display')?.textContent || '',
      code: document.querySelector('#fs-pre-container')?.textContent || ''
    })`);
    assert(fontSizeState.className.includes('fs-[42px]') && fontSizeState.display === '42px' && fontSizeState.code.includes('fs-[42px]'), `Font-size playground interaction failed: ${JSON.stringify(fontSizeState)}`);
    await assertSharedCodeBlock('fontsize', 'fs-pre-container');

    await visitCssDoc('fontweight');
    await evaluate(`(() => { const slider = document.querySelector('#fw-slider'); slider.value = '653'; slider.dispatchEvent(new Event('input', { bubbles: true })); })()`);
    await sleep(120);
    const fontWeightState = await evaluate(`({
      className: document.querySelector('#fw-preview-text')?.className || '',
      display: document.querySelector('#fw-display')?.textContent || '',
      code: document.querySelector('#fw-pre-container')?.textContent || ''
    })`);
    assert(fontWeightState.className.includes('fw-[653]') && fontWeightState.display === '653' && fontWeightState.code.includes('fw-[653]'), `Font-weight playground interaction failed: ${JSON.stringify(fontWeightState)}`);
    await assertSharedCodeBlock('fontweight', 'fw-pre-container');

    await visitCssDoc('hyphens');
    await evaluate(`(() => { const slider = document.querySelector('#width-slider'); slider.value = '175'; slider.dispatchEvent(new Event('input', { bubbles: true })); })()`);
    await sleep(120);
    const hyphensState = await evaluate(`({
      display: document.querySelector('#width-display')?.textContent || '',
      classes: Array.from(document.querySelectorAll('.demo-container')).map(node => node.className),
      width: getComputedStyle(document.querySelector('.demo-container') || document.body).width
    })`);
    assert(hyphensState.display === '175px' && hyphensState.classes.length === 3 && hyphensState.classes.every(className => className.includes('w-[175px]')), `Hyphens playground interaction failed: ${JSON.stringify(hyphensState)}`);

    await visitCssDoc('hover');
    await assertSharedCodeBlock('hover', 'hover-code');
    await visitCssDoc('interaction');
    await assertSharedCodeBlock('interaction', 'interaction-code');
    await evaluate(`document.querySelector('#pointer-select').value = 'pointer-events-auto'; document.querySelector('#pointer-select').dispatchEvent(new Event('change', { bubbles: true }))`);
    assert(await evaluate(`document.querySelector('#pointer-overlay')?.classList.contains('pointer-events-auto') && /拦截/.test(document.querySelector('#pointer-status')?.textContent || '')`), 'Interaction pointer-events feedback failed.');
    await visitCssDoc('loader');
    await assertSharedCodeBlock('loader', 'loader-code');
    await visitCssDoc('mask');
    await assertSharedCodeBlock('mask', 'mask-code');
    await visitCssDoc('scroll');
    await assertSharedCodeBlock('scroll', 'scroll-code');
    await visitCssDoc('shadow');
    await assertSharedCodeBlock('shadow', 'shadow-code');

    await command('Page.navigate', { url: `http://127.0.0.1:${port}/components.html?browser-check=${Date.now()}` });
    await evaluate(`new Promise(resolve => { const started = Date.now(); const poll = () => { if (document.querySelectorAll('#component-sidebar .component-nav-item').length === ${expectedDocIds.length} || Date.now() - started > 9000) resolve(); else setTimeout(poll, 100); }; poll(); })`);

    const initial = await evaluate(`({ ids: Array.from(document.querySelectorAll('#component-sidebar .component-nav-item'), node => node.getAttribute('data-id')).sort(), title: document.title })`);
    assert(JSON.stringify(initial.ids) === JSON.stringify(expectedDocIds), `Component navigation differs from documentation index: ${JSON.stringify(initial.ids)}.`);
    assert(initial.title === 'JquanUI Components Docs', 'Component documentation title is incorrect.');

    await evaluate(`document.querySelector('#component-sidebar .component-nav-item[data-id="data"]').click()`);
    await sleep(300);
    const dataBefore = await evaluate(`document.querySelectorAll('#preview-data-list > div').length`);
    await evaluate(`document.querySelector('#preview-data-insert').click()`);
    await sleep(100);
    const dataAfter = await evaluate(`document.querySelectorAll('#preview-data-list > div').length`);
    const dataFeedback = await evaluate(`document.querySelector('#preview-data-state')?.textContent || ''`);
    assert(dataBefore === 3 && dataAfter === 4, `Data preview insert failed: ${dataBefore} -> ${dataAfter}.`);
    assert(/insert\(\)/.test(dataFeedback), `Data preview feedback did not update: ${dataFeedback}`);

    await evaluate(`document.querySelector('#component-sidebar .component-nav-item[data-id="iframeBridge"]').click()`);
    let bridgeReady = '';
    for (let attempt = 0; attempt < 50; attempt += 1) {
      await sleep(100);
      bridgeReady = await evaluate(`document.querySelector('#preview-iframe-status')?.textContent || ''`);
      if (/\"ready\": true|\"connected\": true/.test(bridgeReady)) break;
    }
    if (!/\"ready\": true|\"connected\": true/.test(bridgeReady)) {
      const childDebug = await evaluate(`JSON.stringify({ href: document.querySelector('#preview-iframe-child')?.contentWindow?.location?.href || '', body: document.querySelector('#preview-iframe-child')?.contentDocument?.body?.innerText || '', state: document.querySelector('#preview-iframe-status')?.textContent || '' })`);
      throw new Error(`iframeBridge did not become ready: ${childDebug}`);
    }
    await evaluate(`document.querySelector('#preview-iframe-request').click()`);
    await sleep(350);
    const bridgeResult = await evaluate(`document.querySelector('#preview-iframe-status')?.textContent || ''`);
    assert(/request\(health\)|ok/.test(bridgeResult), `iframeBridge request result was not rendered: ${bridgeResult.slice(0, 240)}`);

    const visit = async id => {
      await evaluate(`document.querySelector('#component-sidebar .component-nav-item[data-id="${id}"]').click()`);
      await sleep(450);
    };
    await visit('http');
    await evaluate(`document.querySelector('#preview-http-request').click()`);
    await sleep(500);
    const httpResult = await evaluate(`document.querySelector('#preview-http-output')?.textContent || ''`);
    assert(/"status": 200/.test(httpResult) && /JquanUI/.test(httpResult), `HTTP preview request failed: ${httpResult.slice(0, 240)}`);

    await visit('carousel');
    const carouselDocs = await evaluate(`({ schema: document.body.textContent.includes('API 参数摘要'), lifecycle: document.body.textContent.includes('最小运行闭环'), next: document.body.textContent.includes('next()') })`);
    assert(carouselDocs.schema && carouselDocs.lifecycle && carouselDocs.next, `Carousel schema/example documentation did not render: ${JSON.stringify(carouselDocs)}`);
    assert(await evaluate(`['preview-carousel','preview-carousel-gallery-main'].every(id => {
      const root = document.getElementById(id), box = root.getBoundingClientRect();
      const prev = root.querySelector('[jq-carousel-prev]').getBoundingClientRect();
      const next = root.querySelector('[jq-carousel-next]').getBoundingClientRect();
      return Math.abs(prev.left - box.left - root.clientLeft - 12) < 1 &&
        Math.abs(box.right - next.right - root.clientLeft - 12) < 1 &&
        [prev,next].every(r => r.width > 0 && Math.abs((r.top + r.bottom - box.top - box.bottom) / 2) < 1);
    })`), 'Manual carousel arrows must use their own root as the containing block.');
    await visit('tabs');
    const tabsDocs = await evaluate(`({ schema: document.body.textContent.includes('API 参数摘要'), lifecycle: document.body.textContent.includes('最小运行闭环'), destroy: document.body.textContent.includes('destroy()') })`);
    assert(tabsDocs.schema && tabsDocs.lifecycle && tabsDocs.destroy, `Tabs schema/example documentation did not render: ${JSON.stringify(tabsDocs)}`);

    await visit('i18n');
    await evaluate(`document.querySelector('#preview-lang-en').click()`);
    await sleep(150);
    const i18nResult = await evaluate(`({ text: document.querySelector('#preview-i18n-bound')?.textContent || '', placeholder: document.querySelector('#preview-i18n-placeholder')?.getAttribute('placeholder') || '' })`);
    assert(/data-i18n/.test(i18nResult.text) && i18nResult.placeholder === 'Search by keyword', `i18n preview did not translate bound DOM: ${JSON.stringify(i18nResult)}`);

    await visit('permission');
    const access = () => evaluate(`(() => {
      const api = JquanUIComponents.permissionApi;
      const allowed = api.can({permission:'component.write', role:'admin'});
      return [allowed, !document.querySelector('#preview-permission-save').disabled,
        getComputedStyle(document.querySelector('#preview-permission-admin')).display !== 'none'];
    })()`);
    assert((await access()).every(value => !value), 'Editor must be read-only');
    await evaluate("document.querySelector('#preview-role-admin').click()");
    assert((await access()).every(Boolean), 'Admin must be able to write');
    await evaluate("document.querySelector('#preview-role-editor').click()");
    assert((await access()).every(value => !value), 'Returning to editor must revoke access');

    await visit('storage');
    await evaluate(`document.querySelector('#preview-storage-set').click()`);
    await evaluate(`document.querySelector('#preview-storage-read').click()`);
    const storageResult = await evaluate(`document.querySelector('#preview-storage-output')?.textContent || ''`);
    assert(/components/.test(storageResult), `Storage preview read failed: ${storageResult.slice(0, 240)}`);

    async function waitForDemo(expression) {
      const deadline = Date.now() + 9000;
      while (Date.now() < deadline) {
        if (await evaluate('Boolean(' + expression + ')')) return;
        await sleep(100);
      }
      throw Error('Demo timed out: ' + expression + ' — ' + await evaluate("document.querySelector('#component-demo')?.innerText.slice(-300)"));
    }
    await visit('table');
    await evaluate(`new Promise(resolve => { const started=Date.now(); const poll=()=>document.querySelector('#preview-table [data-column-header-key="enabled"]') || Date.now()-started>5000 ? resolve() : setTimeout(poll,50); poll(); })`);
    const tableBefore = await evaluate(`({ title: document.querySelector('#preview-table')?.textContent || '', pinned: document.querySelector('#preview-table th[data-column-header-key="name"]')?.classList.contains('jq-table-pinned'), resize: Boolean(document.querySelector('#preview-table [data-resize-column-key="name"]')), switches: document.querySelectorAll('#preview-table [data-role="boolean-switch"]').length })`);
    assert(/项目任务/.test(tableBefore.title) && tableBefore.pinned && tableBefore.resize && tableBefore.switches > 0, `Table visual preview omitted typed task, pinned/resizable column, or boolean controls: ${JSON.stringify(tableBefore)}`);
    const booleanBefore = await evaluate("document.querySelector('#preview-table [data-role=boolean-switch]').getAttribute('aria-checked')");
    const toggleTable = () => evaluate(`(() => {
      const get = () => document.querySelector('#preview-table [data-role=boolean-switch]');
      get().click();
      return get().getAnimations({ subtree: true }).some(a => a.effect.getKeyframes().some(k => k.transform));
    })()`);
    await command('Emulation.setEmulatedMedia', { features: [{name:'prefers-reduced-motion',value:'reduce'}] });
    assert(!await toggleTable(), 'Reduced motion must skip switch animation.');
    await toggleTable();
    await command('Emulation.setEmulatedMedia', { features: [{name:'prefers-reduced-motion',value:'no-preference'}] });
    assert(await toggleTable(), 'Committed boolean edit must animate the replacement thumb.');
    await command('Emulation.setEmulatedMedia', { features: [] });
    await waitForDemo("document.querySelector('#preview-table-feedback')?.textContent.includes('已更新')");
    assert(await evaluate("document.querySelector('#preview-table [data-role=boolean-switch]').getAttribute('aria-checked')") !== booleanBefore, 'Table boolean editing must update the row.');
    await evaluate(`document.querySelector('#preview-table-dataset').click()`);
    const windowed = await evaluate(`({ label: document.querySelector('#preview-table-mode')?.textContent, rows: document.querySelector('#preview-table tbody tr[data-row-key]')?.closest('table')?.getAttribute('aria-rowcount'), viewport: Boolean(document.querySelector('#preview-table [data-table-viewport]')) })`);
    assert(windowed.label === '2500 行 · 窗口化' && windowed.viewport && Number(windowed.rows) === 2501, `Table 2500-row virtual view did not render: ${JSON.stringify(windowed)}`);
    await evaluate("document.querySelector('#preview-table-dataset').click()");
    assert(await evaluate("document.querySelector('#preview-table [data-role=boolean-switch]').getAttribute('aria-checked')") !== booleanBefore, 'Table edits must survive dataset switches.');

    await visit('mdBlocks');
    await evaluate(`new Promise(resolve => { const started=Date.now(); const poll=()=>document.querySelector('#preview-md-blocks-output h1') || Date.now()-started>15000 ? resolve() : setTimeout(poll,50); poll(); })`);
    const mdBlocks = await evaluate(`({ output: document.querySelector('#preview-md-blocks-output')?.textContent || '', types: document.querySelector('#preview-md-blocks-status')?.textContent || '', source: document.querySelector('#preview-md-blocks-source')?.value || '' })`);
    assert(/山野徒步准备/.test(mdBlocks.output) && /装备清单/.test(mdBlocks.output) && /解析得到\s+\d+ 个顶层节点/.test(mdBlocks.types) && /::: cards/.test(mdBlocks.source), `Markdown source/render comparison failed: ${JSON.stringify(mdBlocks).slice(0,600)}`);
    await evaluate("const input=document.querySelector('#preview-md-blocks-source'); input.value='# 实时预览验证'; input.dispatchEvent(new Event('input',{bubbles:true}))");
    await waitForDemo("document.querySelector('#preview-md-blocks-output h1')?.textContent === '实时预览验证'");
    await evaluate("document.querySelector('#preview-md-blocks-source').value=''; document.querySelector('#preview-md-blocks-render').click()");
    await waitForDemo("document.querySelector('#preview-md-blocks-output')?.textContent === '' && document.querySelector('#preview-md-blocks-status')?.textContent.includes('输入 Markdown')");

    await visit('dateTimePicker');
    await evaluate(`document.querySelector('#preview-date-locale-en').click()`);
    const dateState = await evaluate(`document.querySelector('#preview-date-state')?.textContent || ''`);
    assert(/en-US/.test(dateState), `Date picker locale control did not update the live handle: ${dateState}`);

    await visit('filePreview');
    await waitForDemo("document.querySelector('#preview-file-state')?.textContent.includes('text · ready')");
    await evaluate(`document.querySelector('#preview-file-markdown').click()`);
    await waitForDemo("document.querySelector('#preview-file-state')?.textContent.includes('markdown · ready')");
    const fileState = await evaluate(`({ text: document.querySelector('#preview-file-root')?.textContent || '', state: document.querySelector('#preview-file-state')?.textContent || '' })`);
    assert(/北岸步道/.test(fileState.text) && /markdown/.test(fileState.state), `File preview adapter did not switch to Markdown: ${JSON.stringify(fileState).slice(0,500)}`);

    await visit('overlayManager');
    await evaluate(`document.querySelector('#preview-overlay-open').click()`);
    const overlayOpen = await evaluate(`({ hidden: document.querySelector('#preview-overlay').hidden, dialog: Boolean(document.querySelector('#preview-overlay [role="dialog"]')) })`);
    assert(!overlayOpen.hidden && overlayOpen.dialog, `Overlay Manager preview did not open the dialog layer: ${JSON.stringify(overlayOpen)}`);
    await command('Input.dispatchKeyEvent', { type:'keyDown', key:'Escape', code:'Escape', windowsVirtualKeyCode:27 });
    await command('Input.dispatchKeyEvent', { type:'keyUp', key:'Escape', code:'Escape', windowsVirtualKeyCode:27 });
    await sleep(100);
    assert(await evaluate(`document.querySelector('#preview-overlay').hidden`), 'Overlay Manager Escape did not dismiss and restore the layer.');

    await visit('videoBg');
    const videoDemo = await evaluate(`({ heading: document.querySelector('#component-demo h2')?.textContent || '', handle: Boolean(window.JquanUIComponents.videoBgApi.get('#preview-video-bg')) })`);
    assert(/灵感|风景/.test(videoDemo.heading) && videoDemo.handle, `Video background preview did not mount the poster/video scene: ${JSON.stringify(videoDemo)}`);

    await visit('video');
    await waitForDemo("document.querySelector('#preview-video video')?.src.startsWith('blob:')");
    await evaluate(`document.querySelector('#preview-video-rate').click()`);
    const videoRate = await evaluate(`({ playbackRate: document.querySelector('#preview-video video')?.playbackRate, button: document.querySelector('#preview-video-rate')?.textContent || '' })`);
    assert(videoRate.playbackRate === 1.25 && /1\.25/.test(videoRate.button), `Video playback-rate demo did not update the live state: ${JSON.stringify(videoRate)}`);
    const toggleFullscreen = () => command('Runtime.evaluate', {
      expression: "document.querySelector('#preview-video [jq-video-fullscreen]').click()", userGesture: true
    });
    const inlineHeight = await evaluate("document.querySelector('#preview-video video').clientHeight");
    await toggleFullscreen();
    await waitForDemo("document.fullscreenElement?.id === 'preview-video'");
    assert(await evaluate(`(() => {
      const root = document.fullscreenElement, video = root.querySelector('video');
      const bar = root.lastElementChild.getBoundingClientRect();
      return bar.height > 0 && video.clientHeight > root.clientHeight / 2 &&
        Math.abs(video.clientHeight + bar.height - root.clientHeight) < 2 && getComputedStyle(video).objectFit === 'contain';
    })()`), 'Fullscreen video must fill the space left by the toolbar.');
    await toggleFullscreen();
    await waitForDemo("!document.fullscreenElement && document.querySelector('#preview-video video').clientHeight === " + inlineHeight);
    await visit('audio');
    await sleep(300);
    await evaluate(`document.querySelector('#preview-audio-rate').click()`);
    const audioRate = await evaluate(`({ playbackRate: document.querySelector('#preview-audio audio')?.playbackRate, button: document.querySelector('#preview-audio-rate')?.textContent || '' })`);
    assert(audioRate.playbackRate === 1.25 && /1\.25/.test(audioRate.button), `Audio playback-rate demo did not update the live state: ${JSON.stringify(audioRate)}`);

    await visit('reviewMode');
    await evaluate(`document.querySelector('#preview-review-open').click()`);
    await waitForDemo("document.querySelector('[data-jq-review-ui]')");
    const reviewDemo = await evaluate(`({ panel: Boolean(document.querySelector('[data-jq-review-ui]')), enabled: window.JquanUIComponents.reviewModeApi?.state?.().enabled, copy: document.querySelector('#preview-review-copy')?.textContent || '' })`);
    assert(reviewDemo.panel && reviewDemo.enabled && /复制修改方案/.test(reviewDemo.copy), `Review Mode preview did not open its optional editor: ${JSON.stringify(reviewDemo)}`);

    await visit('upload');
    assert(await evaluate("!window.JquanUIComponents.reviewModeApi.state().enabled"), 'Leaving Review Mode must disable the demo editor.');
    await waitForDemo("document.querySelector('#preview-upload [jq-upload-dropzone]')");
    await evaluate("document.querySelector('#preview-upload-add').click()");
    await waitForDemo("document.querySelectorAll('#preview-upload [jq-upload-item]').length === 2");
    await evaluate("document.querySelector('#preview-upload-upload').click()");
    await waitForDemo("window.JquanUIComponents.uploadApi.get('#preview-upload')?.files().some(file => file.name.endsWith('.csv') && file.status === 'error')");
    const uploadFailed = await evaluate("window.JquanUIComponents.uploadApi.get('#preview-upload').files().map(file => ({ name: file.name, status: file.status }))");
    assert(uploadFailed.some(file => file.status === 'success') && uploadFailed.some(file => file.status === 'error'), 'Upload demo must show success and failure together.');
    await evaluate("document.querySelector('#preview-upload-retry').click()");
    await waitForDemo("window.JquanUIComponents.uploadApi.get('#preview-upload')?.files().every(file => file.status === 'success')");
    assert(await evaluate("document.querySelector('#preview-upload-state').textContent.includes('success')"), 'Upload feedback must reflect successful retries.');
    await evaluate("window.__docsUploadHandle = window.JquanUIComponents.uploadApi.get('#preview-upload')");

    await visit('crud');
    assert(await evaluate('window.__docsUploadHandle.files().length === 0'), 'Leaving Upload must destroy its demo handle.');
    assert(await evaluate(`document.querySelector('#preview-crud-root')?.textContent.trim().length > 0`), 'Crud preview did not render its table.');
    await command('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: false });
    await sleep(250);
    const mobileLayout = await evaluate(`({ scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth })`);
    assert(mobileLayout.scrollWidth <= mobileLayout.clientWidth + 1, `Component documentation overflows at 390px: ${JSON.stringify(mobileLayout)}`);
    for (const id of ['table', 'mdBlocks']) {
      await visit(id);
      const layout = await evaluate("({scroll:document.documentElement.scrollWidth,width:document.documentElement.clientWidth})");
      assert(layout.scroll <= layout.width + 1, `${id} documentation overflows at 390px: ${JSON.stringify(layout)}`);
    }
    await command('Emulation.clearDeviceMetricsOverride');

    await command('Page.navigate', { url: `http://127.0.0.1:${port}/admin-blocks.html?browser-check=${Date.now()}` });
    await evaluate(`new Promise(resolve => { const started = Date.now(); const poll = () => { const category = document.querySelector('#block-sidebar [data-cat]'); const heading = document.querySelector('#block-app h1'); const enhanced = category && heading && getComputedStyle(category).paddingTop !== '0px' && getComputedStyle(heading).fontSize !== '0px'; if ((document.querySelectorAll('#block-sidebar [data-cat]').length === ${expectedBlockCategories.length} && document.querySelector('#block-sidebar [data-cat="UI 组件"]') && document.querySelector('#block-app > *') && enhanced) || Date.now() - started > 9000) resolve(); else setTimeout(poll, 100); }; poll(); })`);

    const blocksInitial = await evaluate(`({
      categories: Array.from(document.querySelectorAll('#block-sidebar [data-cat]'), node => node.getAttribute('data-cat')).sort(),
      appChildren: document.querySelector('#block-app')?.children.length || 0,
      sidebarClass: document.querySelector('#block-sidebar')?.closest('aside')?.className || '',
      sidebarPadding: document.querySelector('#block-sidebar [data-cat]') ? getComputedStyle(document.querySelector('#block-sidebar [data-cat]')).paddingTop : '0px',
      headingSize: document.querySelector('#block-app h1') ? getComputedStyle(document.querySelector('#block-app h1')).fontSize : '0px'
    })`);
    assert(JSON.stringify(blocksInitial.categories) === JSON.stringify(expectedBlockCategories), `Admin block categories differ from source metadata: ${JSON.stringify(blocksInitial.categories)}.`);
    assert(blocksInitial.appChildren === 1, 'Admin blocks main content was not rendered.');
    assert(blocksInitial.sidebarClass.includes('w-64') && blocksInitial.sidebarPadding !== '0px' && blocksInitial.headingSize !== '0px', `Admin blocks dynamic content was not enhanced synchronously: ${JSON.stringify(blocksInitial)}`);

    await evaluate(`document.querySelector('#block-sidebar [data-cat]:not(:first-child)')?.click()`);
    await sleep(150);
    assert(await evaluate(`document.querySelector('#block-app')?.children.length === 1`), 'Admin blocks category navigation did not render.');

    await evaluate(`document.querySelector('#block-sidebar [data-cat="UI 组件"]')?.click()`);
    await evaluate(`new Promise(resolve => { const started = Date.now(); const poll = () => { const rendered = document.querySelectorAll('#block-app [data-ui-component-card] pre[jq-code-rendered="true"]').length; if (rendered === ${expectedUiShowcaseCount} || Date.now() - started > 8000) resolve(); else setTimeout(poll, 100); }; poll(); })`);
    const uiShowcase = await evaluate(`({
      cards: document.querySelectorAll('#block-app [data-ui-component-card]').length,
      codeBlocks: document.querySelectorAll('#block-app [data-ui-component-card] [id^="ui-code-"]').length,
      copyButtons: document.querySelectorAll('#block-app [data-ui-copy]').length,
      fivePartCards: Array.from(document.querySelectorAll('#block-app [data-ui-component-card]')).filter(card => ['说明', '演示', '交互', '实时反馈', '可复制代码'].every(label => card.textContent.includes(label))).length,
      title: document.querySelector('#block-app h1')?.textContent || ''
    })`);
    assert(expectedUiShowcaseCount > 0 && uiShowcase.cards === expectedUiShowcaseCount && uiShowcase.codeBlocks === expectedUiShowcaseCount && uiShowcase.copyButtons === expectedUiShowcaseCount && uiShowcase.fivePartCards === expectedUiShowcaseCount && uiShowcase.title === 'UI 组件', `UI component showcase did not render completely: ${JSON.stringify(uiShowcase)}`);
    const uiButtonBefore = await evaluate(`(() => { const node = document.querySelector('#block-app [data-ui-interact]'); return { exists: Boolean(node), connected: Boolean(node?.isConnected), disabled: Boolean(node?.disabled), onclick: typeof node?.onclick, html: node?.outerHTML || '' }; })()`);
    await evaluate(`document.querySelector('#block-app [data-ui-interact]')?.click()`);
    const uiFeedback = await evaluate(`document.querySelector('#block-app [data-ui-feedback]')?.textContent || ''`);
    assert(/已触发交互/.test(uiFeedback), `UI component interaction feedback did not update: ${JSON.stringify({ uiButtonBefore, uiFeedback })}`);

    for(const id of ["siteLocaleSwitcher","switch","notificationCenterPanel","assetFolderTree","navigationBuilder","workspaceSwitcher","mediaPicker","commentThread","mediaLibraryPanel","revisionCompare","filterBuilder","transfer","queryToolbar","batchActions","collectionFieldDesigner","permissionMatrix","approvalFlow","publishScheduler","dataFilterPresetBar","roleMemberAssigner","reviewQueuePanel"]) {
      await evaluate('location.hash = '+JSON.stringify(id));
      const ready=await evaluate(`new Promise(resolve=>{
        const deadline=Date.now()+2500;
        const check=()=>document.getElementById('source-${id}-0')?.textContent.trim().length>30 ? resolve(true) :
          Date.now()>deadline ? resolve(false) : setTimeout(check,50);
        check();
      })`);
      assert(ready,'Missing HTML layout: '+id);
      if (id === 'siteLocaleSwitcher') {
        assert(await evaluate(`(async () => {
          const i18n = await JquanUI.import('i18n');
          const sample = document.createElement('span');
          sample.dataset.i18n = 'common.greeting';
          document.body.append(sample);
          i18n.registerMessages({'zh-CN':{common:{greeting:'你好'}},'en-US':{common:{greeting:'Hello'}}});
          await i18n.init({persist:false, autoObserve:false, detectOrder:['default'], locale:'zh-CN'});
          try {
            for (const [locale,text] of [['en-US','Hello'],['zh-CN','你好']]) {
              const button = document.querySelector('#block-app [data-i18n-switcher="'+locale+'"]');
              button.click();
              await Promise.resolve();
              if (sample.textContent !== text || document.documentElement.lang !== locale ||
                  button.getAttribute('aria-pressed') !== 'true' || i18n.getLocale() !== locale) return false;
            }
            return !window.JquanUIComponents.siteLocaleSwitcherApi;
          } finally { sample.remove(); i18n.disconnect(); }
        })()`), 'The HTML language block must switch real translations using only i18n.');
      }
      if (id === 'switch') {
        assert(await evaluate(`(async () => {
          const input = document.querySelector('#block-app input[role=switch]');
          const thumb = input.nextElementSibling.nextElementSibling;
          const start = thumb.getBoundingClientRect().left;
          input.closest('label').click();
          await Promise.all(thumb.getAnimations().map(a => a.finished));
          return input.checked && thumb.getBoundingClientRect().left > start;
        })()`), 'Native checkbox and switch thumb must move together.');
      }
    }
    assert(consoleErrors.length === 0, `Component documentation browser console errors: ${consoleErrors.join(' | ')}`);
    console.log(`[JquanUI] component documentation browser check ok (${version.Browser || 'Edge'}, ${expectedDocIds.length} modules, admin blocks, mobile 390px)`);
  } finally {
    server.close();
    if (socket?.readyState === 1) {
      socket.send(JSON.stringify({ id: 0, method: 'Browser.close' }));
      socket.close();
      await Promise.race([new Promise(resolve => browser.once('exit', resolve)), sleep(1800)]);
    }
    if (browser.exitCode === null) browser.kill();
  }
}

main().catch(error => { console.error(error.stack || error.message); process.exitCode = 1; });
