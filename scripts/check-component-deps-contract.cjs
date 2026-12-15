#!/usr/bin/env node
'use strict';
const fs = require('node:fs'), path = require('node:path'), os = require('node:os'), assert = require('node:assert/strict');
const { check, analyze } = require('./lib/component-deps.cjs');
const root = path.resolve(__dirname, '..'), fixture = fs.mkdtempSync(path.join(os.tmpdir(), 'jquan-deps-contract-'));
const manifestFile = 'dist/components/components.manifest.json', policyFile = 'config/component-dependencies.json';
const manifest = JSON.parse(fs.readFileSync(path.join(root, manifestFile)));
const files = [manifestFile, policyFile, 'dist/core/JquanUI@Core.js', 'js/JquanUI@core.min.js', 'dist/full/JquanUI@full.js',
  'docs/component-deps.json', 'docs/component-deps.md', ...manifest.components.map(file => 'dist/components/' + file)];
const originals = new Map(files.map(file => [file, fs.readFileSync(path.join(root, file))]));
const write = (file, data) => { const dest = path.join(fixture, file); fs.mkdirSync(path.dirname(dest), { recursive: true }); fs.writeFileSync(dest, data); };
let faults = 0, controls = 0;
function mutation(label, edits, expected, probe = check) {
  try {
    for (const [file, change] of edits) {
      const before = originals.get(file).toString('utf8'), after = change(before); assert.notEqual(after, before, label); write(file, after);
    }
    assert.throws(() => probe(fixture), expected, label); faults++;
  } finally { for (const [file] of edits) write(file, originals.get(file)); }
}
const json = change => source => { const value = JSON.parse(source); change(value); return JSON.stringify(value, null, 2); };
try {
  for (const [file, data] of originals) write(file, data);
  check(fixture); controls++;
  mutation('undeclared optional reference', [['dist/components/dom.js', s => s + '\nif(false) window.JquanUIComponents.httpApi;']], /optional reference allowlist drift/);
  mutation('bracket alias reference', [['dist/components/dom.js', s => s + '\nconst alias=window.JquanUIComponents; if(false) alias["httpApi"];']], /optional reference allowlist drift/);
  mutation('destructured reference', [['dist/components/dom.js', s => s + '\nconst {httpApi}=window.JquanUIComponents;']], /optional reference allowlist drift/);
  mutation('dynamic registry access', [['dist/components/dom.js', s => s + '\nwindow.JquanUIComponents[getName()];']], /dynamic registry access/);
  mutation('registry typo', [['dist/components/dom.js', s => s + '\nwindow.JquanUIComponents.htttpApi;']], /unknown registry fields/);
  mutation('unknown required plugin', [['dist/components/drawer.js', s => s.replace("'jquanui-modal'", "'jquanui-missing'")]], /unknown required plugin/);
  mutation('duplicate plugin identity', [['dist/components/drawer.js', s => s.replace("name: 'jquanui-drawer'", "name: 'jquanui-modal'")]], /Duplicate plugin name/);
  mutation('duplicate requires', [['dist/components/drawer.js', s => s.replace("['jquanui-modal']", "['jquanui-modal','jquanui-modal']")]], /duplicate requires/);
  mutation('required cycle', [
    ['dist/components/dom.js', s => s.replace('requires: []', "requires: ['jquanui-table']")],
    ['dist/components/table.js', s => s.replace('requires: []', "requires: ['jquanui-dom']")],
    // The synthetic required edge replaces Table's now-optional DOM edge.
    // Keep its approval consistent so this probe reaches cycle detection.
    [policyFile, json(p => { p.optional.table = p.optional.table.filter(name => name !== 'dom'); })]
  ], /dependency cycle/);
  mutation('operational cycle', [[policyFile, json(p => { p.operational.dom = ['reviewMode']; p.operational.reviewMode = ['dom']; })]], /dependency cycle/);
  mutation('unknown operational consumer', [[policyFile, json(p => { p.operational.missing = []; })]], /Unknown operational consumer/);
  mutation('unknown operational target', [[policyFile, json(p => { p.operational.dom = ['missing']; })]], /unknown load dependency/);
  mutation('unapproved lazy import', [[policyFile, json(p => { delete p.lazyImports.mdViewer; })]], /lazy import allowlist drift/);
  mutation('stale lazy import', [[policyFile, json(p => { p.lazyImports.mdViewer.push('codeBlock'); })]], /lazy import allowlist drift/);
  mutation('stale optional approval', [[policyFile, json(p => { p.optional.dom = ['http']; })]], /optional reference allowlist drift/);
  mutation('missing optional entry', [[policyFile, json(p => { delete p.optional.dom; })]], /exact component set/);
  mutation('Full missing dependency', [[manifestFile, json(m => { m.profiles.full.files = m.profiles.full.files.filter(f => f !== 'overlayManager.js'); })]], /missing load dependency/);
  mutation('Full embeds Review', [[manifestFile, json(m => { m.profiles.full.files.push('reviewMode.js'); })]], /embeds on-demand component/);
  mutation('Review loses opt-in boundary', [[manifestFile, json(m => { m.onDemandOnly = []; })]], /Review Mode must remain on demand/);
  mutation('manifest duplicate', [[manifestFile, json(m => { m.components.push('dom.js'); })]], /duplicate component files/);
  mutation('manifest path escape', [[manifestFile, json(m => { m.components[0] = '../escape.js'; })]], /Invalid component path/);
  for (const file of ['dist/core/JquanUI@Core.js', 'js/JquanUI@core.min.js', 'dist/full/JquanUI@full.js']) {
    mutation('catalog drift ' + file, [[file, s => s.replace(/(["']?reviewMode["']?\s*:\s*\[)\s*["']copy["']\s*\]/, '$1]')]], /importer catalog drift/);
  }
  mutation('stale JSON matrix', [['docs/component-deps.json', s => s + '\n']], /stale/);
  mutation('stale Markdown matrix', [['docs/component-deps.md', s => s + '\n']], /stale/);
  // Comments and strings must not create load edges or approved references.
  write('dist/components/dom.js', originals.get('dist/components/dom.js') + '\n// JquanUIComponents.uiPreset\nconst sample="JquanUIComponents.httpApi";');
  check(fixture); controls++;
  write('dist/components/dom.js', originals.get('dist/components/dom.js'));
  // Optional integration remains optional; it does not enlarge a download closure.
  const current = analyze(fixture);
  assert(!current.catalog.mdViewer.includes('contentOutlinePanel')); controls++;
  assert(!current.catalog.reviewMode.includes('carousel') && !current.catalog.table.includes('permission')); controls++;
  console.log(`[JquanUI] component dependency contract ok (${faults} faults rejected; ${controls} controls; optional integrations stay opt-in)`);
} finally {
  assert(path.dirname(fixture) === path.resolve(os.tmpdir()) && path.basename(fixture).startsWith('jquan-deps-contract-'));
  fs.rmSync(fixture, { recursive: true, force: true });
}
