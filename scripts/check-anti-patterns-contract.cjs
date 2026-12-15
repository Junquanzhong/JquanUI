'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { scan, duplicateFindings, compare } = require('./check-anti-patterns.cjs');
const dom = require('./lib/dom-boundary.cjs');

const file = 'dist/components/example.js';
const rules = code => scan(file, code).findings.map(entry => entry.rule);
assert.deepEqual(rules('function place() { const rect = anchor.getBoundingClientRect(); panel.style.left = rect.left; panel.style.top = rect.bottom; }'), ['overlay-position']);
assert.deepEqual(rules('function setup() { const write = (key, val) => panel.style.setProperty(key, val); const place = () => { const rect = anchor.getBoundingClientRect(); write("left", rect.left); write("top", rect.bottom); }; }'), ['overlay-position']);
assert.deepEqual(rules('function scroll() { const rect = row.getBoundingClientRect(); row.scrollIntoView(); } function unrelated() { panel.style.left = "0"; panel.style.top = "0"; }'), []);

assert.deepEqual(rules('node.style.color = "#1234"; const css = ".p{outline: 1px solid rgb(1 2 3)}";'), ['literal-color', 'literal-color']);
assert.deepEqual(rules('const css = ".p{background:rgb(var(--surface, 0 0 0) / 1);color:var(--text, #123456);background-image:url(#abc)}"; const selector = "#abc"; const passed = "bg-surface";'), []);

const markup = JSON.stringify('<section class="panel"><div class="header"><label>Name</label><input type="text"></div><button type="submit">Continue</button></section>');
const one = scan(file, 'const template = ' + markup).templates;
const two = scan('dist/components/other.js', 'const template = ' + markup).templates;
assert.deepEqual(duplicateFindings(one.concat(one)), []);
assert.equal(duplicateFindings(one.concat(two)).length, 2);
assert.equal(scan(file, 'const template = "<button>OK</button>"').templates.length, 0);

assert.deepEqual(rules('matchMedia("(width >= 48rem)"); const css = "@media (min-width: 720px) {.p{display:grid}}"; if (window.innerWidth <= 800) hide();'), ['fixed-breakpoint', 'fixed-breakpoint', 'fixed-breakpoint']);
assert.deepEqual(rules('matchMedia("(prefers-reduced-motion: reduce)"); const css = "@container (min-width: 480px) {.p{display:grid}}"; if (width <= options.limit) hide();'), []);
assert.deepEqual(rules('node.style.zIndex = 1000; node.style.setProperty("z-index", "-1200"); const s = "<div style=\\"z-index:9999 !important\\">"; const c = "z-[5000]";'), Array(4).fill('large-z-index'));
assert.deepEqual(rules('node.style.zIndex = 999; node.style.setProperty("z-index", "var(--overlay-layer)"); const c = "z-50";'), []);

const [finding] = scan(file, 'node.style.zIndex = 1000').findings;
const approved = { ...finding, count: 1, reason: 'Existing integration relies on this layer.' };
const policy = { schemaVersion: 1, exceptions: [approved] };
assert.deepEqual(compare([finding], policy), { unexpected: [], stale: [] });
assert.equal(compare([finding, finding], policy).unexpected.length, 1);
assert.equal(compare([], policy).stale.length, 1);
assert.throws(() => compare([finding], { ...policy, exceptions: [approved, approved] }), /Repeated/);
assert.throws(() => compare([finding], { ...policy, exceptions: [{ ...approved, reason: '' }] }), /Invalid/);

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'jquan-e2-'));
const write = (file, value) => fs.writeFileSync(path.join(root, file), typeof value === 'string' ? value : JSON.stringify(value));
try {
    fs.mkdirSync(path.join(root, 'config'));
    fs.mkdirSync(path.join(root, 'dist/components'), { recursive: true });
    write('dist/components/components.manifest.json', { schemaVersion: 1, components: ['dom.js', 'example.js'] });
    write('dist/components/dom.js', 'const domApi = { query() {} };');
    write('config/dom-boundary.json', { schemaVersion: 1, publicApi: ['query'], components: {
        dom: { reason: 'Native DOM implementation.', maximum: {} },
        example: { reason: 'One legacy fallback retained.', maximum: { querySelector: 1 } }
    } });
    write(file, 'root.querySelector(".a"); root.querySelectorAll(".b"); window.document.querySelector(".old");');
    assert.doesNotThrow(() => dom.validate(root));
    fs.appendFileSync(path.join(root, file), 'document["querySelector"](".new");');
    assert.throws(() => dom.validate(root), /example\.querySelector: native document calls grew to 2/);
} finally {
    for (const file of ['config/dom-boundary.json', 'dist/components/components.manifest.json', 'dist/components/dom.js', 'dist/components/example.js']) {
        const target = path.join(root, file);
        if (fs.existsSync(target)) fs.unlinkSync(target);
    }
    for (const folder of ['dist/components', 'dist', 'config', '.']) {
        const target = path.join(root, folder);
        if (fs.existsSync(target)) fs.rmdirSync(target);
    }
}

console.log('[JquanUI] anti-pattern fixtures ok (6 rules, native/scoped cases, exception growth and expiry)');
