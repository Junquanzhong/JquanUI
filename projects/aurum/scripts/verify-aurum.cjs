/* ==========================================================
   曜金 Aurum · 静态闸门
   校验元信息、引用版本、禁用项、au-* 类定义、ph-* 图标、站内链接。
   node scripts/verify-aurum.cjs
   ========================================================== */
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const pagesDir = path.join(root, 'pages');
const themePath = path.join(root, 'design-system/tokens/aurum-theme.css');
const cfgPath = path.join(root, 'design-system/tokens/aurum.config.js');
const phosphorRoot = path.resolve(root, '../../assets/phosphor');

const theme = fs.readFileSync(themePath, 'utf8');
const cfg = fs.readFileSync(cfgPath, 'utf8');

/* ---------- 已知类名 ---------- */
const knownClasses = new Set();
for (const m of theme.matchAll(/\.(au-[a-zA-Z0-9-]+)/g)) knownClasses.add(m[1]);
for (const m of cfg.matchAll(/'(au-[a-zA-Z0-9-]+)'\s*:/g)) knownClasses.add(m[1]);

/* ---------- 图标 ---------- */
function loadIcons(dir) {
  const css = fs.readFileSync(path.join(phosphorRoot, dir, 'style.css'), 'utf8');
  const set = new Set();
  for (const m of css.matchAll(/\.ph-([a-zA-Z0-9-]+)(?::before)?/g)) set.add(m[1]);
  return set;
}
const iconsRegular = loadIcons('regular');
const iconsFill = loadIcons('fill');

const errors = [];
const pages = fs.readdirSync(pagesDir).filter((f) => f.endsWith('.html')).sort();
let totalBytes = 0;

pages.forEach((file) => {
  const raw = fs.readFileSync(path.join(pagesDir, file), 'utf8');
  totalBytes += Buffer.byteLength(raw);
  const fail = (msg) => errors.push(`${file}: ${msg}`);

  /* 元信息 */
  if (!/<html lang="zh-CN">/.test(raw)) fail('缺少 <html lang="zh-CN">');
  if (!/<title>曜金 Aurum · .+<\/title>/.test(raw)) fail('title 不符合「曜金 Aurum · xxx」');
  if (!/<meta name="description" content="[^"]{12,}">/.test(raw)) fail('description 缺失或过短');
  if (!/<meta name="theme-color" content="#05060A">/.test(raw)) fail('theme-color 不是 #05060A');
  if (!/viewport-fit=cover/.test(raw)) fail('viewport 缺少 viewport-fit=cover');

  /* 禁用项 */
  if (/<style[\s>]/.test(raw)) fail('出现页面级 <style>');
  if (/\sstyle="/.test(raw)) fail('出现内联 style=""');
  if (/href="#"/.test(raw)) fail('出现空链接 href="#"');

  /* 引用 */
  const must = [
    ['../../../assets/phosphor/regular/style.css', '缺少 regular 字体'],
    ['../../../assets/phosphor/fill/style.css', '缺少 fill 字体'],
    ['../design-system/tokens/aurum-theme.css?v=', '缺少主题层'],
    ['../design-system/tokens/aurum.config.js?v=', '缺少 tokens 配置'],
    ['https://unpkg.com/jquanui@4.75.0/dist/core/JquanUI@Core.min.js', '缺少 JquanUI 4.75 CDN'],
    ['dist/core/JquanUI@Core.min.js', '缺少 JquanUI 本地兜底'],
    ['../scripts/au-shell.js?v=', '缺少 au-shell.js']
  ];
  must.forEach(([needle, msg]) => {
    if (!raw.includes(needle)) fail(msg);
  });

  /* au-* 类是否都有定义 */
  const classAttrs = raw.match(/class="[^"]*"/g) || [];
  const used = new Set();
  classAttrs.forEach((attr) => {
    attr
      .replace(/^class="/, '')
      .replace(/"$/, '')
      .split(/\s+/)
      .filter(Boolean)
      .forEach((token) => {
        if (token.startsWith('au-')) used.add(token);
      });
  });
  used.forEach((token) => {
    if (!knownClasses.has(token)) fail(`类 ${token} 在 theme.css / config.js 中没有定义`);
  });

  /* 图标是否存在 */
  const iconTags = raw.match(/<i class="[^"]*ph[^"]*"[^>]*>/g) || [];
  iconTags.forEach((tag) => {
    const cls = (tag.match(/class="([^"]*)"/) || [, ''])[1].split(/\s+/);
    const isFill = cls.includes('ph-fill');
    const name = cls.find((c) => c.startsWith('ph-') && c !== 'ph-fill');
    if (!name) return;
    const short = name.slice(3);
    const set = isFill ? iconsFill : iconsRegular;
    if (!set.has(short)) fail(`图标 ${name} 在 phosphor/${isFill ? 'fill' : 'regular'} 中不存在`);
  });

  /* 站内链接 */
  const hrefs = raw.match(/href="[^"#]*\.html[^"]*"/g) || [];
  hrefs.forEach((h) => {
    const target = h.replace(/^href="/, '').replace(/"$/, '').split('?')[0];
    if (/^https?:/.test(target)) return;
    const resolved = path.resolve(pagesDir, target);
    if (!fs.existsSync(resolved)) fail(`链接目标不存在 ${target}`);
  });
});

const kb = (totalBytes / 1024).toFixed(1);
if (errors.length) {
  console.log(`✗ 发现 ${errors.length} 个问题：`);
  errors.forEach((e) => console.log('  - ' + e));
  process.exit(1);
} else {
  console.log(`✓ 全部通过 · ${pages.length} 页 · ${kb} KB`);
}
