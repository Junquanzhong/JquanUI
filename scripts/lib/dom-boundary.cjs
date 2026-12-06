'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const { parse } = require('acorn');
const { createHash } = require('node:crypto');
const read = (root, file) => fs.readFileSync(path.join(root, file), 'utf8');
const prop = node => node.computed ? node.property.type === 'Literal' ? node.property.value : null : node.property.name;
function walk(node, visitor, parent = null) {
  if (!node || typeof node.type !== 'string') return;
  visitor(node, parent);
  for (const value of Object.values(node)) {
    if (Array.isArray(value)) value.forEach(item => walk(item, visitor, node));
    else if (value && typeof value.type === 'string') walk(value, visitor, node);
  }
}
const unwrap = node => node?.type === 'ChainExpression' ? unwrap(node.expression) : node;
const nativeCandidates = new Set(['querySelector', 'querySelectorAll', 'getElementById', 'createElement', 'createElementNS',
  'createTextNode', 'createDocumentFragment', 'addEventListener', 'removeEventListener']);
function inventory(root) {
  const manifest = JSON.parse(read(root, 'dist/components/components.manifest.json'));
  assert.equal(manifest.schemaVersion, 1);
  assert(Array.isArray(manifest.components) && new Set(manifest.components).size === manifest.components.length, 'Invalid component list');
  const components = []; let publicApi;
  for (const file of manifest.components) {
    assert(/^[A-Za-z][A-Za-z0-9]*\.js$/.test(file), 'Invalid component path');
    const name = file.slice(0, -3), source = read(root, 'dist/components/' + file);
    const ast = parse(source, { ecmaVersion: 'latest', locations: true });
    const aliases = new Set(['document']);
    const documentRef = value => {
      const node = unwrap(value);
      if (node?.type === 'Identifier') return aliases.has(node.name);
      if (node?.type === 'MemberExpression') {
        if (['ownerDocument', 'contentDocument'].includes(prop(node))) return true;
        if (prop(node) === 'document') {
          return node.object.type === 'Identifier' && ['global', 'window', 'globalThis'].includes(node.object.name) ||
            node.object.type === 'MemberExpression' && prop(node.object) === 'contentWindow';
        }
      }
      return node?.type === 'LogicalExpression' && (documentRef(node.left) || documentRef(node.right));
    };
    let changed;
    do {
      changed = false;
      walk(ast, node => {
        if (node.type === 'VariableDeclarator' && node.id.type === 'Identifier' && documentRef(node.init) && !aliases.has(node.id.name)) {
          aliases.add(node.id.name); changed = true;
        }
      });
    } while (changed);
    const calls = [], unresolved = [], helpers = [];
    walk(ast, node => {
      if (node.type === 'FunctionDeclaration' && /^(?:resolveTarget|resolveElement|resolveRoot|resolveTargets|toArray)$/.test(node.id?.name)) {
        const normalized = JSON.stringify({ params: node.params, body: node.body }, (key, value) => ['start', 'end', 'loc', 'raw'].includes(key) ? undefined : value);
        helpers.push({ name: node.id.name, line: node.loc.start.line, fingerprint: createHash('sha256').update(normalized).digest('hex') });
      }
      if (name === 'dom' && node.type === 'VariableDeclarator' && node.id.name === 'domApi') {
        assert(node.init.type === 'ObjectExpression' && !publicApi, 'Unsupported/duplicate domApi definition');
        publicApi = node.init.properties.map(p => {
          assert(p.type === 'Property' && !p.computed, 'Unsupported DOM API export'); return p.key.name || p.key.value;
        }).sort();
      }
      if (node.type !== 'CallExpression') return;
      const member = unwrap(node.callee);
      if (member?.type !== 'MemberExpression') return;
      const method = prop(member), isDocument = documentRef(member.object);
      if (isDocument && typeof method !== 'string') unresolved.push({ line: node.loc.start.line, kind: 'dynamic-document-call' });
      if (isDocument || nativeCandidates.has(method)) calls.push({
        method, receiver: isDocument ? 'document' : member.object.type === 'Identifier' && ['global', 'window', 'globalThis'].includes(member.object.name) ? 'window' : 'scoped-or-other',
        line: node.loc.start.line, column: node.loc.start.column + 1,
        expression: source.slice(member.start, member.end)
      });
    });
    const counts = {};
    for (const call of calls.filter(call => call.receiver === 'document' && call.method)) counts[call.method] = (counts[call.method] || 0) + 1;
    components.push({ name, file: 'dist/components/' + file, counts: Object.fromEntries(Object.entries(counts).sort()), calls, unresolved, helpers });
  }
  assert(publicApi?.length && new Set(publicApi).size === publicApi.length, 'DOM public API missing/duplicate');
  return { schemaVersion: 1, publicApi, components };
}
function validate(root) {
  const model = inventory(root), policy = JSON.parse(read(root, 'config/dom-boundary.json'));
  assert.equal(policy.schemaVersion, 1, 'Unsupported DOM boundary schema');
  assert.deepEqual(policy.publicApi, model.publicApi, 'DOM public API drift: review API documentation and policy');
  assert.deepEqual(Object.keys(policy.components).sort(), model.components.map(c => c.name).sort(), 'DOM boundary component set drift');
  for (const component of model.components) {
    const rule = policy.components[component.name];
    assert(typeof rule.reason === 'string' && rule.reason.trim().length >= 12, component.name + ': missing native-call rationale');
    assert(rule.maximum && typeof rule.maximum === 'object' && !Array.isArray(rule.maximum), component.name + ': invalid maximum');
    assert(!component.unresolved.length, component.name + ': unresolved dynamic document calls');
    for (const [method, limit] of Object.entries(rule.maximum)) assert(Number.isSafeInteger(limit) && limit >= 0, `${component.name}.${method}: invalid limit`);
    for (const [method, count] of Object.entries(component.counts)) {
      assert(count <= (Object.hasOwn(rule.maximum, method) ? rule.maximum[method] : 0), `${component.name}.${method}: native document calls grew to ${count}; approved maximum ${rule.maximum[method] || 0}`);
    }
  }
  return model;
}
function outputs(model) {
  const docCalls = model.components.reduce((total, c) => total + Object.values(c.counts).reduce((a, b) => a + b, 0), 0);
  const candidateCalls = model.components.reduce((total, c) => total + c.calls.length, 0);
  const groups = new Map();
  for (const c of model.components) for (const h of c.helpers) {
    if (!groups.has(h.fingerprint)) groups.set(h.fingerprint, []);
    groups.get(h.fingerprint).push({ component: c.name, name: h.name, line: h.line });
  }
  const duplicateHelpers = Array.from(groups.values()).filter(group => new Set(group.map(h=>h.component)).size > 1);
  const report = { ...model, duplicateHelpers, totals: { components: model.components.length, publicApi: model.publicApi.length, documentCalls: docCalls, candidateCalls, duplicateHelperGroups: duplicateHelpers.length } };
  const md = '# DOM 复用核验清单（生成）\n\n' +
    '更新命令：`npm run build:dom-boundary`。裁决与限制见 [DOM 边界](architecture/dom-boundary.md)。\n\n' +
    `共 ${model.components.length} 组件；${model.publicApi.length} 个 DOM API；${docCalls} 个可静态识别的 document 调用；${candidateCalls} 个候选调用（含 window、作用域节点和其他 EventTarget，不能直接等同于重复 DOM 逻辑）。\n\n` +
    '## 当前 DOM API\n\n' + model.publicApi.map(name => '`' + name + '`').join('、') + '\n\n' +
    '| 组件 | document 调用 | 方法计数 | 其他候选调用 |\n|---|---:|---|---:|\n' + model.components.map(c =>
      `| ${c.name} | ${Object.values(c.counts).reduce((a,b)=>a+b,0)} | ${Object.entries(c.counts).map(([k,v])=>`${k}×${v}`).join(', ') || '—'} | ${c.calls.filter(call=>call.receiver!=='document').length} |`
    ).join('\n') + '\n\n## 相同 AST 的局部助手候选\n\n' +
    '仅比较目标解析/toArray 的参数与函数体，忽略位置和注释。相同函数仍需核对输入域、调用条件与生命周期后再迁移；这不是复用比例。\n\n' +
    duplicateHelpers.map(group => '- ' + group.map(h=>`${h.component}.${h.name}:${h.line}`).join('、')).join('\n') + '\n';
  return { report, json: JSON.stringify(report, null, 2) + '\n', md };
}
function check(root, write = false) {
  const model = validate(root), result = outputs(model);
  for (const [file, content] of [['docs/dom-boundary.json', result.json], ['docs/dom-boundary.md', result.md]]) {
    if (write) fs.writeFileSync(path.join(root, file), content);
    else assert.equal(read(root, file), content, file + ': stale; run npm run build:dom-boundary');
  }
  return result.report;
}
module.exports = { inventory, validate, outputs, check };
