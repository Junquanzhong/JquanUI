'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
fs.mkdirSync(path.join(root, '.tmp'), { recursive: true });
const fixture = fs.mkdtempSync(path.join(root, '.tmp/scaffold-'));
const scaffold = require('./scaffold-component.cjs');
const syncSkill = require('./sync-skill-version.cjs');
function copy(file) {
    fs.mkdirSync(path.dirname(path.join(fixture, file)), { recursive: true });
    fs.cpSync(path.join(root, file), path.join(fixture, file), { recursive: true });
}
function run(file, ...args) {
    const result = spawnSync(process.execPath, [file, ...args], { cwd: fixture, encoding: 'utf8', windowsHide: true,
        env: { ...process.env, NODE_PATH: path.join(root, 'node_modules') } });
    assert.equal(result.status, 0, result.stderr || result.stdout);
    return result.stdout;
}
const scripts = ['build-component-import.cjs','build-component-bundles.cjs','update-manifest.cjs','check-manifest.cjs',
    'check-component-documentation.cjs','check-package.cjs','check-core-distribution.cjs','check-dom-boundary.cjs','check-component-deps.cjs','lib'];
for (const file of ['dist','skills','content/components','config/component-dependencies.json','config/dom-boundary.json','src/runtime/component-import.js','js/components-docs.js','README.md',
    'CHANGELOG.md','LICENSE','package.json', ...scripts.map(file => 'scripts/' + file)]) copy(file);
const skill = path.join(fixture, 'skills/jquanui/SKILL.md');
const originalSkill = fs.readFileSync(skill, 'utf8');
const pkgFile = path.join(fixture, 'package.json');
const pkg = JSON.parse(fs.readFileSync(pkgFile, 'utf8'));
assert.equal(syncSkill(fixture), pkg.version);
fs.writeFileSync(pkgFile, JSON.stringify({ ...pkg, version: '9.9.9' }));
assert.throws(() => syncSkill(fixture), /version is stale/);
syncSkill(fixture, true);
assert.equal(syncSkill(fixture), '9.9.9');
assert.equal(fs.readFileSync(skill, 'utf8'), originalSkill.replace('JquanUI: ' + pkg.version, 'JquanUI: 9.9.9'));
const duplicate = path.join(fixture, 'skills/jquanui/SKILL-DESKTOP-test.md');
fs.copyFileSync(skill, duplicate);
assert.throws(() => syncSkill(fixture, true), /one active/);
fs.unlinkSync(duplicate);
fs.writeFileSync(pkgFile, JSON.stringify(pkg));
syncSkill(fixture, true);

const generator = path.join(root, 'packages/jquan-gen');
const generatorPkg = require(path.join(generator, 'package.json'));
const toolHome = fs.mkdtempSync(path.join(fixture, '.jquan-gen-install-'));
const npmCli = process.env.npm_execpath || (process.platform === 'win32'
    ? path.join(path.dirname(spawnSync('where.exe', ['npm.cmd'], { encoding: 'utf8' }).stdout.trim().split(/\r?\n/)[0]), 'node_modules/npm/bin/npm-cli.js')
    : null);
const npmEnv = { ...process.env, npm_config_cache: path.join(toolHome, 'cache') };
function npm(...args) {
    const result = spawnSync(npmCli ? process.execPath : 'npm', npmCli ? [npmCli, ...args] : args,
        { cwd: fixture, env: npmEnv, encoding: 'utf8', windowsHide: true });
    assert.equal(result.status, 0, result.error || result.stderr || result.stdout);
    return result.stdout;
}
const [packed] = JSON.parse(npm('pack', generator, '--offline', '--json', '--pack-destination', toolHome));
assert.deepEqual(packed.files.map(file => file.path).sort(),
    ['LICENSE', 'README.md', 'bin.cjs', 'package.json', 'scaffold-component.cjs'].sort());
const tarball = path.join(toolHome, packed.filename);
npm('install', '--prefix', toolHome, '--offline', '--ignore-scripts', '--no-audit', '--no-fund', tarball);
const binDir = path.join(toolHome, 'node_modules/.bin');
function cli(args, expectedStatus = 0, cwd = fixture) {
    const windows = process.platform === 'win32';
    const result = spawnSync(windows ? 'cmd.exe' : path.join(binDir, 'jquan-gen'),
        windows ? ['/d', '/c', 'jquan-gen.cmd', ...args] : args, {
            cwd, encoding: 'utf8', windowsHide: true,
            env: { ...process.env, PATH: binDir + path.delimiter + process.env.PATH }
        });
    assert.equal(result.status, expectedStatus, result.error || result.stderr || result.stdout);
    return (expectedStatus === 0 ? result.stdout : result.stderr).trimEnd();
}
const version = cli(['--version'], 0, toolHome);
assert.equal(version, generatorPkg.version);
assert.match(cli(['--help'], 0, toolHome), /^Usage: jquan-gen component NAME/);
assert.equal(cli(['component', '--help'], 0, toolHome), cli(['--help']));
assert.match(cli(['component', 'scaffoldExampleService', '--write'], 2, toolHome),
    /root of a compatible JquanUI source checkout/);
assert.match(cli(['component', 'scaffoldExampleService', '--write', '--unsupported'], 2), /^Usage:/);
assert.match(cli(['component', 'scaffoldExampleService', '--write', '--write'], 2), /^Usage:/);
assert.match(cli(['component', 'invalid-name', '--write'], 2), /lower camel case/);
assert.match(cli(['component', 'tree', '--write'], 2), /already registered|already present/);

function verifyTemplate(name, templateFlags, files) {
    const args = ['component', name, ...templateFlags];
    const read = file => fs.existsSync(path.join(fixture, file)) ? fs.readFileSync(path.join(fixture, file)) : null;
    const initial = files.map(read);
    const format = (header, output) => [header, ...output].join('\n');
    const preview = cli(args);
    if (templateFlags.length) {
        assert.equal(npm('exec', '--yes', '--offline', '--package=' + tarball, '--', 'jquan-gen', ...args).trimEnd(), preview);
    }
    assert.equal(preview, format('Preview:', files));
    assert.deepEqual(files.map(read), initial);

    const result = cli([...args, '--write']);
    assert.equal(result, format('Created and registered:', files));
    const generated = files.map(read);
    assert(generated.every(Boolean));
    assert.match(cli([...args, '--write'], 2), /already registered|already present/);
    assert.deepEqual(files.map(read), generated);
}

const name = 'scaffoldExampleService';
const files = scaffold(fixture, name);
assert.equal(files.length, 8);
assert(!fs.existsSync(path.join(fixture, files[0])));
assert.throws(() => scaffold(fixture, '../invalid', true), /lower camel/);
verifyTemplate(name, [], files);
run('scripts/check-scaffold-example-service.cjs');

const ui = 'scaffoldExamplePanel';
const uiFiles = scaffold(fixture, ui, false, 'ui');
assert.equal(uiFiles.length, 8);
assert(!fs.existsSync(path.join(fixture, uiFiles[0])));
verifyTemplate(ui, ['--ui'], uiFiles);
run('scripts/build-component-import.cjs');
run('scripts/build-component-bundles.cjs');
fs.mkdirSync(path.join(fixture, 'js'), { recursive: true });
run(path.join(root, 'node_modules/terser/bin/terser'), 'dist/core/JquanUI@Core.js', '--compress', '--mangle',
    '--comments', '/^!/', '--output', 'js/JquanUI@core.min.js');
fs.mkdirSync(path.join(fixture, 'docs'), { recursive: true });
run('scripts/check-dom-boundary.cjs', '--write');
run('scripts/check-component-deps.cjs', '--write');
const browser = run('scripts/check-core-distribution.cjs', '--probe', '--probe-script', uiFiles.at(-1));
assert.deepEqual(browser.split(/\r?\n/).filter(line => line.includes('browser probe ok')),
    ['core', 'min', 'full'].map(entry => '[JquanUI] browser probe ok (' + entry + ')'));
run('scripts/update-manifest.cjs');
run('scripts/check-manifest.cjs');
run('scripts/check-component-documentation.cjs');
run('scripts/check-package.cjs');
assert(fs.readFileSync(path.join(fixture, 'dist/components/JquanUI@components.js'), 'utf8').includes('scaffoldExampleServiceApi'));
assert(fs.readFileSync(path.join(fixture, 'dist/components/JquanUI@components.js'), 'utf8').includes('scaffoldExamplePanelApi'));
console.log('[JquanUI] jquan-gen ' + version + ' npm check ok (offline pack/install, help, cwd, preview, service/UI write, collisions)');
console.log('[JquanUI] UI scaffold browser check ok (Core/min/Full, plain text, atomic styling, mount and declarative teardown)');
console.log('[JquanUI] scaffold and skill checks ok (preview, collisions, repeat, package/docs/manifest, bundle, stale + duplicate Skill)');

