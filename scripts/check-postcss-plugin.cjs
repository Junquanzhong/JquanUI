#!/usr/bin/env node
'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const postcssPlugin = require('../dist/cli/jquan-postcss-plugin.cjs');

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const fixture = fs.mkdtempSync(path.join(os.tmpdir(), 'jquan-postcss-templates-'));
try {
  fs.mkdirSync(path.join(fixture, 'templates', 'shared'), { recursive: true });
  fs.writeFileSync(path.join(fixture, 'templates', 'shared', 'header.html'), '<header>{{ title }}</header>', 'utf8');
  fs.writeFileSync(path.join(fixture, 'index.html'), '<main class="p-4"></main>', 'utf8');
  const messages = [];
  const replacements = [];
  const root = {
    result: { messages },
    walkAtRules(name, callback) {
      assert(name === 'jquanui', 'PostCSS should inspect the jquanui at-rule');
      callback({ params: 'utilities', replaceWith(value) { replacements.push(value); } });
    },
    append(value) { replacements.push(value); }
  };
  const plugin = postcssPlugin({
    root: fixture,
    input: ['index.html'],
    config: { content: ['index.html'] },
    templateInput: 'templates',
    templateRoot: 'templates',
    templateBundle: 'public/jquan.templates.js',
    templateBundleReport: 'public/jquan.templates.json'
  });
  plugin.Once(root, { postcss: { parse(value) { return value; } } });
  const output = path.join(fixture, 'public', 'jquan.templates.js');
  assert(fs.existsSync(output), 'PostCSS should emit the configured template bundle');
  assert(fs.readFileSync(output, 'utf8').includes('shared/header.html'), 'PostCSS bundle should preserve template names');
  assert(JSON.parse(fs.readFileSync(path.join(fixture, 'public', 'jquan.templates.json'), 'utf8')).count === 1, 'PostCSS should write the template dependency report');
  assert(messages.some(message => message.templateCount === 1 && message.file === 'public/jquan.templates.js'), 'PostCSS should report the template bundle asset');
  assert(replacements.length === 1, 'PostCSS should still replace the utilities directive');

  const splitReplacements = [];
  const splitRoot = {
    result: { messages: [] },
    walkAtRules(name, callback) {
      assert(name === 'jquanui', 'PostCSS split should inspect jquanui at-rules');
      callback({ params: 'baseline', replaceWith(value) { splitReplacements.push({ part: 'baseline', value }); } });
      callback({ params: 'utilities', replaceWith(value) { splitReplacements.push({ part: 'utilities', value }); } });
    },
    append() { throw new Error('split directives should replace in place'); }
  };
  const split = postcssPlugin({
    root: fixture,
    input: ['index.html'],
    config: { content: ['index.html'] },
    split: true,
    baselineOutput: 'public/jquan.base.css',
    utilitiesOutput: 'public/jquan.utilities.css'
  });
  split.Once(splitRoot, { postcss: { parse(value) { return value; } } });
  assert(splitReplacements.length === 2, 'PostCSS split should replace both CSS directives');
  assert(splitReplacements[0].value.includes('box-sizing'), 'PostCSS baseline directive should receive baseline CSS');
  assert(splitReplacements[1].value.includes('padding'), 'PostCSS utilities directive should receive utility CSS');
  assert(fs.existsSync(path.join(fixture, 'public/jquan.base.css')) && fs.existsSync(path.join(fixture, 'public/jquan.utilities.css')), 'PostCSS should write split CSS assets');
  assert(!splitReplacements[1].value.includes('--jquan-translate-x'), 'PostCSS utility directive should not duplicate baseline variables');

  const disabled = postcssPlugin({ root: fixture, input: ['index.html'], config: { content: ['index.html'] } });
  disabled.Once(root, { postcss: { parse(value) { return value; } } });
  assert(messages.filter(message => message.templateCount).length === 1, 'PostCSS should not scan templates when bundle is disabled');
  console.log('[JquanUI] PostCSS template bundle check ok');

  fs.mkdirSync(path.join(fixture, 'pages'));
  fs.writeFileSync(path.join(fixture, 'pages/index.wxml'), [
    '<!-- <view class="m-8"></view> -->',
    '<view data-class="m-9" title="class=\'m-10\'" class="flex p-4 bg-brand border rounded-lg text-sm">',
    '  <text class="py-2 {{active ? \'text-white\' : \'text-slate-900\'}} p-{{size}}">{{name}}</text>',
    '</view>'
  ].join('\n'), 'utf8');
  fs.writeFileSync(path.join(fixture, 'pages/ignored.wxml'), '<view class="m-11"/>', 'utf8');
  const wxssOptions = {
    root: fixture,
    target: 'wxss',
    input: ['pages/**/*.wxml', '!pages/ignored.wxml'],
    config: {
      theme: { extend: { colors: { brand: '#0f766e' } } },
      safelist: ['text-white', 'text-slate-900'],
      blocklist: ['text-slate-900']
    },
    utilitiesOutput: 'public/jquan.wxss',
    failOnWarn: true,
    report: 'wxss-report.json'
  };
  const wxssResult = postcssPlugin.buildExtraction(wxssOptions);
  assert(wxssResult.files.length === 1 && wxssResult.report.warnings === 0, 'WXSS should scan just the selected WXML');
  assert(wxssResult.classes.join(' ') === 'flex p-4 bg-brand border rounded-lg text-sm py-2 text-white', 'WXSS should ignore bindings/comments, honor safelist and blocklist');
  assert(wxssResult.baselineCss === '' && !wxssResult.css.includes('--') && !wxssResult.css.includes(':root'), 'WXSS should not include the web baseline');
  assert(wxssResult.css.includes('padding: 16px;') && wxssResult.css.includes('rgb(15, 118, 110)') && wxssResult.css.includes('border-width: 1px;'), 'WXSS should reuse token values and emit compatible length and color syntax');
  const scaled = postcssPlugin.buildExtraction({ ...wxssOptions, wxssRemBase: 32, wxssRemUnit: 'rpx', minify: true });
  assert(scaled.css.includes('padding:32rpx;') && scaled.css.includes('border-width:1px;'), 'WXSS should keep existing px values even in rpx mode');
  const wxssRoot = {
    result: { messages: [] },
    walkAtRules(name, callback) {
      callback({ params: 'utilities', replaceWith(value) { this.css = value; } });
    }
  };
  const helpers = { postcss: { parse(value) { return value; } } };
  postcssPlugin(wxssOptions).Once(wxssRoot, helpers);
  const wxssFile = path.join(fixture, wxssOptions.utilitiesOutput);
  assert(fs.readFileSync(wxssFile, 'utf8') === wxssResult.css, 'WXSS should write the same utilities to disk');
  assert(wxssRoot.result.messages.some(message => message.file === 'wxss-report.json'), 'WXSS diagnostics should be available as a PostCSS message');
  fs.appendFileSync(path.join(fixture, 'pages/index.wxml'), '<view class="grid shadow-md hover:bg-red-500 no-such-utility"/>');
  const partial = postcssPlugin.buildExtraction(wxssOptions);
  const skipped = partial.report.wxssSkippedRules;
  assert(skipped.length === 3 && skipped.some(item => item.selector === '.grid') && skipped.some(item => item.selector === '.shadow-md') && skipped.some(item => item.reason === 'unsupported-selector'), 'WXSS should report unsupported selectors and declarations');
  assert(partial.report.unresolvedClassCount === 1 && partial.report.warnings === 4, 'Unsupported and unknown rules should both be counted');
  require('node:assert/strict').throws(() => postcssPlugin(wxssOptions).Once(wxssRoot, helpers), /4 warning\(s\).*no-such-utility/);
  assert(fs.readFileSync(wxssFile, 'utf8') === wxssResult.css, 'Strict WXSS mode should fail before replacing the previous artifact');
  require('node:assert/strict').throws(() => postcssPlugin.buildExtraction({ ...wxssOptions, input: 'pages/missing-*.wxml' }), /No WXML files/);
  require('node:assert/strict').throws(() => postcssPlugin.buildExtraction({ ...wxssOptions, split: true }), /not supported/);
  require('node:assert/strict').throws(() => postcssPlugin.buildExtraction({ ...wxssOptions, wxssRemBase: 0 }), /positive/);
  console.log('[JquanUI] PostCSS WXSS check ok (WXML, tokens, unit conversion, diagnostics and strict output)');
} finally {
  fs.rmSync(fixture, { recursive: true, force: true });
}
