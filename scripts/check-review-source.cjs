'use strict';
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const assert = require('node:assert/strict');
const {spawnSync} = require('node:child_process');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'jquan-review-source-'));
const html = path.join(dir, '首页.html'), other = path.join(dir, 'other.html'), plan = path.join(dir, 'review.json');
const external = path.join(dir, '外部脚本.mjs');
const bindings = path.join(dir, 'handles.mjs');
const bridge = path.join(dir, 'bridge.mjs');
const entry = path.join(dir, 'entry.mjs');
const key = '[data-jq-review-key="hero"]';
const make = (field, before, after) => ({field, before, after, tag:'h1', label:'标题', status:'ready', target:{stable:true, selector:key}});
const text = make('text:2', 'A & B', '新标题');
const size = make('utility:font-size', ['text-md'], ['text-lg']);
const title = make('attribute:title', null, '产品');
const source = '<!doctype html>\r\n<!-- <h1 data-jq-review-key="hero"> -->\r\n<h1 id="a:b" data-jq-review-key="hero"\r\n class="flex md:text-xl text-md"><b>旧</b><!--gap-->A &amp; B</h1>\r\n<template><i data-jq-review-key="hero"></i></template>';
const cli = path.join(__dirname, 'review-source.cjs');
try {
    fs.writeFileSync(html, source);
    function run(changes, expected, code, schemaVersion = 1, flags = []) {
        const input = JSON.stringify({schemaVersion, createdAt:'2026-12-13T00:00:00Z', page:'/', changes});
        fs.writeFileSync(plan, input);
        const files = [html, other, external, entry, bridge, bindings].filter(f => fs.existsSync(f));
        const originals = files.map(f => fs.readFileSync(f));
        const result = spawnSync(process.execPath, [cli, ...flags, plan, ...files], {encoding:'utf8'});
        assert.equal(result.status, code, result.stderr);
        assert.match(code ? result.stderr : result.stdout, expected);
        if (code) assert.equal(result.stdout, '');
        assert.deepEqual(files.map(f => fs.readFileSync(f)), originals);
        assert.equal(fs.readFileSync(plan, 'utf8'), input);
        return result.stdout;
    }
    const output = run([text, size, title], /首页\.html:4:\d+ .*text:2\n- "A & B"\n\+ "新标题"/, 0);
    assert.match(output, /首页\.html:4:2 .*utility:font-size\n- \["text-md"\]\n\+ \["text-lg"\]/);
    assert.match(output, /首页\.html:3:1 .*attribute:title\n- null\n\+ "产品"/);
    const id = {...text, target:{stable:true, selector:'#a\\:b'}};
    const jsNote = {...make('text:0','审查 & 定稿','已定稿'), target:{stable:true,selector:'#js-note'}};
    const jsSource = "target.innerHTML = '<h1 id=\"js-note\">' +\r\n  '审查 &amp; 定稿</h1>';";
    fs.writeFileSync(external, jsSource);
    run([jsNote], /外部脚本\.mjs:2:4 #js-note text:0 \[innerHTML\]/, 0, 1, ['--templates']);
    const declaredNote = [
        'const message = "错误的外层文案";',
        '{ const message = "审查 &amp; 定稿";',
        '  const opening = \'<h1 id="js-note">\';',
        '  const markup = opening + message + "</h1>";',
        '  target.innerHTML = markup; }'
    ];
    fs.writeFileSync(external, declaredNote.join('\r\n'));
    run([jsNote], /外部脚本\.mjs:2:20 #js-note text:0 \[innerHTML\]/, 0, 1, ['--templates']);
    fs.writeFileSync(external, declaredNote.join('\n').replace('{ const message', '{ let message'));
    run([jsNote], /target-not-found/, 2, 1, ['--templates']);
    const interpolated = [
        'const key = "js-note";',
        'const label = "审查 &amp; 定稿";',
        'const title = `${label}`;',
        'const markup = `<h1 id="${key}" class="text-md">${title}</h1>`;',
        'target.innerHTML = markup;'
    ].join('\r\n');
    fs.writeFileSync(external, interpolated);
    const htmlDiff = run([jsNote, {...size, target:jsNote.target}],
        /外部脚本\.mjs:2:16 #js-note text:0 \[innerHTML\]/, 0, 1, ['--templates']);
    assert.match(htmlDiff, /外部脚本\.mjs:4:33 #js-note utility:font-size \[innerHTML\]/);
    for (const position of ['beforebegin', 'afterbegin', 'beforeend', 'afterend']) {
        fs.writeFileSync(external, interpolated.replace('target.innerHTML = markup;', 'target.insertAdjacentHTML("' + position + '", markup);'));
        run([jsNote], /外部脚本\.mjs:2:16 #js-note text:0 \[insertAdjacentHTML\]/, 0, 1, ['--templates']);
    }
    for (const dynamic of ['${readLabel()}', '${state.label}', '${unknown}', '${42}']) {
        fs.writeFileSync(external, interpolated.replace('${title}', dynamic));
        run([jsNote], /target-not-found/, 2, 1, ['--templates']);
    }
    fs.writeFileSync(external, interpolated + '\ntarget.insertAdjacentHTML("afterend", markup);');
    run([jsNote], /target-ambiguous/, 2, 1, ['--templates']);
    fs.writeFileSync(external, jsSource);
    fs.writeFileSync(other, '<script>' + jsSource + '</script>');
    run([jsNote], /target-ambiguous/, 2, 1, ['--templates']);
    fs.unlinkSync(external);
    run([jsNote], /other\.html:2:4 #js-note text:0 \[innerHTML\]/, 0, 1, ['--templates']);
    fs.writeFileSync(other, '<script>target.innerHTML = html + \'<h1 id="js-note">审查 &amp; 定稿</h1>\';</script>');
    run([jsNote], /target-not-found/, 2, 1, ['--templates']);
    fs.unlinkSync(other);
    run([text], /target-ambiguous/, 2, 1, ['--templates']);
    const templateKey = {selector:'[data-jq-review-key="note"]', stable:true};
    const note = {...make('text:0','模板文字','新文字'), target:templateKey};
    fs.writeFileSync(other, '<template><h1 data-jq-review-key="note" class="text-blue-600/50 font-medium bg-white">模板文字</h1></template>');
    run([note], /target-not-found/, 2);
    run([note, {...make('utility:color',['text-blue-600/50'],['text-red-600']), target:templateKey}],
        /utility:color \[template line 1\]\n- \["text-blue-600\/50"\]/, 0, 1, ['--templates']);
    run([note, {...make('utility:font-weight',['font-bold'],['font-normal']), target:templateKey}],
        /before-mismatch/, 2, 1, ['--templates']);
    fs.unlinkSync(other);
    run([id], /text:2/, 0);
    run([text, id], /duplicate-field/, 2);
    run([size, {...text, before:'stale'}], /before-mismatch/, 2);
    run([{...text, tag:'p'}], /tag-mismatch/, 2);
    run([{...text, target:{stable:true, selector:'#missing'}}], /target-not-found/, 2);
    run([{...text, target:{stable:false, selector:'h1'}}], /target-not-ready/, 2);
    run([{...text, field:'component:tabs.loop'}], /schema-mismatch/, 2);
    fs.writeFileSync(other, [
        '<section id="carousel" data-carousel-autoplay="false" data-carousel-progress="false"',
        '  data-carousel-indicators="true" data-carousel-interval="4400"></section>',
        '<div id="tabs" data-tabs-loop="true" data-tabs-autoplay="false" data-tabs-interval="2400"></div>',
        '<select id="select" disabled="false" data-select-clearable="true" data-select-searchable="false"></select>'
    ].join('\n'));
    const option = (component, name, before, after) => ({
        ...make('component:' + component + '.' + name, before, after),
        tag: {carousel:'section', tabs:'div', select:'select'}[component],
        target: {selector:'#' + component, stable:true}
    });
    const componentChanges = [
        option('carousel','autoplay',false,true), option('carousel','progress',false,true),
        option('carousel','indicators',true,false), option('carousel','interval',4400,5000),
        option('tabs','loop',true,false), option('tabs','autoplay',false,true), option('tabs','interval',2400,1600),
        option('select','disabled',true,false), option('select','clearable',true,false), option('select','searchable',false,true)
    ];
    const mapped = run(componentChanges, /other\.html:2:35 #carousel component:carousel.interval \[data-carousel-interval\]/, 0, 2);
    assert.equal(mapped.split('\n+ ').length - 1, 10);
    assert.match(mapped, /component:select.disabled \[disabled\]\n- true\n\+ false/);
    run([text, option('tabs','loop',false,true)], /before-mismatch/, 2, 2);
    run([option('tabs','interval',2400,600)], /unsupported-value/, 2, 2);
    run([option('select','clearable',true,'false')], /unsupported-value/, 2, 2);
    run([{...text, field:'component:popover.open'}], /unsupported-field/, 2, 2);
    run([{...text, field:'component:select.disabled'}], /component-tag-mismatch/, 2, 2);
    fs.writeFileSync(other, '<div id="tabs" data-tabs-loop="{{loop}}"></div>');
    run([option('tabs','loop',true,false)], /component-attribute-needs-review/, 2, 2);
    run([option('tabs','interval',3200,5000)], /component-attribute-missing/, 2, 2);
    const loop = {...option('tabs','loop',true,false), target:{selector:'[data-jq-review-key="hero-tabs"]',stable:true}};
    const mount = (code, expected, status) => {
        fs.writeFileSync(other, '<div id="tabs" data-jq-review-key="hero-tabs" data-tabs-loop="false"></div>\r\n' +
            '<script type="module">const api = await JquanUI.import("tabs");\r\n' + code + '</script>');
        run([text, loop], expected, status, 2, ['--mount']);
    };
    mount('api.mount("#tabs", {loop:true});', /other\.html:3:26 .*\[mount\(\).loop\]\n- true\n\+ false/, 0);
    mount('api.mount("#tabs", {loop:false});', /before-mismatch/, 2);
    mount('api.mount("#tabs", {loop:runtimeValue});', /mount-value-needs-review/, 2);
    mount('api.mount("#tabs", {loop:true, ...overrides});', /mount-options-needs-review/, 2);
    mount('api.mount("#tabs", {loop:true});api.mount("#tabs", {});', /mount-target-ambiguous/, 2);
    mount('function other(api){ api.mount("#tabs", {loop:true}); }', /mount-binding-needs-review/, 2);
    mount('api.mount(dynamicTarget, {loop:false});api.mount("#tabs", {loop:true});', /mount-target-needs-review/, 2);
    fs.writeFileSync(other, '<div id="tabs" data-jq-review-key="hero-tabs"></div><script type="module" src="./外部脚本.mjs"></script>');
    fs.writeFileSync(external, 'const x = await JquanUI.import("tabs");\r\nx.mount("#tabs", {loop:true});');
    run([text, loop], /外部脚本\.mjs:2:24 .*\[mount\(\).loop\]\n- true\n\+ false/, 0, 2, ['--mount']);
    run([text, {...loop, before:false}], /before-mismatch .*外部脚本\.mjs:2:24/, 2, 2, ['--mount']);
    mount('api.mount("#tabs", {loop:true});', /mount-target-ambiguous/, 2);
    fs.writeFileSync(other, '<div id="tabs" data-jq-review-key="hero-tabs"></div>');
    fs.writeFileSync(external, 'import { tabs as api } from "./handles.mjs";\napi.mount("#tabs", {loop:true});');
    run([loop], /mount-module-missing: .*handles\.mjs/, 2, 2, ['--mount']);
    fs.writeFileSync(bindings, 'export const tabs = await JquanUI.import("tabs");');
    run([loop], /外部脚本\.mjs:2:26 .*\[mount\(\).loop\]/, 0, 2, ['--mount']);
    fs.writeFileSync(bindings, 'const tabs = await JquanUI.import("tabs");');
    run([loop], /mount-binding-needs-review/, 2, 2, ['--mount']);
    fs.writeFileSync(external, 'import { uiTabs as api } from "./entry.mjs";\napi.mount("#tabs", {loop:true});');
    fs.writeFileSync(entry, 'export { middle as uiTabs } from "./bridge.mjs";');
    fs.writeFileSync(bridge, 'export { tabs as middle } from "./handles.mjs";');
    fs.writeFileSync(bindings, 'export const tabs = await JquanUI.import("tabs");');
    run([text, loop], /外部脚本\.mjs:2:26 .*\[mount\(\).loop\]\n- true\n\+ false/, 0, 2, ['--mount']);
    fs.writeFileSync(bridge, 'export { uiTabs as middle } from "./entry.mjs";');
    run([text, loop], /mount-export-cycle: .*entry\.mjs \(uiTabs\)/, 2, 2, ['--mount']);
    fs.unlinkSync(bridge);
    run([text, loop], /mount-module-missing: .*bridge\.mjs/, 2, 2, ['--mount']);
    fs.writeFileSync(external, 'import { tabs as api } from "./entry.mjs";\napi.mount("#tabs", {loop:true});');
    fs.writeFileSync(entry, 'export * from "./handles.mjs"; export * from "./bridge.mjs";');
    fs.writeFileSync(bridge, 'export * from "./handles.mjs";');
    run([loop], /外部脚本\.mjs:2:26/, 0, 2, ['--mount']); // Diamond with one originating declaration.
    fs.writeFileSync(bridge, 'export const tabs = await JquanUI.import("tabs");');
    run([text, loop], /mount-export-ambiguous: .*bridge\.mjs .*handles\.mjs/, 2, 2, ['--mount']);
    fs.appendFileSync(entry, ' export { tabs } from "./handles.mjs";');
    run([loop], /外部脚本\.mjs:2:26/, 0, 2, ['--mount']);
    fs.writeFileSync(entry, 'export * from "./handles.mjs"; export const tabs = {};');
    run([loop], /mount-binding-needs-review/, 2, 2, ['--mount']);
    fs.writeFileSync(entry, 'export * from "./bridge.mjs";');
    fs.writeFileSync(bridge, 'export * from "./entry.mjs"; export * from "./handles.mjs";');
    run([loop], /外部脚本\.mjs:2:26/, 0, 2, ['--mount']);
    fs.writeFileSync(bridge, 'export * from "./entry.mjs";');
    run([loop], /mount-export-cycle/, 2, 2, ['--mount']);
    fs.writeFileSync(entry, 'export * from "./handles.mjs"; export * from "./omitted.mjs";');
    run([text, loop], /mount-module-missing: .*omitted\.mjs/, 2, 2, ['--mount']);
    fs.writeFileSync(entry, 'export * from "./handles.mjs";');
    fs.writeFileSync(external, 'import { default as api } from "./entry.mjs";\napi.mount("#tabs", {loop:true});');
    fs.writeFileSync(bindings, 'export { tabs as default } from "./bridge.mjs";');
    fs.writeFileSync(bridge, 'export const tabs = await JquanUI.import("tabs");');
    run([loop], /mount-binding-needs-review/, 2, 2, ['--mount']);
    fs.unlinkSync(bridge);
    fs.unlinkSync(entry);
    fs.unlinkSync(bindings);
    fs.unlinkSync(external);
    fs.writeFileSync(other, '<h1 data-jq-review-key="hero">duplicate</h1>');
    run([text], /target-ambiguous/, 2);
    console.log('[JquanUI] review source ok (static locations, field diffs, conflict isolation, unchanged inputs)');
} finally {
    for (const file of [plan, html, other, external, bindings, bridge, entry]) if (fs.existsSync(file)) fs.unlinkSync(file);
    fs.rmdirSync(dir);
}
