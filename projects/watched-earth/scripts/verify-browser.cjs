'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');

const project = path.resolve(__dirname, '..');
const root = path.resolve(project, '../..');
const output = path.join(project, 'verification');
const browserPath = process.env.JQUAN_BROWSER || [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe'
].find(file => fs.existsSync(file));
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.cjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg'
};

async function main() {
  assert(browserPath, 'Set JQUAN_BROWSER to an installed Chromium browser');
  fs.mkdirSync(output, { recursive: true });

  const server = http.createServer((request, response) => {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    const normalized = pathname.endsWith('/') ? `${pathname}index.html` : pathname;
    const file = path.resolve(root, `.${normalized}`);
    const relative = path.relative(root, file);
    if (relative.startsWith('..') || path.isAbsolute(relative) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      response.writeHead(404);
      response.end();
      return;
    }
    response.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    fs.createReadStream(file).pipe(response);
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const localModuleResponse = await fetch(`http://127.0.0.1:${server.address().port}/projects/watched-earth/vendor/three/package/build/three.module.min.js`);
  assert.equal(localModuleResponse.status, 200, 'local Three.js module is served');
  assert.match(localModuleResponse.headers.get('content-type'), /javascript/);

  const debugPort = 12000 + Math.floor(Math.random() * 1000);
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'watched-earth-edge-'));
  const browser = spawn(browserPath, [
    '--headless=new',
    '--no-sandbox',
    '--enable-webgl',
    '--use-angle=swiftshader',
    `--remote-debugging-port=${debugPort}`,
    `--user-data-dir=${profile}`,
    'about:blank'
  ], { windowsHide: true, stdio: 'ignore' });

  let socket;
  const pending = new Map();
  const errors = [];
  let sequence = 0;
  const command = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const id = ++sequence;
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(new Error(`CDP timeout: ${method}`));
    }, 20000);
    pending.set(id, { resolve, reject, timer });
    socket.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
  });
  const evaluate = async expression => {
    const result = await command('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    assert(!result.exceptionDetails, result.exceptionDetails?.text || JSON.stringify(result.exceptionDetails));
    return result.result.value;
  };

  try {
    let pages;
    for (let attempt = 0; attempt < 100 && !pages; attempt += 1) {
      try {
        const response = await fetch(`http://127.0.0.1:${debugPort}/json/list`);
        if (response.ok) pages = await response.json();
      } catch {}
      if (!pages) await delay(100);
    }
    assert(pages, 'Chromium launch timed out');
    socket = new WebSocket(pages.find(page => page.type === 'page').webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      socket.onopen = resolve;
      socket.onerror = reject;
    });
    socket.onmessage = event => {
      const message = JSON.parse(event.data);
      if (message.method === 'Runtime.exceptionThrown') {
        errors.push(`exception: ${message.params.exceptionDetails.text}`);
      }
      if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') {
        errors.push(`console: ${message.params.args.map(item => item.value || item.description || '').join(' ')}`);
      }
      if (message.method === 'Network.responseReceived' && /watched-earth\/(?:js\/earth-scene|vendor\/)/.test(message.params.response.url) && message.params.response.status >= 400) {
        errors.push(`response: ${message.params.response.status} ${message.params.response.mimeType} ${message.params.response.url}`);
      }
      if (message.method === 'Network.loadingFailed') errors.push(`network: ${message.params.errorText} ${message.params.canceled ? 'canceled' : ''} ${message.params.blockedReason || ''}`);
      const item = pending.get(message.id);
      if (!item) return;
      clearTimeout(item.timer);
      pending.delete(message.id);
      if (message.error) item.reject(new Error(JSON.stringify(message.error)));
      else item.resolve(message.result);
    };

    await command('Runtime.enable');
    await command('Page.enable');
    await command('Network.enable');
    await command('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });

    const url = `http://127.0.0.1:${server.address().port}/projects/watched-earth/`;
    for (const viewport of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) {
      errors.length = 0;
      await command('Emulation.setDeviceMetricsOverride', { ...viewport, deviceScaleFactor: 1, mobile: viewport.width < 500 });
      await command('Page.navigate', { url });

      let ready = false;
      for (let attempt = 0; attempt < 300; attempt += 1) {
        ready = await evaluate(`(() => { const canvas = document.querySelector('#earth-scene'); return document.readyState === 'complete' && !!window.JquanUI && canvas?.dataset.state === 'ready' && canvas?.dataset.textures === 'ready' && !!canvas?.dataset.pixelProbe; })()`);
        if (ready) break;
        await delay(200);
      }
      assert(ready, `Earth scene or texture load timed out at ${viewport.width}px: ${JSON.stringify(await evaluate(`({state:document.querySelector('#earth-scene')?.dataset.state,error:document.querySelector('#earth-scene')?.dataset.error,body:document.body.innerText,core:!!window.JquanUI})`))}; browser=${JSON.stringify(errors)}`);

      const state = await evaluate(`(() => {
        const canvas = document.querySelector('#earth-scene');
        const rect = canvas.getBoundingClientRect();
        return {
          width: canvas.width,
          height: canvas.height,
          cssWidth: rect.width,
          cssHeight: rect.height,
          pixelProbe: Number(canvas.dataset.pixelProbe),
          pixelColors: Number(canvas.dataset.pixelColors),
          satellites: Number(canvas.dataset.satellites),
          visibleText: [...document.body.querySelectorAll('body *')].filter(node => node.children.length === 0 && node.textContent.trim() && !node.closest('[role="group"]') && getComputedStyle(node).display !== 'none' && getComputedStyle(node).visibility !== 'hidden' && node.getBoundingClientRect().width > 0 && node.getBoundingClientRect().height > 0 && !node.classList.contains('sr-only')).map(node => node.textContent.trim()),
          overflowX: document.documentElement.scrollWidth > innerWidth || document.body.scrollWidth > innerWidth,
          rotation: Number(canvas.dataset.rotation || 0),
          rotationX: Number(canvas.dataset.rotationX || 0),
          controls: document.querySelectorAll('#earth-zoom, [data-zoom-change]').length,
          starHalo: document.querySelector('#earth-scene').dataset.starHalo === 'true',
          starHaloFollowsGlobe: document.querySelector('#earth-scene').dataset.starHaloFollowsGlobe === 'true'
        };
      })()`);
      assert(state.cssWidth === viewport.width && state.cssHeight === viewport.height, `canvas does not fill viewport: ${JSON.stringify(state)}`);
      assert(state.pixelProbe > 0 && state.pixelColors > 2, `WebGL pixel sample is blank or flat: ${JSON.stringify(state)}`);
      assert(state.satellites === 0, `Expected all satellite objects to be removed: ${JSON.stringify(state)}`);
      assert.equal(state.controls, 0, 'the scene has no visible zoom controls');
      assert.equal(state.starHalo, true, 'the full 3D star halo is present');
      assert.equal(state.starHaloFollowsGlobe, true, 'near-Earth particles inherit globe rotation');
      assert.deepEqual(state.visibleText, [], `unexpected visible text: ${JSON.stringify(state.visibleText)}`);
      assert.equal(state.overflowX, false, `horizontal overflow at ${viewport.width}px`);

      const before = state.rotation;
      const beforeX = state.rotationX;
      await command('Input.dispatchMouseEvent', { type: 'mousePressed', x: viewport.width / 2, y: viewport.height / 2, button: 'left', buttons: 1 });
      await command('Input.dispatchMouseEvent', { type: 'mouseMoved', x: viewport.width / 2 + 40, y: viewport.height / 2 + 35, button: 'left', buttons: 1 });
      await command('Input.dispatchMouseEvent', { type: 'mouseReleased', x: viewport.width / 2 + 40, y: viewport.height / 2 + 35, button: 'left', buttons: 0 });
      await delay(80);
      const afterDrag = await evaluate(`({y:Number(document.querySelector('#earth-scene').dataset.rotation || 0),x:Number(document.querySelector('#earth-scene').dataset.rotationX || 0)})`);
      assert.notEqual(afterDrag.y, before, 'horizontal dragging should rotate the Earth');
      assert.notEqual(afterDrag.x, beforeX, 'vertical dragging should tilt the Earth');

      const zoomBefore = await evaluate(`document.querySelector('#earth-scene').getContext('webgl2').getParameter(document.querySelector('#earth-scene').getContext('webgl2').VERSION)`);
      await command('Input.dispatchMouseEvent', { type: 'mouseWheel', x: viewport.width / 2, y: viewport.height / 2, deltaY: -180, deltaX: 0 });
      await delay(50);
      const zoomAfter = await evaluate(`document.querySelector('#earth-scene').dataset.zoom`);
      assert(Number(zoomAfter) > 1, `mouse wheel should zoom in: ${zoomAfter}; priorWebGL=${zoomBefore}`);

      const screenshot = await command('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
      fs.writeFileSync(path.join(output, `watched-earth-${viewport.width}.png`), Buffer.from(screenshot.data, 'base64'));

      if (viewport.width === 1280) {
        await evaluate(`document.querySelector('#earth-scene').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()`);
        let fallbackReady = false;
        for (let attempt = 0; attempt < 30; attempt += 1) {
          fallbackReady = await evaluate(`document.querySelector('#earth-scene').dataset.state === 'fallback' && !document.querySelector('#earth-fallback').classList.contains('hidden')`);
          if (fallbackReady) break;
          await delay(50);
        }
        assert(fallbackReady, 'a lost WebGL context switches to the 2D fallback');
        await evaluate(`document.querySelector('#earth-fallback').dispatchEvent(new WheelEvent('wheel',{deltaY:-120,cancelable:true}))`);
        assert(Number(await evaluate(`Number(document.querySelector('#earth-fallback').dataset.zoom)`)) > 1, 'fallback wheel zoom remains functional');

        const blockedContext = await command('Page.addScriptToEvaluateOnNewDocument', {
          source: `HTMLCanvasElement.prototype.getContext = new Proxy(HTMLCanvasElement.prototype.getContext, { apply(target, canvas, args) { return args[0] === 'webgl2' ? null : Reflect.apply(target, canvas, args); } });`
        });
        await command('Page.navigate', { url });
        let blockedFallback = false;
        for (let attempt = 0; attempt < 100; attempt += 1) {
          blockedFallback = await evaluate(`document.readyState === 'complete' && document.querySelector('#earth-scene')?.dataset.state === 'fallback' && !document.querySelector('#earth-fallback').classList.contains('hidden')`);
          if (blockedFallback) break;
          await delay(50);
        }
        assert(blockedFallback, 'a blocked WebGL2 context uses the 2D fallback');
        await evaluate(`document.querySelector('#earth-fallback').dispatchEvent(new WheelEvent('wheel',{deltaY:-120,cancelable:true}))`);
        assert(Number(await evaluate(`Number(document.querySelector('#earth-fallback').dataset.zoom)`)) > 1, 'blocked-context fallback wheel zoom remains functional');
        await command('Page.removeScriptToEvaluateOnNewDocument', { identifier: blockedContext.identifier });
      }
      assert.deepEqual(errors, [], `browser errors at ${viewport.width}px: ${errors.join(' | ')}`);
    }

    console.log('watched-earth browser verification passed');
  } finally {
    socket?.close();
    browser.kill();
    await new Promise(resolve => server.close(resolve));
    await Promise.race([new Promise(resolve => browser.once('exit', resolve)), delay(3000)]);
    try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {}
  }
}

main().catch(error => {
  console.error(error.stack || error);
  process.exitCode = 1;
});
