const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const pagesDir = path.join(root, 'projects', 'guanlan-console', 'pages');
const requiredPages = ['dashboard-preview', 'home', 'list', 'detail', 'form', 'settings', 'config', 'category', 'banner', 'forms', 'form-fields', 'form-data', 'members', 'model-new', 'model-fields', 'model-designer', 'media-library', 'permissions', 'review-queue', 'audit-log', 'import-export', 'notifications', 'recycle-bin', 'task-center', 'profile', '403', '404', '500', 'login', 'signup'];
const checks = [];

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

for (const name of requiredPages) {
  const file = path.join(pagesDir, `${name}.html`);
  assert(fs.existsSync(file), `missing page: ${name}.html`);
  const html = fs.readFileSync(file, 'utf8');
  assert(html.includes('class="gl-screen'), `${name}: missing gl-screen canvas`);
  assert(!/<style\b/i.test(html), `${name}: page-level style tag is not allowed`);
  assert(!/\sstyle\s*=\s*["']/i.test(html), `${name}: inline style is not allowed`);
  assert(html.includes('guanlan-jquan.config.js'), `${name}: missing shared theme config`);
  assert(html.includes('JquanUI@Core.js'), `${name}: missing JquanUI Core`);
  checks.push(`${name}: canvas and shared runtime ok`);
}

const pages = Object.fromEntries(requiredPages.map((name) => [name, fs.readFileSync(path.join(pagesDir, `${name}.html`), 'utf8')]));
assert(/<table\b/i.test(pages.list), 'list: semantic table is required');
assert(/<form\b/i.test(pages.form), 'form: semantic form is required');
assert(/<form\b/i.test(pages.login) && /<form\b/i.test(pages.signup), 'auth: semantic forms are required');
assert(/jq-tabs/.test(pages.settings) && /dist\/components\/tabs\.js/.test(pages.settings), 'settings: JquanUI tabs component is required');
assert(!/data-gl-tab-group|data-gl-tab=|data-gl-panel=/.test(pages.settings), 'settings: legacy custom tab markup must be removed');
assert(/aria-label="主导航"/.test(pages.home), 'home: primary navigation landmark is required');
assert(/data-gl-filter/.test(pages.list), 'list: filter interaction is required');
assert(/data-gl-select-all/.test(pages.list), 'list: select-all checkbox is required');
assert((pages.list.match(/data-gl-row-select/g) || []).length >= 4, 'list: row checkboxes are required');
assert(/data-gl-bulk-bar/.test(pages.list), 'list: bulk action bar is required');
assert(/lg:grid-cols-\[minmax\(0,1fr\)_minmax\(180px,220px\)_auto_auto\]/.test(pages.list), 'list: filters and actions must share a four-column desktop row');
assert(/id="advanced-filters"[^>]*hidden/.test(pages.list), 'list: advanced filters must be independently hidden by default');
assert(/data-jq-select/.test(pages.list) && (pages.list.match(/data-jq-select/g) || []).length >= 3, 'list: all select controls must use JquanUI select');
assert([pages.home, pages.list, pages.form, pages.detail, pages.settings].every((html) => /gl-flyout-menu/.test(html) && /aria-label="主导航"/.test(html)), 'workspace pages: floating secondary navigation is required');
assert(/gl-link-tabs/.test(pages.list) && /gl-link-tabs/.test(pages.form) && /gl-link-tabs/.test(pages.detail), 'content pages: link tabs are required');
assert(/data-jq-select/.test(pages.form) && /data-jq-tag-input/.test(pages.form), 'form: select and tag input components are required');
assert(/dist\/components\/upload\.js/.test(pages.form) && /data-gl-upload/.test(pages.form) && /data-gl-url-assets/.test(pages.form), 'form: media upload and URL asset surfaces are required');
assert(/dist\/components\/dateTimePicker\.js/.test(pages.form) && (pages.form.match(/data-jq-date-time-picker/g) || []).length >= 3, 'form: date, time, and datetime picker components are required');
assert(/data-jq-select/.test(pages.settings) && /dist\/components\/select\.js/.test(pages.settings), 'settings: select component is required');
assert(/dist\/components\/collectionFieldDesigner\.js/.test(pages['model-designer']) && /data-gl-field-designer/.test(pages['model-designer']), 'model designer: field designer component is required');
assert(/dist\/components\/mediaPicker\.js/.test(pages['media-library']) && /data-gl-media-picker/.test(pages['media-library']), 'media library: media picker component is required');
assert(/dist\/components\/permissionMatrix\.js/.test(pages.permissions) && /data-gl-permission-matrix/.test(pages.permissions), 'permissions: permission matrix component is required');
assert(/dist\/components\/roleMemberAssigner\.js/.test(pages.permissions) && /data-gl-role-assigner/.test(pages.permissions), 'permissions: role member assigner component is required');
assert(/dist\/components\/reviewQueuePanel\.js/.test(pages['review-queue']) && /data-gl-review-queue/.test(pages['review-queue']), 'review queue: review panel component is required');
assert(/dist\/components\/auditTimeline\.js/.test(pages['audit-log']) && /data-gl-audit-timeline/.test(pages['audit-log']), 'audit log: audit timeline component is required');
assert(/dist\/components\/notificationCenterPanel\.js/.test(pages.notifications) && /data-gl-notification-center/.test(pages.notifications), 'notifications: notification component is required');
assert(/dist\/components\/taskInbox\.js/.test(pages['task-center']) && /data-gl-task-inbox/.test(pages['task-center']), 'task center: task inbox component is required');
assert(/dist\/components\/upload\.js/.test(pages['import-export']) && /dist\/components\/export\.js/.test(pages['import-export']), 'import export: upload and export components are required');
assert(/jq-tabs/.test(pages.profile) && /dist\/components\/tabs\.js/.test(pages.profile), 'profile: JquanUI tabs component is required');
assert(/403/.test(pages['403']) && /404/.test(pages['404']) && /500/.test(pages['500']), 'status pages: error codes are required');
assert(/jq-tabs/.test(pages.config) && /dist\/components\/tabs\.js/.test(pages.config), 'config: JquanUI tabs component is required');
assert(/data-gl-config-save/.test(pages.config) && (pages.config.match(/data-config=/g) || []).length >= 10, 'config: save action and global config fields are required');
assert(/<table\b/i.test(pages.category) && /data-gl-category-rows/.test(pages.category), 'category: semantic table and managed rows are required');
assert(/data-gl-category-add/.test(pages.category) && /data-gl-category-total/.test(pages.category), 'category: add and count controls are required');
assert(/data-gl-category-enabled/.test(pages.category), 'category: enabled count is required');
assert(/data-gl-banner-stage/.test(pages.banner) && /data-gl-banner-queue/.test(pages.banner) && /data-gl-banner-add/.test(pages.banner), 'banner: live stage, playback queue and create action are required');
assert(/data-gl-banner-groups/.test(pages.banner) && /data-gl-banner-group-add/.test(pages.banner), 'banner: group tabs and group creation are required');
assert(/data-banner-stage-image/.test(pages.banner) && /data-banner-stage-video/.test(pages.banner), 'banner: image and video stage surfaces are required');
assert(/<table\b/i.test(pages.forms) && /data-gl-form-rows/.test(pages.forms) && /form-fields\.html/.test(pages.forms), 'forms: semantic table, managed rows and field builder entry are required');
assert(/data-gl-builder/.test(pages['form-fields']) && /data-gl-field-rows/.test(pages['form-fields']) && /data-gl-field-save/.test(pages['form-fields']), 'form fields: visual builder canvas and save control are required');
assert(/<table\b/i.test(pages.members) && /data-gl-member-rows/.test(pages.members) && /data-gl-member-add/.test(pages.members), 'members: semantic table, managed rows and create action are required');
assert(/data-gl-member-export/.test(pages.members) && /data-gl-member-levels/.test(pages.members), 'members: export and level distribution are required');
assert(/data-gl-filter-form/.test(pages['form-data']) && /data-gl-submission-rows/.test(pages['form-data']) && /data-gl-submission-export/.test(pages['form-data']), 'form data: filters, rows and export are required');
assert(/lg:grid-cols-\[minmax\(0,1fr\)_140px_140px_auto_auto\]/.test(pages.members), 'members: filters and actions must share an extra-wide desktop row');
assert(/lg:grid-cols-\[minmax\(0,1fr\)_180px_160px_auto\]/.test(pages['form-data']), 'form data: filters and export must share an extra-wide desktop row');
assert(/lg:grid-cols-\[minmax\(0,1fr\)_220px_220px_auto_auto\]/.test(pages['audit-log']), 'audit log: filters and export must share a five-column desktop row');
const relocatedActionPages = ['list', 'members', 'form-data', 'category', 'banner', 'media-library', 'review-queue', 'permissions', 'audit-log', 'forms'];
for (const name of relocatedActionPages) {
  const header = pages[name].match(/<header class="gl-toolbar">[\s\S]*?<\/header>/);
  assert(header && !/gl-action/.test(header[0]), `${name}: page header must not contain relocated action buttons`);
}
assert(pages.category.indexOf('data-gl-category-add') > pages.category.indexOf('搜索栏目名称'), 'category: add action must sit after the category search');
assert(pages.banner.indexOf('data-gl-banner-add') > pages.banner.indexOf('data-gl-banner-groups'), 'banner: add action must sit beside the group tabs');
assert(pages['media-library'].indexOf('Upload assets') > pages['media-library'].indexOf('gl-link-tabs'), 'media library: upload action must sit below the workflow tabs');
assert(pages['review-queue'].indexOf('Queue settings') > pages['review-queue'].indexOf('gl-link-tabs'), 'review queue: settings action must sit below the workflow tabs');
assert(pages.permissions.indexOf('Save policy') > pages.permissions.indexOf('gl-link-tabs'), 'permissions: save action must sit below the workflow tabs');
assert(pages.forms.indexOf('data-gl-form-add') > pages.forms.indexOf('data-gl-form-total'), 'forms: create action must sit beside the summary chips');
assert(/data-gl-field-rows/.test(pages['model-fields']) && /data-gl-field-save/.test(pages['model-fields']) && /data-gl-field-add/.test(pages['model-fields']), 'model fields: rows, save and add controls are required');
assert(/data-builder-palette/.test(pages['model-fields']) && /data-builder-inspector/.test(pages['model-fields']), 'model fields: palette and inspector are required');
assert(/dashboard-globe/.test(pages['dashboard-preview']) && /data-gl-kpi/.test(pages['dashboard-preview']), 'dashboard: dynamic globe canvas and KPI hooks are required');
assert([pages.home, pages.list, pages.form, pages.detail, pages.settings].every((html) => /guanlan-interactions\.js/.test(html)), 'workspace pages: shared navigation interactions are required');
assert([pages.list, pages.form, pages.detail, pages['recycle-bin'], pages['import-export'], pages.login, pages.signup].every((html) => /guanlan-data\.js/.test(html)), 'data-driven pages: shared Guanlan demo data is required');

const vm = require('vm');
const dataSource = fs.readFileSync(path.join(root, 'projects', 'guanlan-console', 'scripts', 'guanlan-data.js'), 'utf8');
const sandbox = { window: { localStorage: { getItem: () => null, setItem: () => true, removeItem: () => true } }, console, JSON, Blob: function () {}, URL: { createObjectURL: () => '', revokeObjectURL: () => {} } };
vm.runInNewContext(dataSource, sandbox, { filename: 'guanlan-data.js' });
const data = sandbox.window.GuanlanData;
assert(data && Array.isArray(data.baseRecords), 'data: GuanlanData.records must be exposed');
assert(data.baseRecords.length >= 25, 'data: at least 25 demo records are required');
assert(data.baseRecords.every((record) => record.id && record.title && record.summary), 'data: every record needs id, title and summary');
assert(new Set(data.baseRecords.map((record) => record.id)).size === data.baseRecords.length, 'data: record ids must be unique');
assert(Object.keys(data.users).length >= 4, 'data: at least four demo users are required');
assert(data.baseRecycle.length >= 5, 'data: recycle bin needs at least five demo items');
assert(data.baseCategories.length >= 12, 'data: category tree needs at least twelve nodes');
assert(data.baseCategories.some((item) => item.parent === 'CAT-02') && data.baseCategories.some((item) => item.parent === 'CAT-07') && data.baseCategories.some((item) => item.parent === 'CAT-09'), 'data: category tree needs real second- and third-level branches');
assert(data.baseBanners.length >= 4, 'data: banner library needs at least four items');
assert(Array.isArray(data.baseBannerGroups) && data.baseBannerGroups.length >= 3, 'data: banner groups need at least three demo groups');
assert(data.baseBanners.every((item) => item.group && item.media && data.baseBannerGroups.some((group) => group.id === item.group)), 'data: every banner needs a group and media source');
assert(data.baseBanners.some((item) => /\.(mp4|webm)(\?|$)/i.test(item.media)), 'data: video background demo is required');
assert(data.baseForms.length >= 4, 'data: form library needs at least four forms');
assert(data.formFields && data.formFields('FRM-001').length >= 5, 'data: contact form needs a field schema');
assert(data.baseMembers && data.baseMembers.length >= 8, 'data: member directory needs at least eight demo members');
assert(data.baseSubmissions.length >= 7, 'data: form submissions need at least seven demo rows');
assert(data.baseModels.length >= 3, 'data: content models need at least three schemas');
assert(data.baseModels.every((model) => model.id && Array.isArray(model.fields) && model.fields.length >= 4), 'data: every model needs fields');
assert(data.baseConfig && data.baseConfig.siteName && data.baseConfig.siteUrl, 'data: global config needs site identity');

const interactions = fs.readFileSync(path.join(root, 'projects', 'guanlan-console', 'scripts', 'guanlan-interactions.js'), 'utf8');
['initList', 'initForm', 'initDetail', 'initRecycle', 'initAuthLogin', 'initAuthSignup', 'initImport', 'initDashboard', 'initCategories', 'initBanners', 'initForms', 'initFormData', 'initFieldBuilder', 'initMembers', 'initModelNew', 'initConfig'].forEach((name) => {
  assert(interactions.includes(`function ${name}`), `interactions: ${name} controller is required`);
});
assert(/downloadCSV/.test(interactions) && /data-gl-page/.test(interactions), 'interactions: export and pagination must be wired');
assert(/gl-tree-child/.test(interactions) && /gl-tree-grandchild/.test(interactions) && /data-cat-expand/.test(interactions), 'interactions: recursive category tree and expand controls are required');
assert(/function setupFeatureNavigation/.test(interactions) && /'dashboard-preview\.html': 'workspace'/.test(interactions) && /'banner\.html': 'admin'/.test(interactions), 'interactions: left sidebar primary/secondary navigation must include dashboard and CMS pages');
assert(/data-banner-group/.test(interactions) && /type: 'media'/.test(interactions) && /FileReader/.test(interactions), 'interactions: banner group filter and media upload are required');
assert(!/gl-subnav/.test(Object.values(pages).join('\n')), 'legacy top secondary navigation must be removed');
const config = fs.readFileSync(path.join(root, 'projects', 'guanlan-console', 'jquan.config.cjs'), 'utf8');
assert(/'gl-stage': 'relative h-screen w-screen overflow-hidden'/.test(config), 'theme: gl-stage must be full viewport without inner padding');
assert(/'gl-screen': 'relative h-full w-full max-w-none/.test(config), 'theme: gl-screen must fill gl-stage');
assert(!/group-hover|group-focus-within/.test(config), 'theme: hover/focus flyout behavior must stay in shared interaction logic');

console.log(`checked ${requiredPages.length} Guanlan pages`);
for (const check of checks) console.log(check);
console.log('guanlan page verification passed');

