'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

function uiTemplate(name, slug, title) {
    const fill = template => template.replaceAll("__NAME__", name).replaceAll("__SLUG__", slug);
    const source = fill(`(function (global) {
    const components = global.JquanUIComponents || (global.JquanUIComponents = {});
    const instances = new WeakMap();

    function mount(target, options = {}) {
        const root = components.domApi.resolveElement(target);
        if (!root) return null;
        if (instances.has(root)) return instances.get(root);

        const content = root.ownerDocument.createElement('p');
        content.className = 'rounded-lg border border-slate-200 p-3 text-sm text-slate-800 dark:border-slate-700 dark:text-slate-200';
        content.textContent = options.text ?? root.getAttribute('data-text') ?? '';
        const handle = {
            destroy() {
                if (instances.get(root) !== handle) return false;
                instances.delete(root);
                if (content.parentNode === root) content.remove();
                return true;
            }
        };
        instances.set(root, handle);
        root.append(content);
        return handle;
    }

    components.__NAME__Api = { mount };
    components.__NAME__ = {
        name: 'jquanui-__SLUG__',
        version: '0.1.0',
        requires: ['jquanui-dom'],
        install(api) {
            api.addBehaviors({
                selector: '[jq-__SLUG__]',
                setup(root) {
                    const handle = root.isConnected ? mount(root) : null;
                    return () => handle?.destroy();
                }
            });
        }
    };
})(window);
`);
    const probe = fill(`(async () => {
    const check = (value, message) => { if (!value) throw new Error(message); };
    check(!window.JquanUIComponents?.__NAME__Api, 'Expected on-demand load');
    const api = await JquanUI.import('__NAME__', { install: false });
    check(typeof JquanUIComponents.domApi?.resolveElement === 'function', 'Missing DOM dependency');
    check(api.mount('#missing') === null, 'Missing target should return null');
    const host = document.createElement('div');
    const sibling = host.appendChild(document.createElement('span'));
    document.body.append(host);
    const handle = api.mount(host, { text: '<b>Plain text</b>' });
    const content = host.lastElementChild;
    check(content.textContent === '<b>Plain text</b>' && !content.firstElementChild, 'Render text');
    check(api.mount(host) === handle, 'Reuse mounted handle');
    await JquanUI.compile(content.className);
    check(getComputedStyle(content).paddingTop === '12px', 'Expected atomic CSS');
    check(handle.destroy() && !handle.destroy() && host.firstElementChild === sibling && host.children.length === 1, 'Clean up owned content');
    host.setAttribute('jq-__SLUG__', '');
    host.setAttribute('data-text', 'Declarative');
    await JquanUI.import('__NAME__');
    JquanUI.enhance(host);
    check(host.children.length === 2 && host.lastElementChild.textContent === 'Declarative', 'Declarative mount');
    const declaration = api.mount(host);
    host.remove();
    for (let pass = 0; pass < 20 && host.children.length !== 1; pass++) {
        await new Promise(resolve => setTimeout(resolve, 25));
    }
    check(host.children.length === 1 && !declaration.destroy(), 'Declarative teardown');
    return true;
})()
`);
    const install = "const api = await JquanUI.import('" + name + "', { install: false });";
    const imperative = install + "\nconst host = document.body.appendChild(document.createElement('div'));\nconst handle = api.mount(host, { text: '已加载' });\nhandle?.destroy();";
    const declarative = "<div jq-" + slug + " data-text=\"已加载\"></div>\n<script src=\"./dist/core/JquanUI@Core.js\"></script>\n<script type=\"module\">\n  await JquanUI.import('" + name + "');\n</script>";
    const types = 'export interface ' + title + 'Api {\n  mount(target: string | Element, options?: { text?: string }): { destroy(): boolean } | null;\n}';
    return { source, probe, types, descriptor: {
        category: '基础交互', kind: 'ui', summary: '挂载文本内容的 UI 组件骨架。', install, declarative, imperative,
        attrs: [['jq-' + slug, '声明式宿主。'], ['data-text', '宿主的默认展示文本。']],
        methods: [['mount(target, options?)', '接收选择器或宿主和可选 text，返回销毁句柄。未匹配时返回 null。'],
            ['handle.destroy()', '移除组件创建的内容。首次销毁返回 true。']],
        notes: ['按需引入自动加载 DOM。传入 text 时覆盖 data-text。内容按纯文本渲染。',
            '重复挂载返回已有句柄。声明式宿主移除时自动销毁，命令式宿主由调用方销毁。']
    } };
}

function scaffold(root, name, write = false, kind = 'service') {
    assert(typeof name === 'string' && /^[a-z][a-zA-Z0-9]{1,47}$/.test(name) && !/(?:Api|Classes|Preset)$/.test(name), 'Expected a lower camel case component name');
    assert(kind === 'service' || kind === 'ui', 'Expected service or ui template');
    const ui = kind === 'ui';
    const slug = name.replace(/[A-Z]/g, letter => '-' + letter.toLowerCase());
    assert(!/^(?:con|aux|nul|prn|com[0-9]|lpt[0-9]|constructor|prototype)$/i.test(name), 'Reserved component name');
    const title = name[0].toUpperCase() + name.slice(1);
    const filename = name + '.js';
    const manifestFile = 'dist/components/components.manifest.json';
    const docsIndex = 'content/components/index.js';
    const typesFile = 'dist/index.d.ts';
    const read = file => fs.readFileSync(path.join(root, file), 'utf8');
    const policyFile = 'config/component-dependencies.json';
    const domFile = 'config/dom-boundary.json';
    const policy = JSON.parse(read(policyFile));
    const domPolicy = JSON.parse(read(domFile));
    assert(!Object.hasOwn(policy.optional, name) && !Object.hasOwn(domPolicy.components, name), 'Name already present in policy');
    const manifest = JSON.parse(read(manifestFile));
    const index = read(docsIndex);
    const types = read(typesFile);
    const componentTypeFile = 'dist/components/' + name + '.d.ts';
    const pkg = JSON.parse(read('package.json'));
    const exportPath = './components/' + name;
    assert(pkg.exports && !Object.hasOwn(pkg.exports, exportPath), 'Name already registered in package exports');
    const typeName = title + 'Api';
    pkg.exports[exportPath] = { types: './' + componentTypeFile, browser: './dist/components/' + filename,
        node: './dist/browser-noop.cjs', default: './dist/components/' + filename };
    const existing = ['dist/components', 'content/components'].flatMap(dir => fs.readdirSync(path.join(root, dir)));
    assert(![...existing, ...manifest.components].some(value => value.toLowerCase() === filename.toLowerCase()), 'Name already registered or file exists');
    assert(!types.includes(title + 'Api') && !index.includes("'./" + filename + "'"), 'Name already used in types or documentation');
    assert(!manifest.components.some(file => read('dist/components/' + file).includes("'jquanui-" + slug + "'")), 'Plugin name already used');
    const docNumber = Math.max(...Array.from(index.matchAll(/^import doc(\d+) /gm), match => Number(match[1]))) + 1;
    assert(Number.isSafeInteger(docNumber) && index.includes('export default [') && /\n\];\s*$/.test(index), 'Unsupported documentation index');
    const typeAnchor = 'export interface JquanRuntimeApi {';
    assert(types.includes(typeAnchor), 'Runtime type insertion point missing');

    const globalKey = name + 'Api';
    const install = "const api = await JquanUI.import('" + name + "');";
    const imperative = install + '\nconsole.log(api.isReady());';
    const descriptor = {
        id: name, title, chinese: title, category: '浏览器工具', version: '0.1.0',
        file: 'dist/components/' + filename, api: 'JquanUIComponents.' + globalKey,
        kind: 'service', summary: '服务组件骨架。', install,
        declarative: '<script type="module">\n' + imperative + '\n</script>',
        imperative, attrs: [], methods: [['isReady()', '注册完成后返回 true。']],
        notes: ['依赖 Core 的组件导入器。服务没有宿主节点、参数或清理步骤。']
    };
    const variant = ui ? uiTemplate(name, slug, title) : null;
    if (variant) Object.assign(descriptor, variant.descriptor);
    descriptor.examples = [
        { id: 'module', title: '模块加载', language: 'html', code: descriptor.declarative, preview: false },
        { id: 'api', title: '脚本调用', language: 'javascript', code: descriptor.imperative, preview: false }
    ];
    const source = [
        '(function (global) {',
        '    const components = global.JquanUIComponents || (global.JquanUIComponents = {});',
        '    components.' + globalKey + ' = { isReady() { return true; } };',
        "    components." + name + " = { name: 'jquanui-" + slug + "', version: '0.1.0', requires: [], install() {} };",
        '})(window);', ''
    ].join('\n');
    const declaration = variant?.types ?? ('export interface ' + typeName + ' { isReady(): boolean; }');
    const typeImport = 'import type { ' + typeName + ' } from "./components/' + name + '";\n';
    const typeExport = 'export type { ' + typeName + ' } from "./components/' + name + '";\n';
    const outputs = new Map([
        ['dist/components/' + filename, variant?.source ?? source],
        ['content/components/' + filename, '// JquanUI component documentation: ' + name + '\nexport default ' + JSON.stringify(descriptor, null, 2) + ';\n'],
        [manifestFile, read(manifestFile).replace('"components": [', '"components": [\n    "' + filename + '",')],
        [docsIndex, index.replace('export default [', "import doc" + docNumber + " from './" + filename + "';\n\nexport default [").replace(/(\r?\n)(\];\s*)$/, ',\n  doc' + docNumber + '$1$2')],
        [componentTypeFile, declaration + '\n'],
        ['package.json', JSON.stringify(pkg, null, 2) + '\n'],
        [typesFile, typeImport + typeExport + types.replace(typeAnchor, typeAnchor + "\n  import(name: '" + name + "' | '" + filename + "', options?: ComponentImportOptions): Promise<" + title + "Api>;")]
    ]);
    assert(JSON.parse(outputs.get(manifestFile)).components.includes(filename), 'Unsupported manifest formatting');
    outputs.set(policyFile, read(policyFile).replace('"optional": {', '"optional": {\n    "' + name + '": [],'));
    if (ui) {
        const domEntry = JSON.stringify({ reason: "Create the owned content in the host document", maximum: { createElement: 1 } });
        outputs.set(domFile, read(domFile).replace('"components": {', '"components": {\n    "' + name + '": ' + domEntry + ','));
    } else outputs.set(domFile, read(domFile).replace('"components": {', '"components": {\n    "' + name + '": { "reason": "Service has no native DOM calls", "maximum": {} },'));
    assert(Object.hasOwn(JSON.parse(outputs.get(policyFile)).optional, name) && Object.hasOwn(JSON.parse(outputs.get(domFile)).components, name), 'Unsupported policy formatting');
    const fixture = 'scripts/check-' + slug + (ui ? '.browser.js' : '.cjs');
    outputs.set(fixture, variant?.probe ?? [
        "'use strict';",
        "const assert = require('node:assert/strict');",
        "const fs = require('node:fs');",
        "const path = require('node:path');",
        "const vm = require('node:vm');",
        'const window = {};',
        "vm.runInNewContext(fs.readFileSync(path.resolve(__dirname, '../dist/components/" + filename + "'), 'utf8'), { window });",
        'assert.equal(window.JquanUIComponents.' + globalKey + '.isReady(), true);', ''
    ].join('\n'));
    assert(!fs.existsSync(path.join(root, fixture)), 'Check fixture already exists');

    if (write) {
        const updates = ['package.json', manifestFile, docsIndex, typesFile, policyFile, domFile];
        const original = new Map(updates.map(file => [file, read(file)]));
        const created = [];
        const written = [];
        try {
            for (const [file, data] of outputs) {
                if (original.has(file)) continue;
                const fd = fs.openSync(path.join(root, file), 'wx');
                created.push(file);
                try { fs.writeFileSync(fd, data); } finally { fs.closeSync(fd); }
            }
            for (const file of updates) {
                const old = original.get(file), data = outputs.get(file);
                written.push(file);
                fs.writeFileSync(path.join(root, file), old.includes('\r\n') ? data.replace(/\r?\n/g, '\r\n') : data);
            }
        } catch (error) {
            for (const file of written) fs.writeFileSync(path.join(root, file), original.get(file));
            for (const file of created) fs.unlinkSync(path.join(root, file));
            throw error;
        }
    }
    return [...outputs.keys()];
}
module.exports = scaffold;
