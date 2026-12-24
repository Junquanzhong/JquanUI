#!/usr/bin/env node
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const option = name => args.includes(name) ? args[args.indexOf(name) + 1] : null;
const legacy = args.includes('--legacy');
const checker = path.resolve(root, option('--checker') || 'scripts/check-version.cjs');
const fixture = fs.mkdtempSync(path.join(os.tmpdir(), 'jquan-version-contract-'));
const files = ['package.json', 'dist/core/JquanUI@Core.js', 'dist/full/JquanUI@full.js',
    'package-lock.json', 'js/docs-shell.js', 'js/app.js', 'skills/jquanui/SKILL.md', 'ex.html',
    'dist/core/JquanUI@Core.min.js', 'dist/full/JquanUI@full.min.js',
    'js/JquanUI@core.min.js', 'dist/cli/jquan-migrate.cjs', 'CHANGELOG.md',
    'dist/core/JquanUI@Core v4.5.js', 'dist/manifest.json', 'dist/release-summary.md',
    'content/intro.js', 'README.md', 'index.html', 'components.html', 'admin-blocks.html'];
const originals = new Map(files.map(file => [file, fs.readFileSync(path.join(root, file))]));
const version = JSON.parse(originals.get('package.json')).version;
const other = version === '0.0.1' ? '0.0.2' : '0.0.1';
const write = (file, data) => {
    const target = path.join(fixture, file);
    fs.mkdirSync(path.dirname(target), { recursive: true }); fs.writeFileSync(target, data);
};
const run = () => {
    const result = spawnSync(process.execPath, [path.join(fixture, 'scripts/check-version.cjs')], {
        cwd: os.tmpdir(), encoding: 'utf8', windowsHide: true
    });
    if (result.error) throw result.error;
    return { exit: result.status, output: (result.stdout + result.stderr).trim() };
};

try {
    for (const [file, data] of originals) write(file, data);
    write('scripts/check-version.cjs', fs.readFileSync(checker));
    assert.equal(run().exit, 0, 'Current baseline passes outside the repository cwd');
    const results = {};
    const mutate = (name, file, transform, previouslyUnchecked = true) => {
        const before = originals.get(file).toString('utf8'), after = transform(before);
        assert.notEqual(after, before, 'Mutation must change ' + name);
        write(file, after);
        const observed = run(); results[name] = observed.exit;
        assert.equal(observed.exit, legacy ? (previouslyUnchecked ? 0 : 1) : 2,
            name + ': ' + observed.output);
        if (!legacy) assert(observed.output.includes('[JquanUI] version check failed:'), name);
        write(file, originals.get(file));
    };
    const replaceVersion = text => text.replace(version, other);
    mutate('docs-cache', 'js/app.js', text => text.replace('ASSET_VERSION = ' + "'" + version, 'ASSET_VERSION = ' + "'" + other));
    mutate('newer-changelog', 'CHANGELOG.md', text => '## ' + other + ' (development)\n' + text);
    for (const file of ['package-lock.json', 'js/docs-shell.js', 'skills/jquanui/SKILL.md', 'ex.html',
        'dist/core/JquanUI@Core.min.js', 'dist/full/JquanUI@full.min.js']) mutate(file, file, replaceVersion);
    mutate('manifest', 'dist/manifest.json', replaceVersion);
    mutate('release-summary', 'dist/release-summary.md', replaceVersion);
    mutate('intro-label', 'content/intro.js', replaceVersion);
    mutate('readme-runtime', 'README.md', text => text.replace(
        /(`JquanUI\.engineVersion`[^\n]*?`)[^`]+(`)/, '$1' + other + '$2'));
    for (const page of ['index.html', 'components.html', 'admin-blocks.html']) {
        mutate(page, page, text => text.replace(/(Core\.js\?v=)[^"']+/, '$1' + other));
    }
    mutate('minified-core', 'js/JquanUI@core.min.js', replaceVersion);
    mutate('missing-intro-label', 'content/intro.js', text => text.replace('data-jquan-runtime-version', 'data-old-version'));
    mutate('duplicate-intro-label', 'content/intro.js', text => text.replace(
        /(<span\b[^>]*\bdata-jquan-runtime-version\b[^>]*>[^<]*<\/span>)/, '$1$1'));
    mutate('malformed-manifest', 'dist/manifest.json', () => '{broken');
    fs.unlinkSync(path.join(fixture, 'dist/release-summary.md'));
    results['missing-summary'] = run().exit;
    assert.equal(results['missing-summary'], legacy ? 0 : 2);
    write('dist/release-summary.md', originals.get('dist/release-summary.md'));
    mutate('core', 'dist/core/JquanUI@Core.js', replaceVersion, false);
    mutate('full', 'dist/full/JquanUI@full.js', replaceVersion, false);
    mutate('cli', 'dist/cli/jquan-migrate.cjs', replaceVersion, false);
    mutate('package', 'package.json', text => text.replace(version, 'invalid'), false);
    mutate('changelog', 'CHANGELOG.md', text => text.replace(`## ${version} - `, '## missing - '), false);
    mutate('missing-archive-export', 'package.json', text => text.replace('"./core-archive-v4.5"', '"./old-core"'));
    assert.equal(run().exit, 0, 'Restored current fixture passes; independent v4.5 archive is allowed');
    console.log(JSON.stringify({ mode: legacy ? 'BASELINE' : 'MODIFIED', cases: Object.keys(results).length,
        results, current: 'pass', archive: 'preserved', cwd: 'independent' }));
    console.log('[JquanUI] version contract ok');
} finally {
    // Delete only the exact temporary fixture created above.
    assert(path.dirname(fixture) === path.resolve(os.tmpdir()) && path.basename(fixture).startsWith('jquan-version-contract-'));
    fs.rmSync(fixture, { recursive: true, force: true });
}
