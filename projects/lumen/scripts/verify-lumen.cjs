#!/usr/bin/env node
/* 浮光 Lumen · 静态闸门
   逐页检查：元信息 / 禁止页面级样式 / 空锚点 / 资源接线 / lp-* 类是否有定义 /
   图标类是否真的存在于 Phosphor 字体 / 内部链接是否可达。
*/
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PAGES = path.join(ROOT, 'pages');
const THEME = fs.readFileSync(path.join(ROOT, 'design-system/tokens/lumen-theme.css'), 'utf8');
const CONFIG = fs.readFileSync(path.join(ROOT, 'design-system/tokens/lumen.config.js'), 'utf8');
const REG = fs.readFileSync(path.join(ROOT, '../../assets/phosphor/regular/style.css'), 'utf8');
const FILL = fs.readFileSync(path.join(ROOT, '../../assets/phosphor/fill/style.css'), 'utf8');

const files = fs.readdirSync(PAGES).filter((f) => f.endsWith('.html')).sort();
const known = new Set(files);

let errors = 0;
const rows = [];

for (const file of files) {
  const html = fs.readFileSync(path.join(PAGES, file), 'utf8');
  const problems = [];

  // 1. 元信息
  if (!/<title>[^<]{4,}<\/title>/.test(html)) problems.push('缺少有效 <title>');
  if (!/name="description" content="[^"]{10,}"/.test(html)) problems.push('缺少 description');
  if (!/name="theme-color"/.test(html)) problems.push('缺少 theme-color');
  if (!/viewport-fit=cover/.test(html)) problems.push('viewport 缺 viewport-fit=cover');
  if (!/<html lang="zh-CN" data-theme="/.test(html)) problems.push('html 未带 lang 或 data-theme');

  // 2. 样式纪律
  if (/<style[\s>]/i.test(html)) problems.push('出现页面级 <style>');
  if (/\sstyle="/.test(html)) problems.push('出现 inline style=');
  if (/href="#"/.test(html)) problems.push('存在空锚点 href="#"');

  // 3. 资源接线
  [
    ['regular/style.css', '未引入 Phosphor regular'],
    ['fill/style.css', '未引入 Phosphor fill'],
    ['lumen-theme.css?v=', '未引入主题层'],
    ['lumen.config.js?v=', '未引入 tokens 配置'],
    ['jquanui@4.75.0', '未使用 4.75 CDN'],
    ['dist/core/JquanUI@Core.min.js', '缺少本地 core 兜底'],
    ['scripts/lp-shell.js?v=', '未引入壳层脚本']
  ].forEach(([needle, msg]) => { if (!html.includes(needle)) problems.push(msg); });

  // 4. lp-* 类必须有定义
  const classes = new Set();
  html.replace(/class="([^"]+)"/g, (_, v) => {
    v.split(/\s+/).forEach((c) => { if (c.startsWith('lp-')) classes.add(c); });
    return '';
  });
  classes.forEach((c) => {
    const inTheme = THEME.includes('.' + c);
    const inConfig = CONFIG.includes("'" + c + "'");
    if (!inTheme && !inConfig) problems.push(`类未定义：${c}`);
  });

  // 5. 图标必须存在
  const icons = new Set();
  html.replace(/<i class="(ph|ph-fill)\s+(ph-[a-z0-9-]+)/g, (_, w, name) => { icons.add(w + '|' + name); return ''; });
  icons.forEach((pair) => {
    const [weight, name] = pair.split('|');
    const css = weight === 'ph-fill' ? FILL : REG;
    const sel = weight === 'ph-fill' ? `.ph-fill.${name}:before` : `.ph.${name}:before`;
    if (!css.includes(sel)) problems.push(`图标不存在：${weight} ${name}`);
  });

  // 6. 内部链接
  const links = new Set();
  html.replace(/href="([^"]+\.html)[^"]*"/g, (_, v) => { links.add(v); return ''; });
  links.forEach((l) => { if (!known.has(l)) problems.push(`链接目标不存在：${l}`); });

  rows.push({ file, problems, size: (Buffer.byteLength(html) / 1024).toFixed(1) });
  if (problems.length) errors += problems.length;
}

let totalKb = 0;
for (const r of rows) {
  totalKb += Number(r.size);
  if (r.problems.length) {
    console.log(`✗ ${r.file} (${r.size} KB)`);
    r.problems.forEach((p) => console.log('   - ' + p));
  } else {
    console.log(`✓ ${r.file} (${r.size} KB)`);
  }
}

console.log('');
if (errors === 0) {
  console.log(`✓ 全部通过 · ${rows.length} 页 · ${totalKb.toFixed(1)} KB`);
} else {
  console.log(`✗ ${errors} 个问题 · ${rows.length} 页`);
  process.exitCode = 1;
}
