'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const dir = path.join(root, 'fonts');
const files = fs.readdirSync(dir, {recursive:true}).filter(f=>/\.woff2$/i.test(f));
const oversized = files.filter(f=>fs.statSync(path.join(dir,f)).size > 300000);
assert(!oversized.length, 'WOFF2 over 300 KB (300000 bytes): ' + oversized.join(', '));
const css = fs.readFileSync(path.join(root,'css/JquanUIex@3.0.css'),'utf8');
assert(css.includes('@import url("../fonts/ex-vf/faces.css")'));
const faces = fs.readFileSync(path.join(dir,'ex-vf/faces.css'),'utf8');
for (const [block] of (css+'\n'+faces).matchAll(/@font-face\s*\{[^}]*\}/gi)) {
  assert.equal((block.match(/font-display\s*:/gi)||[]).length,1,'Require one font-display per face');
}
const fontkit = require('fontkit');
const families = new Map();
const refs = new Set();
for (const [,family,name,ranges] of faces.matchAll(/font-family:\s*"([^"]+)"; src: url\("\.\/([\w-]+\.woff2)"\)[^}]*unicode-range:\s*([^;]+);/g)) {
  assert(!refs.has(name)); refs.add(name);
  const face = fontkit.openSync(path.join(dir,'ex-vf',name));
  assert(face.variationAxes.wght, 'Missing weight axis: '+name);
  if (!families.has(family)) families.set(family,new Set());
  const seen = families.get(family), expected = [];
  for (const part of ranges.split(',')) {
    const [,a,b] = /^U\+([A-F0-9]+)(?:-([A-F0-9]+))?$/.exec(part);
    for(let n=parseInt(a,16); n<=parseInt(b||a,16); n++) {
      assert(!seen.has(n),'Overlapping range: '+part);
      seen.add(n); expected.push(n);
    }
  }
  assert.deepEqual(face.characterSet,expected,name+' unicode-range does not match font');
}
assert.equal(refs.size, fs.readdirSync(path.join(dir,'ex-vf')).filter(f=>f.endsWith('.woff2')).length);
assert.equal(families.get('MiSans VF')?.size,29571);
assert.equal(families.get('MonaSans VF')?.size,546);
console.log('[JquanUI] fonts ok ('+files.length+' WOFF2, '+refs.size+' variable subsets, 300 KB limit)');
