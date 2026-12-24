#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const root = path.resolve(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'dist/manifest.json'), 'utf8'));
const cacheDir = path.join(root, '.tmp', 'npm-cache');
// Covers public types and the bundled Table and overlay layout code, plus component reduced-motion support.
// Includes opt-in controls for SchemaForm, FilterBuilder and QueryToolbar in the standalone component and Components bundle.
// Includes the opt-in Prose and materials stylesheets.
// Review Mode 0.20–0.21 adds on-demand visual controls, inline editing and skill guidance.
// mdViewer 1.3 and interactive outline, including bundled code and types.
// mdBlocks 1.0 is only shipped standalone with its types.
// Template 1.6 fragments in standalone, Components and Full, plus declarations.
// Carousel 1.10 video support in standalone, Components and Full.
// Standalone videoBg and its public declarations.
// Standalone filePreview and its public declarations.
// filePreview 1.1 document adapter and options (+5 KiB).
const MAX_PACKED_BYTES = 14 * 1024 * 1024;

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function runNpm(args) {
  const command = process.platform === 'win32' ? 'cmd.exe' : 'npm';
  const finalArgs = process.platform === 'win32'
    ? ['/d', '/s', '/c', 'npm.cmd'].concat(args)
    : args;

  return execFileSync(command, finalArgs, {
    cwd: root,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe']
  });
}

if (fs.existsSync(cacheDir)) fs.rmSync(cacheDir, { recursive: true, force: true });

let packument;
try {
  const output = runNpm(['pack', '--dry-run', '--json', '--ignore-scripts', '--cache', cacheDir]);
  const packuments = JSON.parse(output);
  packument = Array.isArray(packuments) ? packuments[0] : packuments;
} finally {
  if (fs.existsSync(cacheDir)) fs.rmSync(cacheDir, { recursive: true, force: true });
}

const files = Array.isArray(packument.files) ? packument.files : [];
const unpackedSize = Number(packument.unpackedSize || 0);
const packedSize = Number(packument.size || 0);
const fileCount = Number(packument.entryCount || files.length);

assert(fileCount === manifest.budgets.fileCount, `pack file count mismatch: ${fileCount} !== ${manifest.budgets.fileCount}`);
assert(unpackedSize === manifest.budgets.unpackedBytes, `pack unpacked size mismatch: ${unpackedSize} !== ${manifest.budgets.unpackedBytes}`);
assert(packedSize > 0 && packedSize <= MAX_PACKED_BYTES, `packed size budget exceeded: ${packedSize} > ${MAX_PACKED_BYTES}`);

const pkg = require('../package.json');
const catalog = require('../dist/components/components.manifest.json');
const core = './dist/core/JquanUI@Core.min.js';
assert(pkg.unpkg === core && pkg.jsdelivr === core, 'CDN defaults must resolve to Core.min');
assert(!pkg.exports['./full'] && !pkg.exports['./full.min'], 'Full is GitHub-only');
assert(!files.some(file => file.path.startsWith('dist/full/')), 'Unexpected Full bundle in npm');
for (const required of [...catalog.components.map(name => 'dist/components/' + name), 'dist/core/JquanUI@Core.min.js', 'dist/components/JquanUI@components.min.js', 'dist/adapters/filePreview.mjs', ...Object.keys(manifest.hashes || {})]) {
  assert(files.some(file => file.path === required), `pack missing manifest hash target: ${required}`);
}

console.log(`[JquanUI] pack list check ok (${fileCount} files, ${unpackedSize} unpacked bytes, ${packedSize} packed bytes)`);
