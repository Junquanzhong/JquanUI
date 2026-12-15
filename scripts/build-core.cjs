#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { minify } = require('terser');

const root = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const check = args[0] === '--check';
if (args.length && (!check || args.length !== 1)) {
  console.error('Usage: node scripts/build-core.cjs [--check]');
  process.exitCode = 2;
} else {
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
}

async function main() {
  const source = fs.readFileSync(path.join(root, 'dist/core/JquanUI@Core.js'), 'utf8');
  const outputs = ['js/JquanUI@core.min.js', 'dist/core/JquanUI@Core.min.js'];
  // Preserve the two comments in the current minified distribution as well as license markers.
  const { code } = await minify(source, {
    format: { comments: /^!|Jquan v4\.62：对齐 tw|JIT 任意值解析引擎绝对优先/ }
  });
  for (const file of outputs) {
    const output = path.join(root, file);
    if (check) {
      if (fs.readFileSync(output, 'utf8') !== code) throw new Error(file + ' is stale. Run npm run build:core.');
    } else {
      fs.writeFileSync(output, code, 'utf8');
    }
  }
  console.log('[JquanUI] minified Core ' + (check ? 'check ok' : 'built') + ' (' + Buffer.byteLength(code) + ' bytes)');
}
