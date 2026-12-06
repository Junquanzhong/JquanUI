#!/usr/bin/env node
'use strict';
const fs = require('node:fs'), os = require('node:os'), path = require('node:path'), assert = require('node:assert/strict');
const { check, validate, inventory } = require('./lib/dom-boundary.cjs');
const root = path.resolve(__dirname, '..'), fixture = fs.mkdtempSync(path.join(os.tmpdir(), 'jquan-dom-boundary-'));
const policyFile = 'config/dom-boundary.json', manifestFile = 'dist/components/components.manifest.json';
const manifest = JSON.parse(fs.readFileSync(path.join(root, manifestFile)));
const files = [policyFile, manifestFile, 'docs/dom-boundary.json', 'docs/dom-boundary.md', ...manifest.components.map(file => 'dist/components/' + file)];
const originals = new Map(files.map(file => [file, fs.readFileSync(path.join(root, file))]));
const write = (file, data) => { const dest = path.join(fixture, file); fs.mkdirSync(path.dirname(dest), { recursive: true }); fs.writeFileSync(dest, data); };
let faults = 0, controls = 0;
function mutation(file, change, expected) {
  try {
    const before = originals.get(file).toString('utf8'), after = change(before); assert.notEqual(after, before); write(file, after);
    assert.throws(() => check(fixture), expected); faults++;
  } finally { write(file, originals.get(file)); }
}
const json = change => source => { const value = JSON.parse(source); change(value); return JSON.stringify(value, null, 2); };
try {
  for (const [file, data] of originals) write(file, data);
  check(fixture); controls++;
  for (const call of ['document.createElement("i")', 'window.document["createElement"]("i")', 'document?.createElement("i")', 'globalThis.document.createElement("i")']) {
    mutation('dist/components/dom.js', source => source + '\nif(false) ' + call + ';', /native document calls grew/);
  }
  mutation('dist/components/dom.js', s => s + '\nconst alias=window.document; if(false) alias.createElement("i");', /native document calls grew/);
  mutation('dist/components/dom.js', s => s + '\nconst alias=element.ownerDocument; if(false) alias.createElement("i");', /native document calls grew/);
  mutation('dist/components/dom.js', s => s + '\ndocument[methodName]();', /unresolved dynamic document calls/);
  mutation('dist/components/http.js', s => s + '\nif(false) document.querySelector("x");', /native document calls grew/);
  mutation('dist/components/dom.js', s => s.replace('const domApi = {\n        resolveElement,', 'const domApi = {'), /DOM public API drift/);
  mutation(policyFile, json(p => { delete p.components.dom; }), /component set drift/);
  mutation(policyFile, json(p => { p.components.http.maximum.querySelector = -1; }), /invalid limit/);
  mutation(policyFile, json(p => { p.components.http.maximum.querySelector = '1'; }), /invalid limit/);
  mutation(policyFile, json(p => { p.components.dom.reason = ''; }), /missing native-call rationale/);
  mutation('docs/dom-boundary.json', s => s + '\n', /stale/);
  mutation('docs/dom-boundary.md', s => s + '\n', /stale/);
  mutation(manifestFile, json(m => { m.components[0] = '../escape.js'; }), /Invalid component path/);
  write('dist/components/dom.js', originals.get('dist/components/dom.js') + '\n// document.createElement("fake")\nconst sample="document.querySelector";');
  check(fixture); controls++;
  write('dist/components/dom.js', originals.get('dist/components/dom.js'));
  write('dist/components/http.js', originals.get('dist/components/http.js') + '\nif(false) signal.addEventListener("abort", handler);');
  validate(fixture); controls++;
  write('dist/components/http.js', originals.get('dist/components/http.js'));
  write('dist/components/dom.js', originals.get('dist/components/dom.js').toString('utf8').replace('document.querySelector(root) || document', 'null || document'));
  validate(fixture); controls++;
  write('dist/components/dom.js', originals.get('dist/components/dom.js'));
  const model = inventory(fixture);
  const helper = name => model.components.find(c=>c.name===name).helpers.find(h=>h.name==='toArray').fingerprint;
  assert.notEqual(helper('dom'), helper('formValidator')); controls++;
  console.log(`[JquanUI] DOM boundary contract ok (${faults} faults rejected; ${controls} controls; native reductions and other EventTargets allowed)`);
} finally {
  assert(path.dirname(fixture) === path.resolve(os.tmpdir()) && path.basename(fixture).startsWith('jquan-dom-boundary-'));
  fs.rmSync(fixture, { recursive: true, force: true });
}
