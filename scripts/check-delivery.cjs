'use strict';

const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const runner = path.join(root, 'scripts/check.cjs');
function run(args, script = runner) {
    const result = spawnSync(process.execPath, [script, ...args], { cwd: root, encoding: 'utf8', windowsHide: true });
    if (result.error) throw result.error;
    return result;
}
function list(...args) {
    const result = run(['--list', ...args]);
    assert.equal(result.status, 0, result.stderr);
    return result.stdout.split(/\r?\n/).filter(line => line.startsWith('node '));
}

const changelog = fs.readFileSync(path.join(root, 'CHANGELOG.md'), 'utf8');
const history = Array.from(changelog.matchAll(/\]\((docs\/changelog\/[^)]+)\)/g), match => match[1]);
assert.equal(new Set(history).size, 3);
for (const file of history) assert(fs.statSync(path.join(root, file)).isFile(), file);
const browser = list('--only', 'browser');
assert(browser.includes('node scripts/check-pagination-lifecycle-browser.cjs --interaction'));
const shards = [1, 2, 3].map(index => list('--only', 'browser', '--shard', index + '/3'));
assert.deepEqual(shards.flat().sort(), browser.toSorted());
assert.equal(new Set(shards.flat()).size, browser.length);
assert.deepEqual(list('syntax'), list('--only', 'syntax', '--jobs', '3'));
for (const args of [['--only', 'missing'], ['--shard', '2/1'], ['--jobs', '0'],
    ['--only', 'browser', '--jobs', '2'], ['contracts', '--only', 'quick']]) {
    assert.equal(run(args).status, 2, args.join(' '));
}

const fixture = fs.mkdtempSync(path.join(os.tmpdir(), 'jquan-check-retry-'));
try {
    const source = fs.readFileSync(runner, 'utf8');
    const begin = source.indexOf('const groups = {');
    const end = source.indexOf('function plan(args)');
    const script = path.join(fixture, 'check.cjs');
    fs.writeFileSync(script, source.slice(0, begin) +
        'const groups = { "test": [["' + path.join(fixture, 'fixture-browser.cjs').replaceAll('\\', '/') +
        '"]] };\n' + source.slice(end));
    fs.writeFileSync(path.join(fixture, 'fixture-browser.cjs'),
        'const fs=require("node:fs");const flag=__dirname+"/attempt";const count=fs.existsSync(flag)?1:0;fs.writeFileSync(flag,"seen");process.exitCode=count?0:7;\n');
    const failed = run([], script);
    assert.equal(failed.status, 7);
    fs.unlinkSync(path.join(fixture, 'attempt'));
    const recovered = run(['--retry-browser'], script);
    assert.equal(recovered.status, 0, recovered.stderr);
    assert.equal((recovered.stderr.match(/retry once/g) || []).length, 1);
    fs.writeFileSync(path.join(fixture, 'fixture-browser.cjs'), 'process.exitCode=7;\n');
    const persistent = run(['--retry-browser'], script);
    assert.equal(persistent.status, 7);
    assert.equal((persistent.stderr.match(/retry once/g) || []).length, 1);
} finally {
    for (const file of ['check.cjs', 'fixture-browser.cjs', 'attempt']) {
        const target = path.join(fixture, file);
        if (fs.existsSync(target)) fs.unlinkSync(target);
    }
    fs.rmdirSync(fixture);
}
console.log('[JquanUI] delivery runner check ok (' + browser.length + ' browser checks across 3 shards, retry preserves failures)');
