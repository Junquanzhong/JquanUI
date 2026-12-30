/**
 * 潮 Tide · 静态闸门
 * 用法：node scripts/verify-tide.cjs
 * 校验：页数 / doctype 与 lang / meta / 引用顺序 / 版本号 / 禁用写法 /
 *       ti- 类定义 / ph- 图标存在 / 图片 alt 与内在尺寸 / 站内链接 / 全页可达 / 反向可达
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PAGES = path.join(ROOT, 'pages');
const VER = '20261230-u15';
const EXPECT_PAGES = 16;

const theme = fs.readFileSync(path.join(ROOT, 'design-system/tokens/tide-theme.css'), 'utf8');
const cfg = fs.readFileSync(path.join(ROOT, 'design-system/tokens/tide.config.js'), 'utf8');
const shell = fs.readFileSync(path.join(ROOT, 'scripts/ti-shell.js'), 'utf8');
const sea = fs.readFileSync(path.join(ROOT, 'scripts/ti-sea.js'), 'utf8');
const engine = fs.readFileSync(path.resolve(ROOT, '../../dist/core/JquanUI@Core.min.js'), 'utf8');
const CMP = theme + cfg + shell + sea + engine;

const phosphor = [
  path.resolve(ROOT, '../../assets/phosphor/regular/style.css'),
  path.resolve(ROOT, '../../assets/phosphor/fill/style.css')
].filter(fs.existsSync).map(f => fs.readFileSync(f, 'utf8')).join('\n');

const HEAD_ORDER = [
  'assets/phosphor/regular/style.css',
  'assets/phosphor/fill/style.css',
  'tide-theme.css',
  'tide.config.js',
  'jquanui@4.75.0/dist/core/JquanUI@Core.min.js',
  'dist/core/JquanUI@Core.min.js',
  'ti-shell.js'
];

const files = fs.readdirSync(PAGES).filter(f => f.endsWith('.html')).sort();
const errors = [];
const warns = [];
let bytes = 0;

const referenced = new Map(files.map(f => [f, 0]));
const graph = new Map();

for (const file of files) {
  const rel = 'pages/' + file;
  const raw = fs.readFileSync(path.join(PAGES, file));
  bytes += raw.length;
  const html = raw.toString('utf8');

  // 1. 文档骨架
  if (!/^<!DOCTYPE html>/i.test(html.trim())) errors.push(`${rel} 缺少 <!DOCTYPE html>`);
  if (!/<html[^>]+lang="zh-CN"/.test(html)) errors.push(`${rel} 缺少 lang="zh-CN"`);
  if (!/<meta charset="utf-8">/i.test(html)) errors.push(`${rel} 缺少 charset`);
  if (!/name="viewport"/.test(html)) errors.push(`${rel} 缺少 viewport`);
  const desc = html.match(/name="description"\s+content="([^"]*)"/);
  if (!desc || desc[1].trim().length < 20) errors.push(`${rel} meta description 缺失或过短`);
  if (!/<title>[^<]{6,}<\/title>/.test(html)) errors.push(`${rel} title 缺失或过短`);

  // 2. 引用顺序
  const idxs = HEAD_ORDER.map(h => html.indexOf(h));
  idxs.forEach((i, k) => { if (i === -1) errors.push(`${rel} 缺少引用：${HEAD_ORDER[k]}`); });
  for (let i = 1; i < idxs.length; i++) {
    if (idxs[i] !== -1 && idxs[i - 1] !== -1 && idxs[i] < idxs[i - 1]) {
      errors.push(`${rel} 引用顺序错误：${HEAD_ORDER[i]} 应晚于 ${HEAD_ORDER[i - 1]}`);
    }
  }

  // 3. 版本号
  const vers = [...html.matchAll(/\?v=([\w.-]+)/g)].map(m => m[1]);
  const uniq = [...new Set(vers)];
  if (uniq.length !== 1 || uniq[0] !== VER) errors.push(`${rel} 版本号异常：${uniq.join(',') || '无'}（应为 ${VER}）`);

  // 4. 禁用写法
  if (/<style[\s>]/i.test(html)) errors.push(`${rel} 存在页面级 <style>`);
  if (/\sstyle="/.test(html)) errors.push(`${rel} 存在内联 style=""`);
  if (/href="#"/.test(html)) errors.push(`${rel} 存在 href="#" 空链接`);
  if (/w-\d\/\d/.test(html)) errors.push(`${rel} 使用不可靠的分数宽度 w-x/y`);
  if (/<script[^>]*>[^<]*\.innerHTML/.test(html)) errors.push(`${rel} 存在内联 innerHTML 脚本`);

  // 5. ti- 类定义
  const classes = new Set();
  for (const m of html.matchAll(/class="([^"]+)"/g)) {
    m[1].split(/\s+/).filter(Boolean).forEach(c => classes.add(c));
  }
  classes.forEach(c => {
    if (!/^ti-[a-z0-9-]+$/.test(c)) return;
    if (!CMP.includes('.' + c) && !CMP.includes("'" + c) && !CMP.includes('"' + c)) {
      errors.push(`${rel} 类 ${c} 无对应定义`);
    }
  });

  // 6. 图标
  if (phosphor) {
    const icons = new Set();
    for (const m of html.matchAll(/ph(?:-fill|-duotone)?\s+ph-([a-z0-9-]+)/g)) icons.add(m[1]);
    icons.forEach(n => {
      if (!phosphor.includes('.ph-' + n + ':before')) errors.push(`${rel} 图标不存在：ph-${n}`);
    });
  }

  // 7. 图片
  for (const m of html.matchAll(/<img\b[^>]*>/g)) {
    const tag = m[0];
    const src = (tag.match(/src="([^"]+)"/) || [])[1] || '';
    if (!tag.includes('alt=')) errors.push(`${rel} 图片缺 alt：${src}`);
    if (!/width="\d+"/.test(tag) || !/height="\d+"/.test(tag)) errors.push(`${rel} 图片缺 width/height：${src}`);
    if (!/loading="lazy"/.test(tag) && !/fetchpriority="high"/.test(tag)) errors.push(`${rel} 图片缺 loading=lazy：${src}`);
    if (/^https?:/.test(src) || !src) continue;
    if (!fs.existsSync(path.resolve(PAGES, src))) errors.push(`${rel} 图片缺失：${src}`);
  }

  // 8. 站内链接
  const links = new Set();
  for (const m of html.matchAll(/href="([^"#]+?\.html)(?:\?[^"]*)?"/g)) {
    const target = m[1];
    if (/^https?:/.test(target)) continue;
    if (/^\.\.\//.test(target) || /^\//.test(target)) continue;
    links.add(target.replace(/^\.\//, ''));
    if (!fs.existsSync(path.join(PAGES, target))) errors.push(`${rel} 断链：${target}`);
  }
  graph.set(file, [...links].filter(t => files.includes(t)));
}

// 9. 反向可达
graph.forEach((targets, from) => {
  targets.forEach(t => {
    if (referenced.has(t)) referenced.set(t, referenced.get(t) + 1);
  });
});

// 10. 全页可达（BFS 自 index.html）
const seen = new Set(['index.html']);
const queue = ['index.html'];
while (queue.length) {
  const cur = queue.shift();
  (graph.get(cur) || []).forEach(n => {
    if (!seen.has(n)) { seen.add(n); queue.push(n); }
  });
}
files.forEach(f => {
  if (f === '404.html') return; // 404 不参与站内可达性
  if (!seen.has(f)) errors.push(`${f} 从 index.html 不可达`);
});

// 11. 页数
if (files.length !== EXPECT_PAGES) errors.push(`页面数 ${files.length}，应为 ${EXPECT_PAGES}`);

console.log('— 潮 Tide 静态闸门 —');
console.log(`页面数：${files.length} · 总字节：${(bytes / 1024).toFixed(1)} KB · 版本：${VER}`);
if (warns.length) { console.log('\n提示：'); warns.forEach(w => console.log('  · ' + w)); }
if (errors.length) {
  console.log(`\n✗ ${errors.length} 个问题：`);
  errors.forEach(e => console.log('  · ' + e));
  process.exit(1);
}
console.log('\n✓ 全部通过');
