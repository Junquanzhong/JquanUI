'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { parse } = require('parse5');
const escape = require('css.escape');
const { createRuntime } = require('../dist/cli/jquan-extract.cjs');

const usage = 'node scripts/review-source.cjs [--mount] [--templates] PLAN.json PAGE.html [MORE.html ...] [SCRIPT.js ...]';
const htmlNamespace = 'http://www.w3.org/1999/xhtml';
const attr = (node, name) => node.attrs.find(item => item.name === name)?.value ?? null;
const display = value => JSON.stringify(value);

function resolveExport(modules, file, from, name) {
    const pending = [{file, from, name}];
    const active = new Set(), finished = new Set(), origins = new Map();
    let cycle;
    while (pending.length) {
        const step = pending.pop();
        if (step.exit) {
            active.delete(step.exit);
            finished.add(step.exit);
            continue;
        }
        if (!/^\.{1,2}\//.test(step.from)) return {issue:'mount-binding-needs-review: ' + step.from};
        const target = path.resolve(path.dirname(step.file), step.from);
        const moduleInfo = modules.get(target);
        if (!moduleInfo) return {issue:'mount-module-missing: ' + target};
        const key = target + '\0' + step.name;
        if (finished.has(key)) continue;
        if (active.has(key)) {
            cycle = {issue:'mount-export-cycle: ' + target + ' (' + step.name + ')'};
            continue;
        }
        active.add(key);
        pending.push({exit:key});
        if (moduleInfo.names.has(step.name)) {
            const entry = moduleInfo.names.get(step.name);
            if (entry && typeof entry === 'object') pending.push({file:target, ...entry});
            else origins.set(key, {value:entry, location:target + ' (' + step.name + ')'});
        } else if (step.name !== 'default') {
            for (const specifier of moduleInfo.stars) pending.push({file:target, from:specifier, name:step.name});
        }
    }
    if (origins.size > 1) return {issue:'mount-export-ambiguous: ' +
        Array.from(origins.values(), origin => origin.location).sort().join(', ')};
    for (const origin of origins.values()) return origin.value;
    return cycle;
}

function indexSources(files, inspectMounts, inspectTemplates) {
    const index = new Map();
    const mounts = [];
    const moduleExports = new Map();
    const inputs = new Set(files.map(file => fs.realpathSync(file)));
    if (![...inputs].some(file => /\.html?$/i.test(file))) throw Error('Expected a static HTML file');
    function addScript(file, code, start) {
        const script = require('./review-script-bindings.cjs')(code);
        if (inspectTemplates) {
            require('./review-html-literals.cjs').collectHtmlLiterals(script, start, (fragment, locate, method) =>
                walk(fragment, file, null, locate, method));
        }
        if (!inspectMounts) return;
        const moduleInfo = {names:new Map(), stars:[]};
        if (/\.m?js$/i.test(file)) moduleExports.set(file, moduleInfo);
        const resolveNamed = (from, name) => resolveExport(moduleExports, file, from, name);
        try {
            for (const mount of require('./review-mount-source.cjs').collectMounts(script, start, moduleInfo, resolveNamed)) {
                mounts.push({...mount, file});
            }
        } catch (error) {
            throw Error(file + ': ' + error.message);
        }
    }
    function walk(document, file, source, locate, method) {
        const pending = [{node:document, template:null}];
        while (pending.length) {
            const {node, template} = pending.pop();
            for (const child of node.childNodes || []) pending.push({node:child, template});
            if (inspectTemplates && node.content && node.tagName === 'template') {
                pending.push({node:node.content, template:node});
            }
            if (!node.tagName) continue;
            if ((inspectMounts || inspectTemplates) && !locate && !template && node.tagName === 'script' && node.namespaceURI === htmlNamespace &&
                attr(node, 'src') === null && ['', 'module', 'text/javascript', 'application/javascript'].includes((attr(node,'type') || '').trim().toLowerCase())) {
                const {startTag, endTag} = node.sourceCodeLocation;
                const code = source.slice(startTag.endOffset, endTag?.startOffset ?? source.length);
                addScript(file, code, startTag);
            }
            for (const name of ['id', 'data-jq-review-key']) {
                const key = attr(node, name);
                if (!key) continue;
                const selector = name === 'id' ? '#' + escape(key) : '[data-jq-review-key="' + escape(key) + '"]';
                if (!index.has(selector)) index.set(selector, []);
                index.get(selector).push({file, node, template, locate, method});
            }
        }
    }
    for (const file of inputs) {
        if ((inspectMounts || inspectTemplates) && /\.m?js$/i.test(file)) {
            addScript(file, fs.readFileSync(file, 'utf8'), {endLine:1, endCol:1});
            continue;
        }
        if (!/\.html?$/i.test(file)) throw Error('Expected a static HTML file: ' + file);
        const source = fs.readFileSync(file, 'utf8');
        walk(parse(source, {sourceCodeLocationInfo:true}), file, source);
    }
    return {index, mounts:mounts.map(mount => ({...mount, component:mount.binding()}))};
}

// Each option is read by the component's mount path. Only map an explicit
// literal in the selected HTML; options passed by JavaScript may override it.
const componentOptions = new Map([
    ['carousel', ['autoplay', 'indicators', 'progress', 'interval']],
    ['tabs', ['autoplay', 'loop', 'interval']],
    ['select', ['disabled', 'searchable', 'clearable']]
]);

function inspectComponent(node, change, mountSources) {
    const [component, option] = change.field.slice('component:'.length).split('.');
    if (!componentOptions.get(component)?.includes(option) || change.field !== 'component:' + component + '.' + option)
        throw Error('unsupported-field');
    if (component === 'select' && node.tagName !== 'select') throw Error('component-tag-mismatch');
    const valid = option === 'interval' ? n => Number.isFinite(n) && n >= 1200 : n => typeof n === 'boolean';
    if (!valid(change.before) || !valid(change.after)) throw Error('unsupported-value');
    if (mountSources) {
        const {index, mounts} = mountSources;
        const matches = mounts.filter(mount => index.get(mount.selector)?.some(target => target.node === node));
        if (matches.length !== 1 || index.get(matches[0].selector)?.length !== 1)
            throw Error(matches.length ? 'mount-target-ambiguous' : 'mount-target-not-found');
        const [mount] = matches;
        if (mount.component?.issue) throw Error(mount.component.issue);
        if (mount.component !== component) throw Error('mount-binding-needs-review');
        if (mounts.some(other => other.component === component && other.selector === null)) throw Error('mount-target-needs-review');
        const result = mount.field(option);
        if (!valid(result.value)) throw Error('mount-value-needs-review');
        return {...result, file:mount.file};
    }
    const name = option === 'disabled' ? 'disabled' : 'data-' + component + '-' + option;
    const location = node.sourceCodeLocation.attrs?.[name];
    if (!location) throw Error('component-attribute-missing: ' + name);
    const raw = attr(node, name);
    let value;
    if (option === 'interval') {
        value = Number(raw);
        if (!valid(value)) throw Error('component-attribute-needs-review: ' + name);
    } else {
        if (name === 'disabled') value = true; // HTML boolean attribute: presence means true.
        else {
            if (raw !== 'true' && raw !== 'false') throw Error('component-attribute-needs-review: ' + name);
            value = raw === 'true';
        }
    }
    return {value, location, attribute:name};
}

function inspectField(node, change, getRuntime, mountSources) {
    const location = node.sourceCodeLocation;
    if (!location || node.namespaceURI !== htmlNamespace) throw Error('unsupported-node');
    const {field, before, after} = change;
    if (typeof field === 'string' && field.startsWith('component:')) return inspectComponent(node, change, mountSources);
    if (/^text:(0|[1-9]\d*)$/.test(field)) {
        const child = node.childNodes[Number(field.slice(5))];
        if (child?.nodeName !== '#text' || !child.sourceCodeLocation) throw Error('text-node-missing');
        if (typeof before !== 'string' || typeof after !== 'string') throw Error('unsupported-value');
        return {value: child.value, location: child.sourceCodeLocation};
    }
    if (/^attribute:(title|aria-label|aria-description|alt)$/.test(field)) {
        const name = field.slice(10);
        if (name === 'alt' && !['img', 'area'].includes(node.tagName)) throw Error('unsupported-field');
        if (![before, after].every(v => v === null || typeof v === 'string')) throw Error('unsupported-value');
        return {value: attr(node, name), location: location.attrs?.[name] || location.startTag};
    }
    const supported = /^utility:(font-size|font-weight|color|background-color)$/.exec(field);
    if (!supported) throw Error('unsupported-field');
    const property = supported[1];
    const runtime = getRuntime();
    function belongsToField(token) {
        if (!/^[\w-]+(?:\/\d+)?$/.test(token)) throw Error('unsupported-class-context');
        const result = runtime.resolve(token);
        if (!result) throw Error('unknown-class: ' + token);
        const declarations = result.css.match(/^[^{}]+\{([^{}]+)\}$/)?.[1];
        if (!declarations) throw Error('unsupported-class-context');
        const names = declarations.split(';').map(d => d.split(':')[0].trim()).filter(Boolean);
        if (property === 'font-size') return names.includes(property) && names.every(n => n === property || n === 'line-height');
        if (property === 'font-weight') return names.includes(property) && names.every(n => n === property || n === '--wght');
        return names.length === 1 && names[0] === property;
    }
    if (!Array.isArray(before) || !Array.isArray(after) || after.length > 1 ||
        ![...before, ...after].every(t => typeof t === 'string' && belongsToField(t))) throw Error('unsupported-value');
    const tokens = (attr(node, 'class') || '').split(/[\t\n\f\r ]+/).filter(Boolean);
    // A variant belongs to another state and is excluded by the browser adapter.
    const value = [...new Set(tokens)].filter(t => !/^(?:[\w-]+:)+[\w-]+(?:\/\d+)?$/.test(t) && belongsToField(t));
    return {value, location: location.attrs?.class || location.startTag};
}

function main(args) {
    const flags = new Set();
    while (['--mount', '--templates'].includes(args[0])) flags.add(args.shift());
    const inspectMounts = flags.has('--mount');
    if (args.length < 2) throw Error(usage);
    const [planFile, ...files] = args;
    const plan = JSON.parse(fs.readFileSync(planFile, 'utf8'));
    if (![1, 2].includes(plan?.schemaVersion) || typeof plan.page !== 'string' ||
        !Array.isArray(plan.changes) || !plan.changes.length) throw Error('invalid-plan');
    const sources = indexSources(files, inspectMounts, flags.has('--templates'));
    const {index} = sources;
    const seen = new Map(), issues = [], diff = [];
    let runtime;
    const getRuntime = () => runtime ??= createRuntime(path.join(__dirname, '../dist/core/JquanUI@Core.js')).api;
    for (const [i, change] of plan.changes.entries()) {
        const selector = change?.target?.selector;
        try {
            if (change?.status !== 'ready' || change.target?.stable !== true) throw Error('target-not-ready');
            if (change.field?.startsWith('component:') && plan.schemaVersion !== 2) throw Error('schema-mismatch');
            const matches = index.get(selector) || [];
            if (!matches.length) throw Error('target-not-found');
            if (matches.length > 1) throw Error('target-ambiguous: ' + matches.map(({file, node, locate}) =>
                file + ':' + (locate ? locate(node.sourceCodeLocation) : node.sourceCodeLocation)?.startLine).join(', '));
            const [{file, node, template, locate, method}] = matches;
            if (node.tagName !== change.tag) throw Error('tag-mismatch');
            if (!seen.has(node)) seen.set(node, new Set());
            if (seen.get(node).has(change.field)) throw Error('duplicate-field');
            seen.get(node).add(change.field);
            const {value, location, attribute, file:sourceFile} = inspectField(node, change, getRuntime, inspectMounts && sources);
            const point = locate && !sourceFile ? locate(location) : location;
            const at = (sourceFile || file) + ':' + point.startLine + ':' + point.startCol;
            if (display(value) !== display(change.before)) throw Error('before-mismatch ' + at +
                ' expected ' + display(change.before) + ' found ' + display(value));
            const origin = sourceFile ? '' : method ? ' [' + method + ']' : template ? ' [template line ' + template.sourceCodeLocation.startLine + ']' : '';
            const source = (attribute ? ' [' + attribute + ']' : '') + origin;
            diff.push(at + ' ' + selector + ' ' + change.field + source + '\n- ' + display(value) + '\n+ ' + display(change.after));
        } catch (error) {
            issues.push('changes[' + i + '] ' + display(selector) + ' ' + error.message);
        }
    }
    if (issues.length) {
        console.error(issues.join('\n'));
        return 2;
    }
    console.log(diff.join('\n'));
    return 0;
}

try { process.exitCode = main(process.argv.slice(2)); }
catch (error) { console.error(error.message); process.exitCode = 1; }
