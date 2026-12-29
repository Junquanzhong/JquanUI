// Clarity 侧栏 / 头部单一来源（被 sync-clarity-chrome.cjs 与 build-clarity-pages.cjs 共用）
const GROUPS = [
  {
    key: 'editorial',
    href: 'dashboard.html',
    icon: 'ph-identification-card',
    title: 'Editorial',
    items: [
      ['dashboard.html', 'ph-squares-four', 'Dashboard'],
      ['articles.html', 'ph-images', 'Articles'],
      ['blog.html', 'ph-newspaper', 'Blog articles'],
      ['content.html', 'ph-list-checks', 'Content list'],
      ['editor.html', 'ph-text-aa', 'Editor'],
      ['article-detail.html', 'ph-file-text', 'Article detail']
    ]
  },
  {
    key: 'library',
    href: 'media-library.html',
    icon: 'ph-aperture',
    title: 'Library',
    items: [
      ['media-library.html', 'ph-image-square', 'Media library'],
      ['author-list.html', 'ph-user-focus', 'Authors'],
      ['taxonomy.html', 'ph-tag', 'Categories']
    ]
  },
  {
    key: 'community',
    href: 'comments.html',
    icon: 'ph-chats-circle',
    title: 'Community',
    items: [
      ['comments.html', 'ph-chat-centered-text', 'Comments'],
      ['subscribers.html', 'ph-users-three', 'Subscribers']
    ]
  },
  {
    key: 'account',
    href: 'profile.html',
    icon: 'ph-wallet',
    title: 'Account',
    items: [
      ['profile.html', 'ph-user', 'Profile'],
      ['settings.html', 'ph-sliders-horizontal', 'Settings'],
      ['login.html', 'ph-sign-in', 'Login'],
      ['signup.html', 'ph-user-plus', 'Sign up']
    ]
  }
];

const PAGE_GROUP = {
  'dashboard.html': 'editorial',
  'articles.html': 'editorial',
  'blog.html': 'editorial',
  'content.html': 'editorial',
  'editor.html': 'editorial',
  'article-detail.html': 'editorial',
  'media-library.html': 'library',
  'author-list.html': 'library',
  'author-detail.html': 'library',
  'taxonomy.html': 'library',
  'comments.html': 'community',
  'subscribers.html': 'community',
  'profile.html': 'account',
  'settings.html': 'account',
  'login.html': 'account',
  'signup.html': 'account'
};

function buildSidebar(activeFile) {
  const activeGroup = PAGE_GROUP[activeFile] || '';
  const groups = GROUPS.map((group) => {
    const isGroupActive = group.key === activeGroup;
    const triggerClass = isGroupActive ? 'ce-nav-icon ce-nav-active' : 'ce-nav-icon';
    const bar = isGroupActive ? '<span class="ce-nav-active-bar"></span>' : '';
    const links = group.items.map(([href, icon, label]) => {
      const isLinkActive = href === activeFile ? ' ce-flyout-link-active' : '';
      return `<a href="${href}" class="ce-flyout-link${isLinkActive}"><i class="ph ${icon}"></i>${label}</a>`;
    }).join('');
    return `<div class="ce-nav-group" data-ce-menu><a href="${group.href}" class="${triggerClass}" data-ce-menu-trigger aria-haspopup="menu" aria-expanded="false" title="${group.title}">${bar}<i class="ph ${group.icon} text-2xl"></i></a><div class="ce-flyout" data-ce-menu-panel data-state="closed" role="menu"><p class="ce-flyout-title">${group.title}</p>${links}</div></div>`;
  }).join('');

  const searchActive = activeFile === 'search.html' ? ' ce-nav-active' : '';
  const searchBar = activeFile === 'search.html' ? '<span class="ce-nav-active-bar"></span>' : '';

  return `<aside class="ce-sidebar"><div class="flex w-full flex-col items-center gap-8 max-md:w-auto max-md:flex-row max-md:gap-4" data-ce-navstack><a href="dashboard.html" class="text-primary" aria-label="Clarity Editorial home"><i class="ph ph-bank text-3xl"></i></a><nav aria-label="Primary navigation" class="flex flex-col items-center gap-4 max-md:flex-row max-md:gap-3">${groups}<a href="search.html" class="ce-nav-icon${searchActive}" title="Search">${searchBar}<i class="ph ph-magnifying-glass text-2xl"></i></a></nav></div><a href="dashboard.html" class="ce-nav-icon lg:mt-auto" title="Menu"><i class="ph ph-list text-2xl"></i></a></aside>`;
}

function buildHeader(activeFile) {
  const placeholder = activeFile === 'search.html' ? 'Search titles, authors, tags' : 'Search';
  return `<header class="ce-header"><label class="ce-search" for="global-search"><i class="ph ph-magnifying-glass text-2xl text-faint"></i><input id="global-search" data-ce-search class="w-full max-w-64 border-0 bg-transparent text-base text-muted outline-none placeholder:text-muted" placeholder="${placeholder}"></label><div class="flex items-center gap-4 text-muted sm:gap-7"><a href="profile.html" class="flex items-center gap-3 text-muted"><span class="ce-avatar"><img class="h-full w-full object-cover" src="../assets/articles/1560250097-0b93528c311a.jpg" alt="Danny Figueros"></span><span class="max-sm:hidden">Danny Figueros</span><i class="ph ph-caret-down text-faint max-sm:hidden"></i></a><button type="button" class="text-faint hover:text-primary" aria-label="Create"><i class="ph ph-plus-circle text-3xl"></i></button><a href="login.html" class="text-faint hover:text-primary" aria-label="Logout"><i class="ph ph-power text-3xl"></i></a></div></header>`;
}

module.exports = { buildSidebar, buildHeader, GROUPS, PAGE_GROUP };
