'use strict';

const path = require('node:path');
const { spawnSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
// Group boundaries preserve the order of the full check, including the router
// lifecycle check between the resolver's remaining and default batches.
const groups = {
    "component-lifecycle": [
        ["scripts/check-approval-flow-browser.cjs"],
        ["scripts/check-comment-thread-browser.cjs"],
        ["scripts/check-navigation-builder-browser.cjs"],
        ["scripts/check-dashboard-stats-browser.cjs"],
        ["scripts/check-audit-timeline-browser.cjs"],
        ["scripts/check-asset-folder-tree-browser.cjs"],
        ["scripts/check-review-queue-panel-browser.cjs"],
        ["scripts/check-recent-activity-feed-browser.cjs"],
        ["scripts/check-quick-action-launcher-browser.cjs"],
        ["scripts/check-role-member-assigner-browser.cjs"],
        ["scripts/check-task-inbox-browser.cjs"],
        ["scripts/check-notification-center-browser.cjs"],
        ["scripts/check-filter-preset-bar-browser.cjs"],
        ["scripts/check-workspace-switcher-browser.cjs"],
        ["scripts/check-copy-lifecycle-browser.cjs"],
        ["scripts/check-site-locale-switcher-browser.cjs"],
        ["scripts/check-pagination-lifecycle-browser.cjs"],
        ["scripts/check-pagination-lifecycle-browser.cjs", "--interaction"],
        ["scripts/check-tag-input-form-browser.cjs"],
        ["scripts/check-tag-input-chips-browser.cjs"],
        ["scripts/check-tag-input-theme-labels-browser.cjs"],
        ["scripts/check-tag-input-native-state-browser.cjs"],
        ["scripts/check-tag-input-keyboard-browser.cjs"],
        ["scripts/check-tag-input-lifecycle-browser.cjs"],
        ["scripts/check-number-input-lifecycle-browser.cjs"],
        ["scripts/check-app-shell-lifecycle-browser.cjs"],
        ["scripts/check-tree-lifecycle-browser.cjs"],
        ["scripts/check-accordion-lifecycle-browser.cjs"],
        ["scripts/check-dropdown-lifecycle-browser.cjs"],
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
        ["scripts/check-md-viewer-lifecycle-browser.cjs"],
        ["scripts/check-date-time-picker-lifecycle-browser.cjs"]
    ],
    "dom-resolver": [
        ["scripts/check-dom-resolver-browser.cjs", "--batch", "remaining"],
        ["scripts/check-router-lifecycle-browser.cjs"],
        ["scripts/check-dom-resolver-browser.cjs"],
        ["scripts/check-dom-resolver-browser.cjs", "--batch", "workflow"],
        ["scripts/check-dom-resolver-browser.cjs", "--batch", "content"],
        ["scripts/check-dom-resolver-browser.cjs", "--batch", "collaboration"],
        ["scripts/check-dom-resolver-browser.cjs", "--batch", "admin"],
        ["scripts/check-dom-resolver-browser.cjs", "--batch", "selection"],
        ["scripts/check-dom-resolver-browser.cjs", "--batch", "output"],
        ["scripts/check-dom-resolver-browser.cjs", "--batch", "input"],
        ["scripts/check-dom-resolver-browser.cjs", "--batch", "controls"],
        ["scripts/check-dom-resolver-browser.cjs", "--batch", "shell"]
    ],
    "contracts": [
        ["scripts/check-dom-boundary.cjs"],
        ["scripts/check-dom-boundary-contract.cjs"],
        ["scripts/check-component-deps.cjs"],
        ["scripts/check-component-deps-contract.cjs"],
        ["scripts/check-style-stack.cjs"],
        ["scripts/check-style-stack-contract.cjs"],
        ["scripts/check-version.cjs"],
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

function main(args) {
    const list = args[0] === '--list';
    const selected = list ? args.slice(1) : args;
    const names = Object.keys(groups);
    if (selected.length > 1 || (selected.length === 1 && !Object.hasOwn(groups, selected[0]))) {
        console.error('Usage: npm run check -- [--list] [group]');
        console.error('Groups: ' + names.join(', '));
        return 2;
    }

    for (const name of selected.length ? selected : names) {
        const commands = groups[name];
        console.log('[check] ' + name + ' (' + commands.length + ')');
        for (const command of commands) {
            console.log('node ' + command.join(' '));
            if (list) continue;
            const result = spawnSync(process.execPath, command, { cwd: root, stdio: 'inherit' });
            if (result.error || result.signal) console.error(result.error?.message || 'Stopped by ' + result.signal);
            if (result.status !== 0) return result.status ?? 1;
        }
    }
    return 0;
}

process.exitCode = main(process.argv.slice(2));
