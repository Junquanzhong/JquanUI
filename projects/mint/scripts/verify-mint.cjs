/**
 * Mint 薄荷 · 静态闸门
 * 用法：node scripts/verify-mint.cjs
 * 校验：引用顺序 / 版本号一致 / 禁用写法 / mi- 类与 ph- 图标存在 / 站内链接可达 / 反向可达
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PAGES = path.join(ROOT, 'pages');
const VER = '20261228-m6';

const cssTheme = fs.readFileSync(path.join(ROOT, 'design-system/tokens/mi-theme.css'), 'utf8');
const cssUi = fs.readFileSync(path.join(ROOT, 'design-system/tokens/mi-ui.css'), 'utf8');
const cfg = fs.readFileSync(path.join(ROOT, 'design-system/tokens/mi.config.js'), 'utf8');
const js = fs.readFileSync(path.join(ROOT, 'scripts/mi-shell.js'), 'utf8');
const cmpText = cssTheme + cssUi + cfg + js;

const phosphor = fs.readFileSync(path.resolve(ROOT, '../../assets/phosphor/regular/style.css'), 'utf8')
  + fs.readFileSync(path.resolve(ROOT, '../../assets/phosphor/fill/style.css'), 'utf8');

const HEAD_ORDER = [
  'assets/phosphor/regular/style.css',
  'assets/phosphor/fill/style.css',
  'mi-theme.css',
  'mi-ui.css',
  'mi.config.js',
  'jquanui@4.75.0/dist/core/JquanUI@Core.min.js',
  'dist/core/JquanUI@Core.min.js',
  'mi-shell.js'
];

const files = fs.readdirSync(PAGES).filter(f => f.endsWith('.html')).sort();
let errors = [];
let warns = [];
let bytes = 0;

const referenced = new Map(files.map(f => [f, 0]));

for (const file of files) {
  const full = path.join(PAGES, file);
  const raw = fs.readFileSync(full);
  bytes += raw.length;
  const html = raw.toString('utf8');
  const rel = 'pages/' + file;

  // 1. 引用顺序
  const idxs = HEAD_ORDER.map(h => html.indexOf(h));
  idxs.forEach((i, k) => {
    if (i === -1) errors.push(`${rel} 缺少引用：${HEAD_ORDER[k]}`);
  });
  for (let i = 1; i < idxs.length; i++) {
    if (idxs[i] !== -1 && idxs[i - 1] !== -1 && idxs[i] < idxs[i - 1]) {
      errors.push(`${rel} 引用顺序错误：${HEAD_ORDER[i]} 应晚于 ${HEAD_ORDER[i - 1]}`);
    }
  }

  // 2. 版本号唯一且为当前版本
  const vers = [...html.matchAll(/\?v=([\w-]+)/g)].map(m => m[1]);
  const uniq = [...new Set(vers)];
  if (uniq.length !== 1 || uniq[0] !== VER) errors.push(`${rel} 版本号异常：${uniq.join(',') || '无'}（应为 ${VER}）`);

  // 3. 禁用写法
  if (/<style[\s>]/i.test(html)) errors.push(`${rel} 存在页面级 <style>`);
  if (/\sstyle="/.test(html)) errors.push(`${rel} 存在内联 style=""`);
  if (/href="#"/.test(html)) errors.push(`${rel} 存在 href="#" 空链接`);
  if (/w-\d\/\d/.test(html)) errors.push(`${rel} 使用不可靠的分数宽度 w-x/y`);
  if (/w-\[\d+px\]/.test(html)) errors.push(`${rel} 使用不可靠的任意值宽度 w-[..px]`);
  if (/w-\[\d+%\]/.test(html)) errors.push(`${rel} 使用不可靠的任意值宽度 w-[..%]`);
  if (/\blogical\b/.test(html)) errors.push(`${rel} 存在占位文案`);
  if (/bg-white\/[1-7]\b/.test(html)) errors.push(`${rel} 使用不可靠的小数透明度 < /10`);
  if (/class="[^"]*  [^"]*"/.test(html)) errors.push(`${rel} 存在连续空格`);
  if (!/<meta name="theme-color" content="#06110C">/.test(html)) errors.push(`${rel} 缺少 theme-color`);
  if (!/class="mi-app"/.test(html)) errors.push(`${rel} body 缺少 mi-app`);

  // 4. mi- 类必须存在定义
  const classes = new Set();
  for (const m of html.matchAll(/class="([^"]+)"/g)) m[1].split(/\s+/).filter(Boolean).forEach(c => classes.add(c));
  classes.forEach(c => {
    if (!/^mi-[a-z0-9-]+$/.test(c)) return;
    if (!cmpText.includes('.' + c) && !cmpText.includes("'" + c) && !cmpText.includes('"' + c)) {
      errors.push(`${rel} 类 ${c} 无对应定义`);
    }
  });

  // 5. ph-* 图标存在
  const icons = new Set();
  for (const m of html.matchAll(/ph(?:-fill)?\s+ph-([a-z0-9-]+)/g)) icons.add(m[1]);
  icons.forEach(n => {
    if (!phosphor.includes('.ph-' + n + ':before')) errors.push(`${rel} 图标不存在：ph-${n}`);
  });

  // 6. 站内链接可达
  for (const m of html.matchAll(/href="([^"#]+?\.html)[^"]*"/g)) {
    const target = m[1];
    if (/^https?:/.test(target)) continue;
    if (/^\.\.\//.test(target) || /^\//.test(target)) continue;
    if (!fs.existsSync(path.join(PAGES, target))) errors.push(`${rel} 断链：${target}`);
    else if (referenced.has(target)) referenced.set(target, referenced.get(target) + 1);
  }

  // 7. 图片存在
  for (const m of html.matchAll(/src="([^"]+\.jpg)"/g)) {
    if (/^https?:/.test(m[1])) continue;
    const p = path.resolve(PAGES, m[1]);
    if (!fs.existsSync(p)) errors.push(`${rel} 图片缺失：${m[1]}`);
  }
}

// 8. 反向可达
referenced.forEach((count, f) => {
  if (count === 0) warns.push(`${f} 未被任何页面引用`);
});

console.log('— Mint 薄荷 静态闸门 —');
console.log(`页面数：${files.length} · 总字节：${(bytes / 1024).toFixed(1)} KB · 版本：${VER}`);
if (warns.length) { console.log('\n提示：'); warns.forEach(w => console.log('  · ' + w)); }
if (errors.length) {
  console.log(`\n✗ ${errors.length} 个问题：`);
  errors.forEach(e => console.log('  · ' + e));
  process.exit(1);
}
console.log('\n✓ 全部通过');
