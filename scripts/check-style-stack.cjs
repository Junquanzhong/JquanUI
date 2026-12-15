#!/usr/bin/env node
'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const config = JSON.parse(read('config/docs-style-stack.json'));
const withoutComments = source => source.replace(/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\//g, '');
const styles = source => Array.from(withoutComments(source).matchAll(/<link\b[^>]*>/gi)).flatMap(([tag]) => {
    const rel = tag.match(/\brel\s*=\s*['"]([^'"]+)['"]/i)?.[1];
    const href = tag.match(/\bhref\s*=\s*['"]([^'"]+)['"]/i)?.[1];
    return rel?.toLowerCase().split(/\s+/).includes('stylesheet') ? [href] : [];
});

try {
    assert(config.entrypoints.length > 0 && config.imports.length > 0, 'Style stack must declare entrypoints and imports');
    assert(config.imports.every(item => item.layer === 'extras' && item.source === 'ex.html'), 'EX styles must be isolated in ex.html');
    for (const page of config.entrypoints) {
        assert.deepEqual(styles(read(page)), config.stylesheets, `${page}: stylesheet chain differs from config/docs-style-stack.json`);
    }
    for (const file of new Set(['css/app.css', ...config.entrypoints])) {
        const source = withoutComments(read(file)).split('</head>')[0];
        const actual = Array.from(source.matchAll(/@import\s+(?:url\(\s*['"]([^'"]+)['"]\s*\)|['"]([^'"]+)['"])([^;]*);/gi), match => ({
            source: file, href: match[1] || match[2], layer: match[3].match(/^\s*layer\(\s*([\w.-]+)\s*\)\s*$/)?.[1] || null
        }));
        assert.equal((source.match(/@import\b/gi) || []).length, actual.length, `${file}: unsupported import syntax`);
        assert.deepEqual(actual, config.imports.filter(item => item.source === file), `${file}: imports must use the declared extras layer`);
        for (const item of actual) assert(fs.existsSync(path.resolve(root, path.dirname(file), item.href)), `Missing import ${item.href}`);
    }
    for (const page of config.isolatedEntrypoints) {
        const source = read(page);
        assert(!styles(source).some(href => /(?:app\.css|JquanUIex@3\.0\.css)(?:[?#]|$)/.test(href)), `${page}: Core QA must not load documentation styles`);
    }
    const docs = read('docs/architecture/style-stack.md');
    for (const token of [...config.entrypoints, ...config.stylesheets, ...config.imports.map(item => item.href), 'layer(extras)']) {
        assert(docs.includes(token), `Style-stack documentation missing ${token}`);
    }
    console.log(`[JquanUI] style stack ok (docs=${config.entrypoints.length}; imports=${config.imports.length}; layer=extras; isolated=${config.isolatedEntrypoints.length})`);
} catch (error) {
    console.error(`[JquanUI] style stack failed: ${error.message}`); process.exitCode = 1;
}
