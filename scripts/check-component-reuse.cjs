#!/usr/bin/env node
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { tokenizer } = require('acorn');
const { analyze } = require('./lib/component-deps.cjs');

const policyFile = 'config/component-reuse.json';
const reportFile = 'docs/component-reuse.md';
const read = (root, file) => fs.readFileSync(path.join(root, file), 'utf8');
const safeLabel = value => typeof value === 'string' && value.trim() && !/[|\r\n]/.test(value);

function tokens(source) {
    return Array.from(tokenizer(source, { ecmaVersion: 'latest', locations: true }), token => ({
        value: JSON.stringify([token.type.label, token.value]),
        line: token.loc.start.line
    }));
}

function evidenceLines(source, evidence) {
    const witness = tokens(evidence).map(token => token.value);
    assert(witness.length >= 4, 'Expected a source fragment with at least four tokens: ' + evidence);
    return source.flatMap((token, index) => token.value === witness[0] &&
        witness.every((value, offset) => value === source[index + offset]?.value) ? [token.line] : []);
}

function audit(root, config) {
    assert.equal(config.schemaVersion, 1, 'Unsupported component reuse registry');
    assert.equal(config.targetPercent, 80, 'Expected the E3 target of 80%');
    assert(Array.isArray(config.consumers) && config.consumers.length && new Set(config.consumers).size === config.consumers.length,
        'Expected distinct audited consumers');
    assert(Array.isArray(config.slots), 'Expected an array of control roles');
    const components = new Map(analyze(root).nodes.map(node => [node.name, node]));
    const scope = new Map(config.consumers.map(consumer => {
        assert(components.has(consumer), 'Unknown audited component: ' + consumer);
        return [consumer, tokens(read(root, 'dist/components/' + components.get(consumer).file))];
    }));
    const seen = new Set();
    const rows = config.slots.map(slot => {
        const { consumer, status, provider, label, reason, evidence } = slot;
        const key = consumer + '/' + slot.slot;
        assert(scope.has(consumer), 'Unknown or out-of-scope consumer: ' + consumer);
        assert(typeof slot.slot === 'string' && /^[a-z][a-z0-9-]+$/.test(slot.slot), 'Invalid control role: ' + slot.slot);
        assert(!seen.has(key), 'Duplicate control role: ' + key);
        seen.add(key);
        assert(safeLabel(label) && safeLabel(reason), key + ': add a label and rationale');
        assert(['reused', 'candidate', 'native'].includes(status), key + ': invalid status');
        assert(status === 'native' ? provider === undefined : components.has(provider) && provider !== consumer,
            key + ': invalid provider for status ' + status);
        assert(Array.isArray(evidence) && evidence.length && new Set(evidence).size === evidence.length &&
            evidence.every(text => typeof text === 'string'), key + ': expected distinct code fragments');
        const node = components.get(consumer);
        const sourceLines = evidence.flatMap(fragment => {
            const lines = evidenceLines(scope.get(consumer), fragment);
            assert(lines.length, key + ': evidence missing: ' + fragment);
            return lines;
        });
        let edge = null;
        if (status === 'reused') {
            const api = provider + 'Api';
            assert(node.references.some(ref => ref.target === provider && ref.key === api),
                key + ': missing static provider API reference');
            edge = node.load.includes(provider) ? 'load' : node.optional.includes(provider) ? 'optional' : null;
            assert(edge, key + ': provider must have a direct dependency edge');
            assert(evidence.some(fragment => tokens(fragment).some(token => token.value === JSON.stringify(['name', api]))),
                key + ': evidence must identify the provider API');
            assert(evidence.some(fragment => /\.(mount|open)\s*\(/.test(fragment)),
                key + ': evidence must include mounting or opening the component');
        }
        return { ...slot, edge, file: node.file, lines: [...new Set(sourceLines)].sort((a, b) => a - b) };
    });
    for (const consumer of scope.keys()) assert(rows.some(row => row.consumer === consumer), consumer + ': missing audited roles');

    const reused = rows.filter(row => row.status === 'reused').length;
    const candidates = rows.filter(row => row.status === 'candidate').length;
    const native = rows.length - reused - candidates;
    const eligible = reused + candidates;
    assert(eligible > 0, 'Expected at least one eligible role');
    const meetsTarget = reused * 100 >= config.targetPercent * eligible;
    return { consumers: config.consumers, rows, reused, candidates, native, eligible, meetsTarget, target: config.targetPercent };
}

function markdown(model) {
    const percent = (100 * model.reused / model.eligible).toFixed(1);
    const labels = { reused: '已复用', candidate: '待复用', native: '原生控件' };
    return [
        '# 组件复用登记（生成）',
        '',
        '运行 node scripts/check-component-reuse.cjs --write 更新。',
        '',
        '已复用 **' + model.reused + '/' + model.eligible + '（' + percent + '%）**。目标为 ' +
            model.target + '%，当前' + (model.meetsTarget ? '已达到。' : '尚未达到。') + ' 另登记 ' + model.native + ' 项原生控件。',
        '',
        '审计范围为 ' + model.consumers.join('、') +
            '。每项按消费者与控件职责计一次。已复用和待复用纳入分母。原生输入与简单选择单独记录理由。',
        '',
        '| 消费者 | 控件职责 | 状态 | 提供方 | 源码证据 | 说明 |',
        '| --- | --- | --- | --- | --- | --- |',
        ...model.rows.map(row => '| ' + row.consumer + ' | ' + row.label + ' | ' + labels[row.status] + ' | ' +
            (row.provider ? row.provider + (row.edge ? ' (' + row.edge + ')' : '') : '—') + ' | ' +
            row.lines.map(line => '[' + line + '](../dist/components/' + row.file + '#L' + line + ')').join('、') + ' | ' + row.reason + ' |'),
        '',
        '口径与检查方式见[组件依赖契约](architecture/component-dependencies.md#component-reuse)。',
        ''
    ].join('\n');
}

function main() {
    const args = process.argv.slice(2);
    assert(args.length <= 1 && args.every(arg => arg === '--write' || arg === '--target'),
        'Usage: node scripts/check-component-reuse.cjs [--write | --target]');
    const root = path.resolve(__dirname, '..');
    const model = audit(root, JSON.parse(read(root, policyFile)));
    const output = markdown(model);
    if (args[0] === '--write') fs.writeFileSync(path.join(root, reportFile), output);
    else assert.equal(read(root, reportFile), output, reportFile + ': stale, rerun with --write');

    console.log('[JquanUI] component reuse ' + (args[0] === '--write' ? 'generated' : 'verified') + ' (' +
        model.consumers.length + ' audited, ' + model.reused + '/' + model.eligible + ' reused, ' +
        model.native + ' native, target ' + (model.meetsTarget ? 'met' : 'not met') + ': ' + model.target + '%)');
    if (args[0] === '--target' && !model.meetsTarget) process.exitCode = 1;
}

module.exports = { audit, evidenceLines, markdown, tokens };
if (require.main === module) {
    try {
        main();
    } catch (error) {
        console.error('[JquanUI] component reuse failed: ' + error.message);
        process.exitCode = 1;
    }
}
