'use strict';

const path = require('node:path');
const { spawn } = require('node:child_process');

const root = path.resolve(__dirname, '..');
// Group boundaries preserve the order of the full check, including the router
// lifecycle check between the resolver's remaining and default batches.
const groups = {
    "component-lifecycle": [
        ["scripts/check-component-import-browser.cjs"],
        ["scripts/check-asset-folder-tree-browser.cjs"],
        ["scripts/check-quick-action-launcher-browser.cjs"],
        ["scripts/check-notification-center-browser.cjs"],
        ["scripts/check-copy-lifecycle-browser.cjs"],
        ["scripts/check-pagination-lifecycle-browser.cjs"],
        ["scripts/check-pagination-lifecycle-browser.cjs", "--interaction"],
        ["scripts/check-tag-input-form-browser.cjs"],
        ["scripts/check-tag-input-chips-browser.cjs"],
        ["scripts/check-tag-input-theme-labels-browser.cjs"],
        ["scripts/check-tag-input-native-state-browser.cjs"],
        ["scripts/check-tag-input-keyboard-browser.cjs"],
        ["scripts/check-tag-input-lifecycle-browser.cjs"],
        ["scripts/check-number-input-lifecycle-browser.cjs"],
        ["scripts/check-tree-lifecycle-browser.cjs"],
        ["scripts/check-accordion-lifecycle-browser.cjs"],
        ["scripts/check-dropdown-lifecycle-browser.cjs"],
        ["scripts/check-select-browser.cjs"],
        ["scripts/check-tooltip-lifecycle-browser.cjs"],
        ["scripts/check-date-time-bounds-browser.cjs"],
        ["scripts/check-date-locale-browser.cjs"],
        ["scripts/check-date-keyboard-browser.cjs"],
        ["scripts/check-date-validation-browser.cjs"],
        ["scripts/check-md-resources-browser.cjs"],
        ["scripts/check-modal-submit-browser.cjs"],
        ["scripts/check-crud-lifecycle-browser.cjs"],
        ["scripts/check-table-lifecycle-browser.cjs"],
        ["scripts/check-upload-lifecycle-browser.cjs"],
        ["scripts/check-boolean-options-browser.cjs"],
        ["scripts/check-md-viewer-lifecycle-browser.cjs"],
        ["scripts/check-template-fragment-browser.cjs"],
        ["scripts/check-carousel-video-browser.cjs"],
        ["scripts/check-core-distribution.cjs", "--probe", "--probe-script", "scripts/component-motion-probe.js"],
        ["scripts/check-core-distribution.cjs", "--probe", "--probe-script", "scripts/carousel-gesture-probe.js"],
        ["scripts/check-video-bg.cjs"],
        ["scripts/check-file-preview.cjs"],
        ["scripts/check-date-time-picker-lifecycle-browser.cjs"]
    ],
    "dom-resolver": [
        ["scripts/check-dom-resolver-browser.cjs", "--batch", "remaining"],
        ["scripts/check-router-lifecycle-browser.cjs"],
        ["scripts/check-dom-resolver-browser.cjs"],
        ["scripts/check-dom-resolver-browser.cjs", "--batch", "workflow"],
        ["scripts/check-dom-resolver-browser.cjs", "--batch", "content"],
        ["scripts/check-dom-resolver-browser.cjs", "--batch", "selection"],
        ["scripts/check-dom-resolver-browser.cjs", "--batch", "output"],
        ["scripts/check-dom-resolver-browser.cjs", "--batch", "input"],
        ["scripts/check-dom-resolver-browser.cjs", "--batch", "controls"],
        ["scripts/check-dom-resolver-browser.cjs", "--batch", "shell"]
    ],
    "contracts": [
        ["scripts/check-review-source.cjs"],
        ["scripts/check-dom-boundary.cjs"],
        ["scripts/check-dom-boundary-contract.cjs"],
        ["scripts/check-component-deps.cjs"],
        ["scripts/check-component-deps-contract.cjs"],
        ["scripts/check-component-reuse.cjs"],
        ["scripts/check-component-reuse-contract.cjs"],
        ["scripts/check-anti-patterns.cjs"],
        ["scripts/check-anti-patterns-contract.cjs"],
        ["scripts/check-style-stack.cjs"],
        ["scripts/check-style-stack-contract.cjs"],
        ["scripts/check-version.cjs"],
        ["scripts/check-fonts.cjs"],
        ["scripts/check-css-475.cjs"],
        ["scripts/check-core-distribution.cjs", "--probe", "--probe-script", "scripts/css-475-probe.js"],
        ["scripts/check-version-contract.cjs"],
        ["scripts/check-core-distribution.cjs"],
        ["scripts/check-package.cjs"],
        ["scripts/check-size.cjs"],
        ["scripts/check-manifest.cjs"],
        ["scripts/check-packlist.cjs"],
        ["scripts/check-ssr-api.cjs"],
        ["scripts/check-doctor.cjs"],
        ["scripts/check-baseline-output.cjs"],
        ["scripts/check-migrate.cjs"],
        ["scripts/check-vite-plugin.cjs"],
        ["scripts/check-postcss-plugin.cjs"],
        ["scripts/check-data-layer.cjs"],
        ["scripts/check-iframe-bridge.cjs"],
        ["scripts/check-favicon.cjs"],
        ["scripts/check-scaffold.cjs"],
        ["scripts/check-documentation.cjs"],
        ["scripts/check-component-documentation.cjs"],
        ["scripts/check-component-contract.cjs"],
        ["scripts/check-md-blocks.cjs"],
        ["scripts/check-delivery.cjs"],
        ["scripts/build-component-import.cjs", "--check"],
        ["scripts/check-component-import.cjs"],
        ["scripts/build-load-plan.cjs", "--check"],
        ["scripts/check-load-plan.mjs"],
        ["scripts/build-core.cjs", "--check"],
        ["scripts/build-component-bundles.cjs", "--check"]
    ],
    "runtime": [
        ["scripts/check-template-component.cjs"],
        ["scripts/check-template-runtime.cjs"],
        ["scripts/check-template-build.cjs"],
        ["scripts/check-template-performance.cjs"],
        ["scripts/check-visual-fixtures.cjs"],
        ["scripts/check-duplicate-mappings.cjs"],
        ["scripts/check-core-regressions.cjs"],
        ["scripts/check-core-config-tokens.cjs"],
        ["scripts/check-semantic-theme-browser.cjs"],
        ["scripts/check-core-distribution.cjs", "--probe", "--probe-script", "scripts/theme-notification-probe.js"],
        ["scripts/check-core-distribution.cjs", "--probe", "--probe-script", "scripts/notification-motion-probe.js"],
        ["scripts/check-property-registration.cjs"],
        ["scripts/check-feature-fallbacks-browser.cjs"],
        ["scripts/check-core-distribution.cjs", "--probe", "--probe-script", "scripts/prose-typography-probe.js"],
        ["scripts/check-core-distribution.cjs", "--probe", "--probe-script", "scripts/material-tokens-probe.js"],
        ["scripts/check-core-distribution.cjs", "--probe", "--probe-script", "scripts/schema-form-controls-probe.js"],
        ["scripts/check-core-distribution.cjs", "--probe", "--probe-script", "scripts/browser-capabilities-probe.js"],
        ["scripts/check-core-distribution.cjs", "--probe", "--probe-script", "scripts/discrete-transition-probe.js"],
        ["scripts/check-core-compile-contract.cjs"],
        ["scripts/check-core-class-diagnostics.cjs"],
        ["scripts/check-types-surface.cjs"]
    ],
    "syntax": [
        ["--check", "scripts/benchmark-core.cjs"],
        ["--check", "scripts/check-baseline-output.cjs"],
        ["--check", "scripts/check-package.cjs"],
        ["--check", "scripts/check-size.cjs"],
        ["--check", "scripts/check-manifest.cjs"],
        ["--check", "scripts/check-packlist.cjs"],
        ["--check", "scripts/check-ssr-api.cjs"],
        ["--check", "scripts/check-doctor.cjs"],
        ["--check", "scripts/check-migrate.cjs"],
        ["--check", "scripts/check-vite-plugin.cjs"],
        ["--check", "scripts/check-postcss-plugin.cjs"],
        ["--check", "scripts/build-component-bundles.cjs"],
        ["--check", "scripts/check-iframe-bridge.cjs"],
        ["--check", "scripts/check-favicon.cjs"],
        ["--check", "scripts/check-template-component.cjs"],
        ["--check", "scripts/check-template-runtime.cjs"],
        ["--check", "scripts/check-template-build.cjs"],
        ["--check", "scripts/check-template-performance.cjs"],
        ["--check", "scripts/check-visual-fixtures.cjs"],
        ["--check", "scripts/check-duplicate-mappings.cjs"],
        ["--check", "scripts/check-core-regressions.cjs"],
        ["--check", "scripts/check-types-surface.cjs"],
        ["--check", "scripts/update-manifest.cjs"],
        ["--check", "scripts/update-release-summary.cjs"],
        ["--check", "scripts/smoke-pack.cjs"],
        ["--check", "scripts/split-component-docs.cjs"],
        ["--check", "scripts/normalize-component-doc-modules.cjs"],
        ["--check", "scripts/check-component-documentation.cjs"],
        ["--check", "scripts/check-component-docs-browser.cjs"],
        ["--check", "scripts/migrate-component-doc-controller.cjs"],
        ["--check", "dist/cli/jquan-extract.cjs"],
        ["--check", "dist/cli/jquan-vite-plugin.cjs"],
        ["--check", "dist/cli/jquan-postcss-plugin.cjs"],
        ["--check", "dist/cli/jquan-wxss.cjs"],
        ["--check", "dist/cli/jquan-tokens.cjs"],
        ["--check", "dist/cli/jquan-migrate.cjs"],
        ["--check", "dist/index.cjs"],
        ["--check", "dist/index.mjs"],
        ["--check", "dist/cli/jquan-extract.mjs"],
        ["--check", "dist/cli/jquan-vite-plugin.mjs"],
        ["--check", "dist/cli/jquan-postcss-plugin.mjs"],
        ["--check", "dist/cli/jquan-tokens.mjs"],
        ["--check", "dist/cli/jquan-migrate.mjs"]
    ]
};

function plan(args) {
    const names = Object.keys(groups);
    const modes = [...names, 'quick', 'browser'];
    const seen = new Set();
    let only, list = false, jobs = 1, shard = [1, 1], retry = false;
    let positional;
    for (let index = 0; index < args.length; index++) {
        const arg = args[index];
        if (seen.has(arg)) throw new Error('Repeated option: ' + arg);
        seen.add(arg);
        if (arg === '--list') list = true;
        else if (arg === '--retry-browser') retry = true;
        else if (arg === '--only') {
            only = args[++index];
            if (!modes.includes(only)) throw new Error('Unknown check selection: ' + only);
        } else if (arg === '--jobs') {
            const value = args[++index];
            if (!/^[1-9]\d*$/.test(value ?? '') || Number(value) > 32) throw new Error('--jobs expects 1 through 32');
            jobs = Number(value);
        } else if (arg === '--shard') {
            const match = /^([1-9]\d*)\/([1-9]\d*)$/.exec(args[++index] ?? '');
            if (!match || Number(match[1]) > Number(match[2]) || Number(match[2]) > 128) {
                throw new Error('--shard expects INDEX/TOTAL (1 <= INDEX <= TOTAL <= 128)');
            }
            shard = match.slice(1).map(Number);
        } else if (names.includes(arg) && !positional) positional = arg;
        else throw new Error('Unknown argument: ' + arg);
    }
    if (positional && only) throw new Error('Use one group or --only');
    const selection = only || positional;
    const entries = Object.entries(groups).flatMap(([group, commands]) =>
        commands.map(command => ({ group, command, browser: /-browser\.cjs$/.test(command[0])
            || ['scripts/check-core-distribution.cjs', 'scripts/check-property-registration.cjs', 'scripts/check-scaffold.cjs', 'scripts/check-core-config-tokens.cjs',
                'scripts/check-core-compile-contract.cjs', 'scripts/check-core-class-diagnostics.cjs'].includes(command[0]) })));
    const quick = new Set([
        'scripts/check-version.cjs', 'scripts/check-fonts.cjs', 'scripts/check-css-475.cjs',
        'scripts/check-types-surface.cjs', 'scripts/check-manifest.cjs', 'scripts/check-documentation.cjs',
        'scripts/check-component-documentation.cjs', 'scripts/check-component-contract.cjs', 'scripts/check-md-blocks.cjs', 'scripts/check-baseline-output.cjs',
        'scripts/check-anti-patterns.cjs', 'scripts/check-anti-patterns-contract.cjs',
        'scripts/check-component-reuse.cjs', 'scripts/check-component-reuse-contract.cjs'
    ]);
    const selected = entries.filter(entry => !selection || (selection === 'browser' ? entry.browser
        : selection === 'quick' ? quick.has(entry.command[0]) : selection === entry.group));
    if (jobs > 1 && selection !== 'quick' && selection !== 'syntax') {
        throw new Error('--jobs > 1 is available for quick and syntax. Use --shard across isolated workspaces for other checks.');
    }
    const [index, total] = shard;
    return { list, jobs, retry, entries: selected.filter((_, offset) => offset % total === index - 1) };
}

function run(entry) {
    return new Promise(resolve => {
        const child = spawn(process.execPath, entry.command, { cwd: root, stdio: 'inherit', windowsHide: true });
        child.once('error', error => { console.error(error.message); resolve(1); });
        child.once('exit', (status, signal) => {
            if (signal) console.error('Stopped by ' + signal);
            resolve(status ?? 1);
        });
    });
}

async function main(args) {
    let options;
    try {
        options = plan(args);
    } catch (error) {
        console.error(error.message);
        console.error('Usage: npm run check -- [--list] [group | --only GROUP|quick|browser] [--shard INDEX/TOTAL] [--jobs N] [--retry-browser]');
        console.error('Groups: ' + Object.keys(groups).join(', '));
        return 2;
    }

    const { entries, list, retry, jobs } = options;
    let cursor = 0, failure = 0, lastGroup;
    const counts = new Map();
    for (const { group } of entries) counts.set(group, (counts.get(group) ?? 0) + 1);

    async function worker() {
        while (!failure && cursor < entries.length) {
            const entry = entries[cursor++];
            if (lastGroup !== entry.group) {
                lastGroup = entry.group;
                console.log('[check] ' + entry.group + ' (' + counts.get(entry.group) + ')');
            }
            const command = 'node ' + entry.command.join(' ');
            console.log(command);
            if (list) continue;
            let status = await run(entry);
            if (status && retry && entry.browser) {
                console.warn('[check] retry once after exit ' + status + ': ' + command);
                status = await run(entry);
            }
            if (status && !failure) failure = status;
        }
    }

    await Promise.all(Array.from({ length: jobs }, worker));
    return failure;
}

main(process.argv.slice(2)).then(status => { process.exitCode = status; }).catch(error => {
    console.error(error);
    process.exitCode = 1;
});
