#!/usr/bin/env node
'use strict';
const path = require('node:path'), assert = require('node:assert/strict');
try {
  const args = process.argv.slice(2);
  assert(args.length <= 1 && args.every(arg => arg === '--write'), 'Usage: node scripts/check-dom-boundary.cjs [--write]');
  const { totals } = require('./lib/dom-boundary.cjs').check(path.resolve(__dirname, '..'), args.includes('--write'));
  console.log(`[JquanUI] DOM boundary ${args.includes('--write') ? 'generated' : 'ok'} (${totals.components} components; ${totals.publicApi} APIs; ${totals.documentCalls} document calls; ${totals.candidateCalls} candidates)`);
} catch (error) { console.error('[JquanUI] DOM boundary failed: ' + error.message); process.exitCode = 1; }
