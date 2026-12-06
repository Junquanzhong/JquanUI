#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const scaffold = require('./scaffold-component.cjs');
const { version } = require('./package.json');

const usage = 'Usage: jquan-gen component NAME [--ui] [--write]';
const help = `${usage}

Run from the root of a compatible JquanUI source checkout.
  NAME      Lower camel case component name
  --ui      Generate a UI component (default: service)
  --write   Write and register the files (default: preview)
  --version Print the generator package version
  --help    Print this help
`;

function isSourceRoot(root) {
    const sourceFiles = [
        'package.json', 'dist/components/components.manifest.json', 'dist/index.d.ts',
        'content/components/index.js', 'config/component-dependencies.json', 'config/dom-boundary.json',
        'scripts/build-component-import.cjs'
    ];
    return sourceFiles.every(file => fs.statSync(path.join(root, file), { throwIfNoEntry: false })?.isFile())
        && JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).name === 'jquanui';
}

function main(args, root) {
    const [command, name, ...flags] = args;
    if (!args.length
        || (args.length === 1 && (command === '--help' || command === '-h'))
        || (command === 'component' && name === '--help' && !flags.length)) {
        console.log(help.trimEnd());
        return;
    }
    if (args.length === 1 && (command === '--version' || command === '-v')) {
        console.log(version);
        return;
    }

    assert(command === 'component' && name && !name.startsWith('-')
        && new Set(flags).size === flags.length
        && flags.every(flag => flag === '--ui' || flag === '--write'), usage);
    assert(isSourceRoot(root), 'Run jquan-gen component from the root of a compatible JquanUI source checkout.');
    const write = flags.includes('--write');
    const files = scaffold(root, name, write, flags.includes('--ui') ? 'ui' : 'service');
    console.log((write ? 'Created and registered:\n' : 'Preview:\n') + files.join('\n'));
}

try {
    main(process.argv.slice(2), process.cwd());
} catch (error) {
    console.error(error.message);
    process.exitCode = 2;
}
