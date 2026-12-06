(function () {
  'use strict';

  var bodyPool = [
    'The brief was simple: make the work legible before making it loud. We started with the quietest version of the page and removed anything that asked for attention without earning it.',
    'Photography carries the argument here. The layout gives images room, keeps captions close, and lets the reading column stay narrow enough to scan without effort.',
    'Editors need more than a pretty surface. Under the calm layout sit status, ownership, rights, and revision notes — the operational layer that keeps a story moving.',
    'We tested the grid at five widths, then at one. The mobile view is not a shrunken desktop: the sidebar becomes a top bar, the feature story turns horizontal, and the gallery falls to a single column.',
    'Colour is doing very little on purpose. A single blue marks navigation, links, and the one action that matters on each screen; everything else is paper, ink, and a hairline.',
    'The first draft had more decoration. We removed the shadows first, then the oversized radii, then the second accent colour. What remained was easier to trust.',
    'Publishing is a sequence, not a button. Draft, review, ready, published — each state has an owner, a timestamp, and a place to leave a note for the next person.',
    'The archive is part of the product. Search, tags, and related stories are not extras; they are how a body of work stays usable after the launch week is over.'
  ];

  var articles = [
    { id: 'startup-funding', title: 'The startup funding', authorId: 'ada-allison', date: '2017-12-21', bucket: 3, image: '1500534623283-312aade485b7.jpg', tags: ['funding', 'startup', 'feature'], read: 8, status: 'Published', featured: true, planDate: '2026-11-03', excerpt: 'A funding story is a trust story. The page keeps the number, the people, and the next milestone in one calm frame.' },
    { id: 'quiet-desk', title: 'A quiet desk for deep work', authorId: 'joe-peterson', date: '2017-12-08', bucket: 3, image: '1497366754035-f200968a6e72.jpg', tags: ['workspace', 'process'], read: 6, status: 'Published', planDate: '2026-11-05', excerpt: 'A desk is a small argument about how work should feel. This one argues for fewer objects and more daylight.' },
    { id: 'blue-hours', title: 'Blue hours in the studio', authorId: 'ada-allison', date: '2017-11-24', bucket: 3, image: '1497366811353-6870744d04b2.jpg', tags: ['architecture', 'light'], read: 5, status: 'Published', planDate: '2026-11-09', excerpt: 'Blue is easy to overuse. Here it appears at the edge of the frame, where the building meets the sky.' },
    { id: 'plaza-remembers', title: 'What the plaza remembers', authorId: 'lydia-mack', date: '2017-10-27', bucket: 3, image: '1496307653780-42ee777d4833.jpg', tags: ['architecture', 'public space'], read: 7, status: 'Published', planDate: '2026-12-02', excerpt: 'A public square holds movement without recording it. The photograph waits for the moment between crowds.' },
    { id: 'six-grams', title: 'Six grams of summer', authorId: 'helen-anderson', date: '2017-11-10', bucket: 3, image: '1498557850523-fd3d118b962e.jpg', tags: ['food', 'still life'], read: 4, status: 'Published', planDate: '2026-11-12', excerpt: 'A bowl of fruit is a study in scale. Six grams of summer, photographed close enough to count.' },
    { id: 'market-seven', title: 'The market at seven', authorId: 'eugenia-franklin', date: '2017-09-20', bucket: 6, image: '1546094096-0df4bcaaa337.jpg', tags: ['markets', 'food'], read: 6, status: 'Published', planDate: '2026-12-08', excerpt: 'At seven the market is still arranging itself. Tomatoes, paper, and morning light do the rest.' },
    { id: 'counter-craft', title: 'A counter, a craft, a city', authorId: 'shawn-richards', date: '2017-09-06', bucket: 6, image: '1516962215378-7fa2e137ae93.jpg', tags: ['craft', 'cities'], read: 9, status: 'Published', planDate: '2026-12-15', excerpt: 'A craft is a sequence of small decisions made in public. The counter is where they become visible.' },
    { id: 'white-ribs', title: 'Ribs of a white room', authorId: 'ada-allison', date: '2017-10-13', bucket: 3, image: '1488972685288-c3fd157d7c7a.jpg', tags: ['architecture', 'photography'], read: 5, status: 'Published', planDate: '2026-11-16', excerpt: 'White ribs, repeated until they stop being structure and start being rhythm.' },
    { id: 'yellow-silence', title: 'Yellow, and then silence', authorId: 'helena-burgess', date: '2017-08-23', bucket: 6, image: '1490750967868-88aa4486c946.jpg', tags: ['colour', 'still life'], read: 4, status: 'Published', planDate: '2026-11-21', excerpt: 'Yellow arrives all at once. Then the room goes quiet again.' },
    { id: 'paper-bag', title: 'Pastry in a paper bag', authorId: 'danny-fernandez', date: '2017-10-01', bucket: 3, image: '1509461399763-ae67a981b254.jpg', tags: ['food', 'process'], read: 4, status: 'Published', planDate: '2026-12-18', excerpt: 'A paper bag is a frame. What it holds is breakfast, and a small lesson in restraint.' },
    { id: 'office-signal', title: 'The office as a quiet signal', authorId: 'ada-allison', date: '2017-08-09', bucket: 6, image: '1524758631624-e2822e304c36.jpg', tags: ['workspace', 'culture'], read: 7, status: 'Published', planDate: '2026-11-18', excerpt: 'An office tells you what a company believes about time. This one believes in long stretches without interruption.' },
    { id: 'process-room', title: 'A process that leaves room', authorId: 'ada-allison', date: '2017-07-26', bucket: 6, image: '1497215728101-856f4ea42174.jpg', tags: ['process', 'workspace'], read: 6, status: 'Published', planDate: '2026-11-23', excerpt: 'A process that leaves room is not slower. It is easier to correct.' },
    { id: 'small-bridges', title: 'Small bridges, long mornings', authorId: 'wesley-cohen', date: '2017-07-12', bucket: 6, image: '1500534623283-312aade485b7.jpg', tags: ['cities', 'photography'], read: 5, status: 'Published', planDate: '2026-11-20', excerpt: 'A bridge is a promise you can walk across. The photograph keeps the promise and loses the traffic.' },
    { id: 'brief-shape', title: 'The shape of a good brief', authorId: 'joe-peterson', date: '2017-07-05', bucket: 6, image: '1497366754035-f200968a6e72.jpg', tags: ['process', 'editing'], read: 8, status: 'Published', planDate: '2026-11-27', excerpt: 'A good brief is a shape, not a list. It tells everyone where the edges are.' },
    { id: 'blue-patience', title: 'Blue spaces and product patience', authorId: 'ada-allison', date: '2017-07-02', bucket: 6, image: '1497366811353-6870744d04b2.jpg', tags: ['architecture', 'product'], read: 7, status: 'Published', planDate: '2026-11-30', excerpt: 'Patience is a material. You can see it in the way a building waits for the light.' },
    { id: 'slower-launch', title: 'Notes from a slower launch', authorId: 'ada-allison', date: '2017-06-20', bucket: 12, image: '1496307653780-42ee777d4833.jpg', tags: ['product', 'process'], read: 9, status: 'Published', planDate: '2026-11-24', excerpt: 'A slower launch is still a launch. It just leaves time to notice what broke.' },
    { id: 'first-article', title: 'The very first article', authorId: 'ada-allison', date: '2017-06-05', bucket: 12, image: '1497366754035-f200968a6e72.jpg', tags: ['editing', 'tone'], read: 4, status: 'Published', planDate: '2026-11-06', excerpt: 'The first article is a declaration of tone. Everything after it is a variation.' },
    { id: 'how-process', title: 'How to do this process', authorId: 'lydia-mack', date: '2017-05-20', bucket: 12, image: '1488972685288-c3fd157d7c7a.jpg', tags: ['process', 'architecture'], read: 6, status: 'Published', excerpt: 'How is a word that hides decisions. The page tries to show them instead.' },
    { id: 'marketing-world', title: 'Marketing in the world', authorId: 'helen-anderson', date: '2017-05-05', bucket: 12, image: '1490750967868-88aa4486c946.jpg', tags: ['marketing', 'culture'], read: 5, status: 'Published', excerpt: 'Marketing is a conversation with a budget. The trick is not letting the budget do the talking.' },
    { id: 'home-theater', title: 'Are you ready to buy a home theater audio system', authorId: 'wesley-cohen', date: '2017-04-20', bucket: 12, image: '1500530855697-b586d89ba3ee.jpg', tags: ['culture', 'product'], read: 6, status: 'Published', excerpt: 'A room built around sound is also a room built around waiting. The equipment arrives before the evening does.' },
    { id: 'no-clocks', title: 'A room with no clocks', authorId: 'ada-allison', date: '2017-04-05', bucket: 12, image: '1524758631624-e2822e304c36.jpg', tags: ['workspace', 'culture'], read: 7, status: 'Published', planDate: '2026-11-26', excerpt: 'A room with no clocks is not timeless. It is simply careful about what it measures.' },
    { id: 'archive', title: 'What we keep in the archive', authorId: 'eugenia-franklin', date: '2017-03-20', bucket: 12, image: '1546094096-0df4bcaaa337.jpg', tags: ['archive', 'process'], read: 8, status: 'Published', excerpt: 'An archive is a promise to the future. The only way to keep it is to make it searchable.' },
    { id: 'long-table', title: 'The long table', authorId: 'shawn-richards', date: '2017-03-05', bucket: 12, image: '1516962215378-7fa2e137ae93.jpg', tags: ['cities', 'food'], read: 5, status: 'Published', excerpt: 'A long table seats strangers until they are not. Coffee helps.' },
    { id: 'light-twice', title: 'Light, measured twice', authorId: 'ada-allison', date: '2017-02-20', bucket: 12, image: '1497366811353-6870744d04b2.jpg', tags: ['photography', 'light'], read: 6, status: 'Published', excerpt: 'Measure light twice, place the camera once. The rest is patience.' },
    { id: 'last-page', title: 'The last page of the year', authorId: 'ada-allison', date: '2017-02-05', bucket: 12, image: '1500530855697-b586d89ba3ee.jpg', tags: ['archive', 'editing'], read: 7, status: 'Published', planDate: '2026-11-30', excerpt: 'The last page of the year is mostly inventory. What shipped, what waited, what to leave behind.' }
  ];

  articles.forEach(function (article, index) {
    if (!article.body) {
      article.body = [article.excerpt, bodyPool[index % bodyPool.length], bodyPool[(index + 4) % bodyPool.length]];
    }
    if (!article.alt) article.alt = article.title;
  });

  var authors = [
    { id: 'ada-allison', name: 'Ada Allison', role: 'Senior contributor', bio: 'Senior contributor focused on architecture, light, and product culture. Her work keeps a high signal-to-noise ratio, pairing clean photography with direct editorial framing.', portrait: '1560250097-0b93528c311a.jpg', essays: 18, approval: 96 },
    { id: 'joe-peterson', name: 'Joe Peterson', role: 'Workspace editor', bio: 'Writes about desks, tools, and the quiet parts of product work. Prefers a short brief and a long morning.', portrait: '1497366754035-f200968a6e72.jpg', essays: 6, approval: 94 },
    { id: 'helen-anderson', name: 'Helen Anderson', role: 'Food & still life', bio: 'Photographs food as a study in scale, colour, and restraint. Keeps a notebook of market prices and light angles.', portrait: '1498557850523-fd3d118b962e.jpg', essays: 11, approval: 97 },
    { id: 'lydia-mack', name: 'Lydia Mack', role: 'Architecture', bio: 'Follows public space, white concrete, and the light between buildings. Reports from plazas, stairwells, and rooftops.', portrait: '1496307653780-42ee777d4833.jpg', essays: 9, approval: 92 },
    { id: 'wesley-cohen', name: 'Wesley Cohen', role: 'Cities', bio: 'Writes about bridges, crossings, and the choreography of a commute. Photographs the route before the destination.', portrait: '1500534623283-312aade485b7.jpg', essays: 8, approval: 95 },
    { id: 'eugenia-franklin', name: 'Eugenia Franklin', role: 'Markets', bio: 'Reports from markets, kitchens, and the edge of the supply chain. Interested in what a price hides.', portrait: '1546094096-0df4bcaaa337.jpg', essays: 7, approval: 93 },
    { id: 'shawn-richards', name: 'Shawn Richards', role: 'Craft', bio: 'Covers counters, workshops, and the small decisions that become a craft.', portrait: '1516962215378-7fa2e137ae93.jpg', essays: 5, approval: 91 },
    { id: 'danny-fernandez', name: 'Danny Fernandez', role: 'Still life', bio: 'Arranges ordinary objects until they explain something. Shoots breakfast more often than not.', portrait: '1509461399763-ae67a981b254.jpg', essays: 4, approval: 90 },
    { id: 'frank-grant', name: 'Frank Grant', role: 'Structures', bio: 'Looks at repetition, load, and the point where structure becomes rhythm.', portrait: '1488972685288-c3fd157d7c7a.jpg', essays: 6, approval: 94 },
    { id: 'helena-burgess', name: 'Helena Burgess', role: 'Colour', bio: 'Works with one colour at a time and stops before it becomes a palette.', portrait: '1490750967868-88aa4486c946.jpg', essays: 5, approval: 96 },
    { id: 'marta-ellis', name: 'Marta Ellis', role: 'Workplaces', bio: 'Studies how offices signal time, focus, and hierarchy without saying so.', portrait: '1524758631624-e2822e304c36.jpg', essays: 6, approval: 92 },
    { id: 'nora-shah', name: 'Nora Shah', role: 'Interiors', bio: 'Photographs rooms as arguments about how to live with fewer things.', portrait: '1500530855697-b586d89ba3ee.jpg', essays: 7, approval: 95 },
    { id: 'alex-young', name: 'Alex Young', role: 'Process', bio: 'Maps editorial workflows and removes the steps nobody can explain.', portrait: '1497215728101-856f4ea42174.jpg', essays: 5, approval: 93 }
  ];

  var media = [
    { id: 'm-desk', file: '1497366754035-f200968a6e72.jpg', title: 'White interior desk', folder: 'Editorial covers', size: 0.58, dims: '1600 × 1067', tags: ['workspace', 'cover'] },
    { id: 'm-blueberry', file: '1498557850523-fd3d118b962e.jpg', title: 'Blueberry bowl', folder: 'Food & still life', size: 0.51, dims: '1600 × 1067', tags: ['food', 'still life'] },
    { id: 'm-building', file: '1497366811353-6870744d04b2.jpg', title: 'White building and blue sky', folder: 'Editorial covers', size: 0.47, dims: '1600 × 1067', tags: ['architecture', 'blue'] },
    { id: 'm-plaza', file: '1496307653780-42ee777d4833.jpg', title: 'White plaza', folder: 'Places', size: 0.55, dims: '1600 × 1067', tags: ['place', 'public space'] },
    { id: 'm-bridge', file: '1500534623283-312aade485b7.jpg', title: 'Golden bridge detail', folder: 'Editorial covers', size: 0.49, dims: '1600 × 1067', tags: ['city', 'bridge'] },
    { id: 'm-tomato', file: '1546094096-0df4bcaaa337.jpg', title: 'Cherry tomatoes', folder: 'Food & still life', size: 0.45, dims: '1600 × 1067', tags: ['market', 'food'] },
    { id: 'm-coffee', file: '1516962215378-7fa2e137ae93.jpg', title: 'Coffee bar', folder: 'Places', size: 0.52, dims: '1600 × 1067', tags: ['craft', 'city'] },
    { id: 'm-ribs', file: '1488972685288-c3fd157d7c7a.jpg', title: 'White architecture ribs', folder: 'Editorial covers', size: 0.44, dims: '1600 × 1067', tags: ['architecture', 'rhythm'] },
    { id: 'm-yellow', file: '1490750967868-88aa4486c946.jpg', title: 'Yellow flowers', folder: 'Food & still life', size: 0.42, dims: '1600 × 1067', tags: ['colour', 'still life'] },
    { id: 'm-pastry', file: '1509461399763-ae67a981b254.jpg', title: 'Hand holding pastry', folder: 'Food & still life', size: 0.39, dims: '1600 × 1067', tags: ['food', 'process'] },
    { id: 'm-workspace', file: '1524758631624-e2822e304c36.jpg', title: 'Light workspace', folder: 'Places', size: 0.56, dims: '1600 × 1067', tags: ['workspace', 'light'] },
    { id: 'm-landscape', file: '1500530855697-b586d89ba3ee.jpg', title: 'Minimal landscape with person', folder: 'Places', size: 0.53, dims: '1600 × 1067', tags: ['landscape', 'minimal'] },
    { id: 'm-office', file: '1497215728101-856f4ea42174.jpg', title: 'Office desk', folder: 'Editorial covers', size: 0.57, dims: '1600 × 1067', tags: ['office', 'cover'] },
    { id: 'm-portrait', file: '1560250097-0b93528c311a.jpg', title: 'Author portrait', folder: 'Author portraits', size: 0.05, dims: '1200 × 1200', tags: ['portrait', 'author'] }
  ];

  var strings = {
    'en-US': {
      articlesUnit: 'articles',
      postsUnit: 'posts',
      showing: 'Showing {from} to {to} of {total} {unit}',
      noPage: 'No more items on this page',
      searchTitle: 'Search',
      searchLead: 'Search across titles, authors, tags, and excerpts.',
      searchPlaceholder: 'Try “funding”, “workspace”, or “Ada Allison”',
      results: '{n} results for “{q}”',
      resultsAll: '{n} articles in the archive',
      emptyQuery: 'Type a word to search the archive.',
      emptyResults: 'Nothing matches “{q}” yet.',
      emptyResultsHint: 'Try a shorter word, an author name, or one of the tags below.',
      popularTags: 'Try a tag',
      readMore: 'Read more',
      relatedPosts: 'Related posts',
      backToBlog: 'Back to blog',
      editArticle: 'Edit article',
      duplicate: 'Duplicate',
      duplicateDone: 'Duplicated as a new draft',
      preview: 'Preview',
      saveArticle: 'Save article',
      saved: 'Saved',
      publish: 'Publish',
      published: 'Published',
      publishDone: 'Article published',
      status: 'Status',
      statusUpdated: 'Status updated to {status}',
      tags: 'Tags',
      revisions: 'Revision notes',
      revisionEmpty: 'No revision notes yet.',
      comments: 'Comments',
      addComment: 'Add comment',
      commentPlaceholder: 'Leave a note for the editor…',
      commentAdded: 'Comment added',
      commentEmpty: 'Write a comment first',
      articleDetails: 'Article details',
      imageRights: 'Image rights',
      rightsNote: 'Editorial license · cleared for web and newsletter',
      authorCard: 'About the author',
      viewProfile: 'View profile',
      newArticle: 'New article',
      editExisting: 'Edit article',
      title: 'Title',
      slug: 'Slug',
      excerpt: 'Excerpt',
      body: 'Body',
      cover: 'Cover image',
      changeCover: 'Change cover',
      chooseCover: 'Choose a cover',
      author: 'Author',
      readTime: '{n} min read',
      words: '{n} words',
      lastSaved: 'Saved {time}',
      unsaved: 'Unsaved changes',
      saveDraft: 'Save draft',
      draftSaved: 'Draft saved',
      publishNow: 'Publish',
      required: 'This field is required',
      titleShort: 'Use at least 5 characters',
      bodyShort: 'Write at least 80 characters',
      coverRequired: 'Choose a cover image',
      previewTitle: 'Preview',
      close: 'Close',
      cancel: 'Cancel',
      chooseFile: 'Choose a file',
      uploadTitle: 'Upload asset',
      uploadHint: 'Drop an image here, or choose a file. Files stay in this browser session.',
      uploaded: 'Asset added to the library',
      assets: 'Assets',
      assetCount: '{n} assets',
      authorCount: '{n} authors',
      selectedCount: '{n} selected',
      addToStory: 'Add to story',
      addedToStory: '{n} assets added to the story',
      addedToStoryOne: '1 asset added to the story',
      clearSelection: 'Clear',
      storage: 'Storage',
      storageUsed: '{used} GB of 10 GB used',
      allFolders: 'All folders',
      searchAssets: 'Search assets',
      noAssets: 'No assets in this folder yet.',
      pickerTitle: 'Picker preview',
      pickerLead: 'The JquanUI Media Picker mounted with Clarity classes. Selection is local to this demo.',
      authorsTitle: 'Authors',
      authorsLead: 'The people who report, photograph, and edit the archive.',
      inviteAuthor: 'Invite author',
      inviteSent: 'Invitation sent (demo)',
      searchAuthors: 'Search authors',
      posts: 'posts',
      follow: 'Follow',
      following: 'Following',
      message: 'Message',
      messageSent: 'Message queued (demo)',
      recentWork: 'Recent work',
      publishedPosts: 'Published posts',
      photoEssays: 'Photo essays',
      approvalRate: 'Approval rate',
      authorProfile: 'Author profile',
      email: 'Email',
      password: 'Password',
      confirmPassword: 'Confirm password',
      fullName: 'Full name',
      role: 'Team role',
      acceptTerms: 'I agree to the editorial guidelines',
      signIn: 'Sign in',
      signUp: 'Signup',
      signingIn: 'Signing in…',
      signedIn: 'Signed in',
      creating: 'Creating account…',
      created: 'Account created',
      invalidEmail: 'Enter a valid email address',
      shortPassword: 'Use at least 6 characters',
      mismatch: 'Passwords do not match',
      termsRequired: 'Accept the guidelines to continue',
      forgot: 'Forgot password?',
      resetSent: 'Reset link sent (demo)',
      demoHint: 'Demo account: danny@clarity.example / clarity-demo',
      useDemo: 'Use demo account',
      newHere: 'New to the workspace?',
      createAccount: 'Create an account',
      haveAccess: 'Already have access?',
      login: 'Login',
      profileSettings: 'Profile settings',
      changeAvatar: 'Change photo',
      bio: 'Bio',
      saveProfile: 'Save profile',
      profileSaved: 'Profile saved',
      security: 'Security',
      currentPassword: 'Current password',
      newPassword: 'New password',
      updateSecurity: 'Update security',
      securityUpdated: 'Security updated',
      twoFactor: 'Two-factor authentication',
      twoFactorHint: 'Require a second step when signing in.',
      notifications: 'Notifications',
      saveNotifications: 'Save notifications',
      notificationsSaved: 'Notification preferences saved',
      weeklyDigest: 'Weekly editorial digest',
      approvalReminders: 'Asset approval reminders',
      commentMentions: 'Comment mentions',
      calendar: 'Calendar',
      editorialCalendar: 'Editorial calendar',
      calendarLead: 'Plan the month, open a draft, and keep the publishing rhythm visible.',
      today: 'Today',
      prevMonth: 'Previous month',
      nextMonth: 'Next month',
      noEvents: 'Nothing scheduled in this month.',
      scheduled: 'Scheduled',
      newOnDate: 'New article on {date}',
      pageOverview: 'Workspace overview',
      overviewLead: 'A light editorial workspace built with JquanUI: content, authors, assets, and publishing in one calm shell.',
      openWorkspace: 'Open Articles',
      pages: 'Pages',
      recentArticles: 'Recent articles',
      allArticles: 'All articles',
      overviewStats: '{n}',
      confirmDelete: 'This is a demo — nothing is deleted.',
      signOut: 'Sign out',
      signedOut: 'Signed out (demo)'
    },
    'zh-CN': {
      articlesUnit: '篇文章',
      postsUnit: '篇',
      showing: '显示第 {from}–{to} 条，共 {total} {unit}',
      searchTitle: '搜索',
      searchLead: '在标题、作者、标签和摘要中检索。',
      searchPlaceholder: '试试“融资”“工作区”或“Ada Allison”',
      results: '“{q}”的 {n} 条结果',
      resultsAll: '档案中共有 {n} 篇文章',
      emptyQuery: '输入关键词开始检索档案。',
      emptyResults: '暂时没有匹配“{q}”的内容。',
      emptyResultsHint: '试试更短的词、作者姓名，或下面的标签。',
      popularTags: '按标签浏览',
      readMore: '阅读更多',
      relatedPosts: '相关文章',
      backToBlog: '返回博客',
      editArticle: '编辑文章',
      duplicate: '创建副本',
      preview: '预览',
      saveArticle: '保存文章',
      saved: '已保存',
      publish: '发布',
      published: '已发布',
      publishDone: '文章已发布',
      status: '状态',
      statusUpdated: '状态已更新为{status}',
      tags: '标签',
      revisions: '修订记录',
      comments: '评论',
      addComment: '添加评论',
      commentPlaceholder: '给编辑留个备注…',
      commentAdded: '评论已添加',
      commentEmpty: '请先写评论内容',
      articleDetails: '文章信息',
      imageRights: '图片版权',
      rightsNote: '编辑授权 · 可用于网页与邮件通讯',
      authorCard: '关于作者',
      viewProfile: '查看资料',
      newArticle: '新建文章',
      editExisting: '编辑文章',
      title: '标题',
      slug: '链接别名',
      excerpt: '摘要',
      body: '正文',
      cover: '封面图',
      changeCover: '更换封面',
      chooseCover: '选择封面',
      author: '作者',
      readTime: '阅读 {n} 分钟',
      words: '{n} 字',
      lastSaved: '已保存于 {time}',
      unsaved: '有未保存的修改',
      saveDraft: '保存草稿',
      draftSaved: '草稿已保存',
      publishNow: '发布',
      required: '此项必填',
      titleShort: '至少输入 5 个字符',
      bodyShort: '正文至少 80 个字符',
      coverRequired: '请选择封面图',
      previewTitle: '预览',
      close: '关闭',
      cancel: '取消',
      chooseFile: '选择文件',
      uploadTitle: '上传素材',
      uploadHint: '把图片拖到这里，或选择文件。文件只在当前浏览器会话中保留。',
      uploaded: '素材已加入素材库',
      assets: '素材',
      assetCount: '{n} 个素材',
      authorCount: '{n} 位作者',
      selectedCount: '已选 {n} 个',
      addToStory: '加入故事',
      addedToStory: '已加入 {n} 个素材',
      addedToStoryOne: '已加入 1 个素材',
      clearSelection: '清除',
      storage: '存储',
      storageUsed: '已使用 10 GB 中的 {used} GB',
      allFolders: '全部文件夹',
      searchAssets: '搜索素材',
      noAssets: '这个文件夹里还没有素材。',
      pickerTitle: '选择器预览',
      pickerLead: '使用 Clarity 样式挂载的 JquanUI Media Picker，选择状态仅用于本演示。',
      authorsTitle: '作者',
      authorsLead: '负责报道、摄影与编辑这个档案的人。',
      inviteAuthor: '邀请作者',
      inviteSent: '邀请已发送（演示）',
      searchAuthors: '搜索作者',
      posts: '篇文章',
      follow: '关注',
      following: '已关注',
      message: '发消息',
      messageSent: '消息已排队（演示）',
      recentWork: '最近作品',
      publishedPosts: '已发布文章',
      photoEssays: '摄影专题',
      approvalRate: '通过率',
      authorProfile: '作者资料',
      email: '邮箱',
      password: '密码',
      confirmPassword: '确认密码',
      fullName: '姓名',
      role: '团队角色',
      acceptTerms: '我同意编辑规范',
      signIn: '登录',
      signUp: '注册',
      signingIn: '正在登录…',
      signedIn: '已登录',
      creating: '正在创建账号…',
      created: '账号已创建',
      invalidEmail: '请输入有效的邮箱地址',
      shortPassword: '密码至少 6 个字符',
      mismatch: '两次输入的密码不一致',
      termsRequired: '请先同意编辑规范',
      forgot: '忘记密码？',
      resetSent: '重置链接已发送（演示）',
      demoHint: '演示账号：danny@clarity.example / clarity-demo',
      useDemo: '填入演示账号',
      newHere: '第一次使用这个工作区？',
      createAccount: '创建账户',
      haveAccess: '已有访问权限？',
      login: '登录',
      profileSettings: '资料设置',
      changeAvatar: '更换头像',
      bio: '简介',
      saveProfile: '保存资料',
      profileSaved: '资料已保存',
      security: '安全',
      currentPassword: '当前密码',
      newPassword: '新密码',
      updateSecurity: '更新安全设置',
      securityUpdated: '安全设置已更新',
      twoFactor: '两步验证',
      twoFactorHint: '登录时要求额外的验证步骤。',
      notifications: '通知',
      saveNotifications: '保存通知设置',
      notificationsSaved: '通知偏好已保存',
      weeklyDigest: '每周编辑摘要',
      approvalReminders: '素材审批提醒',
      commentMentions: '评论提及',
      calendar: '日历',
      editorialCalendar: '编辑日历',
      calendarLead: '规划当月、打开草稿，让发布节奏保持可见。',
      today: '今天',
      prevMonth: '上个月',
      nextMonth: '下个月',
      noEvents: '这个月还没有排期。',
      scheduled: '已排期',
      newOnDate: '在 {date} 新建文章',
      pageOverview: '工作区总览',
      overviewLead: '用 JquanUI 构建的轻量编辑工作区：内容、作者、素材与发布，收在同一个安静的界面里。',
      openWorkspace: '打开文章',
      pages: '页面',
      recentArticles: '最近文章',
      allArticles: '全部文章',
      confirmDelete: '这是演示，不会删除任何内容。',
      signOut: '退出登录',
      signedOut: '已退出（演示）'
    }
  };

  function readLocale() {
    try {
      var prefs = JSON.parse(window.localStorage.getItem('clarity:preferences') || '{}');
      return prefs.locale === 'zh-CN' ? 'zh-CN' : 'en-US';
    } catch (error) {
      return 'en-US';
    }
  }

  function t(key, vars) {
    var locale = readLocale();
    var table = strings[locale] || strings['en-US'];
    var text = table[key] || strings['en-US'][key] || key;
    return String(text).replace(/\{(\w+)\}/g, function (_, name) {
      return vars && vars[name] !== undefined ? vars[name] : '';
    });
  }

  function asset(file) {
    var base = window.CE_ASSET_BASE || '../assets/articles/';
    return base + file;
  }

  function page(name) {
    var base = window.CE_PAGE_BASE || '';
    return base + name;
  }

  function formatDate(iso, options) {
    if (!iso) return '';
    var date = new Date(iso + 'T00:00:00');
    var locale = readLocale();
    var opts = options || {};
    return new Intl.DateTimeFormat(locale, {
      day: '2-digit',
      month: opts.short ? 'short' : 'long',
      year: 'numeric'
    }).format(date);
  }

  function articleById(id) {
    for (var i = 0; i < articles.length; i += 1) {
      if (articles[i].id === id) return articles[i];
    }
    return null;
  }

  function authorById(id) {
    for (var i = 0; i < authors.length; i += 1) {
      if (authors[i].id === id) return authors[i];
    }
    return null;
  }

  function authorName(id) {
    var author = authorById(id);
    return author ? author.name : 'Clarity Editorial';
  }

  function byAuthor(id) {
    return articles.filter(function (article) { return article.authorId === id; });
  }

  window.CE_CONTENT = {
    articles: articles,
    authors: authors,
    media: media,
    strings: strings
  };

  window.CE = {
    t: t,
    asset: asset,
    page: page,
    formatDate: formatDate,
    readLocale: readLocale,
    articleById: articleById,
    authorById: authorById,
    authorName: authorName,
    articlesByAuthor: byAuthor
  };
})();
