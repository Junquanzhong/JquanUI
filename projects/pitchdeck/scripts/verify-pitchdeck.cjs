'use strict';
/**
 * Pitch Deck Studio 静态闸门。
 * 覆盖结构、head 元信息、引擎版本、原子化纪律、链接可达性、图片契约、
 * 资源存在性、缓存戳格式与中英词条覆盖率。
 */
const fs = require('node:fs');
const path = require('node:path');

const project = path.resolve(__dirname, '..');
const dictPath = path.join(project, 'i18n/zh-CN.json');
const htmlFiles = fs.readdirSync(project).filter(f => f.endsWith('.html')).sort();
const read = f => fs.readFileSync(path.join(project, f), 'utf8');

let pass = 0, fail = 0;
const log = (ok, name, detail) => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`);
  ok ? pass++ : fail++;
};

/* 页面级断言 */
const perPage = (name, fn, skip = []) => {
  const bad = [];
  for (const f of htmlFiles) {
    if (skip.includes(f)) continue;
    const r = fn(read(f), f);
    if (r !== true) bad.push(f + (typeof r === 'string' ? ' (' + r + ')' : ''));
  }
  log(!bad.length, name, bad.length ? bad.join(', ') : `${htmlFiles.length - skip.length}/${htmlFiles.length} pages`);
};

log(htmlFiles.length === 34, 'pages:count', htmlFiles.length + ' pages');
perPage('doc:doctype-lang', s => /^<!DOCTYPE html>/i.test(s.trim()) && /<html lang="zh-CN"/.test(s));
perPage('head:charset-viewport-title', s => /<meta charset="utf-8">/i.test(s) && /name="viewport"/.test(s) && /<title>[^<]+<\/title>/.test(s));
perPage('head:meta-description', s => /<meta name="description" content="[^"]{20,}"/.test(s), ['404.html']);
perPage('head:canonical', s => /<link rel="canonical" href="https:\/\/pitchdeck\.studio\//.test(s), ['404.html']);
perPage('head:og', s => /property="og:title"/.test(s) && /property="og:description"/.test(s), ['404.html']);
perPage('head:theme-color-favicon', s => /name="theme-color"/.test(s) && /rel="icon"/.test(s));
perPage('engine:cdn-4.75-min', s => {
  const hits = s.match(/https:\/\/unpkg\.com\/jquanui@4\.75\.0\/dist\/core\/JquanUI@Core\.min\.js/g) || [];
  if (hits.length !== 1) return hits.length + ' refs';
  if (/jquanui@(?!4\.75\.0)/.test(s)) return 'stale engine version';
  return true;
});
perPage('engine:print-css', s => /unpkg\.com\/jquanui@4\.75\.0\/dist\/print\.css/.test(s));
perPage('atomic:no-style-tag', s => !/<style\b/i.test(s));
perPage('atomic:no-inline-style', s => { const n = (s.match(/\sstyle\s*=/gi) || []).length; return n ? n + ' inline' : true; });
perPage('links:no-empty-href', s => { const n = (s.match(/href\s*=\s*"#"/g) || []).length; return n ? n + ' bare #' : true; });
perPage('media:img-alt', s => {
  const bad = [...s.matchAll(/<img\b[^>]*>/g)].filter(m => !/\balt\s*=/.test(m[0]));
  return bad.length ? bad.length + ' img without alt' : true;
});
perPage('media:img-intrinsic-size', s => {
  const bad = [...s.matchAll(/<img\b[^>]*>/g)].filter(m => !/\bdata-gl\b/.test(m[0]) && (!/\bwidth\s*=/.test(m[0]) || !/\bheight\s*=/.test(m[0])));
  return bad.length ? bad.length + ' img without width/height' : true;
});

/* 资源存在性 */
{
  const missing = [];
  for (const f of htmlFiles) {
    for (const m of read(f).matchAll(/(?:href|src)\s*=\s*"([^"]+)"/g)) {
      const v = m[1].split('?')[0].split('#')[0];
      if (!v || /^https?:|^mailto:|^tel:|^data:|^\/\//.test(v)) continue;
      if (!fs.existsSync(path.resolve(project, v))) missing.push(f + ' -> ' + v);
    }
  }
  log(!missing.length, 'assets:local-targets-exist', missing.length ? [...new Set(missing)].slice(0, 6).join(', ') : 'all href/src resolve');
}

/* 缓存戳 */
{
  const bad = [];
  for (const f of htmlFiles) {
    for (const m of read(f).matchAll(/[?&]v=([^"&]+)/g)) {
      if (!/^[0-9a-f]{8}$/.test(m[1])) bad.push(f + ' ?v=' + m[1]);
    }
  }
  log(!bad.length, 'cache:version-token-8hex', bad.length ? [...new Set(bad)].slice(0, 6).join(', ') : 'all ?v= are 8 hex chars');
}

/* 导航可达性：从 index 沿内部 html 链接 BFS */
{
  const seen = new Set(['index.html']), queue = ['index.html'];
  while (queue.length) {
    const s = read(queue.shift());
    for (const m of s.matchAll(/href\s*=\s*"([^"]+\.html)[^"]*"/g)) {
      const t = m[1].replace(/^\.\//, '');
      if (!seen.has(t) && fs.existsSync(path.join(project, t))) { seen.add(t); queue.push(t); }
    }
  }
  const orphans = htmlFiles.filter(f => !seen.has(f));
  log(!orphans.length, 'nav:reachable-from-index', orphans.length ? orphans.join(', ') : `${seen.size}/${htmlFiles.length} pages reachable`);
}

/* 词条字典 */
let dict = null;
{
  try {
    dict = JSON.parse(fs.readFileSync(dictPath, 'utf8'));
    const keys = Object.keys(dict);
    const empty = keys.filter(k => !String(dict[k] || '').trim());
    const dirty = keys.filter(k => /TODO|\{\{|\}\}|undefined|null/i.test(String(dict[k])));
    log(keys.length > 1500 && !empty.length && !dirty.length, 'i18n:dict-sane',
      `${keys.length} entries${empty.length ? ', ' + empty.length + ' empty' : ''}${dirty.length ? ', ' + dirty.length + ' placeholder' : ''}`);
  } catch (e) {
    log(false, 'i18n:dict-sane', 'invalid json: ' + e.message);
  }
}

/* 可见文案覆盖率：除不可译白名单外必须全部命中词条。
   system.html / changelog.html 是技术规格与版本记录页，展示 class、色值、API 名，
   这些内容按设计保留英文，与运行时 SKIP_SELECTOR（code/pre）口径一致，故豁免。 */
if (dict) {
  const EXEMPT_PAGES = ['system.html', 'changelog.html', 'showcase.html'];
  const dec = s => s.replace(/&amp;/g, '&').replace(/&middot;/g, '·').replace(/&nbsp;/g, ' ')
    .replace(/&mdash;/g, '—').replace(/&ndash;/g, '–').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&times;/g, '×').replace(/&copy;/g, '©');
  const NOT_TRANSLATABLE = new Set([
    '中文', 'EN', 'EU', 'AM', 'NV', 'IB', 'SF', 'SB', 'US', 'SOC 2', 'ISO',
    'Vantage', 'Northline', 'Helio Group', 'Helio', 'Meridian', 'Kestrel', 'Arcadia',
    'Atlas Meer', 'Nora Vidal', 'Ivo Berg', 'Sana Farouk', 'Sjoerd Bakker', 'SWOT',
    'Scheepmakershaven 21', 'Torstraße 140', '801 Barton Springs Rd',
    'PO-20418 · Northline', 'PO-20417 · Vantage', '© 2026 Pitch Deck Studio'
  ]);
  const skipPattern = /^(?:JquanUI 4\.75|v\d+\.\d+(?:\.\d+)?|[\w.+-]+@[\w.-]+|https?:\/\/\S+|portal\.northwind\.io.*|portal\.northline\.io.*)$/;
  /* 不构成自然语言的串：单个 token（类名/品牌/缩写）、数字对比、百分比、色值·类名、尺寸·行高 */
  const notProse = t => NOT_TRANSLATABLE.has(t) || skipPattern.test(t)
    || /^[\w.\/-]+$/.test(t)
    || /^[−\-$€¥]?[\d.,]+[MKk%]?$/.test(t)
    || /^[\d,.]+\s*(?:→|–|—|-)\s*[\d,.]+$/.test(t)
    || /^[#\w.\-\/]+\s*·\s*[\w.#%\-.\/]+$/.test(t)
    || /^\d+px?\s*·\s*[\d.]+$/.test(t);
  const texts = s => {
    /* 与运行时 SKIP_SELECTOR 对齐：code/pre/textarea/select/noscript 内的文本不参与翻译。
       用占位符标记被挖空的内联节点，避免把两侧独立文本节点拼成一句（运行时它们是分开走的）。 */
    const MARK = '\u0001';
    s = s.replace(/<script[\s\S]*?<\/script>/gi, MARK).replace(/<style[\s\S]*?<\/style>/gi, MARK)
      .replace(/<svg[\s\S]*?<\/svg>/gi, MARK).replace(/<!--[\s\S]*?-->/g, MARK)
      .replace(/<(code|pre|kbd|textarea|select|noscript|samp)\b[\s\S]*?<\/\1>/gi, MARK);
    const out = [];
    for (const m of s.replace(/^[\s\S]*?<body/i, '<body').matchAll(/>([^<>]+)</g)) {
      for (const piece of m[1].split(MARK)) {
        const t = dec(piece).replace(/\s+/g, ' ').trim();
        if (t.length < 2) continue;
        if (/^[\d\s.,%+\-–—/|:：()（）$¥€·•×*#&@"'’“”]+$/.test(t)) continue;
        if (/[{}<>=;()[\]\\]|::|@media|@keyframes|\.(?:css|js|html)\b|clamp\(|cubic-bezier|--[a-z]/i.test(t)) continue; /* 代码片段 */
        out.push(t);
      }
    }
    return out;
  };
  let total = 0; const miss = [];
  for (const f of htmlFiles) {
    if (EXEMPT_PAGES.includes(f)) continue;
    for (const t of new Set(texts(read(f)))) {
      total++;
      if (t in dict || notProse(t)) continue;
      miss.push(f + ': ' + t);
    }
  }
  const cover = ((1 - miss.length / total) * 100).toFixed(1);
  log(!miss.length, 'i18n:visible-copy-covered',
    miss.length ? `${miss.length} untranslated (${cover}%): ` + miss.slice(0, 5).join(' | ') : `${total} strings, 100%`);
}

/* 灯箱契约 */
{
  const needs = ['gallery.html', 'photos.html', 'product-field.html', 'product-portal.html'];
  const bad = needs.filter(f => !/class="[^"]*gl-box/.test(read(f)) || !/data-gl\b/.test(read(f)));
  const js = fs.readFileSync(path.join(project, 'js/gallery.js'), 'utf8');
  const wired = /gl-box/.test(js) && /data-gl/.test(js);
  log(!bad.length && wired, 'lightbox:gl-box-contract',
    bad.length ? bad.join(', ') : '4 pages + js/gallery.js');
}

console.log(`\n${pass}/${pass + fail} checks passed`);
process.exit(fail ? 1 : 0);
