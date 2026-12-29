// 站点级 SEO / PWA 资产：robots.txt + sitemap.xml + site.webmanifest
// 域名通过环境变量覆盖：$env:CLARITY_ORIGIN="https://your-domain.com"; node scripts/generate-seo-assets.cjs
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const PAGES_DIR = path.join(ROOT, 'pages');
const ORIGIN = (process.env.CLARITY_ORIGIN || 'https://clarity.example.com').replace(/\/+$/, '');
const SITE_NAME = '澄光编辑台 Clarity Editorial';
// 部署到域名根时用 $env:CLARITY_BASE='' 覆盖（默认本地预览路径）
const BASE = process.env.CLARITY_BASE === undefined ? '/projects/clarity-editorial' : process.env.CLARITY_BASE;
const PATHS = BASE + '/pages/';

const pages = fs
  .readdirSync(PAGES_DIR)
  .filter((name) => name.endsWith('.html'))
  .sort();

const lastmod = (file) => {
  const time = fs.statSync(file).mtime;
  const iso = new Date(time.getTime() + 8 * 3600 * 1000).toISOString();
  return iso.slice(0, 10);
};

const entries = pages.map((file) => {
  const isHome = file === 'dashboard.html';
  const isArticle = file === 'article-detail.html';
  const priority = isHome ? '1.0' : isArticle ? '0.8' : '0.6';
  const changefreq = isHome || isArticle ? 'weekly' : 'monthly';
  return [
    '  <url>',
    `    <loc>${ORIGIN}${PATHS}${file}</loc>`,
    `    <lastmod>${lastmod(path.join(PAGES_DIR, file))}</lastmod>`,
    `    <changefreq>${changefreq}</changefreq>`,
    `    <priority>${priority}</priority>`,
    '  </url>'
  ].join('\n');
});

const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...entries,
  '</urlset>',
  ''
].join('\n');

const robots = ['User-agent: *', 'Allow: /', '', `Sitemap: ${ORIGIN}/sitemap.xml`, ''].join('\n');

const manifest = {
  name: SITE_NAME,
  short_name: 'Clarity',
  description: '一份中性冷淡风的博客与内容编辑台。',
  lang: 'zh-CN',
  // 相对 manifest 自身位置（项目目录 = 部署后的站点根），与 BASE 无关
  start_url: './pages/dashboard.html',
  scope: './',
  display: 'standalone',
  background_color: '#F7F9FC',
  theme_color: '#F7F9FC',
  icons: [
    { src: './assets/brand/favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
    { src: './assets/brand/favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'maskable' }
  ]
};

fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sitemap);
fs.writeFileSync(path.join(ROOT, 'robots.txt'), robots);
fs.writeFileSync(path.join(ROOT, 'site.webmanifest'), JSON.stringify(manifest, null, 2) + '\n');

console.log(`seo 资产: sitemap ${pages.length} 条 / robots.txt / site.webmanifest（origin=${ORIGIN}）`);
