'use strict';

const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const manifest = JSON.parse(read('dist/components/components.manifest.json'));
const { legacy } = JSON.parse(read('config/component-contract.json'));
const index = read('content/components/index.js');
const types = read('dist/index.d.ts');
const pkg = JSON.parse(read('package.json'));
const registered = new Set(manifest.components.map(file => path.basename(file, '.js')));
const standalone = fs.readdirSync(path.join(root, 'dist/components')).filter(file =>
    file.endsWith('.js') && !/^JquanUI@components(?:\.min)?\.js$/.test(file) && !/-DESKTOP-/.test(file));
const legacySet = new Set(legacy);
const failures = [];
let checked = 0;
for (const file of standalone) {
    const id = path.basename(file, '.js');
    if (!registered.has(id)) failures.push(id + ': missing component manifest entry');
}

for (const id of legacySet) if (!registered.has(id)) failures.push(id + ': stale legacy exception');
for (const id of registered) {
    if (legacySet.has(id)) continue;
    checked++;
    const slug = id.replace(/[A-Z]/g, letter => '-' + letter.toLowerCase());
    const typeFile = 'dist/components/' + id + '.d.ts';
    const hasFile = file => fs.existsSync(path.join(root, file));
    for (const file of ['dist/components/' + id + '.js', 'content/components/' + id + '.js', typeFile]) {
        if (!hasFile(file)) failures.push(id + ': missing ' + file);
    }
    if (!index.includes("from './" + id + ".js'")) failures.push(id + ': missing documentation index entry');
    if (!['.cjs', '.browser.js'].some(ext => hasFile('scripts/check-' + slug + ext))) failures.push(id + ': missing regression script');
    if (!types.includes("import(name: '" + id + "'") || pkg.exports?.['./components/' + id]?.types !== './' + typeFile) {
        failures.push(id + ': missing typed runtime import or component export');
    }
}
if (failures.length) {
    console.error(failures.join('\n'));
    process.exitCode = 1;
} else {
    console.log('[JquanUI] component contract check ok (' + checked + ' enforced, ' + legacySet.size + ' legacy)');
}
