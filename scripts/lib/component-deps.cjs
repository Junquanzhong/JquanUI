'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const { parse } = require('acorn');
const read = (root, file) => fs.readFileSync(path.join(root, file), 'utf8');
const property = node => node.computed ? node.property.type === 'Literal' ? node.property.value : null : node.property.name;
function walk(node, visit, parent = null) {
  if (!node || typeof node.type !== 'string') return;
  visit(node, parent);
  for (const value of Object.values(node)) {
    if (Array.isArray(value)) value.forEach(item => walk(item, visit, node));
    else if (value && typeof value.type === 'string') walk(value, visit, node);
  }
}
const literal = node => { assert(node?.type === 'Literal' && typeof node.value === 'string', 'Expected static string'); return node.value; };
const strings = node => { assert(node?.type === 'ArrayExpression', 'Expected static dependency array'); return node.elements.map(literal); };
const sorted = values => Array.from(new Set(values)).sort();
function inspect(root) {
  const manifest = JSON.parse(read(root, 'dist/components/components.manifest.json'));
  assert.equal(manifest.schemaVersion, 1, 'Unsupported manifest schema');
  const files = manifest.components;
  assert(Array.isArray(files) && files.length && new Set(files).size === files.length, 'Invalid/duplicate component files');
  files.forEach(file => assert(/^[A-Za-z][A-Za-z0-9]*\.js$/.test(file), 'Invalid component path: ' + file));
  const names = files.map(file => file.slice(0, -3)), known = new Set(names);
  const actualFiles = fs.readdirSync(path.join(root, 'dist/components')).filter(file => file.endsWith('.js') && !/^JquanUI@components(?:\.min)?\.js$/.test(file) && !/-DESKTOP-/.test(file)).sort();
  assert.deepEqual(files.slice().sort(), actualFiles, 'Component files/manifest drift');
  const nodes = files.map((file, index) => {
    const source = read(root, 'dist/components/' + file), ast = parse(source, { ecmaVersion: 'latest', locations: true });
    const aliases = new Set(), declarations = new Map();
    walk(ast, node => {
      if (node.type === 'VariableDeclarator' && node.id.type === 'Identifier') {
        declarations.set(node.id.name, declarations.has(node.id.name) ? null : node.init);
      }
    });
    function metadata(node, seen = new Set()) {
      if (node?.type === 'Identifier') {
        assert(!seen.has(node.name), file + ': cyclic metadata alias');
        return metadata(declarations.get(node.name), new Set([...seen, node.name]));
      }
      if (node?.type === 'CallExpression' && node.callee.type === 'MemberExpression' && node.callee.object.name === 'Object' && property(node.callee) === 'assign') {
        return metadata(node.arguments.at(-1), seen);
      }
      assert(node?.type === 'ObjectExpression', file + ': unsupported registration metadata'); return node;
    }
    const registry = node => node?.type === 'ChainExpression' ? registry(node.expression) :
      node?.type === 'Identifier' ? aliases.has(node.name) : node?.type === 'MemberExpression' && property(node) === 'JquanUIComponents' &&
      node.object.type === 'Identifier' && ['window', 'global', 'globalThis'].includes(node.object.name);
    const initializer = node => registry(node) || node?.type === 'LogicalExpression' && initializer(node.left);
    // Fixed point supports `const registry = components` aliases without evaluating component code.
    let changed;
    do {
      changed = false;
      walk(ast, node => {
        if (node.type === 'VariableDeclarator' && node.id.type === 'Identifier' && initializer(node.init) && !aliases.has(node.id.name)) {
          aliases.add(node.id.name); changed = true;
        }
      });
    } while (changed);
    const refs = [], extensions = [], registrations = [], imports = [];
    const addRef = (key, line) => {
      assert(typeof key === 'string', `${file}:${line}: dynamic registry access requires explicit analyzer support`);
      const target = key.replace(/(?:Api|Classes)$/, '');
      if (target === names[index]) return;
      if (known.has(target)) refs.push({ target, key, line });
      else extensions.push({ key, line });
    };
    walk(ast, (node, parent) => {
      if (node.type === 'VariableDeclarator' && node.id.type === 'Identifier' && aliases.has(node.id.name)) {
        assert(initializer(node.init), `${file}: registry alias shadowing is unsupported: ${node.id.name}`);
      }
      if (node.type === 'VariableDeclarator' && node.id.type === 'ObjectPattern' && registry(node.init)) {
        for (const entry of node.id.properties) {
          assert(entry.type === 'Property' && !entry.computed, `${file}: dynamic registry destructuring is unsupported`);
          addRef(entry.key.name || entry.key.value, entry.loc.start.line);
        }
      }
      if (node.type === 'MemberExpression' && registry(node.object)) {
        const key = property(node), write = parent?.type === 'AssignmentExpression' && parent.left === node && parent.operator === '=';
        if (!write) addRef(key, node.loc.start.line);
        if (write && key === names[index]) {
          const props = Object.fromEntries(metadata(parent.right).properties.filter(p => p.type === 'Property').map(p => [p.key.name || p.key.value, p.value]));
          if (props.name) registrations.push({ plugin: literal(props.name), requires: props.requires ? strings(props.requires) : [] });
        }
      }
      if (node.type === 'CallExpression' && node.callee.type === 'MemberExpression' && property(node.callee) === 'import' &&
          (node.callee.object.name === 'JquanUI' || node.callee.object.type === 'MemberExpression' && property(node.callee.object) === 'JquanUI')) {
        const first = node.arguments[0];
        for (const target of first?.type === 'ArrayExpression' ? strings(first) : [literal(first)]) {
          imports.push(target.replace(/\.js$/, '')); addRef(target.replace(/\.js$/, ''), node.loc.start.line);
        }
      }
    });
    assert(registrations.length <= 1, file + ': duplicate plugin registration');
    const registration = registrations[0] || { plugin: null, requires: [] };
    assert(registration.plugin || /Preset$/.test(names[index]), file + ': missing static plugin registration');
    assert(new Set(registration.requires).size === registration.requires.length, file + ': duplicate requires');
    return { name: names[index], file, ...registration, references: refs, registryExtensions: extensions, imports };
  });
  const plugins = new Map();
  for (const node of nodes) if (node.plugin) {
    assert(/^jquanui-[a-z0-9-]+$/.test(node.plugin), 'Invalid plugin name: ' + node.plugin);
    assert(!plugins.has(node.plugin), 'Duplicate plugin name: ' + node.plugin); plugins.set(node.plugin, node.name);
  }
  for (const node of nodes) node.required = node.requires.map(plugin => {
    assert(plugins.has(plugin), `${node.name}: unknown required plugin ${plugin}`); return plugins.get(plugin);
  });
  return { manifest, nodes };
}
function acyclic(catalog, label) {
  const done = new Set();
  function visit(name, trail) {
    assert(!trail.includes(name), `${label} dependency cycle: ${trail.concat(name).join(' -> ')}`);
    if (done.has(name)) return;
    assert(Object.hasOwn(catalog, name), `${label}: unknown component ${name}`);
    catalog[name].forEach(dep => visit(dep, trail.concat(name))); done.add(name);
  }
  Object.keys(catalog).forEach(name => visit(name, []));
}
function analyze(root) {
  const { manifest, nodes } = inspect(root), names = new Set(nodes.map(node => node.name));
  const policy = JSON.parse(read(root, 'config/component-dependencies.json'));
  assert.equal(policy.schemaVersion, 1, 'Unsupported dependency policy schema');
  assert.deepEqual(Object.keys(policy.optional).sort(), Array.from(names).sort(), 'Optional allowlist must cover the exact component set');
  for (const name of Object.keys(policy.operational)) assert(names.has(name), 'Unknown operational consumer: ' + name);
  const lazyImports = policy.lazyImports ?? {};
  for (const [name, targets] of Object.entries(lazyImports)) {
    assert(names.has(name) && Array.isArray(targets) && targets.length, 'Invalid lazy import consumer: ' + name);
  }
  const catalog = {};
  for (const node of nodes) {
    const operational = policy.operational[node.name] || [];
    const presets = sorted(node.references.filter(ref => /Preset$/.test(ref.target)).map(ref => ref.target));
    // Preserve historical importer order: operational, declared requires, then presets.
    node.load = Array.from(new Set([...operational, ...node.required, ...presets]));
    node.load.forEach(name => assert(names.has(name), `${node.name}: unknown load dependency ${name}`));
    for (const field of [operational, policy.optional[node.name], lazyImports[node.name] || []]) {
      assert(Array.isArray(field) && new Set(field).size === field.length, node.name + ': invalid/duplicate policy dependencies');
      field.forEach(name => assert(names.has(name) && name !== node.name, `${node.name}: invalid policy target ${name}`));
    }
    node.optional = sorted(node.references.map(ref => ref.target).filter(name => !node.load.includes(name)));
    assert.deepEqual(node.optional, policy.optional[node.name].slice().sort(), `${node.name}: optional reference allowlist drift`);
    assert.equal(node.registryExtensions.length, 0, `${node.name}: unknown registry fields ${JSON.stringify(node.registryExtensions)}`);
    node.lazyImports = sorted(node.imports.filter(name => !node.load.includes(name)));
    assert(node.lazyImports.every(name => node.optional.includes(name)), node.name + ': lazy import must be optional');
    assert.deepEqual(node.lazyImports, (lazyImports[node.name] || []).slice().sort(), node.name + ': lazy import allowlist drift');
    catalog[node.name] = node.load;
  }
  acyclic(catalog, 'Import');
  acyclic(Object.fromEntries(nodes.map(node => [node.name, node.required])), 'Plugin requires');
  const demand = new Set(manifest.onDemandOnly || []);
  assert(demand.has('reviewMode.js'), 'Review Mode must remain on demand');
  for (const file of demand) assert(names.has(file.slice(0, -3)), 'Unknown onDemandOnly component: ' + file);
  assert.equal(demand.size, (manifest.onDemandOnly || []).length, 'Duplicate onDemandOnly');
  const profiles = { components: manifest.components.filter(file => !demand.has(file)), full: manifest.profiles.full.files };
  for (const [profile, files] of Object.entries(profiles)) {
    const members = new Set(files.map(file => file.slice(0, -3)));
    assert.equal(members.size, files.length, profile + ': duplicate members');
    for (const file of files) assert(!demand.has(file), profile + ': embeds on-demand component ' + file);
    for (const name of members) {
      assert(names.has(name), profile + ': unknown member ' + name);
      for (const dep of catalog[name]) assert(members.has(dep), `${profile}: missing load dependency ${name} -> ${dep}`);
    }
  }
  return { schemaVersion: 1, direction: 'consumer -> dependency', nodes, catalog, profiles };
}
function embeddedCatalog(source) {
  const candidates = [];
  walk(parse(source, { ecmaVersion: 'latest' }), node => {
    if (node.type !== 'ObjectExpression') return;
    const keys = node.properties.map(p => p.key?.name || p.key?.value);
    if (!keys.includes('reviewMode') || !keys.includes('dom')) return;
    try {
      const entries = node.properties.map(p => {
        assert(p.type === 'Property' && !p.computed); return [p.key.name || p.key.value, strings(p.value)];
      });
      assert(new Set(entries.map(([name]) => name)).size === entries.length, 'Duplicate embedded catalog keys');
      candidates.push(Object.fromEntries(entries));
    } catch (error) { throw Error('Invalid embedded component catalog: ' + error.message); }
  });
  assert.equal(candidates.length, 1, 'Expected one embedded component catalog'); return candidates[0];
}
function report(model) {
  const closure = name => {
    const seen = new Set(); const visit = current => model.catalog[current].forEach(dep => { if (!seen.has(dep)) { seen.add(dep); visit(dep); } });
    visit(name); return Array.from(seen).sort();
  };
  return JSON.stringify({ schemaVersion: 1, direction: model.direction, components: model.nodes.map(node => ({
    name: node.name, file: 'dist/components/' + node.file, plugin: node.plugin, requiredPlugins: node.requires,
    load: node.load, optional: node.optional, ...(node.lazyImports.length ? { lazyImports: node.lazyImports } : {}), transitiveLoad: closure(node.name),
    profiles: Object.keys(model.profiles).filter(profile => model.profiles[profile].includes(node.file)),
    references: node.references
  })) }, null, 2) + '\n';
}
function markdown(model) {
  return '# 组件依赖矩阵（生成）\n\n运行 `npm run build:component-deps` 更新；规则与限制见 [依赖契约](architecture/component-dependencies.md)。\n\n' +
    '方向为消费者 → 依赖。load 为 import 自动加载，optional 不随消费者自动加载。JSON 中 lazyImports 表示调用特定方法时会发起导入的可选依赖。`—` 表示无依赖；独立 Data 不计入组件图。\n\n' +
    '| 组件 | 插件 requires | load | optional | 聚合入口 |\n|---|---|---|---|---|\n' + model.nodes.map(node =>
      `| ${node.name} | ${node.requires.join(', ') || '—'} | ${node.load.join(', ') || '—'} | ${node.optional.join(', ') || '—'} | ${Object.keys(model.profiles).filter(profile => model.profiles[profile].includes(node.file)).join(', ') || '仅按需'} |`
    ).join('\n') + '\n';
}
function check(root, write = false) {
  const model = analyze(root);
  for (const file of ['dist/core/JquanUI@Core.js', 'js/JquanUI@core.min.js', 'dist/full/JquanUI@full.js']) {
    assert.deepEqual(embeddedCatalog(read(root, file)), model.catalog, file + ': importer catalog drift');
  }
  for (const [file, output] of [['docs/component-deps.json', report(model)], ['docs/component-deps.md', markdown(model)]]) {
    if (write) fs.writeFileSync(path.join(root, file), output);
    else assert.equal(read(root, file), output, file + ': stale; run npm run build:component-deps');
  }
  return model;
}
module.exports = { inspect, analyze, embeddedCatalog, report, markdown, acyclic, check };
