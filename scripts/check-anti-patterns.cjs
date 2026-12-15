#!/usr/bin/env node
'use strict';

const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { parse } = require('acorn');
const dom = require('./lib/dom-boundary.cjs');

const rules = new Set(['overlay-position', 'literal-color', 'duplicate-template', 'fixed-breakpoint', 'large-z-index']);
const largeLayer = value => /^-?\d+$/.test(String(value)) && Math.abs(Number(value)) >= 1000;
const cssColor = /(?<![-\w])(?:#[\da-f]{8}\b|#[\da-f]{6}\b|#[\da-f]{4}\b|#[\da-f]{3}\b|(?:rgba?|hsla?|hwb|oklch|oklab|lch|lab)\([^()]*\))/gi;
const colorProperty = /^(?:color|background(?:-color)?|(?:border|outline)(?:-[a-z]+)*|(?:box|text)-shadow|fill|stroke)$/i;

function member(node) {
    if (node?.type !== 'MemberExpression') return undefined;
    return node.computed ? node.property.value : node.property.name;
}

function valueOf(node) {
    if (node?.type === 'Literal') return node.value;
    if (node?.type === 'TemplateLiteral' && node.expressions.length === 0) return node.quasis[0].value.cooked;
    if (node?.type === 'UnaryExpression' && node.operator === '-' && typeof node.argument.value === 'number') return -node.argument.value;
}

function scan(file, source) {
    const findings = [];
    const templates = [];
    const add = (rule, line, detail) => findings.push({ rule, file, line, detail });
    const scanColor = (property, value, line) => {
        if (typeof value !== 'string') return;
        // A token's fallback and URLs such as SVG sources are handled by their owner.
        const outsideFallbacks = value.replace(/(?:var|url)\((?:[^()]|\([^()]*\))*\)/gi, '(dynamic)');
        for (const [color] of outsideFallbacks.matchAll(cssColor)) {
            add('literal-color', line, property + ': ' + color.toLowerCase().replace(/\s+/g, ' '));
        }
    };
    const checkBreakpoint = (text, line) => {
        if (typeof text !== 'string') return;
        const dimension = '(?:(?:min|max)-)?width';
        const length = '\\d+(?:\\.\\d+)?(?:px|rem|em)';
        const comparison = '\\s*(?::|[<>]=?|=)\\s*';
        const fixed = new RegExp('(?:\\b' + dimension + comparison + length + '|' + length + comparison + '\\bwidth)\\b', 'gi');
        for (const [query] of text.matchAll(fixed)) add('fixed-breakpoint', line, query.toLowerCase().replace(/\s+/g, ''));
    };

    function scanText(text, line) {
        if (typeof text !== 'string') return;
        const declarations = css => {
            for (const [, property, value] of css.matchAll(/(?:^|[;{])\s*([a-z-]+)\s*:\s*([^;{}"']+)/gi)) {
                const cssName = property.toLowerCase();
                if (colorProperty.test(cssName)) scanColor(cssName, value, line);
                const layer = value.replace(/\s*!important\s*$/i, '').trim();
                if (cssName === 'z-index' && largeLayer(layer)) add('large-z-index', line, 'z-index: ' + Number(layer));
            }
        };
        if (/<[a-z][^>]*>/i.test(text)) {
            for (const [, , css] of text.matchAll(/\bstyle\s*=\s*(["'])(.*?)\1/gis)) declarations(css);
        } else {
            declarations(text);
        }
        for (const [, condition] of text.matchAll(/@media\s+([^{]+)/gi)) checkBreakpoint(condition, line);
        for (const [, layer] of text.matchAll(/\bz-\[(-?\d+)\]/g)) {
            if (largeLayer(layer)) add('large-z-index', line, 'z-[' + Number(layer) + ']');
        }
        for (const [, property, color] of text.matchAll(/\b(bg|text|border|ring|fill|stroke)-\[(#[a-f0-9]{3,8})\]/gi)) {
            scanColor(property, color, line);
        }
    }

    function rememberTemplate(node, text) {
        const tags = text.match(/<(?:article|div|section|button|label|input|select|option|ul|li|span|p|table|tbody|tr|td)\b/gi) || [];
        const normalized = text.trim().replace(/>\s+</g, '><').replace(/\s+/g, ' ');
        if (tags.length >= 4 && normalized.length >= 120) {
            const signature = createHash('sha256').update(normalized).digest('hex').slice(0, 16);
            templates.push({ signature, file, line: node.loc.start.line });
        }
    }

    function walk(node, frame, parent) {
        if (!node || typeof node.type !== 'string') return;
        const line = node.loc.start.line;
        const isFunction = ['FunctionDeclaration', 'FunctionExpression', 'ArrowFunctionExpression'].includes(node.type);
        if (isFunction) {
            frame = {
                outer: frame, name: node.id?.name || parent?.id?.name || parent?.key?.name || '<anonymous>',
                firstParam: node.params[0]?.name, writesProperty: false, writers: new Set(), rect: false, axes: new Set()
            };
        }
        if (node.type === 'BinaryExpression' && ['<', '<=', '>', '>='].includes(node.operator)) {
            const viewport = value => value?.name === 'innerWidth' || member(value) === 'innerWidth' &&
                ['window', 'globalThis', 'global'].includes(value.object.name);
            const threshold = viewport(node.left) ? valueOf(node.right) : viewport(node.right) ? valueOf(node.left) : null;
            if (typeof threshold === 'number' && threshold > 0) add('fixed-breakpoint', line, 'innerWidth: ' + threshold);
        }
        if (node.type === 'CallExpression') {
            const method = member(node.callee);
            if (frame && method === 'getBoundingClientRect') frame.rect = true;
            const property = valueOf(node.arguments[0]);
            if (frame && node.callee.type === 'Identifier' && ['top', 'left'].includes(property)) {
                for (let scope = frame; scope; scope = scope.outer) {
                    if (scope.writers.has(node.callee.name)) {
                        frame.axes.add(property);
                        break;
                    }
                }
            }
            if (method === 'matchMedia' || node.callee.name === 'matchMedia') checkBreakpoint(valueOf(node.arguments[0]), line);
            if (method === 'setProperty' && member(node.callee.object) === 'style') {
                const value = valueOf(node.arguments[1]);
                if (frame?.firstParam && node.arguments[0]?.name === frame.firstParam) frame.writesProperty = true;
                if (frame && ['top', 'left'].includes(property)) frame.axes.add(property);
                if (property === 'z-index' && largeLayer(value)) add('large-z-index', line, 'z-index: ' + Number(value));
                if (colorProperty.test(property)) scanColor(property, value, line);
            }
        }
        if (node.type === 'AssignmentExpression' && member(node.left.object) === 'style') {
            const property = member(node.left);
            const value = valueOf(node.right);
            if (frame && ['top', 'left'].includes(property) && value !== '') frame.axes.add(property);
            if (property === 'zIndex' && largeLayer(value)) add('large-z-index', line, 'z-index: ' + Number(value));
            if (typeof property === 'string') {
                const cssName = property.replace(/[A-Z]/g, c => '-' + c.toLowerCase());
                if (colorProperty.test(cssName)) scanColor(cssName, value, line);
            }
        }
        if (node.type === 'Literal' && typeof node.value === 'string') {
            if (parent?.type !== 'Property' || parent.value === node) scanText(node.value, line);
            rememberTemplate(node, node.value);
        }
        if (node.type === 'TemplateLiteral') {
            for (const part of node.quasis) scanText(part.value.cooked, part.loc.start.line);
            rememberTemplate(node, node.quasis.map(part => part.value.cooked ?? part.value.raw).join('⋯'));
        }
        for (const value of Object.values(node)) {
            if (Array.isArray(value)) value.forEach(child => walk(child, frame, node));
            else if (value?.type) walk(value, frame, node);
        }
        if (isFunction) {
            if (frame.rect && frame.axes.size === 2) add('overlay-position', line, frame.name);
            if (frame.writesProperty && frame.name !== '<anonymous>') frame.outer?.writers.add(frame.name);
        }
    }
    walk(parse(source, { ecmaVersion: 'latest', locations: true }));
    return { findings, templates };
}

function duplicateFindings(templates) {
    const groups = new Map();
    for (const template of templates) {
        const group = groups.get(template.signature) || [];
        group.push(template);
        groups.set(template.signature, group);
    }
    return [...groups.values()].filter(group => new Set(group.map(item => item.file)).size > 1)
        .flatMap(group => group.map(({ file, line, signature }) => ({ rule: 'duplicate-template', file, line, detail: signature })));
}

const key = ({ rule, file, detail }) => JSON.stringify([rule, file, detail]);
function compare(findings, policy) {
    assert.equal(policy.schemaVersion, 1, 'Unsupported anti-pattern policy');
    assert(Array.isArray(policy.exceptions), 'Missing anti-pattern exceptions');
    const grouped = new Map();
    for (const finding of findings) {
        const group = grouped.get(key(finding)) || [];
        group.push(finding);
        grouped.set(key(finding), group);
    }
    const stale = [];
    const approved = new Set();
    for (const entry of policy.exceptions) {
        assert(rules.has(entry.rule) && /^dist\/components\/[A-Za-z][A-Za-z0-9]*\.js$/.test(entry.file) &&
            typeof entry.detail === 'string' && entry.detail && Number.isSafeInteger(entry.count) && entry.count > 0 &&
            typeof entry.reason === 'string' && entry.reason.trim().length >= 12, 'Invalid anti-pattern exception');
        const id = key(entry);
        assert(!approved.has(id), 'Repeated anti-pattern exception: ' + id);
        approved.add(id);
        const actual = grouped.get(id) || [];
        if (actual.length < entry.count) stale.push({ ...entry, actual: actual.length });
        grouped.set(id, actual.slice(entry.count));
    }
    return { unexpected: [...grouped.values()].flat(), stale };
}

function inspect(root, model = dom.validate(root)) {
    const findings = [];
    const templates = [];
    for (const { file } of model.components) {
        const result = scan(file, fs.readFileSync(path.join(root, file), 'utf8'));
        findings.push(...result.findings);
        templates.push(...result.templates);
    }
    return findings.concat(duplicateFindings(templates));
}

function main() {
    try {
        assert.equal(process.argv.length, 2, 'Usage: node scripts/check-anti-patterns.cjs');
        const root = path.resolve(__dirname, '..');
        const model = dom.validate(root);
        const findings = inspect(root, model);
        const policy = JSON.parse(fs.readFileSync(path.join(root, 'config/component-anti-patterns.json'), 'utf8'));
        const { unexpected, stale } = compare(findings, policy);
        for (const item of unexpected) console.error(item.file + ':' + item.line + ' [' + item.rule + '] ' + item.detail);
        for (const item of stale) console.error(item.file + ' [' + item.rule + '] update exception for ' + item.detail + ' (' + item.count + ' → ' + item.actual + ')');
        assert(!unexpected.length && !stale.length, unexpected.length + ' unapproved findings, ' + stale.length + ' stale exceptions');
        console.log('[JquanUI] anti-patterns ok (6 rules, ' + model.components.length + ' components, ' + findings.length +
            ' occurrences in ' + policy.exceptions.length + ' exceptions outside the DOM policy)');
    } catch (error) {
        console.error('[JquanUI] anti-patterns failed: ' + error.message);
        process.exitCode = 1;
    }
}

module.exports = { scan, duplicateFindings, compare, inspect };
if (require.main === module) main();
