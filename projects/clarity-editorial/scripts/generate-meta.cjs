// 生成 head 的检索/社交/结构化元信息，区块用 ce:meta 标记包裹，可反复运行。
// 静态 HTML 是给爬虫、分享卡片和浏览器外壳看的，不参与运行时 i18n（可见文案由 preferences 翻译）。
// 域名：$env:CLARITY_ORIGIN 覆盖，默认示例域。
const fs = require('fs');
const path = require('path');

// 域名与部署路径：$env:CLARITY_ORIGIN / $env:CLARITY_BASE 覆盖，默认示例域 + 本地预览路径
const PAGES_DIR = path.join(__dirname, '..', 'pages');
const ORIGIN = (process.env.CLARITY_ORIGIN || 'https://clarity.example.com').replace(/\/+$/, '');
const BASE = process.env.CLARITY_BASE === undefined ? '/projects/clarity-editorial' : process.env.CLARITY_BASE;
const PATHS = BASE + '/pages/';
const SITE = 'Clarity Editorial';

// [description, og:type, 一级栏目]
const META = {
  '404.html': ['That page is not here. Head back to the desk and keep reading.', 'website', 'Site'],
  'article-detail.html': ['A quiet essay on film grain, slowness and the cost of being wrong. Eight minutes of reading.', 'article', 'Editorial'],
  'articles.html': ['Every story published in the last twelve months, grouped by range and author.', 'website', 'Editorial'],
  'author-detail.html': ['One editor, their desk, and the stories they have written for Clarity Editorial.', 'profile', 'Library'],
  'author-list.html': ['The editors and writers behind Clarity Editorial, with their desks and recent work.', 'website', 'Library'],
  'blog.html': ['Long-form essays on craft, rooms and the pace of making things. The latest from the desk.', 'website', 'Editorial'],
  'comments.html': ['Reader comments across the archive, sorted by status: pending, approved, flagged, spam.', 'website', 'Community'],
  'content.html': ['Every article in the archive with author, section, status, views and last update.', 'website', 'Editorial'],
  'dashboard.html': ['Draft counts, the review queue, subscribers and the latest activity across the desk.', 'website', 'Editorial'],
  'editor.html': ['Write, format and print one article, with section, tags and a cover image in one place.', 'website', 'Editorial'],
  'login.html': ['Sign in to plan, edit and publish stories on the Clarity Editorial desk.', 'website', 'Account'],
  'media-library.html': ['The photographs used across the site, with size, type and upload date.', 'website', 'Library'],
  'profile.html': ['Your account details, preferred language and reading preferences.', 'profile', 'Account'],
  'search.html': ['Search the archive by title, author or tag.', 'website', 'Site'],
  'settings.html': ['Publication name, timezone, default language and notification preferences.', 'website', 'Account'],
  'signup.html': ['Create a desk account, submit drafts and join the review queue.', 'website', 'Account'],
  'subscribers.html': ['The subscriber list with source, join date and delivery status.', 'website', 'Community'],
  'taxonomy.html': ['The sections and tags used to organise the archive.', 'website', 'Library']
};

const ARTICLE_JOB = {
  headline: 'Watch the grain, not the story',
  datePublished: '2016-09-01',
  dateModified: '2026-12-26',
  author: 'Wesley Cohen',
  section: 'Process',
  image: '/projects/clarity-editorial/assets/articles/minimal-landscape.jpg'
};

const esc = (value) => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

for (const [file, [description, type, section]] of Object.entries(META)) {
  const target = path.join(PAGES_DIR, file);
  if (!fs.existsSync(target)) {
    console.log('跳过（不存在）: ' + file);
    continue;
  }
  let html = fs.readFileSync(target, 'utf8');

  const titleMatch = /<title>([\s\S]*?)<\/title>/.exec(html);
  const title = titleMatch ? titleMatch[1].replace(/\s+/g, ' ').trim() : SITE;
  const url = `${ORIGIN}${PATHS}${file}`;
  const isHome = file === 'dashboard.html';
  const shortTitle = title.split(/[|｜—]/)[0].trim() || title;

  const graph = [
    {
      '@type': 'WebSite',
      '@id': `${ORIGIN}/#website`,
      name: SITE,
      alternateName: '澄光编辑台',
      url: `${ORIGIN}${PATHS}dashboard.html`,
      inLanguage: 'zh-CN',
      description: '一份中性冷淡风的博客与内容编辑台。'
    }
  ];

  if (!isHome) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${ORIGIN}${PATHS}dashboard.html` },
        { '@type': 'ListItem', position: 2, name: section },
        { '@type': 'ListItem', position: 3, name: shortTitle, item: url }
      ]
    });
  } else {
    graph.push({
      '@type': 'SearchAction',
      target: `${ORIGIN}${PATHS}search.html?q={search_term_string}`,
      'query-input': 'required name=search_term_string'
    });
  }

  if (file === 'article-detail.html') {
    graph.push({
      '@type': 'BlogPosting',
      headline: ARTICLE_JOB.headline,
      description,
      inLanguage: 'en',
      datePublished: ARTICLE_JOB.datePublished,
      dateModified: ARTICLE_JOB.dateModified,
      articleSection: ARTICLE_JOB.section,
      image: `${ORIGIN}${ARTICLE_JOB.image}`,
      author: { '@type': 'Person', name: ARTICLE_JOB.author },
      publisher: { '@type': 'Organization', name: SITE, url: ORIGIN },
      mainEntityOfPage: { '@type': 'WebPage', '@id': url },
      wordCount: 1180,
      timeRequired: 'PT8M'
    });
  }

  const block =
    '<!-- ce:meta:start -->' +
    `<meta name="description" content="${esc(description)}">` +
    `<link rel="canonical" href="${url}">` +
    '<meta name="theme-color" content="#F7F9FC" media="(prefers-color-scheme: light)">' +
    '<meta name="theme-color" content="#0E161E" media="(prefers-color-scheme: dark)">' +
    '<link rel="icon" type="image/svg+xml" href="../assets/brand/favicon.svg">' +
    '<link rel="manifest" href="../site.webmanifest">' +
    `<meta property="og:type" content="${type}">` +
    `<meta property="og:site_name" content="${SITE}">` +
    `<meta property="og:title" content="${esc(title)}">` +
    `<meta property="og:description" content="${esc(description)}">` +
    `<meta property="og:url" content="${url}">` +
    `<meta property="og:locale" content="zh_CN">` +
    '<meta name="twitter:card" content="summary">' +
    `<meta name="twitter:title" content="${esc(title)}">` +
    `<meta name="twitter:description" content="${esc(description)}">` +
    `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })}</script>` +
    '<!-- ce:meta:end -->';

  if (/<!-- ce:meta:start -->[\s\S]*?<!-- ce:meta:end -->/.test(html)) {
    html = html.replace(/<!-- ce:meta:start -->[\s\S]*?<!-- ce:meta:end -->/, block);
  } else if (/<meta name="description"[\s\S]*?<meta name="twitter:card"[^>]*>/.test(html)) {
    // 迁移：早期无标记的裸块
    html = html.replace(/<meta name="description"[\s\S]*?<meta name="twitter:card"[^>]*>/, block);
  } else {
    html = html.replace(/(<\/title>)/, '$1' + block);
  }

  fs.writeFileSync(target, html);
}

console.log(`meta: ${Object.keys(META).length} 页（description/canonical/og/twitter/theme-color/icon/manifest/JSON-LD）`);

module.exports = {};
