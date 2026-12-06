#!/usr/bin/env node
'use strict';
const path = require('node:path'), assert = require('node:assert/strict');
const { check } = require('./lib/component-deps.cjs');
const root = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
assert(args.every(arg => arg === '--write') && args.length <= 1, 'Usage: node scripts/check-component-deps.cjs [--write]');
try {
  const model = check(root, args.includes('--write'));
  const loadEdges = model.nodes.reduce((sum, node) => sum + node.load.length, 0);
  const optionalEdges = model.nodes.reduce((sum, node) => sum + node.optional.length, 0);
  console.log(`[JquanUI] component dependencies ${args.includes('--write') ? 'generated' : 'ok'} (${model.nodes.length} components; ${loadEdges} load edges; ${optionalEdges} optional edges; 3 catalogs; 2 profiles)`);
} catch (error) {
  console.error('[JquanUI] component dependencies failed: ' + error.message); process.exitCode = 1;
}
