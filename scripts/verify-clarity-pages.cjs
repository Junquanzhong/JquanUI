const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const projectDir = path.join(root, 'projects', 'clarity-editorial');
const pagesDir = path.join(projectDir, 'pages');
const pageNames = [
  'articles',
  'blog',
  'article-detail',
  'article-editor',
  'authors',
  'author-detail',
  'media-library',
  'login',
  'signup',
  'profile',
  'calendar',
  'search'
];

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const pages = { index: fs.readFileSync(path.join(projectDir, 'index.html'), 'utf8') };
for (const name of pageNames) {
  const file = path.join(pagesDir, `${name}.html`);
  assert(fs.existsSync(file), `missing page: ${name}.html`);
  pages[name] = fs.readFileSync(file, 'utf8');
}

const allNames = ['index'].concat(pageNames);
for (const name of allNames) {
  const html = pages[name];
  assert(html.includes('name="viewpor'), `${name}: responsive viewport is required`);
  assert(html.includes('class="ce-screen'), `${name}: missing ce-screen canvas`);
  assert(html.includes('data-ce-page="'), `${name}: missing page controller marker`);
  assert(html.includes('clarity-jquan.config.js'), `${name}: missing shared clarity config`);
  assert(html.indexOf('clarity-jquan.config.js') < html.indexOf('JquanUI@Core.js'), `${name}: config must load before Core`);
  assert(html.includes('JquanUI@Core.js'), `${name}: missing JquanUI Core`);
  assert(html.includes('dist/components/popover.js'), `${name}: missing JquanUI popover component`);
  assert(/JquanUI\.use\(JquanUIComponents\.popover\)/.test(html), `${name}: popover component must be registered`);
  assert(!/<style\b/i.test(html), `${name}: page-level style tag is not allowed`);
  assert(!/\sstyle\s*=\s*["']/i.test(html), `${name}: inline style is not allowed`);
  assert(/aria-label="Primary navigation"/.test(html), `${name}: primary navigation landmark is required`);
  assert(/ce-flyout/.test(html) && /data-ce-menu/.test(html), `${name}: secondary navigation flyout is required`);
  assert(/clarity-interactions\.js/.test(html), `${name}: shared interaction script is required`);
  assert(/clarity-content\.js/.test(html), `${name}: shared content data is required`);
  assert(/ce-avatar/.test(html) && /title="Menu"/.test(html), `${name}: account and workspace menu triggers are required`);
}

assert(/jq-tabs/.test(pages.articles) && /dist\/components\/tabs\.js/.test(pages.articles), 'articles: time range tabs are required');
assert(/jq-pagination|data-jq-pagination/.test(pages.articles) && /dist\/components\/pagination\.js/.test(pages.articles), 'articles: pagination component is required');
assert(/dist\/components\/numberInput\.js/.test(pages.articles) && /JquanUI\.use\(JquanUIComponents\.numberInput\)/.test(pages.articles), 'articles: number input component is required');
assert(/dist\/components\/select\.js/.test(pages.articles) && /JquanUI\.use\(JquanUIComponents\.select\)/.test(pages.articles), 'articles: select component is required for pagination page size');
assert((pages.articles.match(/data-ce-article-grid/g) || []).length === 3, 'articles: three data-driven range panels are required');
assert(/data-ce-article-count/.test(pages.articles), 'articles: result count hook is required');

assert(/data-ce-blog-featured/.test(pages.blog) && /data-ce-blog-grid/.test(pages.blog), 'blog: feature and card grid hosts are required');
assert(/data-ce-blog-related/.test(pages.blog) && /Related posts/.test(pages.blog), 'blog: related post section is required');

assert(/data-ce-article/.test(pages['article-detail']), 'article detail: data host is required');
assert(/data-ce-editor/.test(pages['article-editor']), 'article editor: editor form is required');
assert(/name="title"/.test(pages['article-editor']) && /name="body"/.test(pages['article-editor']) && /name="tags"/.test(pages['article-editor']), 'article editor: title, body and tags fields are required');
assert(/data-ce-cover-modal/.test(pages['article-editor']) && /data-ce-cover-grid/.test(pages['article-editor']), 'article editor: cover picker is required');
assert(/data-ce-publish/.test(pages['article-editor']) && /data-ce-preview/.test(pages['article-editor']), 'article editor: publish and preview actions are required');
assert(/data-ce-word-count/.test(pages['article-editor']) && /data-ce-dirty/.test(pages['article-editor']), 'article editor: word count and dirty state are required');

assert(/data-ce-authors/.test(pages.authors) && /data-ce-invite/.test(pages.authors), 'authors: directory and invite action are required');
assert(/data-ce-author-role/.test(pages.authors) && /data-ce-author-search/.test(pages.authors), 'authors: role filter and search are required');
assert(/data-ce-author/.test(pages['author-detail']) && /dist\/components\/pagination\.js/.test(pages['author-detail']), 'author detail: profile host and pagination are required');

assert(/data-ce-assets/.test(pages['media-library']) && /data-ce-media-picker/.test(pages['media-library']), 'media library: asset grid and picker are required');
assert(/dist\/components\/mediaPicker\.js/.test(pages['media-library']) && /JquanUI\.use\(JquanUIComponents\.mediaPicker\)/.test(pages['media-library']), 'media library: media picker component must be registered');
assert(/data-ce-upload-modal/.test(pages['media-library']) && /data-ce-upload-input/.test(pages['media-library']), 'media library: simulated upload dialog is required');
assert(/data-ce-folder/.test(pages['media-library']) && /data-ce-selection/.test(pages['media-library']), 'media library: folder filter and selection bar are required');

assert(/<form\b/i.test(pages.login) && /data-ce-login/.test(pages.login), 'login: semantic form is required');
assert(/data-error="email"/.test(pages.login) && /data-error="password"/.test(pages.login), 'login: inline field errors are required');
assert(/<form\b/i.test(pages.signup) && /data-ce-signup/.test(pages.signup), 'signup: semantic form is required');
assert(/data-error="confirm"/.test(pages.signup) && /name="terms"/.test(pages.signup), 'signup: confirmation and terms validation are required');

assert(/jq-tabs/.test(pages.profile) && /dist\/components\/tabs\.js/.test(pages.profile), 'profile: JquanUI tabs component is required');
assert(['#profile-info', '#profile-security', '#profile-notices'].every((id) => pages.profile.includes(id)), 'profile: three settings panels are required');
assert(/data-ce-profile-form/.test(pages.profile) && /data-ce-security-form/.test(pages.profile) && /data-ce-notifications-form/.test(pages.profile), 'profile: profile, security and notification forms are required');

assert(/data-ce-calendar/.test(pages.calendar) && /data-ce-month-label/.test(pages.calendar), 'calendar: month grid and label are required');
assert(/data-ce-upcoming/.test(pages.calendar) && /data-ce-prev-month/.test(pages.calendar) && /data-ce-next-month/.test(pages.calendar), 'calendar: upcoming list and month controls are required');

assert(/data-ce-search-form/.test(pages.search) && /data-ce-search-results/.test(pages.search), 'search: search form and results host are required');
assert(/data-ce-search-count/.test(pages.search) && /data-ce-search-tags/.test(pages.search), 'search: result count and tag shortcuts are required');

assert((pages.index.match(/data-ce-stat/g) || []).length === 4, 'index: four overview stats are required');
assert(/data-ce-overview-recent/.test(pages.index), 'index: recent article list is required');
assert(/href="pages\/articles\.html"/.test(pages.index), 'index: article entry link is required');

const contentSource = fs.readFileSync(path.join(projectDir, 'scripts', 'clarity-content.js'), 'utf8');
const sandbox = { window: {}, Intl: Intl, Date: Date, console: console };
vm.createContext(sandbox);
vm.runInContext(contentSource, sandbox);
const content = sandbox.window.CE_CONTENT;
assert(content && Array.isArray(content.articles) && Array.isArray(content.authors) && Array.isArray(content.media), 'content: CE_CONTENT lists are required');
assert(content.articles.length === 25, `content: expected 25 articles, found ${content.articles.length}`);
assert(content.authors.length === 13, `content: expected 13 authors, found ${content.authors.length}`);
assert(content.media.length === 14, `content: expected 14 media assets, found ${content.media.length}`);

const buckets = { 3: 0, 6: 0, 12: 0 };
for (const article of content.articles) {
  buckets[article.bucket] = (buckets[article.bucket] || 0) + 1;
  assert(article.title && article.excerpt && Array.isArray(article.body) && article.body.length > 0, `content: article ${article.id} needs title, excerpt and body`);
  assert(article.image && fs.existsSync(path.join(projectDir, 'assets', 'articles', article.image)), `content: missing local image for ${article.id}`);
  assert(content.authors.some((author) => author.id === article.authorId), `content: unknown author for ${article.id}`);
}
assert(buckets[3] > 0 && buckets[6] > 0 && buckets[12] > 0, 'content: every time range needs articles');
for (const author of content.authors) {
  assert(author.id && author.name && author.role, `content: author ${author.id} is incomplete`);
  if (author.portrait) {
    assert(fs.existsSync(path.join(projectDir, 'assets', 'articles', author.portrait)), `content: missing portrait for ${author.id}`);
  }
}
for (const asset of content.media) {
  assert(asset.file && fs.existsSync(path.join(projectDir, 'assets', 'articles', asset.file)), `content: missing media file ${asset.file}`);
}
assert(content.articles.some((article) => article.id === 'startup-funding' && article.featured), 'content: startup funding must be the blog feature');

const htmlFiles = allNames.map((name) => (name === 'index' ? path.join(projectDir, 'index.html') : path.join(pagesDir, `${name}.html`)));
const jsFiles = ['clarity-content.js', 'clarity-interactions.js', 'clarity-preferences.js'].map((name) => path.join(projectDir, 'scripts', name));
for (const file of htmlFiles.concat(jsFiles)) {
  assert(!/images\.unsplash\.com/.test(fs.readFileSync(file, 'utf8')), `remote Unsplash image found in ${path.basename(file)}`);
}

for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  const baseDir = path.dirname(file);
  const refs = [];
  const attrPattern = /\b(?:href|src)="([^"]+)"/g;
  let match;
  while ((match = attrPattern.exec(html))) refs.push(match[1]);
  for (const ref of refs) {
    if (/^(?:https?:|mailto:|tel:|javascript:|#|data:)/.test(ref)) continue;
    const target = path.resolve(baseDir, ref.split('#')[0].split('?')[0]);
    assert(fs.existsSync(target), `${path.basename(file)}: broken local reference ${ref}`);
  }
}

const paginationSource = fs.readFileSync(path.join(root, 'dist', 'components', 'pagination.js'), 'utf8');
const numberInputSource = fs.readFileSync(path.join(root, 'dist', 'components', 'numberInput.js'), 'utf8');
assert(/buttonDefault:\s*'border-slate-200 bg-white text-slate-700'/.test(paginationSource), 'pagination: default button colors must be a separate state');
assert(/active \? options\.classes\.buttonActive : options\.classes\.buttonDefault/.test(paginationSource), 'pagination: active state must not merge default colors');
assert(/!active && !disabled && options\.classes\.buttonHover/.test(paginationSource), 'pagination: active state must not inherit ordinary hover colors');
assert(!/\n\s*button:\s*'[^']*(?:\bbg-white\b|\btext-slate-700\b|\bborder-slate-200\b)/.test(paginationSource), 'pagination: base button class must not contain state colors');
assert(/buttonActive:\s*'bg-blue-500 border-blue-500 text-white'/.test(paginationSource), 'pagination: active colors must remain explicit');
assert(/name:\s*'jquanui-number-input'/.test(numberInputSource), 'number input: component plugin is required');
assert(/data-number-large-step/.test(paginationSource) && /JquanUIComponents\.numberInputApi/.test(paginationSource), 'pagination: jumper must mount the enhanced number input');
assert(/const jump = /.test(paginationSource) && /event\.target === view\.jumper\) jump\(\)/.test(paginationSource), 'pagination: jumper must commit through jump()');
assert(/<select jq-select/.test(paginationSource) && /view\.sizer, JquanUIComponents\.selectApi/.test(paginationSource), 'pagination: page size selector must use JquanUI select decoration');

console.log(`checked ${allNames.length} Clarity pages`);
console.log('component coverage passed');
console.log('clarity page verification passed');
