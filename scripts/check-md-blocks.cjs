'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const source = fs.readFileSync(require.resolve('../dist/components/mdBlocks.js'), 'utf8');
const window = {};
require('node:vm').runInNewContext(source, {window});
const { parse, serialize } = window.JquanUIComponents.mdBlocksApi;
const samples = [
    '::: note 标题\n第一段\n:::\n:::tip\n**加粗**\n:::',
    '::: details 答案 open\r\n列表\r\n:::\r\n',
    '::: steps\n1. 安装\n2. 运行\n:::\n',
    '::: cards cols=3\n::: card 一\n::: warn 注意\n保持原文\n:::\n:::\n::: card 二\n内容\n:::\n:::',
    '::: danger\n~~~js\n:::\n~~~\n:::',
    '::: cards cols=2\n::: card\n:::\n:::'
];
function strip(list) {
    return list.map(({type,attrs,children,raw})=>children && type!=='literal' ? {type,attrs,children:strip(children)} : {type,raw});
}
for (const sample of samples) {
    const initial = parse(sample);
    assert.deepEqual(strip(parse(serialize(initial))), strip(initial));
    assert.equal(serialize(parse(serialize(initial))), serialize(initial));
}
assert.equal(parse(samples[0])[1].attrs.tone,'tip');
assert.equal(parse(samples[1])[0].attrs.open,true);
assert.equal(parse(samples[2])[0].type,'steps');
assert.equal(parse(samples[3])[0].children[0].children[0].attrs.tone,'warn');
assert.equal(parse(samples[4])[0].children[0].raw,'~~~js\n:::\n~~~\n');
for (const src of ['::: future\r\n::: warn\r\n:::\r\n:::\r\n', '::: cards cols=9\n:::', '::: warn\n正文\n## 后续', '::: details\n::: tip\n:::\n']) {
    assert.equal(parse(src)[0].type,'literal');
    assert.equal(serialize(parse(src)),src);
}
for (const src of ['\\::: tip\n:::', '\x60\x60\x60\x60md\n::: note\n\x60\x60\x60\n:::\n\x60\x60\x60\x60', '    ::: warn\n    :::']) {
    assert.equal(parse(src)[0].type,'markdown');
    assert.equal(serialize(parse(src)),src);
}
const deep = '::: note\n'.repeat(5000) + '内容\n' + ':::\n'.repeat(5000);
const tree = parse(deep);
assert.equal(tree[0].children[0].children[0].children[0].type,'literal');
assert.equal(serialize(tree),deep);
const edit = parse(samples[1]);
edit[0].attrs.title = '修改';
edit[0].attrs.open = false;
assert.equal(serialize(edit),'::: details 修改\r\n列表\r\n:::\r\n');
assert.equal(serialize([{source:'html',type:'html',raw:'<aside>原文</aside>'}]),'<aside>原文</aside>');
assert.throws(()=>serialize([{...parse(samples[3])[0],attrs:{cols:5}}]),/columns/);
const size = require('node:zlib').gzipSync(source).length;
assert(size<3072);
console.log('[JquanUI] mdBlocks ok (four families, lossless fallback, depth, edits, gzip '+size+' bytes)');
