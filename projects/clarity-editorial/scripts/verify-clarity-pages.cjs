// Clarity 编辑台静态闸门：一次性检查页面清单、脚本顺序、原子化约束、i18n 结构。
// 用法：node scripts/verify-clarity-pages.cjs   退出码 0 = 全绿
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const pagesDir = path.join(root, 'pages');
const repoRoot = path.join(root, '..', '..');

const PAGES = [
  '404', 'article-detail', 'articles', 'author-detail', 'author-list', 'blog', 'comments', 'content',
  'dashboard', 'editor', 'login', 'media-library', 'profile', 'search', 'settings', 'signup', 'subscribers', 'taxonomy'
];

const results = [];
const check = (name, ok, detail) => results.push({ name, ok: !!ok, detail: detail || '' });

// 1) 页面清单
const files = fs.readdirSync(pagesDir).filter((f) => f.endsWith('.html'));
PAGES.forEach((page) => {
  check(`page:${page}`, files.includes(page + '.html'));
});
check('page:no-extra', files.every((f) => PAGES.includes(f.replace(/\.html$/, ''))), files.filter((f) => !PAGES.includes(f.replace(/\.html$/, ''))).join(','));

// 2) 逐页结构
let inlineStyle = 0;
let styleTag = 0;
let coreOk = 0;
let orderOk = 0;
let dclOk = 0;
PAGES.forEach((page) => {
  const html = fs.readFileSync(path.join(pagesDir, page + '.html'), 'utf8');
  inlineStyle += (html.match(/style="/g) || []).length;
  styleTag += (html.match(/<style/g) || []).length;
  if (html.includes('unpkg.com/jquanui@4.75.0/dist/core/JquanUI@Core.min.js')) coreOk += 1;
  const overlay = html.indexOf('components/overlayManager.js');
  const popover = html.indexOf('components/popover.js');
  if (overlay >= 0 && (popover < 0 || overlay < popover)) orderOk += 1;
  if (html.includes("document.addEventListener('DOMContentLoaded'") && html.includes('JquanUI.use(')) dclOk += 1;
});
check('atomic:no-inline-style', inlineStyle === 0, `found ${inlineStyle}`);
check('atomic:no-style-tag', styleTag === 0, `found ${styleTag}`);
check('core:cdn-min-4.75', coreOk === PAGES.length, `${coreOk}/${PAGES.length}`);
check('scripts:overlay-before-popover', orderOk === PAGES.length, `${orderOk}/${PAGES.length}`);
check('scripts:use-after-domready', dclOk === PAGES.length, `${dclOk}/${PAGES.length}`);

// 3) 引用的组件文件必须真实存在
const componentRefs = new Set();
PAGES.forEach((page) => {
  const html = fs.readFileSync(path.join(pagesDir, page + '.html'), 'utf8');
  [...html.matchAll(/dist\/components\/([A-Za-z0-9_]+\.js)/g)].forEach((m) => componentRefs.add(m[1]));
});
const missing = [...componentRefs].filter((file) => !fs.existsSync(path.join(repoRoot, 'dist', 'components', file)));
check('components:files-exist', missing.length === 0, missing.join(','));
check('components:overlay-loaded', componentRefs.has('overlayManager.js'), [...componentRefs].join(','));

// 4) i18n 结构：模板 key 与页面 data-ce-phrase 对得上；textMap 中文值不重复
const prefs = fs.readFileSync(path.join(root, 'scripts', 'clarity-preferences.js'), 'utf8');
const templateKeys = new Set([...prefs.matchAll(/^\s{4}(\w+): \{ 'en-US'/gm)].map((m) => m[1]));
const usedPhrases = new Set();
PAGES.forEach((page) => {
  const html = fs.readFileSync(path.join(pagesDir, page + '.html'), 'utf8');
  [...html.matchAll(/data-ce-phrase="([\w-]+)"/g)].forEach((m) => usedPhrases.add(m[1]));
});
const orphan = [...usedPhrases].filter((key) => !templateKeys.has(key));
check('i18n:phrase-templates-resolve', orphan.length === 0, orphan.join(','));

const zhValues = [...prefs.matchAll(/'zh-CN': '([^']+)'/g)].map((m) => m[1]);
const dupes = zhValues.filter((value, index) => zhValues.indexOf(value) !== index);
check('i18n:unique-zh-values', dupes.length === 0, [...new Set(dupes)].slice(0, 12).join(' | '));

// 5) 中文词条数量（用于追踪覆盖度）
const zhEntries = [...prefs.matchAll(/^\s{4}'[^']+': \{ 'zh-CN'/gm)].length;
check('i18n:entry-count', zhEntries > 200, `${zhEntries} entries`);

// 6) 韧性：core 走 CDN，但必须带本地 dist 兜底（曾因 unpkg 抖动整页裸奔）
let fallbackOk = 0;
let escapeOk = 0;
PAGES.forEach((page) => {
  const html = fs.readFileSync(path.join(pagesDir, page + '.html'), 'utf8');
  if (html.includes('window.JquanUI||document.write')) fallbackOk += 1;
  // 兜底里的结束标签必须写成 <\/script>：裸 </script> 会让这段 inline script 提前闭合，
  // 兜底本身语法错误（CDN 真挂掉时救不了场），残留的 "');" 还会被当文本渲染在页面左上角。
  if (html.includes('JquanUI@Core.min.js"><\\/script>')) escapeOk += 1;
});
check('core:local-fallback', fallbackOk === PAGES.length, `${fallbackOk}/${PAGES.length}`);
check('core:fallback-escaped', escapeOk === PAGES.length, `${escapeOk}/${PAGES.length}`);

// 7) 默认语言必须是中文（新访客没有 localStorage，不能落到英文）
check('i18n:default-locale-zh', /var defaultLocale = 'zh-CN';/.test(prefs), /var defaultLocale = '([^']+)';/.exec(prefs)?.[1] || 'not found');

// 8) 打印：只留正文，表单与动作区不进纸
const themeCss = fs.readFileSync(path.join(root, 'design-system', 'tokens', 'clarity-theme.css'), 'utf8');
const printBlock = themeCss.slice(themeCss.indexOf('@media print'));
check('print:hides-chrome-and-forms', printBlock.includes('[data-ce-print-hide]') && printBlock.includes('[jq-select-wrap]'), 'print block');
check('print:page-margin', printBlock.includes('@page'), 'page margin');

// 9) 元信息：description 与 og 由 generate-meta.cjs 统一注入，重建后不能丢
let metaOk = 0;
let remoteImg = 0;
PAGES.forEach((page) => {
  const html = fs.readFileSync(path.join(pagesDir, page + '.html'), 'utf8');
  if (/<meta name="description" content="[^"]{20,}"/.test(html) && /<meta property="og:title"/.test(html)) metaOk += 1;
  if (/<img\b[^>]*src="https?:/.test(html)) remoteImg += 1;
});
check('meta:description-og', metaOk === PAGES.length, `${metaOk}/${PAGES.length}`);
check('img:no-remote-src', remoteImg === 0, `${remoteImg} 页仍有外链图`);

// 10) 键盘焦点：默认轮廓在深色下不可见，必须有统一的 :focus-visible 环
check('a11y:focus-visible', themeCss.includes(':focus-visible'), 'theme.css 焦点环');

// 11) 窄屏卡片表：列名标签必须是真实文本节点（attr() 的内容 i18n 翻不到）
const cardPages = ['content', 'dashboard', 'subscribers', 'taxonomy'];
let cardOk = 0;
cardPages.forEach((page) => {
  const html = fs.readFileSync(path.join(pagesDir, page + '.html'), 'utf8');
  if (html.includes('data-ce-card-table') && html.includes('class="ce-cell-label"')) cardOk += 1;
});
check('table:narrow-card-labels', cardOk === cardPages.length, `${cardOk}/${cardPages.length}`);

// 12) 检索侧：canonical + JSON-LD 每页都要有，且能解析
let canonicalOk = 0;
let jsonLdOk = 0;
PAGES.forEach((page) => {
  const html = fs.readFileSync(path.join(pagesDir, page + '.html'), 'utf8');
  if (/<link rel="canonical" href="https?:\/\/[^"]+"/.test(html)) canonicalOk += 1;
  const ld = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html);
  if (ld) {
    try {
      const data = JSON.parse(ld[1]);
      if (data['@context'] === 'https://schema.org' && Array.isArray(data['@graph']) && data['@graph'].length > 0) jsonLdOk += 1;
    } catch (error) {
      /* 解析失败不计入 */
    }
  }
});
check('meta:canonical', canonicalOk === PAGES.length, `${canonicalOk}/${PAGES.length}`);
check('meta:json-ld', jsonLdOk === PAGES.length, `${jsonLdOk}/${PAGES.length}`);

// 12b) 站点外壳：favicon + manifest 必须在每页挂上（否则装成应用后是空白图标）
let shellOk = 0;
PAGES.forEach((page) => {
  const html = fs.readFileSync(path.join(pagesDir, page + '.html'), 'utf8');
  if (/<link rel="icon"[^>]+favicon\.svg/.test(html) && /<link rel="manifest"[^>]+site\.webmanifest/.test(html)) shellOk += 1;
});
check('meta:icon-manifest', shellOk === PAGES.length, `${shellOk}/${PAGES.length}`);

// 13) 站点级资产：sitemap / robots / manifest 必须存在且覆盖面完整
const rootFiles = ['sitemap.xml', 'robots.txt', 'site.webmanifest'];
const missingAsset = rootFiles.filter((name) => !fs.existsSync(path.join(root, name)));
const sitemap = fs.existsSync(path.join(root, 'sitemap.xml')) ? fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8') : '';
const sitemapCount = (sitemap.match(/<loc>/g) || []).length;
check('seo:site-assets', missingAsset.length === 0, missingAsset.length ? '缺 ' + missingAsset.join(', ') : 'sitemap/robots/manifest');
check('seo:sitemap-covers-pages', sitemapCount === PAGES.length, `${sitemapCount}/${PAGES.length} 条`);

// 14) 图片必须带内在尺寸（防 CLS），且一个都不能少
let imgTotal = 0;
let imgSized = 0;
PAGES.forEach((page) => {
  const html = fs.readFileSync(path.join(pagesDir, page + '.html'), 'utf8');
  const tags = html.match(/<img\b[^>]*>/g) || [];
  imgTotal += tags.length;
  imgSized += tags.filter((tag) => /\swidth="\d+"/.test(tag) && /\sheight="\d+"/.test(tag)).length;
});
check('img:intrinsic-size', imgTotal === imgSized, `${imgSized}/${imgTotal} 张带宽高`);

const failed = results.filter((r) => !r.ok);
results.forEach((r) => {
  console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.detail ? '  — ' + r.detail : ''}`);
});
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length === 0 ? 0 : 1);
