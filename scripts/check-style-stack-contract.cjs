#!/usr/bin/env node
'use strict';
const fs = require('node:fs'), os = require('node:os'), path = require('node:path'), assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const root = path.resolve(__dirname, '..'), fixture = fs.mkdtempSync(path.join(os.tmpdir(), 'jquan-style-contract-'));
const files = ['config/docs-style-stack.json', 'css/app.css', 'css/JquanUIex@3.0.css', 'index.html', 'components.html',
    'admin-blocks.html', 'ex.html', 'examples/dom-resolver.html', 'examples/file-preview.html', 'docs/architecture/style-stack.md', 'scripts/check-style-stack.cjs'];
const originals = new Map(files.map(file => [file, fs.readFileSync(path.join(root, file))]));
const write = (file, data) => { const target = path.join(fixture, file); fs.mkdirSync(path.dirname(target), { recursive: true }); fs.writeFileSync(target, data); };
const run = () => {
    const result = spawnSync(process.execPath, [path.join(fixture, 'scripts/check-style-stack.cjs')], { encoding: 'utf8', windowsHide: true });
    if (result.error) throw result.error;
    return { exit: result.status, output: result.stdout + result.stderr };
};
try {
    for (const [file, data] of originals) write(file, data);
    assert.equal(run().exit, 0);
    let faults = 0;
    const mutation = (file, change) => {
        const before = originals.get(file).toString('utf8'), after = change(before); assert.notEqual(after, before);
        write(file, after); const result = run(); assert.equal(result.exit, 1, result.output); faults++;
        write(file, originals.get(file));
    };
    mutation('ex.html', source => source.replace(' layer(extras)', ''));
    mutation('ex.html', source => source.replace('layer(extras)', 'layer(other)'));
    mutation('css/app.css', source => source + '\n@import "extra.css";');
    mutation('index.html', source => source.replace('css/app.css', 'css/JquanUIex@3.0.css'));
    mutation('components.html', source => source.replace('assets/phosphor/regular/style.css', 'css/app.css'));
    mutation('examples/dom-resolver.html', source => source.replace('</head>', '<link rel="stylesheet" href="css/app.css"></head>'));
    mutation('docs/architecture/style-stack.md', source => source.replaceAll('JquanUIex@3.0.css', 'removed.css'));
    fs.unlinkSync(path.join(fixture, 'css/JquanUIex@3.0.css')); assert.equal(run().exit, 1); faults++;
    write('css/JquanUIex@3.0.css', originals.get('css/JquanUIex@3.0.css'));
    write('css/app.css', '/* @import "ignored.css"; */\n' + originals.get('css/app.css'));
    assert.equal(run().exit, 0, 'Commented imports do not alter the stack');
    console.log(`[JquanUI] style stack contract ok (${faults} faults rejected; baseline/comments preserved)`);
} finally {
    assert(path.dirname(fixture) === path.resolve(os.tmpdir()) && path.basename(fixture).startsWith('jquan-style-contract-'));
    fs.rmSync(fixture, { recursive: true, force: true });
}
