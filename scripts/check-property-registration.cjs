'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const cli = path.join(root, 'dist/cli/jquan-tokens.cjs');
const { exportProperties, exportTokens, importTokens } = require(cli);

async function main() {
    const theme = { extend: {
        colors: { accent: '#3070a0', palette: { DEFAULT: '#222', 500: '#333' } },
        borderRadius: { card: '8px' },
        spacing: { card: '12px' },
        fontSize: { label: ['16px', { lineHeight: '24px' }] }
    } };
    const config = { theme };
    const css = exportProperties(config);
    const cjs = await import('../dist/cli/jquan-tokens.mjs');
    assert.equal(cjs.exportProperties(config), css);
    assert.equal((css.match(/@property /g) || []).length, 6);
    assert(css.includes('--jq-token-color-palette-500'));
    assert(css.includes('  --jq-token-font-size-label: 16px;'));
    assert.deepEqual(importTokens(exportTokens({ theme: { extend: { spacing: theme.extend.spacing } } })), {
        theme: { extend: { spacing: theme.extend.spacing } }
    });
    assert.throws(() => exportProperties({ theme: { colors: { 'bad name': '#333' } } }), /Invalid color token name/);
    assert.throws(() => exportProperties({ theme: { colors: { a: { 500: '#333' }, 'a-500': '#444' } } }), /Duplicate property/);
    const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'jquan-property-'));
    const input = path.join(folder, 'config.json');
    const output = path.join(folder, 'tokens.css');
    const probe = path.join(folder, 'probe.js');
    try {
        const runCli = () => spawnSync(process.execPath, [cli, 'properties', '--input', input, '--output', output], { encoding: 'utf8' });
        fs.writeFileSync(input, JSON.stringify({ theme: { spacing: { card: '1rem' } } }));
        const bad = runCli();
        assert.equal(bad.status, 1);
        assert.match(bad.stderr, /expected px length or 0/);
        assert(!fs.existsSync(output));
        fs.writeFileSync(input, JSON.stringify(config));
        const good = runCli();
        assert.equal(good.status, 0, good.stderr);
        assert.equal(fs.readFileSync(output, 'utf8'), css);

        const browserProbe = async css => {
            const assert = (ok, message) => { if (!ok) throw new Error(message); };
            const mount = content => {
                const style = document.createElement('style');
                style.textContent = content;
                document.head.append(style);
                return style;
            };
            const parent = document.createElement('div');
            const child = document.createElement('div');
            parent.append(child);
            document.body.append(parent);
            child.className = 'bg-[var(--jq-token-color-accent,#3070a0)] p-[var(--jq-token-spacing-card,12px)]';
            child.style.borderRadius = 'var(--jq-token-radius-card, 8px)';
            child.style.fontSize = 'var(--jq-token-font-size-label, 16px)';
            await JquanUI.compile(child.className, { sync: true });
            const computed = () => getComputedStyle(child);
            const assertDefaults = () => {
                const style = computed();
                assert(style.backgroundColor === 'rgb(48, 112, 160)', 'color did not resolve');
                assert(style.paddingTop === '12px' && style.borderTopLeftRadius === '8px' && style.fontSize === '16px', 'dimension tokens did not resolve');
            };
            const registered = mount(css);
            assert([...registered.sheet.cssRules].filter(rule => rule.constructor.name === 'CSSPropertyRule').length === 6, 'registration parsing');
            assertDefaults();
            parent.style.setProperty('--jq-token-spacing-card', '24px');
            assert(computed().paddingTop === '24px', 'registered length must inherit');
            child.style.setProperty('--jq-token-spacing-card', 'red');
            assert(computed().paddingTop === '24px', 'invalid length must fall back to inherited value');
            child.style.removeProperty('--jq-token-spacing-card');
            parent.style.removeProperty('--jq-token-spacing-card');
            const animations = child.animate([
                { '--jq-token-spacing-card': '12px' },
                { '--jq-token-spacing-card': '28px' }
            ], 1000);
            animations.pause();
            animations.currentTime = 500;
            assert(computed().paddingTop === '20px', 'typed length must interpolate at 50%');
            animations.cancel();
            registered.sheet.deleteRule(registered.sheet.cssRules.length - 1);
            assertDefaults();
            registered.remove();
            const fallback = mount(css.slice(css.indexOf(':root')));
            assert([...fallback.sheet.cssRules].length === 1, 'fallback stylesheet should only have root variables');
            assertDefaults();
            parent.style.setProperty('--jq-token-spacing-card', '20px');
            assert(computed().paddingTop === '20px', 'unregistered fallback variable must inherit');
            return true;
        };
        fs.writeFileSync(probe, '(' + browserProbe.toString() + ')(' + JSON.stringify(css) + ')');
        const browser = spawnSync(process.execPath, [path.join(root, 'scripts/check-core-distribution.cjs'), '--probe', '--probe-script', probe], {
            cwd: root, encoding: 'utf8', windowsHide: true
        });
        process.stdout.write(browser.stdout || '');
        assert.equal(browser.status, 0, browser.stderr || browser.error);
        console.log('[JquanUI] typed properties ok (CLI, CJS/ESM, type validation, inherited values, initial values, interpolation, unregistered fallback)');
    } finally {
        for (const file of [input, output, probe]) if (fs.existsSync(file)) fs.unlinkSync(file);
        fs.rmdirSync(folder);
    }
}
main().catch(error => { console.error(error); process.exitCode = 1; });

