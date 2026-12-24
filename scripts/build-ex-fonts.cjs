'use strict';
// Offline build: original fonts stay outside the web font tree.
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const subset = require('subset-font'), fontkit = require('fontkit');
const root = path.resolve(__dirname, '..');
if (!process.argv[2]) throw Error('Usage: node scripts/build-ex-fonts.cjs <source-fonts-directory> [output-directory]');
const input = path.resolve(process.argv[2]);
const output = path.resolve(process.argv[3] || path.join(root, 'fonts/ex-vf'));
const common = [...fs.readFileSync(path.join(root, 'config/ex-common-cn.txt'), 'utf8').trim()].map(c => c.codePointAt(0));
assert.equal(new Set(common).size, 2000);
const hex = n => n.toString(16).toUpperCase().padStart(4, '0');
function ranges(points) {
  const out = [];
  for (let i=0; i<points.length; i++) {
    const a = points[i];
    while (points[i+1] === points[i]+1) i++;
    out.push('U+'+hex(a)+(a === points[i] ? '' : '-'+hex(points[i])));
  }
  return out.join(',');
}
async function main() {
  const files = new Map(), faces = [], families = [];
  for (const [id, name, file] of [
    ['mi','MiSans VF','MiSans/MiSansVF.ttf'],
    ['mona','MonaSans VF','mona-sans/MonaSansVF[wdth,wght,opsz,ital].woff2']
  ]) {
    const source = fs.readFileSync(path.join(input, file));
    const original = fontkit.create(source), axes = original.variationAxes;
    assert(!original['OS/2'].fsType.noSubsetting);
    const remaining = new Set(original.characterSet);
    const seen = new Set();
    let count = 0;
    async function emit(codes, group) {
      const points = codes.slice().sort((a,b) => a-b);
      const bytes = await subset(source, String.fromCodePoint(...points), {
        targetFormat:'woff2', preserveNameIds:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,16,17]
      });
      if (bytes.length > 300000) {
        assert(points.length > 1);
        const mid = Math.ceil(codes.length / 2);
        await emit(codes.slice(0,mid),group);
        return emit(codes.slice(mid),group);
      }
      const face = fontkit.create(bytes);
      assert.deepEqual(face.characterSet, points, id+' subset cmap mismatch');
      for (const [key, axis] of Object.entries(axes)) {
        for (const k of ['min','max','default']) assert.equal(face.variationAxes[key]?.[k],axis[k],id+' '+key);
      }
      for (const c of points) { assert(!seen.has(c)); seen.add(c); }
      const filename = id+'-'+group+'-'+String(count++).padStart(3,'0')+'.woff2';
      files.set(filename,bytes);
      faces.push('@font-face { font-family: "'+name+'"; src: url("./'+filename+'") format("woff2"); font-weight: '+axes.wght.min+' '+axes.wght.max+'; font-style: normal; font-display: swap; unicode-range: '+ranges(points)+'; }');
    }
    const take = async (codes, size, group) => {
      const subset = codes.filter(c => remaining.delete(c));
      for (let i=0; i<subset.length; i+=size) await emit(subset.slice(i,i+size),group);
    };
    if (id === 'mi') {
      await take([...remaining].filter(c => c <= 255 || (c>=0x2000 && c<0x2070) || (c>=0x3000 && c<=0x303f) || (c>=0xff01 && c<=0xff60)),600,'base');
      await take(common,320,'common');
      await take([...remaining],256,'ext');
    } else {
      await take([...remaining].filter(c => c<=255),256,'latin');
      await take([...remaining],546,'ext');
    }
    assert.equal(seen.size,original.characterSet.length);
    families.push({id,codepoints:seen.size,count});
  }
  fs.mkdirSync(output,{recursive:true});
  for (const [file, bytes] of files) fs.writeFileSync(path.join(output,file),bytes);
  fs.writeFileSync(path.join(output,'faces.css'),faces.join('\n')+'\n');
  console.log(JSON.stringify({families,maxBytes:Math.max(...[...files.values()].map(b=>b.length))}));
}
main().catch(e=>{console.error(e);process.exitCode=1});
