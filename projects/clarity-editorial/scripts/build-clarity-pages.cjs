// 生成 Clarity 编辑台的新页面。侧栏与头部来自 clarity-chrome.cjs，保证与既有 8 页一致。
const fs = require('fs');
const path = require('path');
const { buildSidebar, buildHeader } = require('./clarity-chrome.cjs');

const pagesDir = path.join(__dirname, '..', 'pages');
const COMPONENTS = {
  popover: '../../../dist/components/popover.js',
  overlayManager: '../../../dist/components/overlayManager.js',
  tabs: '../../../dist/components/tabs.js',
  select: '../../../dist/components/select.js',
  pagination: '../../../dist/components/pagination.js'
};

function shell(file, title, body, options) {
  const opts = options || {};
  const components = (opts.components || []).slice();
  // 全站头部 flyout 都要 popover；popover / select 声明了 requires: overlay-manager，
  // 缺它 use() 会抛错并被吞掉，组件从不挂载（页面只剩原生控件）。两者永远前置。
  ['popover', 'overlayManager'].forEach((name) => {
    if (!components.includes(name)) components.unshift(name);
  });
  // popover / select 都 requires overlay-manager：必须先装 overlayManager，否则 use() 抛错后整串中断
  const PRIORITY = ['overlayManager', 'popover'];
  const ordered = components.slice().sort((a, b) => {
    const rank = (n) => (PRIORITY.includes(n) ? PRIORITY.indexOf(n) : PRIORITY.length);
    return rank(a) - rank(b);
  });
  const extra = ordered.map((name) => `<script src="${COMPONENTS[name]}"></script>`).join('');
  // 每个 use 独立 try，单个组件失败不拖垮其余组件
  const use = ordered
    .map((name) => `try{JquanUI.use(JquanUIComponents.${name});}catch(e){console.warn('${name}',e);}`)
    .join('');
  const mainClass = opts.mainClass ? ' ' + opts.mainClass : '';
  return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title} | Clarity Editorial</title><link rel="stylesheet" href="../../../assets/phosphor/regular/style.css"><link rel="stylesheet" href="../design-system/tokens/clarity-theme.css?v=20261227-dark-2"><script src="../design-system/tokens/clarity-jquan.config.js?v=20261226-ui-4"></script><script src="https://unpkg.com/jquanui@4.75.0/dist/core/JquanUI@Core.min.js"></script><script>window.JquanUI||document.write('<script src="../../../dist/core/JquanUI@Core.min.js"><\\/script>');</script><script src="../../../dist/components/i18n.js"></script>${extra}<script src="../scripts/clarity-preferences.js?v=20261226-print-1" defer></script><script src="../scripts/clarity-interactions.js?v=20261226-edit-5" defer></script><script>document.addEventListener('DOMContentLoaded',function(){${use}});</script></head>
<body class="ce-page overflow-x-hidden"><main class="ce-stage"><section class="ce-screen"><div class="ce-shell">${buildSidebar(file)}<section class="ce-workspace">${buildHeader(file)}<div class="ce-content"><div class="ce-main${mainClass}">${body}</div></div></section></div></section></main>
<div class="hidden opacity-40 pointer-events-none" aria-hidden="true"></div>
</body></html>
`;
}

const pageHead = (kicker, title, aside) => `<div class="mb-7 flex flex-wrap items-end justify-between gap-4"><div><p class="ce-kicker">${kicker}</p><h1 class="ce-title mt-2">${title}</h1></div>${aside || ''}</div>`;

const STATUS = {
  published: '<span class="ce-chip ce-chip-success">Published</span>',
  draft: '<span class="ce-chip ce-chip-warm">Draft</span>',
  review: '<span class="ce-chip ce-chip-primary">In review</span>'
};

// ---------------- dashboard ----------------
const dashboard = shell('dashboard.html', 'Dashboard', `${pageHead('Overview', 'Editorial desk', '<p class="text-sm text-muted" data-ce-phrase="lastSync" data-n="4">Last sync 4 minutes ago</p>')}
<section class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
  <div class="ce-kpi"><p class="ce-kpi-label">Drafts</p><p class="ce-kpi-value">12</p><p class="ce-kpi-note" data-ce-phrase="editedWeek" data-n="3">3 edited this week</p></div>
  <div class="ce-kpi"><p class="ce-kpi-label">In review</p><p class="ce-kpi-value">5</p><p class="ce-kpi-note">Oldest waiting 2 days</p></div>
  <div class="ce-kpi"><p class="ce-kpi-label">Published</p><p class="ce-kpi-value">38</p><p class="ce-kpi-note">Last 30 days, +9%</p></div>
  <div class="ce-kpi"><p class="ce-kpi-label">Subscribers</p><p class="ce-kpi-value">8,420</p><p class="ce-kpi-note" data-ce-phrase="newSubs" data-n="124">+124 this month</p></div>
</section>
<section class="mt-8 grid gap-6 lg:grid-cols-[1.55fr_1fr]">
  <div class="ce-panel-padded">
    <div class="flex items-center justify-between gap-4"><h2 class="text-xl font-normal text-ink">Recent activity</h2><a class="ce-link text-sm" href="content.html">All changes</a></div>
    <div class="ce-timeline mt-4">
      <div class="ce-timeline-item"><span class="ce-timeline-dot"></span><p class="text-sm text-ink"><a class="ce-link" href="article-detail.html">Blue hour in Lisbon</a></p><p class="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted"><span class="ce-chip ce-chip-success">Published</span><span>Helen Anderson</span><span aria-hidden="true">·</span><span>12 minutes ago</span></p></div>
      <div class="ce-timeline-item"><span class="ce-timeline-dot"></span><p class="text-sm text-ink"><a class="ce-link" href="content.html">Notes on quiet rooms</a></p><p class="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted"><span class="ce-chip ce-chip-primary">In review</span><span>Ada Allison</span><span aria-hidden="true">·</span><span>40 minutes ago</span></p></div>
      <div class="ce-timeline-item"><span class="ce-timeline-dot"></span><p class="text-sm text-ink"><a class="ce-link" href="comments.html">The startup funding</a></p><p class="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted"><span class="ce-chip">Comment</span><span>Marta Ellis</span><span aria-hidden="true">·</span><span>1 hour ago</span></p></div>
      <div class="ce-timeline-item"><span class="ce-timeline-dot"></span><p class="text-sm text-ink"><a class="ce-link" href="media-library.html">Editorial covers</a></p><p class="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted"><span class="ce-chip">Upload</span><span data-ce-phrase="assetsAdded" data-n="6">6 assets</span><span aria-hidden="true">·</span><span>Lydia Mack</span><span aria-hidden="true">·</span><span>2 hours ago</span></p></div>
      <div class="ce-timeline-item"><span class="ce-timeline-dot"></span><p class="text-sm text-ink"><a class="ce-link" href="editor.html">Film grain, revisited</a></p><p class="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted"><span class="ce-chip ce-chip-warm">Draft</span><span>Wesley Cohen</span><span aria-hidden="true">·</span><span>Today, 09:12</span></p></div>
    </div>
  </div>
  <div class="ce-panel-padded">
    <h2 class="text-xl font-normal text-ink">Needs you</h2>
    <div class="mt-5 grid gap-3">
      <a class="flex items-center justify-between gap-4 border border-line px-4 py-3 transition-colors hover:border-primary/40 dark:border-[#273646]" href="comments.html"><span class="text-sm text-ink">Comments to approve</span><span class="ce-chip ce-chip-primary">3</span></a>
      <a class="flex items-center justify-between gap-4 border border-line px-4 py-3 transition-colors hover:border-primary/40 dark:border-[#273646]" href="content.html"><span class="text-sm text-ink">Articles in review</span><span class="ce-chip ce-chip-primary">2</span></a>
      <a class="flex items-center justify-between gap-4 border border-line px-4 py-3 transition-colors hover:border-primary/40 dark:border-[#273646]" href="author-list.html"><span class="text-sm text-ink">Author invites expiring</span><span class="ce-chip ce-chip-warm">1</span></a>
    </div>
    <div class="mt-6 border-t border-line pt-5 dark:border-[#273646]"><p class="ce-kicker">This week</p><p class="ce-prose mt-3 text-sm leading-7">Two long reads are queued for Thursday and the newsletter is drafted. Nothing is blocked.</p><a class="ce-link mt-3 inline-block text-sm" href="subscribers.html">Review the newsletter</a></div>
  </div>
</section>
<section class="ce-panel-padded mt-8">
  <div class="flex items-center justify-between gap-4"><h2 class="text-xl font-normal text-ink">Latest published</h2><a class="ce-link text-sm" href="articles.html">Open gallery</a></div>
  <div class="mt-4 overflow-x-auto"><table class="w-full min-w-[620px] text-left text-sm"><thead><tr class="text-xs uppercase tracking-[0.12em] text-muted"><th class="pb-3 pr-4 font-medium">Title</th><th class="pb-3 pr-4 font-medium">Author</th><th class="pb-3 pr-4 font-medium">Section</th><th class="pb-3 pr-4 font-medium">Views</th><th class="pb-3 font-medium">Updated</th></tr></thead><tbody>
    <tr class="ce-row"><td class="py-3.5 pr-4 text-ink"><a class="ce-link" href="article-detail.html">Blue hour in Lisbon</a></td><td class="py-3.5 pr-4 text-muted">Helen Anderson</td><td class="py-3.5 pr-4 text-muted">Places</td><td class="py-3.5 pr-4 text-muted">4,182</td><td class="py-3.5 text-muted">12 minutes ago</td></tr>
    <tr class="ce-row"><td class="py-3.5 pr-4 text-ink"><a class="ce-link" href="article-detail.html">The startup funding</a></td><td class="py-3.5 pr-4 text-muted">Joe Peterson</td><td class="py-3.5 pr-4 text-muted">Business</td><td class="py-3.5 pr-4 text-muted">9,730</td><td class="py-3.5 text-muted">Yesterday</td></tr>
    <tr class="ce-row"><td class="py-3.5 pr-4 text-ink"><a class="ce-link" href="article-detail.html">Notes on quiet rooms</a></td><td class="py-3.5 pr-4 text-muted">Ada Allison</td><td class="py-3.5 pr-4 text-muted">Interiors</td><td class="py-3.5 pr-4 text-muted">2,044</td><td class="py-3.5 text-muted">2 days ago</td></tr>
    <tr class="ce-row"><td class="py-3.5 pr-4 text-ink"><a class="ce-link" href="article-detail.html">Film grain, revisited</a></td><td class="py-3.5 pr-4 text-muted">Wesley Cohen</td><td class="py-3.5 pr-4 text-muted">Process</td><td class="py-3.5 pr-4 text-muted">1,268</td><td class="py-3.5 text-muted">3 days ago</td></tr>
  </tbody></table></div>
</section>`);

// ---------------- content ----------------
const contentRows = [
  ['Blue hour in Lisbon', 'Helen Anderson', 'Places', 'published', '4,182', '12 minutes ago'],
  ['The startup funding', 'Joe Peterson', 'Business', 'published', '9,730', 'Yesterday'],
  ['Notes on quiet rooms', 'Ada Allison', 'Interiors', 'review', '2,044', '2 days ago'],
  ['Film grain, revisited', 'Wesley Cohen', 'Process', 'draft', '0', '3 days ago'],
  ['Market table, still life', 'Eugenia Franklin', 'Food', 'published', '1,507', '4 days ago'],
  ['A courtyard in November', 'Lydia Mack', 'Places', 'review', '388', '5 days ago'],
  ['Coffee, slowly', 'Shawn Richards', 'Food', 'draft', '0', '6 days ago'],
  ['White architecture, blue sky', 'Frank Grant', 'Interiors', 'published', '3,015', '1 week ago']
];
const contentTable = contentRows.map(([title, author, section, status, views, updated]) => `<tr class="ce-row" data-status="${status}"><td class="py-3.5 pl-4 pr-2"><input type="checkbox" data-ce-bulk-item class="size-3.5 accent-primary" aria-label="Select ${title}"></td><td class="py-3.5 pr-4 text-ink"><a class="ce-link" href="editor.html">${title}</a></td><td class="py-3.5 pr-4 text-muted">${author}</td><td class="py-3.5 pr-4 text-muted">${section}</td><td class="py-3.5 pr-4">${STATUS[status]}</td><td class="py-3.5 pr-4 text-muted">${views}</td><td class="py-3.5 pr-4 text-muted">${updated}</td><td class="py-3.5 pr-4 text-right"><a class="ce-tool ce-link-quiet inline-flex size-8 items-center justify-center" href="editor.html" aria-label="Edit ${title}"><i class="ph ph-pencil-simple"></i></a><button type="button" class="ce-link-quiet inline-flex size-8 items-center justify-center hover:text-primary" aria-label="More actions for ${title}"><i class="ph ph-dots-three"></i></button></td></tr>`).join('');

const content = shell('content.html', 'Content list', `${pageHead('Content', 'Content list', '<a class="ce-button" href="editor.html"><i class="ph ph-plus"></i>New article</a>')}
<section class="ce-panel-padded" data-ce-filter-root data-ce-bulk>
  <div class="flex flex-wrap items-center justify-between gap-3">
    <div class="flex flex-wrap items-center gap-3">
      <label class="ce-search" for="content-search"><i class="ph ph-magnifying-glass text-xl text-faint"></i><input id="content-search" data-ce-filter-search class="w-52 border-0 bg-transparent text-sm text-ink outline-none placeholder:text-faint" placeholder="Filter titles"></label>
      <div class="w-44"><select class="ce-input py-2.5" data-ce-filter-status data-jq-select data-select-searchable="false" data-placeholder="All status"><option value="">All status</option><option value="published">Published</option><option value="review">In review</option><option value="draft">Draft</option></select></div>
    </div>
    <div class="flex flex-wrap items-center gap-2">
      <span class="text-sm text-muted"><span data-ce-bulk-count>0</span> selected</span>
      <button type="button" class="ce-button-soft py-2 text-xs opacity-40 pointer-events-none" data-ce-bulk-action>Publish</button>
      <button type="button" class="ce-button-soft py-2 text-xs opacity-40 pointer-events-none" data-ce-bulk-action>Archive</button>
    </div>
  </div>
  <div class="mt-5 overflow-x-auto"><table class="w-full min-w-[820px] text-left text-sm" data-ce-filter-table>
    <thead><tr class="text-xs uppercase tracking-[0.12em] text-muted"><th class="pb-3 pl-4 pr-2 font-medium"><input type="checkbox" data-ce-bulk-all class="size-3.5 accent-primary" aria-label="Select all"></th><th class="pb-3 pr-4 font-medium">Title</th><th class="pb-3 pr-4 font-medium">Author</th><th class="pb-3 pr-4 font-medium">Section</th><th class="pb-3 pr-4 font-medium">Status</th><th class="pb-3 pr-4 font-medium">Views</th><th class="pb-3 pr-4 font-medium">Updated</th><th class="pb-3 pr-4 font-medium"><span class="sr-only">Actions</span></th></tr></thead>
    <tbody>${contentTable}</tbody>
  </table></div>
  <p class="hidden border border-dashed border-line px-6 py-10 text-center text-sm text-muted dark:border-[#273646]" data-ce-filter-empty>No articles match this filter. Clear the search or pick another status.</p>
  <div class="ce-footer"><span><span data-ce-filter-count>8</span> of 64 articles</span><span>Two editors are reviewing the queue</span><div data-jq-pagination data-total="64" data-page="1" data-page-size="8"></div></div>
</section>`, { components: ['select', 'pagination'], requiresOverlay: true });

// ---------------- editor ----------------
const editor = shell('editor.html', 'Editor', `${pageHead('Writing', 'Editor', '<div class="flex items-center gap-3" data-ce-print-hide><button type="button" class="ce-button-soft" data-ce-feedback="Draft saved">Save draft</button><button type="button" class="ce-button" data-ce-feedback="Published"><i class="ph ph-paper-plane-tilt"></i>Publish</button></div>')}
<section class="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
  <div class="ce-panel-padded">
    <input class="w-full border-0 bg-transparent text-3xl font-light tracking-tight text-ink outline-none placeholder:text-faint" value="Film grain, revisited" aria-label="Article title">
    <div class="mt-5 flex flex-wrap items-center gap-1 border-y border-line py-2 dark:border-[#273646]" data-ce-tools>
      <button type="button" class="ce-tool ce-link-quiet inline-flex size-8 items-center justify-center" aria-label="Bold" data-ce-cmd="bold"><i class="ph ph-text-b"></i></button>
      <button type="button" class="ce-tool ce-link-quiet inline-flex size-8 items-center justify-center" aria-label="Italic" data-ce-cmd="italic"><i class="ph ph-text-italic"></i></button>
      <button type="button" class="ce-tool ce-link-quiet inline-flex size-8 items-center justify-center" aria-label="Quote" data-ce-cmd="quote"><i class="ph ph-quotes"></i></button>
      <button type="button" class="ce-tool ce-link-quiet inline-flex size-8 items-center justify-center" aria-label="Insert link" data-ce-cmd="link"><i class="ph ph-link"></i></button>
      <button type="button" class="ce-tool ce-link-quiet inline-flex size-8 items-center justify-center" aria-label="Insert image" data-ce-cmd="image"><i class="ph ph-image"></i></button>
      <span class="ml-auto text-xs text-muted"><span data-ce-wordcount>0</span> words</span>
    </div>
    <div class="ce-prose mt-6" contenteditable="true" data-ce-body aria-label="Article body">
      <p>Grain is not noise. It is the texture of a decision made slowly, in a room with the lights low, at a speed none of us choose anymore.</p>
      <p>We spent a week shooting at 1600 ISO to remember what it costs to be wrong. The frames came back soft, uneven, and honest in a way the clean ones never were.</p>
      <h2>What the grain was hiding</h2>
      <p>Under the texture there is a rhythm: exposure, pause, exposure. Once you notice it, the sharp images start to look impatient.</p>
    </div>
  </div>
  <div class="grid gap-6" data-ce-print-hide>
    <div class="ce-panel-padded">
      <p class="ce-kicker">Settings</p>
      <label class="mt-5 block"><span class="ce-field-label">Status</span><select class="ce-input" data-jq-select data-select-searchable="false"><option>Draft</option><option>In review</option><option>Published</option></select></label>
      <label class="mt-4 block"><span class="ce-field-label">Section</span><select class="ce-input" data-jq-select data-select-searchable="false"><option>Process</option><option>Places</option><option>Interiors</option><option>Food</option><option>Business</option></select></label>
      <div class="mt-4"><span class="ce-field-label">Tags</span><div data-ce-tags><div class="flex flex-wrap gap-2" data-ce-tag-list><span class="ce-tag">Process<button type="button" class="ce-tag-remove" data-ce-tag-remove aria-label="Remove tag">×</button></span><span class="ce-tag">Film<button type="button" class="ce-tag-remove" data-ce-tag-remove aria-label="Remove tag">×</button></span></div><input class="ce-input mt-3" data-ce-tag-input placeholder="Add a tag and press Enter" aria-label="Add a tag"></div></div>
    </div>
    <div class="ce-panel-padded">
      <p class="ce-kicker">Cover</p>
      <div class="ce-photo ce-aspect-4-3 mt-4"><img class="ce-photo-img" src="../assets/articles/1488972685288-c3fd157d7c7a.jpg" alt="White architecture ribs"></div>
      <div class="mt-4 flex items-center justify-between gap-3"><a class="ce-link text-sm" href="media-library.html">Choose another</a><button type="button" class="ce-link-quiet text-sm" data-ce-feedback="Removed">Remove</button></div>
      <dl class="mt-6 grid gap-2 border-t border-line pt-5 text-sm dark:border-[#273646]"><div class="flex justify-between gap-4"><dt class="text-muted">Created</dt><dd class="text-ink">20 Dec 2026</dd></div><div class="flex justify-between gap-4"><dt class="text-muted">Updated</dt><dd class="text-ink">Today, 09:12</dd></div><div class="flex justify-between gap-4"><dt class="text-muted">Author</dt><dd class="text-ink">Wesley Cohen</dd></div></dl>
    </div>
  </div>
</section>`, { components: ['select'], requiresOverlay: true });

// ---------------- comments ----------------
const commentRows = [
  ['Marta Ellis', 'The startup funding', '12 minutes ago', 'The part about runway being a story rather than a number is the clearest thing I have read this month.', 'pending'],
  ['Eugenia Franklin', 'Blue hour in Lisbon', '40 minutes ago', 'That third frame, the one with the tram wire cutting the sky — where was it taken?', 'pending'],
  ['Frank Grant', 'Notes on quiet rooms', '2 hours ago', 'We tried the same thing with felt panels. Cheaper than expected and it actually works.', 'approved'],
  ['Lydia Mack', 'Film grain, revisited', '5 hours ago', 'Please do not let this become a film versus digital argument. The point is the pace.', 'pending'],
  ['Shawn Richards', 'Coffee, slowly', 'Yesterday', 'Reading this while my espresso goes cold. Fitting.', 'approved'],
  ['Ada Allison', 'White architecture, blue sky', '2 days ago', 'Buy cheap watches at this link, huge discount, click here now.', 'spam']
];
const commentItems = (filter) => commentRows
  .filter((row) => !filter || row[4] === filter)
  .map(([name, article, time, text]) => `<article class="ce-row grid gap-4 py-6 sm:grid-cols-[auto_1fr_auto]">
  <span class="ce-avatar mt-1">${name.split(' ').map((part) => part[0]).join('')}</span>
  <div><p class="text-sm text-ink"><strong class="font-medium">${name}</strong> <span class="text-muted">on</span> <a class="ce-link" href="article-detail.html">${article}</a></p><p class="mt-2 text-sm leading-7 text-muted">${text}</p><p class="mt-2 text-xs text-muted">${time}</p></div>
  <div class="flex items-start gap-2"><button type="button" class="ce-button-soft py-2 text-xs" data-ce-feedback="Approved">Approve</button><button type="button" class="ce-button-soft py-2 text-xs" data-ce-feedback="Marked">Spam</button></div>
</article>`).join('');

const comments = shell('comments.html', 'Comments', `${pageHead('Community', 'Comments', '<p class="text-sm text-muted" data-ce-phrase="commentsSummary" data-n="24" data-waiting="3">24 this month, 3 waiting</p>')}
<section class="ce-panel-padded">
  <div jq-tabs data-tabs-mode="fade" data-tabs-default="0" id="comment-states">
    <nav jq-tab-list class="ce-tab-list border-b border-line dark:border-[#273646]" aria-label="Comment states"><button jq-tab jq-target="#state-all" class="ce-tab ce-tab-active" data-ce-phrase="tabAll" data-n="24">All 24</button><button jq-tab jq-target="#state-pending" class="ce-tab" data-ce-phrase="tabPending" data-n="3">Pending 3</button><button jq-tab jq-target="#state-approved" class="ce-tab" data-ce-phrase="tabApproved" data-n="19">Approved 19</button><button jq-tab jq-target="#state-spam" class="ce-tab" data-ce-phrase="tabSpam" data-n="2">Spam 2</button></nav>
    <div jq-tab-content class="mt-2">
      <section jq-tab-panel id="state-all">${commentItems()}</section>
      <section jq-tab-panel id="state-pending">${commentItems("pending")}</section>
      <section jq-tab-panel id="state-approved">${commentItems("approved")}</section>
      <section jq-tab-panel id="state-spam">${commentItems("spam")}<p class="py-6 text-xs text-muted">Spam is cleared automatically after 30 days.</p></section>
    </div>
  </div>
  <div class="ce-footer"><span data-ce-phrase="showingCount" data-n="6" data-total="24">Showing 6 of 24 comments</span><span>Replies are emailed to the author</span></div>
</section>`, { components: ['tabs'] });

// ---------------- taxonomy ----------------
const taxonomy = shell('taxonomy.html', 'Categories', `${pageHead('Library', 'Categories and tags', '<button type="button" class="ce-button" data-ce-feedback="Created"><i class="ph ph-plus"></i>New category</button>')}
<section class="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
  <div class="ce-panel-padded">
    <h2 class="text-xl font-normal text-ink">Categories</h2>
    <div class="mt-5 overflow-x-auto"><table class="w-full min-w-[420px] text-left text-sm"><thead><tr class="text-xs uppercase tracking-[0.12em] text-muted"><th class="pb-3 pr-4 font-medium">Name</th><th class="pb-3 pr-4 font-medium">Slug</th><th class="pb-3 pr-4 font-medium">Posts</th><th class="pb-3 font-medium"><span class="sr-only">Actions</span></th></tr></thead><tbody>
      <tr class="ce-row"><td class="py-3.5 pr-4 text-ink" data-ce-raw>Places</td><td class="py-3.5 pr-4 text-muted" data-ce-raw>places</td><td class="py-3.5 pr-4 text-muted">18</td><td class="py-3.5 text-right"><a class="ce-link-quiet text-sm" href="content.html">Edit</a></td></tr>
      <tr class="ce-row"><td class="py-3.5 pr-4 text-ink" data-ce-raw>Interiors</td><td class="py-3.5 pr-4 text-muted" data-ce-raw>interiors</td><td class="py-3.5 pr-4 text-muted">14</td><td class="py-3.5 text-right"><a class="ce-link-quiet text-sm" href="content.html">Edit</a></td></tr>
      <tr class="ce-row"><td class="py-3.5 pr-4 text-ink" data-ce-raw>Process</td><td class="py-3.5 pr-4 text-muted" data-ce-raw>process</td><td class="py-3.5 pr-4 text-muted">11</td><td class="py-3.5 text-right"><a class="ce-link-quiet text-sm" href="content.html">Edit</a></td></tr>
      <tr class="ce-row"><td class="py-3.5 pr-4 text-ink" data-ce-raw>Food</td><td class="py-3.5 pr-4 text-muted" data-ce-raw>food</td><td class="py-3.5 pr-4 text-muted">9</td><td class="py-3.5 text-right"><a class="ce-link-quiet text-sm" href="content.html">Edit</a></td></tr>
      <tr class="ce-row"><td class="py-3.5 pr-4 text-ink" data-ce-raw>Business</td><td class="py-3.5 pr-4 text-muted" data-ce-raw>business</td><td class="py-3.5 pr-4 text-muted">6</td><td class="py-3.5 text-right"><a class="ce-link-quiet text-sm" href="content.html">Edit</a></td></tr>
    </tbody></table></div>
  </div>
  <div class="ce-panel-padded">
    <h2 class="text-xl font-normal text-ink">Tags</h2>
    <p class="mt-2 text-sm text-muted">Tags are free-form. Merge duplicates before publishing.</p>
    <div class="mt-5 flex flex-wrap gap-2"><span class="ce-chip" data-ce-raw>light <span class="text-faint">24</span></span><span class="ce-chip" data-ce-raw>blue hour <span class="text-faint">19</span></span><span class="ce-chip" data-ce-raw>film <span class="text-faint">16</span></span><span class="ce-chip" data-ce-raw>courtyard <span class="text-faint">12</span></span><span class="ce-chip" data-ce-raw>still life <span class="text-faint">11</span></span><span class="ce-chip" data-ce-raw>runway <span class="text-faint">9</span></span><span class="ce-chip" data-ce-raw>grain <span class="text-faint">8</span></span><span class="ce-chip" data-ce-raw>espresso <span class="text-faint">7</span></span><span class="ce-chip" data-ce-raw>felt <span class="text-faint">5</span></span><span class="ce-chip" data-ce-raw>tram <span class="text-faint">4</span></span></div>
    <div class="mt-6 border-t border-line pt-5 dark:border-[#273646]"><label class="ce-field-label" for="tag-new">Add a tag</label><input id="tag-new" class="ce-input" placeholder="e.g. long exposure"><button type="button" class="ce-button mt-3 self-start" data-ce-feedback="Added">Add tag</button></div>
  </div>
</section>`);

// ---------------- subscribers ----------------
const barHeights = [38, 52, 44, 61, 70, 66, 84, 92, 78, 96, 108, 124];
const bars = barHeights.map((h, i) => `<div class="flex h-[150px] items-end"><div class="h-[${h}px] w-full bg-primary/25 dark:bg-primary/30" title="Month ${i + 1}"></div></div>`).join('');
const subscriberRows = [
  ['marta.ellis@example.com', 'Blog', '24 Dec 2026', 'Active'],
  ['eugenia.franklin@example.com', 'Article', '23 Dec 2026', 'Active'],
  ['frank.grant@example.com', 'Newsletter', '21 Dec 2026', 'Active'],
  ['lydia.mack@example.com', 'Blog', '19 Dec 2026', 'Paused'],
  ['shawn.richards@example.com', 'Article', '18 Dec 2026', 'Active'],
  ['ada.allison@example.com', 'Newsletter', '16 Dec 2026', 'Active']
];
const subscriberTable = subscriberRows.map(([email, source, joined, state]) => `<tr class="ce-row"><td class="py-3.5 pr-4 text-ink">${email}</td><td class="py-3.5 pr-4 text-muted">${source}</td><td class="py-3.5 pr-4 text-muted">${joined}</td><td class="py-3.5">${state === 'Active' ? '<span class="ce-chip ce-chip-success">Active</span>' : '<span class="ce-chip ce-chip-warm">Paused</span>'}</td></tr>`).join('');

const subscribers = shell('subscribers.html', 'Subscribers', `${pageHead('Community', 'Subscribers', '<button type="button" class="ce-button" data-ce-feedback="Export queued"><i class="ph ph-export"></i>Export list</button>')}
<section class="grid gap-4 sm:grid-cols-3">
  <div class="ce-kpi"><p class="ce-kpi-label">Total</p><p class="ce-kpi-value">8,420</p><p class="ce-kpi-note" data-ce-phrase="newSubs" data-n="124">+124 this month</p></div>
  <div class="ce-kpi"><p class="ce-kpi-label">Open rate</p><p class="ce-kpi-value">62%</p><p class="ce-kpi-note">Last send, 20 Dec</p></div>
  <div class="ce-kpi"><p class="ce-kpi-label">Paused</p><p class="ce-kpi-value">37</p><p class="ce-kpi-note">Win-back after 90 days</p></div>
</section>
<section class="ce-panel-padded mt-8">
  <div class="flex flex-wrap items-end justify-between gap-4"><div><h2 class="text-xl font-normal text-ink">Growth</h2><p class="mt-2 text-sm text-muted">Twelve months, net new subscribers</p></div><p class="text-sm text-muted">Peak 124 in December</p></div>
  <div class="mt-6 grid grid-cols-12 items-end gap-2">${bars}</div>
  <div class="mt-3 flex justify-between text-xs text-muted"><span>Jan</span><span>Jun</span><span>Dec</span></div>
</section>
<section class="ce-panel-padded mt-8">
  <div class="flex flex-wrap items-center justify-between gap-3"><h2 class="text-xl font-normal text-ink">Recent subscribers</h2><label class="ce-search" for="subscriber-search"><i class="ph ph-magnifying-glass text-xl text-faint"></i><input id="subscriber-search" class="w-48 border-0 bg-transparent text-sm text-ink outline-none placeholder:text-faint" placeholder="Filter email"></label></div>
  <div class="mt-4 overflow-x-auto"><table class="w-full min-w-[560px] text-left text-sm"><thead><tr class="text-xs uppercase tracking-[0.12em] text-muted"><th class="pb-3 pr-4 font-medium">Email</th><th class="pb-3 pr-4 font-medium">Source</th><th class="pb-3 pr-4 font-medium">Joined</th><th class="pb-3 font-medium">Status</th></tr></thead><tbody>${subscriberTable}</tbody></table></div>
  <div class="ce-footer"><span data-ce-phrase="showingCount" data-n="6" data-total="8,420">Showing 6 of 8,420</span><span>Exports include consent timestamps</span><div data-jq-pagination data-total="8420" data-page="1" data-page-size="50"></div></div>
</section>`, { components: ['pagination'] });

// ---------------- settings ----------------
const settings = shell('settings.html', 'Settings', `${pageHead('Account', 'Settings', '<button type="button" class="ce-button" data-ce-feedback="Saved"><i class="ph ph-check"></i>Save changes</button>')}
<section class="grid gap-6">
  <div class="ce-panel-padded">
    <h2 class="text-xl font-normal text-ink">Publication</h2>
    <p class="mt-2 text-sm text-muted">What readers see in the masthead and in previews.</p>
    <div class="mt-6 grid gap-5 md:grid-cols-2">
      <label><span class="ce-field-label">Site name</span><input class="ce-input" value="Clarity Editorial"></label>
      <label><span class="ce-field-label">Domain</span><input class="ce-input" value="clarity.example"></label>
      <label><span class="ce-field-label">Timezone</span><select class="ce-input" data-jq-select data-select-searchable="true"><option>Asia/Shanghai</option><option>Europe/Lisbon</option><option>America/New_York</option></select></label>
      <label><span class="ce-field-label">Default language</span><select class="ce-input" data-jq-select data-select-searchable="false"><option>English</option><option>Chinese</option></select></label>
    </div>
  </div>
  <div class="ce-panel-padded">
    <h2 class="text-xl font-normal text-ink">Publishing</h2>
    <p class="mt-2 text-sm text-muted">Defaults applied to every new draft.</p>
    <div class="mt-6 grid gap-5">
      <label class="max-w-sm"><span class="ce-field-label">Default status</span><select class="ce-input" data-jq-select data-select-searchable="false"><option>Draft</option><option>In review</option><option>Published</option></select></label>
      <div class="flex items-center justify-between gap-6 border-t border-line pt-5 dark:border-[#273646]"><div><p class="text-sm text-ink">Require review before publishing</p><p class="mt-1 text-xs text-muted">Editors other than the owner need approval.</p></div><button type="button" class="ce-switch" data-ce-switch data-on="true" role="switch" aria-checked="true" aria-label="Require review before publishing"><span class="ce-switch-knob"></span></button></div>
      <div class="flex items-center justify-between gap-6 border-t border-line pt-5 dark:border-[#273646]"><div><p class="text-sm text-ink">Send a newsletter on publish</p><p class="mt-1 text-xs text-muted">Subscribers receive the excerpt within an hour.</p></div><button type="button" class="ce-switch" data-ce-switch data-on="false" role="switch" aria-checked="false" aria-label="Send a newsletter on publish"><span class="ce-switch-knob"></span></button></div>
    </div>
  </div>
  <div class="ce-panel-padded">
    <h2 class="text-xl font-normal text-ink">SEO</h2>
    <p class="mt-2 text-sm text-muted">Used when a page does not define its own copy.</p>
    <div class="mt-6 grid gap-5">
      <label><span class="ce-field-label">Title template</span><input class="ce-input" value="{title} — Clarity Editorial"></label>
      <label><span class="ce-field-label">Meta description</span><textarea class="ce-input min-h-[96px]" rows="3">Essays and photo stories about quiet places, slow process, and the things worth looking at twice.</textarea></label>
      <label><span class="ce-field-label">Social image</span><div class="flex items-center gap-4"><span class="ce-photo size-16 shrink-0"><img class="ce-photo-img" src="../assets/articles/1500534623283-312aade485b7.jpg" alt="Bridge against blue sky"></span><a class="ce-link text-sm" href="media-library.html">Replace image</a></div></label>
    </div>
  </div>
</section>`, { components: ['select'], requiresOverlay: true });

// ---------------- search ----------------
const searchResults = [
  ['Notes on quiet rooms', 'Why the best reading rooms are the ones you forget to photograph.', 'Ada Allison · Interiors · 02 Oct 2017', 'notes quiet rooms ada allison interiors silence'],
  ['Blue hour in Lisbon', 'Tram wires, cold light, and the twenty minutes when the city stops performing.', 'Helen Anderson · Places · 03 Jul 2017', 'blue hour lisbon helen anderson places tram'],
  ['The startup funding', 'Runway is a story you tell investors, not a number you keep in a spreadsheet.', 'Joe Peterson · Business · 20 May 2017', 'startup funding joe peterson business runway money'],
  ['Film grain, revisited', 'A week at 1600 ISO, and what the noise taught us about pace.', 'Wesley Cohen · Process · 31 Oct 2017', 'film grain process wesley cohen iso noise'],
  ['Market table, still life', 'Six tomatoes, one cloth, forty minutes of patient light.', 'Eugenia Franklin · Food · 30 Mar 2017', 'market table still life eugenia franklin food tomatoes']
];
const resultItems = searchResults.map(([title, excerpt, meta, keys]) => `<article class="grid gap-2 border-t border-line py-5 dark:border-[#273646]" data-ce-result data-keys="${keys}"><h2 class="text-xl font-normal text-ink"><a class="ce-link" href="article-detail.html">${title}</a></h2><p class="text-sm leading-7 text-muted">${excerpt}</p><p class="text-xs text-muted">${meta}</p></article>`).join('');

const search = shell('search.html', 'Search', `${pageHead('Library', 'Search', '<p class="text-sm text-muted"><span data-ce-result-count>5</span> results</p>')}
<section class="ce-panel-padded" data-ce-live>
  <label class="ce-field-label" for="library-search">Search titles, authors, tags</label>
  <input id="library-search" data-ce-live-input class="ce-input mt-2 text-lg" placeholder="Try “quiet rooms”, “Lisbon”, or a tag">
  <div class="mt-4 flex flex-wrap gap-2"><span class="ce-chip ce-chip-primary">All</span><span class="ce-chip">Titles</span><span class="ce-chip">Authors</span><span class="ce-chip">Tags</span><span class="ce-chip">Media</span></div>
  <div class="mt-6">${resultItems}</div>
  <div class="hidden border border-dashed border-line px-6 py-12 text-center dark:border-[#273646]" data-ce-empty><p class="text-sm text-muted">Nothing matches that yet. Try a shorter phrase.</p><button type="button" class="ce-button-soft mt-4" data-ce-feedback="Cleared">Clear filters</button></div>
</section>`);

// ---------------- 404 ----------------
const notFound = shell('404.html', 'Not found', `<section class="grid place-items-center py-16 text-center">
  <p class="ce-kicker">Error 404</p>
  <h1 class="mt-5 text-6xl font-light tracking-tight text-ink">404</h1>
  <p class="mt-5 max-w-md text-base leading-8 text-muted">This page was unpublished, moved, or never existed. The library still has plenty to read.</p>
  <div class="mt-8 flex flex-wrap items-center justify-center gap-3"><a class="ce-button" href="dashboard.html">Back to the desk</a><a class="ce-button-soft" href="articles.html">Open the gallery</a></div>
  <div class="mt-12 grid w-full max-w-lg gap-0 border-t border-line pt-6 text-left dark:border-[#273646]">
    <a class="flex items-center justify-between gap-4 py-3 text-sm text-muted transition-colors hover:text-primary" href="blog.html"><span>Blog articles</span><i class="ph ph-arrow-right"></i></a>
    <a class="flex items-center justify-between gap-4 border-t border-line py-3 text-sm text-muted transition-colors hover:text-primary dark:border-[#273646]" href="media-library.html"><span>Media library</span><i class="ph ph-arrow-right"></i></a>
    <a class="flex items-center justify-between gap-4 border-t border-line py-3 text-sm text-muted transition-colors hover:text-primary dark:border-[#273646]" href="search.html"><span>Search the archive</span><i class="ph ph-arrow-right"></i></a>
  </div>
</section>`);

// ---------------- author list ----------------
const authors = [
  ['Joe Peterson', 'Lisbon', '18 articles', 'Places, light'],
  ['Helen Anderson', 'Porto', '14 articles', 'City notes'],
  ['Ada Allison', 'Shanghai', '11 articles', 'Interiors'],
  ['Lydia Mack', 'Copenhagen', '9 articles', 'Quiet rooms'],
  ['Wesley Cohen', 'New York', '8 articles', 'Process'],
  ['Eugenia Franklin', 'Lyon', '6 articles', 'Food, still life']
];
const authorCards = authors.map(([name, city, count, beat]) => `<a class="group grid gap-3 border border-line p-4 transition-colors hover:border-primary/40 dark:border-[#273646]" href="author-detail.html"><span class="ce-avatar size-11">${name.split(' ').map((p) => p[0]).join('')}</span><span class="text-base text-ink">${name}</span><span class="text-xs text-muted">${city} · ${count}</span><span class="text-xs text-muted">${beat}</span></a>`).join('');

const authorList = shell('author-list.html', 'Authors', `${pageHead('Library', 'Authors', '<button type="button" class="ce-button" data-ce-feedback="Invite sent"><i class="ph ph-user-plus"></i>Invite author</button>')}
<section class="ce-panel-padded">
  <div class="flex flex-wrap items-center justify-between gap-4"><div><h2 class="text-xl font-normal text-ink">Contributors</h2><p class="mt-2 text-sm text-muted">Six people write here. Two are on a break.</p></div><label class="ce-search" for="author-search"><i class="ph ph-magnifying-glass text-xl text-faint"></i><input id="author-search" class="w-48 border-0 bg-transparent text-sm text-ink outline-none placeholder:text-faint" placeholder="Filter authors"></label></div>
  <div class="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">${authorCards}</div>
  <div class="ce-footer"><span data-ce-phrase="contributors" data-n="6" data-total="6">6 of 6 contributors</span><span>Every author has a public profile</span></div>
</section>`);

// ---------------- media library ----------------
// 素材库与 assets/articles 目录保持一致：名称分组手写，体积直接读磁盘，不编数字
const ASSET_DIR = path.join(__dirname, '..', 'assets', 'articles');
const ASSET_META = [
  // [文件, 名称, 分组 cover | portrait | archive]
  ['1497366754035-f200968a6e72.jpg', 'Quiet workspace', 'cover'],
  ['1498557850523-fd3d118b962e.jpg', 'Blueberry study', 'archive'],
  ['1497366811353-6870744d04b2.jpg', 'Open architecture', 'cover'],
  ['1500534623283-312aade485b7.jpg', 'Bridge in blue', 'cover'],
  ['1546094096-0df4bcaaa337.jpg', 'Market table', 'archive'],
  ['1516962215378-7fa2e137ae93.jpg', 'Coffee bar', 'archive'],
  ['1488972685288-c3fd157d7c7a.jpg', 'White ribs', 'archive'],
  ['1490750967868-88aa4486c946.jpg', 'Yellow flowers', 'archive'],
  ['1509461399763-ae67a981b254.jpg', 'Pastry in hand', 'archive'],
  ['1496307653780-42ee777d4833.jpg', 'Minimal courtyard', 'archive'],
  ['1497215728101-856f4ea42174.jpg', 'Office desk', 'archive'],
  ['1524758631624-e2822e304c36.jpg', 'Light workspace', 'cover'],
  ['1500530855697-b586d89ba3ee.jpg', 'Minimal landscape', 'cover'],
  ['1560250097-0b93528c311a.jpg', 'Author portrait', 'portrait'],
  ['workspace-desk.jpg', 'Desk by the window', 'cover'],
  ['quiet-workspace.jpg', 'Quiet corner', 'cover'],
  ['quiet-workspace-wide.jpg', 'Quiet corner, wide', 'cover'],
  ['green-plant.jpg', 'Green leaves', 'archive'],
  ['small-plants.jpg', 'Small plants', 'archive'],
  ['architecture.jpg', 'Glass architecture', 'cover'],
  ['bridge-sky.jpg', 'Bridge in sky', 'cover'],
  ['bridge-sky-wide.jpg', 'Bridge, wide', 'cover'],
  ['minimal-landscape.jpg', 'Dusk ridge', 'cover'],
  ['portrait-ada.jpg', 'Ada portrait', 'portrait'],
  ['portrait-ada-thumb.jpg', 'Ada portrait, thumb', 'portrait']
];

const formatBytes = (bytes) =>
  bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
const assetBytes = (file) => {
  try {
    return fs.statSync(path.join(ASSET_DIR, file)).size;
  } catch (error) {
    return 0;
  }
};
const ASSETS = ASSET_META.map(([file, name, category]) => ({
  file,
  name,
  category,
  bytes: assetBytes(file),
  size: formatBytes(assetBytes(file))
}));
const assetTotalBytes = ASSETS.reduce((sum, item) => sum + item.bytes, 0);
const ASSET_QUOTA = 10 * 1024 * 1024 * 1024;
const storageLabel = `${formatBytes(assetTotalBytes)} of 10 GB used`;
const storagePct = Math.max(2, Math.round((assetTotalBytes / ASSET_QUOTA) * 100));
const countIn = (category) => ASSETS.filter((item) => item.category === category).length;

const assetCards = ASSETS.map(({ file, name, size }) => `<button type="button" class="ce-asset group text-left" data-ce-raw data-ce-asset data-name="${name}" aria-pressed="false"><span class="ce-photo block aspect-square"><img class="ce-photo-img" loading="lazy" decoding="async" src="../assets/articles/${file}" alt="${name}"></span><span class="mt-2 flex items-center justify-between gap-2"><span class="truncate text-xs text-muted">${name}</span><span class="ce-asset-check text-primary"><i class="ph ph-check-circle"></i></span></span><span class="mt-0.5 block text-xs text-faint">${size}</span></button>`).join('');

const mediaLibrary = shell('media-library.html', 'Media library', `${pageHead('Library', 'Media library', '<div class="flex items-center gap-3" data-ce-print-hide><button type="button" class="ce-button-soft" data-ce-feedback="Upload ready"><i class="ph ph-upload-simple"></i>Upload</button><button type="button" class="ce-button" data-ce-feedback="Inserted"><i class="ph ph-check"></i>Insert <span data-ce-asset-count>0</span></button></div>')}
<section class="grid gap-6 lg:grid-cols-[220px_1fr]">
  <aside class="ce-panel-padded lg:sticky lg:top-0 lg:self-start">
    <p class="ce-kicker">Folders</p>
    <div class="mt-4 grid gap-1">
      <button type="button" class="ce-folder" data-ce-folder data-on="true">All assets <span class="text-faint">${ASSETS.length}</span></button>
      <button type="button" class="ce-folder" data-ce-folder>Editorial covers <span class="text-faint">${countIn('cover')}</span></button>
      <button type="button" class="ce-folder" data-ce-folder>Author portraits <span class="text-faint">${countIn('portrait')}</span></button>
      <button type="button" class="ce-folder" data-ce-folder>Archive <span class="text-faint">${countIn('archive')}</span></button>
    </div>
    <div class="mt-7 border-t border-line pt-5 dark:border-[#273646]"><p class="ce-kicker">Storage</p><div class="mt-3 h-1.5 bg-line dark:bg-[#273646]"><div class="h-full w-[${storagePct}%] bg-primary"></div></div><p class="mt-2 text-xs text-muted">${storageLabel}</p></div>
  </aside>
  <div class="ce-panel-padded">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <label class="ce-search" for="asset-search"><i class="ph ph-magnifying-glass text-xl text-faint"></i><input id="asset-search" class="w-52 border-0 bg-transparent text-sm text-ink outline-none placeholder:text-faint" placeholder="Search assets"></label>
      <div class="flex items-center gap-2 text-xs text-muted"><span>${ASSETS.length} assets</span><span class="text-faint">·</span><span>Sorted by newest</span></div>
    </div>
    <div class="mt-5 grid gap-4 grid-cols-2 sm:grid-cols-3 xl:grid-cols-4">${assetCards}</div>
    <div class="ce-footer"><span><span data-ce-asset-count>0</span> selected</span><span>Click an asset to select, click again to drop it</span><button type="button" class="ce-link-quiet text-sm" data-ce-asset-clear>Clear selection</button></div>
  </div>
</section>`);

const pages = {
  'dashboard.html': dashboard,
  'content.html': content,
  'editor.html': editor,
  'comments.html': comments,
  'taxonomy.html': taxonomy,
  'subscribers.html': subscribers,
  'settings.html': settings,
  'search.html': search,
  '404.html': notFound,
  'author-list.html': authorList,
  'media-library.html': mediaLibrary
};

for (const [file, html] of Object.entries(pages)) {
  fs.writeFileSync(path.join(pagesDir, file), html);
}
console.log(`generated ${Object.keys(pages).length} pages`);

// 台账的窄屏卡片化要补列名标签（content / dashboard），必须跟在重写之后，
// 否则重建会把上一步补的 <span class="ce-cell-label"> 覆盖掉。
require('./enhance-card-tables.cjs').run();

// head 里的 description / canonical / og / JSON-LD 也一并补回（页面模板本身不写这些，重建后必须重跑）
require('./generate-meta.cjs');

// 重建会丢掉 img 的 width/height（防 CLS），同样要跟在后面补
require('./enhance-image-size.cjs');

// sitemap / robots / manifest 随页面清单变化重新生成
require('./generate-seo-assets.cjs');
