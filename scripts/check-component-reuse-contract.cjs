'use strict';

const assert = require('node:assert/strict');
const path = require('node:path');
const { audit, evidenceLines, markdown, tokens } = require('./check-component-reuse.cjs');
const config = require('../config/component-reuse.json');
const root = path.resolve(__dirname, '..');

const source = tokens([
    '// targetApi.mount(node)',
    'const demo = "targetApi.mount(node)";',
    'targetApi /* comment */ .mount (node);'
].join('\n'));
assert.deepEqual(evidenceLines(source, 'targetApi.mount(node)'), [3]);

const model = audit(root, config);
assert.equal(model.reused + model.candidates, model.eligible);
assert.equal(model.rows.length, model.eligible + model.native);
assert.equal(model.meetsTarget, model.reused * 100 >= model.target * model.eligible);
assert.match(markdown(model), /#L\d+/);
assert(model.rows.some(row => row.edge === 'load') && model.rows.some(row => row.edge === 'optional'),
    'Keep coverage for both automatic and opt-in reuse');

const negative = structuredClone(config);
const row = negative.slots.find(entry => entry.consumer === 'crud' && entry.provider === 'table');
row.evidence = ['const tableApi = JquanUIComponents.tableApi'];
assert.throws(() => audit(root, negative), /evidence must include mounting or opening/);
row.evidence.push('tableApi.mount(fakeNode)');
assert.throws(() => audit(root, negative), /evidence missing: tableApi.mount\(fakeNode\)/);
negative.slots.push(negative.slots[0]);
negative.slots[negative.slots.indexOf(row)] = config.slots.find(entry => entry.slot === row.slot);
assert.throws(() => audit(root, negative), /Duplicate control role/);

console.log('[JquanUI] component reuse fixtures ok (comments, evidence drift, dependency without mount, duplicate roles)');
