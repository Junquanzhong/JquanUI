#!/usr/bin/env node
/* GreenLoop 静态闸门：页面外壳一致性、禁止项、内部链接可达、gl-* 类是否有定义 */
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const pagesDir = path.join(root, 'pages');
const themeCss = fs.readFileSync(path.join(root, 'design-system/tokens/greenloop-theme.css'), 'utf8');
const configJs = fs.readFileSync(path.join(root, 'design-system/tokens/greenloop.config.js'), 'utf8');

const files = fs.readdirSync(pagesDir).filter((f) => f.endsWith('.html')).sort();
const definedClasses = new Set();
for (const m of (themeCss + configJs).matchAll(/\.(gl-[a-z0-9-]+)/g)) definedClasses.add(m[1]);
for (const m of configJs.matchAll(/'(gl-[a-z0-9-]+)':/g)) definedClasses.add(m[1]);

const problems = [];
const stats = [];

for (const file of files) {
  const html = fs.readFileSync(path.join(pagesDir, file), 'utf8');
  const has = (re) => re.test(html);

  if (!/<title>[^<]{4,}<\/title>/.test(html)) problems.push(`${file}: 缺少 title`);
  if (!/name="description"/.test(html)) problems.push(`${file}: 缺少 description`);
  if (!/name="theme-color"/.test(html)) problems.push(`${file}: 缺少 theme-color`);
  if (!/viewport-fit=cover/.test(html)) problems.push(`${file}: viewport 缺 viewport-fit=cover`);
  if (has(/<style[\s>]/i)) problems.push(`${file}: 出现了页面级 <style>`);
  if (has(/\sstyle="/)) problems.push(`${file}: 出现了 inline style`);
  if (has(/href="#"/)) problems.push(`${file}: 存在空锚点 href="#"`);
  if (!/gl-theme/.test(html)) problems.push(`${file}: 缺少主题引导脚本`);
  if (!/JquanUI@Core\.min\.js/.test(html)) problems.push(`${file}: 未引入 core`);
  if (!/window\.JquanUI\|\|document\.write/.test(html)) problems.push(`${file}: 缺少 core 本地兜底`);
  if (!/gl-shell\.js/.test(html)) problems.push(`${file}: 未引入 gl-shell.js`);

  // gl-* 类必须有定义，避免静默失效
  const used = new Set();
  for (const m of html.matchAll(/class="([^"]*)"/g)) {
    for (const cls of m[1].split(/\s+/)) if (cls.startsWith('gl-')) used.add(cls);
  }
  for (const cls of used) if (!definedClasses.has(cls)) problems.push(`${file}: 未定义的类 ${cls}`);

  // 内部链接必须落到真实文件
  for (const m of html.matchAll(/href="([^"#:]+\.html)[^"]*"/g)) {
    const target = path.join(pagesDir, m[1]);
    if (!fs.existsSync(target)) problems.push(`${file}: 死链 ${m[1]}`);
  }

  stats.push({ file, glClasses: used.size, bytes: Buffer.byteLength(html) });
}

const totalBytes = stats.reduce((s, x) => s + x.bytes, 0);
console.log(`页面 ${files.length} 个，合计 ${(totalBytes / 1024).toFixed(1)} KB`);
for (const s of stats) console.log(`  ${s.file.padEnd(20)} ${String(s.glClasses).padStart(3)} 类  ${(s.bytes / 1024).toFixed(1)} KB`);

if (problems.length) {
  console.error(`\n✗ ${problems.length} 个问题`);
  for (const p of problems) console.error('  - ' + p);
  process.exit(1);
}
console.log('\n✓ 全部通过');
