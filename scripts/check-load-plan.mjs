import assert from 'node:assert/strict';
import sizes from '../content/load-sizes.mjs';
import { planImports, entryCode } from '../content/load-plan.mjs';

const empty = planImports([]);
assert.deepEqual(empty.core, { bytes: sizes.core, requests: 1 });
assert.deepEqual(empty.full, { bytes: sizes.full, requests: 1 });
assert(!entryCode([], 'core', 'local', false).includes('JquanUI.import'));
const nested = planImports(['drawer', 'select', 'drawer']);
assert.deepEqual(nested.direct, ['drawer', 'select']);
assert.deepEqual(nested.dependencies, ['modal', 'overlayManager']);
assert.equal(nested.core.requests, 5);
assert.equal(nested.full.requests, 1);
const mixed = planImports(['reviewMode', 'dom', 'tree']);
assert.deepEqual(mixed.dependencies, ['copy']);
assert.deepEqual(mixed.extra, ['reviewMode', 'dom', 'tree']);
assert.equal(mixed.full.requests, 4);
assert.equal(mixed.full.bytes, sizes.full + sizes.components.reviewMode.bytes + sizes.components.dom.bytes + sizes.components.tree.bytes);
const all = planImports(Object.keys(sizes.components));
assert.equal(all.core.requests, Object.keys(sizes.components).length + 1);
assert.equal(all.full.requests, all.core.requests - sizes.bundled.length);
assert.equal(planImports(sizes.bundled).full.requests, 1);
assert(entryCode(['dom'], 'core', 'jsdelivr', false).includes('https://cdn.jsdelivr.net/npm/jquanui@' + sizes.version + '/dist/core/JquanUI@Core.min.js'));
assert(entryCode(['tabs'], 'full', 'local', false).includes('./dist/full/JquanUI@full.min.js'));
for (const source of ['jsdelivr', 'unpkg']) {
  assert.equal(entryCode(['tabs'], 'full', source, false), entryCode(['tabs'], 'core', source, false));
  assert(entryCode(['tabs'], 'core', source, false).includes('/jquanui@' + sizes.version + '/dist/core/JquanUI@Core.min.js'));
}
const code = entryCode(['dom', 'tabs'], 'core', 'unpkg', true);
assert(code.indexOf("source: 'unpkg'") >= 0 && code.indexOf('JQUAN_CONFIG') < code.indexOf('./dist/core/'));
assert(code.includes('await JquanUI.import(["dom","tabs"])'));
console.log('[JquanUI] load plan ok (empty, transitive, shared, Full, all, CDN and mixed snippets)');
