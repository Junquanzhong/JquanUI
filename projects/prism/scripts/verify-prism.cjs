/* Prism 棱镜 · 静态闸门
   检查每页：meta、引用顺序与版本号、禁 style、禁 href="#”、pr- 类是否定义、
   ph- 图标是否存在、站内链接是否可达、class 连续空格。
   跑法：node scripts/verify-prism.cjs     （工作目录 projects/prism） */

const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const pagesDir = path.join(root, 'pages');
const themeCss = fs.readFileSync(path.join(root, 'design-system/tokens/prism-theme.css'), 'utf8');
const bankCss = fs.readFileSync(path.join(root, 'design-system/tokens/prism-bank.css'), 'utf8');
const configJs = fs.readFileSync(path.join(root, 'design-system/tokens/prism.config.js'), 'utf8');
const defSource = themeCss + '\n' + bankCss + '\n' + configJs;

const iconSet = { regular: new Set(), fill: new Set() };
for (const w of ['regular', 'fill']) {
  const css = fs.readFileSync(path.join(root, '../../assets/phosphor/' + w + '/style.css'), 'utf8');
  const re = /\.ph-([a-z0-9-]+):before/g;
  let m;
  while ((m = re.exec(css))) iconSet[w].add(m[1]);
}

const REQUIRED = [
  '../../../assets/phosphor/regular/style.css',
  '../../../assets/phosphor/fill/style.css',
  '../design-system/tokens/prism-theme.css',
  '../design-system/tokens/prism-bank.css',
  '../design-system/tokens/prism.config.js',
  'https://unpkg.com/jquanui@4.75.0/dist/core/JquanUI@Core.min.js',
  '../../../dist/core/JquanUI@Core.min.js',
  '../scripts/pr-shell.js',
];

const files = fs.readdirSync(pagesDir).filter((f) => f.endsWith('.html')).sort();
const problems = [];
let totalBytes = 0;
let versions = new Set();

for (const file of files) {
  const full = path.join(pagesDir, file);
  const html = fs.readFileSync(full, 'utf8');
  totalBytes += Buffer.byteLength(html);
  const say = (msg) => problems.push(file + ' · ' + msg);

  if (!/name="theme-color" content="#F5F3FE"/i.test(html)) say('meta theme-color 缺失或不一致');

  // 引用顺序与版本号
  let cursor = -1;
  const ver = new Set();
  for (const ref of REQUIRED) {
    const i = html.indexOf(ref);
    if (i === -1) { say('缺少引用 ' + ref); continue; }
    if (i < cursor) say('引用顺序不对：' + ref);
    cursor = i;
    const line = html.slice(i, html.indexOf('\n', i));
    const v = line.match(/\?v=([\w-]+)/);
    if (v) ver.add(v[1]);
  }
  if (ver.size > 1) say('同页 ?v= 不一致：' + [...ver].join(', '));
  ver.forEach((v) => versions.add(v));

  if (/<style[\s>]/i.test(html)) say('页面出现 <style>');
  if (/\sstyle="/.test(html)) say('页面出现 inline style=""');
  if (/href="#"/.test(html)) say('出现 href="#"');

  // pr- 类是否定义
  const classes = new Set();
  const classRe = /class="([^"]*)"/g;
  let c;
  while ((c = classRe.exec(html))) {
    if (/\s{2,}/.test(c[1].trim())) say('class 里有连续空格：' + c[1].trim());
    c[1].split(/\s+/).forEach((n) => { if (n.indexOf('pr-') === 0) classes.add(n); });
  }
  for (const name of classes) {
    const asClass = new RegExp('\\.' + name.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&') + '[\\s,:{]');
    const asShortcut = configJs.indexOf("'" + name + "'") !== -1 || configJs.indexOf('"' + name + '"') !== -1;
    if (!asClass.test(defSource) && !asShortcut) say('类未定义：' + name);
  }

  // 图标
  const iconRe = /ph-(fill )?ph-([a-z0-9-]+)/g;
  let ic;
  while ((ic = iconRe.exec(html))) {
    const weight = ic[1] ? 'fill' : 'regular';
    if (!iconSet[weight].has(ic[2])) say('图标不存在：ph-' + (ic[1] ? 'fill ' : '') + 'ph-' + ic[2]);
  }

  // 站内链接
  const linkRe = /href="([^"#?]+\.html)[^"]*"/g;
  let l;
  while ((l = linkRe.exec(html))) {
    const target = path.resolve(pagesDir, l[1]);
    if (!fs.existsSync(target)) say('站内链接不可达：' + l[1]);
  }
}

// 反向检查：页面之间互相可达（首页能到全部）
const indexHtml = fs.readFileSync(path.join(pagesDir, 'index.html'), 'utf8');
for (const file of files) {
  if (file === 'index.html') continue;
  const linked = indexHtml.indexOf(file) !== -1;
  if (!linked) {
    // 允许二级页只从父页进入
    const reachable = files.some((f) => f !== file && fs.readFileSync(path.join(pagesDir, f), 'utf8').indexOf(file) !== -1);
    if (!reachable) problems.push(file + ' · 没有任何页面链接到它');
  }
}

const kb = (totalBytes / 1024).toFixed(1);
if (problems.length) {
  console.log('✗ 发现问题 ' + problems.length + ' 条：');
  problems.forEach((p) => console.log('  - ' + p));
  process.exit(1);
}
console.log('✓ 全部通过 · ' + files.length + ' 页 · ' + kb + ' KB · 版本 ' + [...versions].join(', '));
