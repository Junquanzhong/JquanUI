// 用 scripts/clarity-chrome.cjs 里的单一来源刷新每个页面的侧栏与头部
const fs = require('fs');
const path = require('path');
const { buildSidebar, buildHeader } = require('./clarity-chrome.cjs');

const pagesDir = path.join(__dirname, '..', 'pages');

let touched = 0;
for (const file of fs.readdirSync(pagesDir).filter((f) => f.endsWith('.html'))) {
  const full = path.join(pagesDir, file);
  let src = fs.readFileSync(full, 'utf8');
  const before = src;

  src = src.replace(/<aside class="ce-sidebar">[\s\S]*?<\/aside>/, () => buildSidebar(file));
  src = src.replace(/<header class="ce-header">[\s\S]*?<\/header>/, () => buildHeader(file));

  if (src !== before) {
    fs.writeFileSync(full, src);
    touched += 1;
  }
}
console.log(`chrome synced in ${touched} pages`);
