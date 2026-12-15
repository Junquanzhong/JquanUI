#!/usr/bin/env node
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { extractFromSource } = require('../dist/index.cjs');

function main() {
    const docs = fs.readFileSync(path.join(__dirname, '../content/modern-css.js'), 'utf8');
    const demo = docs.match(/<(?:button|div) id="modern-anchor-(?:trigger|panel)"[^>]*>/g);
    assert.equal(demo?.length, 2, 'Expected the documented anchor demo');
    const { utilityCss, report } = extractFromSource(demo.join('\n') +
        '<div class="supports-container-queries:grid supports-light-dark:block supports-[display:grid]:grid"></div>');
    assert.equal(report.unresolvedClassCount, 0, JSON.stringify(report.unresolvedClasses));
    assert.equal(report.failedRuleCount, 0, JSON.stringify(report.failedRules));
    const fallback = utilityCss.indexOf('.relative { position: relative; }');
    const enhanced = utilityCss.indexOf('@supports (anchor-name: --jq-probe) and (position-area: top) { .supports-anchor-position\\:fixed { position: fixed; } }');
    assert(fallback >= 0 && enhanced > fallback, 'The enhanced position should follow the fallback');
    assert(utilityCss.includes('@supports (container-type: inline-size) { .supports-container-queries\\:grid'));
    assert(utilityCss.includes('@supports (color: light-dark(white, black)) { .supports-light-dark\\:block'));
    assert(utilityCss.includes('@supports (display:grid)'));
    console.log('[JquanUI] extraction: three named conditions, arbitrary condition and anchor fallback order ok');

    const browser = spawnSync(process.execPath, [
        path.join(__dirname, 'check-core-distribution.cjs'), '--probe', '--probe-script',
        path.join(__dirname, 'feature-fallback-probe.js')
    ], { stdio: 'inherit', windowsHide: true });
    if (browser.error) throw browser.error;
    assert.equal(browser.status, 0, 'Browser feature fallback probe failed');
    console.log('[JquanUI] anchor position: native fixed and simulated false @supports relative fallback ok');
}

main();
