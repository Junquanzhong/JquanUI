// 给所有 <img> 补 width / height 属性（防 CLS：图片加载前就占好位）。
// 尺寸取自图片文件真实像素，不是估算。幂等：已有 width= 就跳过。
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const PAGES_DIR = path.join(ROOT, 'pages');

function jpegSize(buf) {
  if (buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let offset = 2;
  while (offset < buf.length) {
    if (buf[offset] !== 0xff) { offset += 1; continue; }
    const marker = buf[offset + 1];
    const length = buf.readUInt16BE(offset + 2);
    // SOF0..SOF15（排除 DHT=C4, JPG=C8, DAC=CC）
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return { height: buf.readUInt16BE(offset + 5), width: buf.readUInt16BE(offset + 7) };
    }
    if (marker === 0xd9 || marker === 0xda) break;
    offset += 2 + length;
  }
  return null;
}

function pngSize(buf) {
  if (buf.readUInt32BE(0) !== 0x89504e47) return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

function webpSize(buf) {
  if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WEBP') return null;
  const kind = buf.toString('ascii', 12, 16);
  if (kind === 'VP8X') {
    return { width: 1 + buf.readUIntLE(24, 3), height: 1 + buf.readUIntLE(27, 3) };
  }
  if (kind === 'VP8 ') {
    return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
  }
  if (kind === 'VP8L') {
    const bits = buf.readUInt32LE(21);
    return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
  }
  return null;
}

const sizeCache = new Map();
function sizeOf(file) {
  if (sizeCache.has(file)) return sizeCache.get(file);
  let size = null;
  try {
    const buf = fs.readFileSync(file);
    const ext = path.extname(file).toLowerCase();
    if (ext === '.jpg' || ext === '.jpeg') size = jpegSize(buf);
    else if (ext === '.png') size = pngSize(buf);
    else if (ext === '.webp') size = webpSize(buf);
  } catch (error) {
    size = null;
  }
  sizeCache.set(file, size);
  return size;
}

let patched = 0;
let skipped = 0;
const unresolved = [];

for (const name of fs.readdirSync(PAGES_DIR).filter((n) => n.endsWith('.html'))) {
  const target = path.join(PAGES_DIR, name);
  const html = fs.readFileSync(target, 'utf8');
  const next = html.replace(/<img\b[^>]*>/g, (tag) => {
    if (/\swidth=/.test(tag)) { skipped += 1; return tag; }
    const srcMatch = /src="([^"]+)"/.exec(tag);
    if (!srcMatch) return tag;
    const rel = srcMatch[1].split('?')[0];
    if (/^(https?:)?\/\//.test(rel) || rel.startsWith('data:')) return tag;
    const file = path.resolve(PAGES_DIR, rel);
    const size = sizeOf(file);
    if (!size) { unresolved.push(`${name}: ${rel}`); return tag; }
    patched += 1;
    return tag.replace('<img', `<img width="${size.width}" height="${size.height}"`);
  });
  if (next !== html) fs.writeFileSync(target, next);
}

console.log(`img 尺寸: 新补 ${patched} 个，已有 ${skipped} 个` + (unresolved.length ? `，无法解析 ${unresolved.length} 个` : ''));
if (unresolved.length) console.log(unresolved.slice(0, 10).join('\n'));

module.exports = {};
