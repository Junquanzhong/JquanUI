// 抽取页面里的静态可见文案，用于补齐 i18n 词条 / 检查残留。
const fs = require('fs');
const path = require('path');

const pagesDir = path.join(__dirname, '..', 'pages');
const files = fs.readdirSync(pagesDir).filter((f) => f.endsWith('.html'));
const SKIP = /^(?:[\s\d.,\-–—·|/:%()+×✕←→]*)$/;
const out = new Map();

for (const file of files) {
  let html = fs.readFileSync(path.join(pagesDir, file), 'utf8');
  html = html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ');
  html = html.replace(/<svg[\s\S]*?<\/svg>/gi, ' ');
  const texts = [];
  const re = />([^<>]+)</g;
  let m;
  while ((m = re.exec(html))) {
    const t = m[1].replace(/\s+/g, ' ').trim();
    if (!t || SKIP.test(t)) continue;
    if (!/[A-Za-z\u4e00-\u9fa5]/.test(t)) continue;
    texts.push(t);
  }
  // placeholder / aria-label / title 等属性文案
  const attrRe = /(?:placeholder|aria-label|title|data-empty-text|data-placeholder)="([^"]+)"/g;
  while ((m = attrRe.exec(html))) {
    const t = m[1].trim();
    if (t && !SKIP.test(t)) texts.push('@' + t);
  }
  texts.forEach((t) => {
    if (!out.has(t)) out.set(t, new Set());
    out.get(t).add(file);
  });
}

const list = [...out.entries()].sort((a, b) => a[0].localeCompare(b[0]));
console.log(`unique strings: ${list.length}`);
const write = process.argv.includes('--json');
if (write) {
  fs.writeFileSync(path.join(__dirname, '..', 'verification', 'clarity-copy.json'), JSON.stringify(list.map(([text, files]) => ({ text, pages: [...files] })), null, 2));
  console.log('written verification/clarity-copy.json');
} else {
  list.forEach(([text, files]) => {
    const mark = text.startsWith('@') ? 'ATTR ' : '';
    console.log(`${mark}[${[...files].length}] ${text}`);
  });
}
