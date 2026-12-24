'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname,'..');
const {extractFromSource} = require('../dist/index.cjs');
const sample = '<p class="p-4"></p>';
for (const ex of [true, { href: './custom.css' }]) {
  const config = Object.freeze({ ex });
  assert.equal(extractFromSource(sample,{config}).utilityCss, extractFromSource(sample).utilityCss);
  assert.equal(config.ex, ex);
}
const cases = {
  'supports-grid-lanes:grid-lanes':'display: grid-lanes',
  'stuck-top:shadow-md':'@container scroll-state(stuck: top)',
  'snapped-x:opacity-100':'scroll-state(snapped: x)',
  'scrollable-bottom:block':'scroll-state(scrollable: bottom)',
  'supports-base-select:appearance-base-select':'appearance: base-select',
  'picker-select:rounded-xl':'::picker(select)',
  'corner-squircle':'corner-shape: squircle',
  'border-shape-[circle(50%)]':'border-shape: circle(50%)',
  'scroll-marker-group-after':'scroll-marker-group: after',
  'scroll-marker:content-empty':'::scroll-marker',
  'scroll-button-left:content-empty':'::scroll-button(left)',
  'text-contrast':'contrast-color(',
  'stagger-siblings':'sibling-index()',
  'w-siblings':'sibling-count()',
  'details-content:overflow-hidden':'::details-content',
  'w-anchor':'anchor-size(width)', 'h-anchor':'anchor-size(height)',
  'reading-progress':'animation-timeline: scroll(root block)',
  'reveal-on-scroll':'animation-range: entry 0% cover 30%',
  '@style-[--density:compact]:p-2':'@container style(--density: compact)',
  'scoped:bg-white':'@scope ([data-jq-scope]) to ([data-jq-scope-end])',
  'variant-danger':'--variant: danger',
  'bg-variant':'if(style(--variant: danger)',
  'print:orphans-3':'orphans: 3', 'print:widows-2':'widows: 2',
  'page-name-[receipt]':'page: receipt', 'print:break-before-recto':'break-before: recto',
  'prose-cn':'text-spacing-trim: space-first', 'headline-cn':'hanging-punctuation: first last',
  'vertical-cn':'writing-mode: vertical-rl'
};
for(const state of ['playing','paused','muted','seeking','buffering']) cases[state+':block']='selector(*:'+state+')';
const html = '<div class="'+Object.keys(cases).join(' ')+'"></div>';
const {utilityCss,baselineCss,runtime} = extractFromSource(html);
for (const [token,fragment] of Object.entries(cases)) {
  assert(runtime.api.resolve(token)?.css.includes(fragment),token);
  assert(utilityCss.includes(fragment),'missing in extracted CSS: '+token);
}
assert(utilityCss.includes('@media print') && utilityCss.includes('prefers-reduced-motion: no-preference'));
assert(utilityCss.includes('var(--jq-variant-paint,') && utilityCss.includes('@supports (color: if('));
assert(baselineCss.includes('@property --jq-reading'));
assert.equal(runtime.api.resolve('@style-[density:compact]:block'),null);
const sheet=fs.readFileSync(path.join(root,'dist/print.css'),'utf8');
for(const q of ['@page jq-a4 ', '@page jq-a4-wide ', '@page jq-letter ', '.print-only', '.no-print', '.print-report'])assert(sheet.includes(q),q);
console.log('[JquanUI] CSS 4.75 extraction ok ('+Object.keys(cases).length+' cases)');
