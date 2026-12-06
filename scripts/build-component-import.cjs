'use strict';

const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
// Share AST-derived metadata and dependency policy with the matrix/checker.
const { catalog } = require('./lib/component-deps.cjs').analyze(root);
const template = fs.readFileSync(path.join(root, 'src/runtime/component-import.js'), 'utf8').trim();
const embedded = template.replace('__JQUAN_COMPONENT_CATALOG__', JSON.stringify(catalog));
const start = '/*! JquanUI component importer: generated start */';
const end = '/*! JquanUI component importer: generated end */';
const corePath = path.join(root, 'dist/core/JquanUI@Core.js');
const core = fs.readFileSync(corePath, 'utf8');
const marker = core.indexOf(start);
const original = (marker < 0 ? core : core.slice(0, marker)).trimEnd();
const expected = `${original}\n\n${start}\n${embedded}\n${end}\n`;
if (process.argv.includes('--check')) {
    if (core !== expected) throw new Error('Core component importer is stale. Run npm run build:core.');
} else if (core !== expected) fs.writeFileSync(corePath, expected, 'utf8');
console.log(`[JquanUI] component importer ${process.argv.includes('--check') ? 'check ok' : 'built'} (${Object.keys(catalog).length} components)`);
