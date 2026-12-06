'use strict';

const path = require('node:path');
const assert = require('node:assert/strict');
const scaffold = require('../packages/jquan-gen/scaffold-component.cjs');

module.exports = scaffold;

if (require.main === module) {
    try {
        const [name, ...flags] = process.argv.slice(2);
        assert(name && new Set(flags).size === flags.length && flags.every(flag => flag === '--write' || flag === '--ui'),
            'Usage: node scripts/scaffold-component.cjs NAME [--ui] [--write]');
        const write = flags.includes('--write');
        const files = scaffold(path.resolve(__dirname, '..'), name, write, flags.includes('--ui') ? 'ui' : 'service');
        console.log((write ? 'Created and registered:\n' : 'Preview:\n') + files.join('\n'));
    } catch (error) {
        console.error(error.message);
        process.exitCode = 2;
    }
}
