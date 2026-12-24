'use strict';

const fs = require('node:fs');
const path = require('node:path');
const {
    buildExtractionReport,
    createBlocklistMatcher,
    createRuntime,
    decodeHtmlEntities,
    normalizeSafelistEntries,
    renderCssFromClasses,
    resolveGlobFiles
} = require('./jquan-extract.cjs');

const WXML = new Set(['.wxml']);
const CLASS_SELECTOR = /^\s*(\.[a-zA-Z_][\w-]*)\s*\{([^{}]+)\}\s*$/;
const PROPERTIES = /^(?:display|position|top|right|bottom|left|z-index|visibility|box-sizing|(?:min-|max-)?(?:width|height)|(?:margin|padding)(?:-(?:top|right|bottom|left))?|flex(?:-(?:direction|wrap|basis|grow|shrink))?|(?:justify|align)-(?:content|items|self)|order|(?:background-)?color|border(?:-(?:top|right|bottom|left))?(?:-(?:width|style|color))?|border(?:-(?:top|bottom)-(?:left|right))?-radius|opacity|overflow(?:-[xy])?|font-(?:size|weight|style)|line-height|letter-spacing|white-space|text-(?:align|decoration|overflow|transform)|vertical-align)$/;
const VALUES = /^(?:[a-zA-Z0-9#.%+\-\s]+|rgba?\([\d.,\s]+\))$/;

function collectWxmlClasses(source, classes) {
    const tags = /<!--[\s\S]*?-->|<[a-zA-Z][\w:-]*(?:[^<>"']|"[^"]*"|'[^']*')*>/g;
    for (const [tag] of source.matchAll(tags)) {
        if (tag.startsWith('<!--')) continue;
        const attrs = /\s+([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
        for (const [, name, double, single] of tag.matchAll(attrs)) {
            if (name !== 'class') continue;
            const value = decodeHtmlEntities(double ?? single).replace(/\{\{[\s\S]*?(?:\}\}|$)/g, '\0');
            for (const token of value.trim().split(/\s+/)) {
                if (token && !token.includes('\0')) classes.add(token);
            }
        }
    }
}

function translateRule(rule, remBase, remUnit) {
    const match = CLASS_SELECTOR.exec(rule);
    if (!match) return 'unsupported-selector';
    const declarations = [];
    for (const raw of match[2].split(';')) {
        if (!raw.trim()) continue;
        const colon = raw.indexOf(':');
        const property = raw.slice(0, colon).trim();
        let value = raw.slice(colon + 1).trim();
        if (colon < 1 || !PROPERTIES.test(property)) return 'unsupported-property: ' + (property || raw.trim());
        if (property === 'display' && !/^(?:none|block|inline|inline-block|flex|inline-flex)$/.test(value)) return 'unsupported-value: display';
        value = value.replace(/\brgb\((\d+)\s+(\d+)\s+(\d+)\)/g, 'rgb($1, $2, $3)');
        if (!VALUES.test(value) || /(?:\d(?:dvh|svh|lvh|dvw|svw|lvw|ch|lh|cqw|cqh|cqi|cqb|cap|rem)\b)/i.test(value.replace(/-?(?:\d*\.\d+|\d+)rem\b/g, ''))) {
            return 'unsupported-value: ' + property;
        }
        value = value.replace(/-?(?:\d*\.\d+|\d+)rem\b/g, length => {
            const scaled = Number.parseFloat(length) * remBase;
            return Number.isFinite(scaled) ? Number(scaled.toFixed(6)) + remUnit : 'NaN';
        });
        if (value.includes('NaN') || /\d(?:e[+-]?\d+)\b/i.test(value)) return 'unsupported-value: ' + property;
        declarations.push(property + ': ' + value + ';');
    }
    return { css: match[1] + ' { ' + declarations.join(' ') + ' }' };
}

function buildWxss(options, config, root) {
    const remBase = options.wxssRemBase ?? 16;
    const remUnit = options.wxssRemUnit ?? 'px';
    if (!Number.isFinite(remBase) || remBase <= 0 || !['px', 'rpx'].includes(remUnit)) {
        throw new Error('[JquanUI WXSS] Use a positive wxssRemBase and wxssRemUnit "px" or "rpx".');
    }
    const files = resolveGlobFiles(options.input ?? (config.content || '**/*.wxml'), { root, extensions: WXML }).sort();
    if (files.length === 0) throw new Error('[JquanUI WXSS] No WXML files matched the inputs.');
    const core = path.resolve(root, options.core || path.resolve(__dirname, '../core/JquanUI@Core.js'));
    const runtime = createRuntime(core, { config });
    const classes = new Set();
    for (const file of files) collectWxmlClasses(fs.readFileSync(file, 'utf8'), classes);
    for (const token of normalizeSafelistEntries(config.safelist)) classes.add(token);
    const shouldBlock = createBlocklistMatcher(config.blocklist);
    const requested = Array.from(classes).filter(token => !shouldBlock(token));
    const result = renderCssFromClasses(requested, { core, runtime, header: false });
    const skipped = [];
    const rules = [];
    for (const rule of runtime.insertedRules) {
        const translated = translateRule(rule, remBase, remUnit);
        if (typeof translated === 'string') skipped.push({ selector: rule.split('{', 1)[0].trim(), reason: translated });
        else rules.push(translated.css);
    }
    result.css = result.utilityCss = options.minify
        ? rules.join('').replace(/\s*([{}:;,])\s*/g, '$1')
        : rules.join('\n');
    result.files = files;
    result.baselineCss = '';
    result.ruleCount = rules.length;
    result.report = buildExtractionReport(result, { core });
    result.report.wxssSkippedRules = skipped;
    result.report.warnings += skipped.length;
    return result;
}

module.exports = { buildWxss };
