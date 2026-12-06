# Gates: Guanlan Console

OWNS: projects/guanlan-console/**, scripts/verify-guanlan-pages.cjs

Scope: keep the complete 30-page Guanlan Console B-end showcase runnable as pure HTML with front-end-only demo behavior.

- [x] G1: all 30 pages contain the shared screen canvas, JquanUI runtime, and no page-level CSS
  CHECK: node scripts/verify-guanlan-pages.cjs
  EXPECT: guanlan page verification passed
  EVIDENCE: checked 30 Guanlan pages; shared theme config and JquanUI Core present on every page, no style tags or inline style

- [x] G2: the shared demo data layer is complete and internally consistent
  CHECK: node scripts/verify-guanlan-pages.cjs
  EXPECT: guanlan page verification passed
  EVIDENCE: 25 records with unique ids, 8 members, 5 recycle items, 12 categories with second- and third-level branches, 5 banners across 3 groups (4 images and 1 video), 4 forms, 7 submissions, 3 models with fields, and one global config; data exposed as window.GuanlanData

- [x] G3: JquanUI extraction resolves every class used by the page set
  CHECK: node dist/cli/jquan-extract.cjs --doctor --input .\projects\guanlan-console\pages --config .\projects\guanlan-console\jquan.config.cjs
  EXPECT: JquanUI doctor ok
  EVIDENCE: Files 30, Classes 435, Rules 492, Warnings 0

- [x] G4: the content list works from real user entry points
  EVIDENCE: browser iframe test on list.html: initial footer "显示 1-6 共 25 项"; page 2 gives "显示 7-12 共 25 项", active page 2, first row Atlas Billing Add-on; search "Atlas" yields 4 rows; selecting one row shows 1 selected and enables Delete; row menu opens a dialog with Open/Edit/Duplicate/Archive/Delete

- [x] G5: form, detail, recycle bin, and login behave end to end
  EVIDENCE: form.html?id=CNT-2038 pre-fills "Q3 Regional Growth Report" and shows "Edit CNT-2038"; empty title publish reports one validation error; valid publish navigates to detail.html?id=CNT-2038 with updated heading; detail has a body section and workflow button; clicking Unpublish switches the status chip to 草稿; recycle bin restore reduces rows 5→4; invalid login shows 请输入有效的邮箱地址。 and stays on login.html

- [x] G6: auth-adjacent, import, settings, notifications, and signup feedback works under Chinese i18n
  EVIDENCE: validate-and-preview inserts a 6-row preview table with status pills; settings save toast "工作区 configuration saved"; Mark all read sets unread count to 0; signup with missing name/workspace shows toast 请填写姓名和工作区名称。

- [x] G7: content type deep links stay in sync
  EVIDENCE: list.html?type=article sets the JquanUI type select to 文章, filters to the 13 initial articles, and marks the Articles link tab active; footer and counts update accordingly

- [x] G8: representative pages do not overflow the 390px viewport
  EVIDENCE: iframe measurement at 390px for dashboard-preview, config, category, banner, forms, form-data, model-new, model-fields: document scrollWidth equals 390 on every page; only the permission matrix and wide CMS tables scroll horizontally inside their own cards

- [x] G9: CMS configuration, category, banner, form, model and submission flows work from their pages
  EVIDENCE: Administration flyout exposes 全局配置 / 栏目管理 / 轮播图 / 自定义表单 / 表单数据 / 模型管理 and navigates to the model page; browser iframe test: category create 9→10 with persist and cleanup; banner create 4→5; form create 4→5; submission detail dialog and new→handled status; model create 3→4 with redirect to model-fields and 5 generated fields; field add + save persists diagnostic_field; config save writes siteName; all restored with resetCMS

- [x] G10: the dashboard globe is a live canvas animation
  EVIDENCE: two frames one second apart show different latitude/longitude grid and node positions; canvas is 613×300 CSS px with painted pixels > 0; four KPI hooks read counts from the shared data layer

- [x] G11: every page uses the existing left sidebar primary/secondary navigation
  EVIDENCE: browser review on home.html, dashboard-preview.html and banner.html shows the 4-icon left rail; the current primary icon is highlighted, and the Workspace / Administration flyouts expose dashboard-preview, home, category, banner, forms, model and member pages. No redundant top nav is injected.

- [x] G12: banner management uses grouped media instead of theme colors
  EVIDENCE: banner.html shows 3 PbootCMS-style groups (GRP-01/02/03), 5 assets, 4 images and 1 video; switching 首页侧栏 filters the queue to 1 item and changes the stage to 960×640; the create dialog previews a pasted Unsplash URL, and BNR-005 plays an MP4 video background.
