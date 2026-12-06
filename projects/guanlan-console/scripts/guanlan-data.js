(function () {
  var RECORD_KEY = 'guanlan:records';
  var RECYCLE_KEY = 'guanlan:recycle';
  var AUTH_KEY = 'guanlan:auth';
  var CATEGORY_KEY = 'guanlan:categories';
  var BANNER_KEY = 'guanlan:banners';
  var BANNER_GROUP_KEY = 'guanlan:banner-groups';
  var FORM_KEY = 'guanlan:forms';
  var SUBMISSION_KEY = 'guanlan:submissions';
  var MODEL_KEY = 'guanlan:models';
  var FORM_FIELDS_KEY = 'guanlan:form-fields';
  var MEMBER_KEY = 'guanlan:members';
  var CONFIG_KEY = 'guanlan:config';

  var users = {
    mina: { id: 'mina', name: 'Mina Chen', email: 'mina@guanlan.co', role: 'Admin' },
    alex: { id: 'alex', name: 'Alex Wu', email: 'alex@guanlan.co', role: 'Editor' },
    sam: { id: 'sam', name: 'Sam Rivera', email: 'sam@guanlan.co', role: 'Reviewer' },
    jordan: { id: 'jordan', name: 'Jordan Lee', email: 'jordan@guanlan.co', role: 'Editor' }
  };

  var statusMeta = {
    published: { label: 'Published', tone: 'bg-mint/12 text-mint', icon: 'ph-check-circle' },
    review: { label: 'Review', tone: 'bg-amber/15 text-orange', icon: 'ph-clock' },
    draft: { label: 'Draft', tone: 'bg-faint/15 text-muted', icon: 'ph-pencil-simple' },
    archived: { label: 'Archived', tone: 'bg-primary/10 text-primary', icon: 'ph-archive' }
  };

  var baseRecords = [
    { id: 'CNT-2038', title: 'Q3 Regional Growth Report', type: 'article', status: 'published', owner: 'mina', updated: '12 min ago', updatedAt: '2026-11-15T09:42', sections: 8, summary: '一份关于区域增长、活跃用户和市场覆盖的运营分析报告。' },
    { id: 'PRD-1082', title: 'Atlas Analytics Suite', type: 'product', status: 'review', owner: 'alex', updated: '48 min ago', updatedAt: '2026-11-15T09:06', sections: 12, summary: '产品资料已更新，等待运营团队确认定价和公开范围。' },
    { id: 'CNT-2034', title: 'The New Operating Model', type: 'article', status: 'draft', owner: 'mina', updated: 'Yesterday', updatedAt: '2026-11-14T17:20', sections: 5, summary: '关于跨区域协作方式调整的内部观察与执行建议。' },
    { id: 'PRD-1077', title: 'Signal Mapping API', type: 'product', status: 'published', owner: 'sam', updated: 'Sep 15, 2026', updatedAt: '2026-09-15T11:08', sections: 9, summary: '信号映射 API 的能力边界、调用方式与版本说明。' },
    { id: 'CNT-2031', title: 'Field Notes from APAC', type: 'article', status: 'published', owner: 'alex', updated: 'Sep 14, 2026', updatedAt: '2026-09-14T16:30', sections: 6, summary: '亚太区域团队在本地化内容与渠道运营上的现场记录。' },
    { id: 'CNT-2029', title: 'Editorial Calendar Q4', type: 'article', status: 'draft', owner: 'sam', updated: 'Sep 13, 2026', updatedAt: '2026-09-13T10:12', sections: 4, summary: '第四季度选题、审核与发布节奏的统一排期。' },
    { id: 'PRD-1071', title: 'Atlas Billing Add-on', type: 'product', status: 'review', owner: 'mina', updated: 'Sep 12, 2026', updatedAt: '2026-09-12T15:45', sections: 7, summary: '按席位计费的附加模块说明与开通流程。' },
    { id: 'CNT-2026', title: 'Customer Story: Northline', type: 'article', status: 'published', owner: 'jordan', updated: 'Sep 11, 2026', updatedAt: '2026-09-11T09:20', sections: 7, summary: 'Northline 使用观澜台统一内容与数据口径的客户案例。' },
    { id: 'CNT-2024', title: 'September Workspace Update', type: 'announcement', status: 'published', owner: 'mina', updated: 'Sep 10, 2026', updatedAt: '2026-09-10T18:02', sections: 3, summary: '九月工作区功能更新、权限调整和已知问题说明。' },
    { id: 'PRD-1068', title: 'Signal Studio', type: 'product', status: 'published', owner: 'alex', updated: 'Sep 9, 2026', updatedAt: '2026-09-09T13:15', sections: 10, summary: '面向区域运营的信号编排与可视化工作台。' },
    { id: 'CNT-2021', title: 'Data Quality Playbook', type: 'article', status: 'review', owner: 'sam', updated: 'Sep 8, 2026', updatedAt: '2026-09-08T11:40', sections: 9, summary: '导入、校验、去重和人工复核的标准操作手册。' },
    { id: 'CNT-2019', title: 'Product Taxonomy v2', type: 'article', status: 'published', owner: 'mina', updated: 'Sep 7, 2026', updatedAt: '2026-09-07T14:26', sections: 6, summary: '新版产品分类、标签继承规则与迁移说明。' },
    { id: 'PRD-1064', title: 'Regional Pricing Matrix', type: 'product', status: 'draft', owner: 'alex', updated: 'Sep 6, 2026', updatedAt: '2026-09-06T09:55', sections: 5, summary: '各区域定价档位、币种与折扣审批边界。' },
    { id: 'CNT-2016', title: 'Partner Brief: Meridian', type: 'article', status: 'published', owner: 'sam', updated: 'Sep 5, 2026', updatedAt: '2026-09-05T17:10', sections: 5, summary: 'Meridian 合作项目的范围、里程碑与联合发布计划。' },
    { id: 'CNT-2014', title: 'Search Relevance Notes', type: 'article', status: 'draft', owner: 'jordan', updated: 'Sep 4, 2026', updatedAt: '2026-09-04T10:35', sections: 4, summary: '站内搜索排序、同义词与空结果兜底的实验记录。' },
    { id: 'PRD-1061', title: 'Atlas Mobile Preview', type: 'product', status: 'review', owner: 'mina', updated: 'Sep 3, 2026', updatedAt: '2026-09-03T16:48', sections: 8, summary: '移动端预览能力、支持的内容类型与限制说明。' },
    { id: 'CNT-2011', title: 'Import Mapping Guide', type: 'article', status: 'published', owner: 'alex', updated: 'Sep 2, 2026', updatedAt: '2026-09-02T09:14', sections: 6, summary: 'CSV 字段映射、类型转换和错误行的处理方式。' },
    { id: 'CNT-2009', title: 'Release Notes: August', type: 'announcement', status: 'published', owner: 'sam', updated: 'Sep 1, 2026', updatedAt: '2026-09-01T18:30', sections: 3, summary: '八月版本的功能变更、修复项和升级注意事项。' },
    { id: 'PRD-1058', title: 'Signal Warehouse', type: 'product', status: 'published', owner: 'jordan', updated: 'Aug 31, 2026', updatedAt: '2026-08-31T12:05', sections: 7, summary: '长期信号存储、归档策略和查询入口。' },
    { id: 'CNT-2006', title: 'Editorial Voice & Tone', type: 'article', status: 'review', owner: 'mina', updated: 'Aug 30, 2026', updatedAt: '2026-08-30T15:22', sections: 5, summary: '中英文内容在语气、称呼和信息密度上的一致性规范。' },
    { id: 'CNT-2003', title: 'Regional Launch Checklist', type: 'article', status: 'draft', owner: 'sam', updated: 'Aug 29, 2026', updatedAt: '2026-08-29T11:11', sections: 4, summary: '新区域上线前的内容、权限和数据检查清单。' },
    { id: 'PRD-1055', title: 'Atlas Sandbox', type: 'product', status: 'published', owner: 'alex', updated: 'Aug 28, 2026', updatedAt: '2026-08-28T14:00', sections: 6, summary: '隔离环境中的内容预演、权限模拟和发布演练。' },
    { id: 'CNT-1999', title: 'Metrics Dictionary', type: 'article', status: 'published', owner: 'jordan', updated: 'Aug 27, 2026', updatedAt: '2026-08-27T10:08', sections: 8, summary: '全站指标的统一定义、计算口径和取数入口。' },
    { id: 'CNT-1997', title: 'Changelog Archive', type: 'announcement', status: 'published', owner: 'mina', updated: 'Aug 26, 2026', updatedAt: '2026-08-26T17:36', sections: 2, summary: '历史版本变更记录的归档索引。' },
    { id: 'CNT-1994', title: 'Legacy Product Notes', type: 'product', status: 'archived', owner: 'alex', updated: 'Aug 25, 2026', updatedAt: '2026-08-25T09:20', sections: 3, summary: '已下线产品的历史说明，保留用于内部检索。' }
  ];

  var baseRecycle = [
    { id: 'CNT-1984', title: 'Q2 Regional Review', type: 'article', deletedBy: 'mina', deletedAt: '2 days ago', daysLeft: 28 },
    { id: 'PRD-0940', title: 'Legacy product notes', type: 'product', deletedBy: 'alex', deletedAt: '9 days ago', daysLeft: 21 },
    { id: 'CNT-1971', title: 'Old homepage copy', type: 'article', deletedBy: 'sam', deletedAt: '12 days ago', daysLeft: 18 },
    { id: 'PRD-0933', title: 'Pricing pilot', type: 'product', deletedBy: 'mina', deletedAt: '18 days ago', daysLeft: 12 },
    { id: 'CNT-1965', title: 'Event recap', type: 'article', deletedBy: 'jordan', deletedAt: '24 days ago', daysLeft: 6 }
  ];

  var baseCategories = [
    { id: 'CAT-01', name: '新闻中心', slug: 'news', parent: null, model: 'article', count: 18, status: 'enabled', sort: 1 },
    { id: 'CAT-02', name: '公司动态', slug: 'company', parent: 'CAT-01', model: 'article', count: 12, status: 'enabled', sort: 1 },
    { id: 'CAT-03', name: '产品资料', slug: 'products', parent: null, model: 'product', count: 9, status: 'enabled', sort: 2 },
    { id: 'CAT-04', name: '客户案例', slug: 'stories', parent: null, model: 'article', count: 7, status: 'enabled', sort: 3 },
    { id: 'CAT-05', name: '资源中心', slug: 'resources', parent: null, model: 'article', count: 11, status: 'enabled', sort: 4 },
    { id: 'CAT-06', name: '帮助中心', slug: 'help', parent: null, model: 'article', count: 6, status: 'disabled', sort: 5 },
    { id: 'CAT-07', name: '新闻稿', slug: 'press', parent: 'CAT-01', model: 'article', count: 8, status: 'enabled', sort: 2 },
    { id: 'CAT-08', name: '活动与展会', slug: 'events', parent: 'CAT-01', model: 'article', count: 5, status: 'enabled', sort: 3 },
    { id: 'CAT-09', name: '产品更新', slug: 'product-updates', parent: 'CAT-03', model: 'product', count: 9, status: 'enabled', sort: 1 },
    { id: 'CAT-10', name: '里程碑', slug: 'milestones', parent: 'CAT-02', model: 'article', count: 3, status: 'enabled', sort: 1 },
    { id: 'CAT-11', name: '全球发布', slug: 'global-launch', parent: 'CAT-07', model: 'article', count: 4, status: 'enabled', sort: 1 },
    { id: 'CAT-12', name: 'Atlas 版本', slug: 'atlas-releases', parent: 'CAT-09', model: 'product', count: 2, status: 'enabled', sort: 1 }
  ];

  var baseBannerGroups = [
    { id: 'GRP-01', name: '首页主视觉', code: 'home-hero', width: 1920, height: 900, description: '首页首屏大图或视频背景' },
    { id: 'GRP-02', name: '首页侧栏', code: 'home-side', width: 960, height: 640, description: '首页右侧活动与产品卡片' },
    { id: 'GRP-03', name: '资源中心', code: 'resources', width: 1200, height: 700, description: '资源列表页顶部横幅' }
  ];

  var baseBanners = [
    { id: 'BNR-001', group: 'GRP-01', title: 'Q4 增长报告', subtitle: '区域增长与内容运营的季度观察', media: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1600&q=80', poster: '', link: 'detail.html?id=CNT-2038', status: 'enabled', start: '2026-10-01', end: '2026-12-31', sort: 1 },
    { id: 'BNR-002', group: 'GRP-01', title: 'Atlas Analytics Suite', subtitle: '产品资料与定价说明已更新', media: 'https://images.unsplash.com/photo-1551434678-e076c223a692?auto=format&fit=crop&w=1600&q=80', poster: '', link: 'detail.html?id=PRD-1082', status: 'enabled', start: '2026-11-01', end: '2027-01-31', sort: 2 },
    { id: 'BNR-003', group: 'GRP-02', title: 'Partner Summit 2026', subtitle: '面向区域伙伴的联合发布计划', media: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80', poster: '', link: 'form.html', status: 'enabled', start: '2026-11-10', end: '2026-12-10', sort: 3 },
    { id: 'BNR-004', group: 'GRP-03', title: 'Brand guidelines v3', subtitle: '品牌视觉与语气规范', media: 'https://images.unsplash.com/photo-1558655146-9f40138edfeb?auto=format&fit=crop&w=1400&q=80', poster: '', link: 'media-library.html', status: 'disabled', start: '2026-09-01', end: '2026-10-31', sort: 4 },
    { id: 'BNR-005', group: 'GRP-01', title: 'Spring campaign loop', subtitle: '用视频背景呈现新品发布氛围', media: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4', poster: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=1600&q=80', link: 'detail.html?id=CNT-2038', status: 'enabled', start: '2026-11-15', end: '2027-02-28', sort: 5 }
  ];

  var baseForms = [
    { id: 'FRM-001', name: '联系销售', code: 'contact', fields: 6, submissions: 32, status: 'enabled', notify: 'mina', updated: '2026-11-14T16:20' },
    { id: 'FRM-002', name: '预约演示', code: 'demo', fields: 7, submissions: 18, status: 'enabled', notify: 'alex', updated: '2026-11-13T10:05' },
    { id: 'FRM-003', name: '订阅通讯', code: 'newsletter', fields: 3, submissions: 240, status: 'enabled', notify: 'sam', updated: '2026-11-12T09:40' },
    { id: 'FRM-004', name: '活动报名', code: 'event', fields: 5, submissions: 96, status: 'disabled', notify: 'jordan', updated: '2026-11-08T14:12' }
  ];

  var baseFormFields = {
    'FRM-001': [
      { id: 'ff-001-1', name: '姓名', code: 'name', type: 'text', required: true, placeholder: '您的姓名' },
      { id: 'ff-001-2', name: '工作邮箱', code: 'email', type: 'email', required: true, placeholder: 'name@company.com' },
      { id: 'ff-001-3', name: '公司名称', code: 'company', type: 'text', required: true, placeholder: '所在公司' },
      { id: 'ff-001-4', name: '预算范围', code: 'budget', type: 'select', required: false, placeholder: '请选择预算范围' },
      { id: 'ff-001-5', name: '需求说明', code: 'message', type: 'textarea', required: false, placeholder: '简单描述您的需求' },
      { id: 'ff-001-6', name: '同意隐私政策', code: 'consent', type: 'checkbox', required: true, placeholder: '' }
    ],
    'FRM-002': [
      { id: 'ff-002-1', name: '姓名', code: 'name', type: 'text', required: true, placeholder: '您的姓名' },
      { id: 'ff-002-2', name: '工作邮箱', code: 'email', type: 'email', required: true, placeholder: 'name@company.com' },
      { id: 'ff-002-3', name: '公司名称', code: 'company', type: 'text', required: true, placeholder: '所在公司' },
      { id: 'ff-002-4', name: '团队规模', code: 'team_size', type: 'select', required: true, placeholder: '请选择团队规模' },
      { id: 'ff-002-5', name: '期望演示日期', code: 'preferred_date', type: 'date', required: false, placeholder: '' },
      { id: 'ff-002-6', name: '关注方向', code: 'interest', type: 'textarea', required: false, placeholder: '希望重点了解的能力' },
      { id: 'ff-002-7', name: '联系电话', code: 'phone', type: 'phone', required: false, placeholder: '+86 138 0000 0000' }
    ],
    'FRM-003': [
      { id: 'ff-003-1', name: '邮箱地址', code: 'email', type: 'email', required: true, placeholder: 'name@company.com' },
      { id: 'ff-003-2', name: '订阅主题', code: 'topic', type: 'select', required: true, placeholder: '请选择订阅主题' },
      { id: 'ff-003-3', name: '同意接收邮件', code: 'consent', type: 'checkbox', required: true, placeholder: '' }
    ],
    'FRM-004': [
      { id: 'ff-004-1', name: '姓名', code: 'name', type: 'text', required: true, placeholder: '参会人姓名' },
      { id: 'ff-004-2', name: '工作邮箱', code: 'email', type: 'email', required: true, placeholder: 'name@company.com' },
      { id: 'ff-004-3', name: '公司名称', code: 'company', type: 'text', required: true, placeholder: '所在公司' },
      { id: 'ff-004-4', name: '参会票种', code: 'pass_type', type: 'select', required: true, placeholder: '请选择票种' },
      { id: 'ff-004-5', name: '备注', code: 'notes', type: 'textarea', required: false, placeholder: '饮食、无障碍等特殊需求' }
    ]
  };

  var baseMembers = [
    { id: 'MBR-1001', name: 'Lena Fischer', email: 'lena@northline.de', company: 'Northline GmbH', phone: '+49 172 8820 114', level: 'gold', source: '官网注册', orders: 12, points: 860, joined: '2026-10-18', lastLogin: '2026-11-15 08:42', status: 'active', note: '欧洲区重点客户，偏好季度报告与本地化内容。' },
    { id: 'MBR-1002', name: 'Marco Ruiz', email: 'marco@atlas.mx', company: 'Atlas MX', phone: '+52 55 4182 9036', level: 'gold', source: '预约演示', orders: 8, points: 620, joined: '2026-09-26', lastLogin: '2026-11-14 19:08', status: 'active', note: '关注多语言内容与 API 配额。' },
    { id: 'MBR-1003', name: 'Yuki Tanaka', email: 'yuki@signal.jp', company: 'Signal Japan', phone: '+81 90 7712 3358', level: 'silver', source: '官网注册', orders: 5, points: 320, joined: '2026-08-12', lastLogin: '2026-11-13 12:26', status: 'active', note: '技术负责人，常查看版本说明。' },
    { id: 'MBR-1004', name: 'Amelia Stone', email: 'amelia@meridian.co', company: 'Meridian Studio', phone: '+44 7700 900 431', level: 'corporate', source: '活动报名', orders: 3, points: 180, joined: '2026-07-30', lastLogin: '2026-11-12 16:04', status: 'active', note: '团队账号主联系人。' },
    { id: 'MBR-1005', name: 'Noah Kim', email: 'noah@harbor.kr', company: 'Harbor Labs', phone: '+82 10 5521 8840', level: 'silver', source: '活动报名', orders: 2, points: 140, joined: '2026-06-21', lastLogin: '2026-11-11 09:18', status: 'active', note: '报名参加伙伴峰会。' },
    { id: 'MBR-1006', name: 'Sofia Rossi', email: 'sofia@linea.it', company: 'Linea SRL', phone: '+39 347 220 1180', level: 'basic', source: '官网注册', orders: 1, points: 60, joined: '2026-05-18', lastLogin: '2026-11-09 18:30', status: 'active', note: '订阅产品月报。' },
    { id: 'MBR-1007', name: 'Ethan Cole', email: 'ethan@fieldworks.us', company: 'Fieldworks', phone: '+1 415 555 0182', level: 'basic', source: '内容下载', orders: 0, points: 20, joined: '2026-11-12', lastLogin: '2026-11-12 15:48', status: 'review', note: '下载渠道合作资料，待人工确认。' },
    { id: 'MBR-1008', name: 'Priya Nair', email: 'priya@arcwell.in', company: 'Arcwell', phone: '+91 98200 44719', level: 'gold', source: 'API 同步', orders: 9, points: 540, joined: '2026-03-08', lastLogin: '2026-10-30 11:12', status: 'disabled', note: '账号因安全复核暂时停用。' }
  ];

  var baseSubmissions = [
    { id: 'SUB-2041', formId: 'FRM-001', name: 'Lena Fischer', email: 'lena@northline.de', company: 'Northline', message: '需要一份面向欧洲区域的报价和交付周期说明。', status: 'new', submittedAt: '2026-11-15T09:28' },
    { id: 'SUB-2040', formId: 'FRM-002', name: 'Marco Ruiz', email: 'marco@atlas.mx', company: 'Atlas MX', message: '希望预约下周的产品演示，重点关注多语言内容。', status: 'new', submittedAt: '2026-11-15T08:52' },
    { id: 'SUB-2039', formId: 'FRM-001', name: 'Yuki Tanaka', email: 'yuki@signal.jp', company: 'Signal Japan', message: '想了解 API 套餐和本地化支持。', status: 'handled', submittedAt: '2026-11-14T17:10' },
    { id: 'SUB-2038', formId: 'FRM-003', name: 'Amelia Stone', email: 'amelia@meridian.co', company: 'Meridian', message: '订阅产品月报。', status: 'handled', submittedAt: '2026-11-14T11:35' },
    { id: 'SUB-2037', formId: 'FRM-004', name: 'Noah Kim', email: 'noah@harbor.kr', company: 'Harbor', message: '报名参加 11 月 28 日的伙伴峰会。', status: 'new', submittedAt: '2026-11-13T19:04' },
    { id: 'SUB-2036', formId: 'FRM-002', name: 'Sofia Rossi', email: 'sofia@linea.it', company: 'Linea', message: '预约演示，团队约 8 人。', status: 'handled', submittedAt: '2026-11-13T10:22' },
    { id: 'SUB-2035', formId: 'FRM-001', name: 'Ethan Cole', email: 'ethan@fieldworks.us', company: 'Fieldworks', message: '需要渠道合作资料。', status: 'new', submittedAt: '2026-11-12T15:48' }
  ];

  var baseModels = [    {
      id: 'article', name: '文章模型', code: 'article', table: 'cms_article', icon: 'ph-newspaper', status: 'enabled',
      description: '用于新闻、洞察和资源中心的内容模型。',
      fields: [
        { id: 'fld-title', name: '标题', code: 'title', type: 'text', required: true, inList: true },
        { id: 'fld-slug', name: 'URL 别名', code: 'slug', type: 'text', required: true, inList: true },
        { id: 'fld-summary', name: '摘要', code: 'summary', type: 'textarea', required: false, inList: true },
        { id: 'fld-body', name: '正文', code: 'body', type: 'richtext', required: true, inList: false },
        { id: 'fld-cover', name: '封面图', code: 'cover', type: 'image', required: false, inList: true },
        { id: 'fld-category', name: '所属栏目', code: 'category', type: 'select', required: true, inList: true },
        { id: 'fld-tags', name: '标签', code: 'tags', type: 'tags', required: false, inList: false }
      ]
    },
    {
      id: 'product', name: '产品模型', code: 'product', table: 'cms_product', icon: 'ph-package', status: 'enabled',
      description: '产品资料、能力边界和版本说明。',
      fields: [
        { id: 'fld-title', name: '产品名称', code: 'title', type: 'text', required: true, inList: true },
        { id: 'fld-slug', name: 'URL 别名', code: 'slug', type: 'text', required: true, inList: true },
        { id: 'fld-summary', name: '一句话介绍', code: 'summary', type: 'textarea', required: true, inList: true },
        { id: 'fld-cover', name: '产品截图', code: 'cover', type: 'image', required: false, inList: true },
        { id: 'fld-plan', name: '版本套餐', code: 'plan', type: 'select', required: true, inList: false },
        { id: 'fld-body', name: '详细介绍', code: 'body', type: 'richtext', required: true, inList: false }
      ]
    },
    {
      id: 'announcement', name: '公告模型', code: 'announcement', table: 'cms_announcement', icon: 'ph-megaphone', status: 'enabled',
      description: '面向全部工作区的变更与发布公告。',
      fields: [
        { id: 'fld-title', name: '公告标题', code: 'title', type: 'text', required: true, inList: true },
        { id: 'fld-level', name: '重要级别', code: 'level', type: 'select', required: true, inList: true },
        { id: 'fld-body', name: '公告正文', code: 'body', type: 'richtext', required: true, inList: false },
        { id: 'fld-date', name: '生效日期', code: 'effective_date', type: 'date', required: true, inList: true }
      ]
    }
  ];

  var baseConfig = {
    siteName: '观澜台 Guanlan Console',
    siteUrl: 'https://guanlan.example.com',
    company: 'Guanlan Operations',
    email: 'hello@guanlan.co',
    seoTitle: '观澜台 · 区域增长与内容运营',
    seoKeywords: 'CMS, 内容运营, 区域增长, 观澜台',
    seoDescription: '一套面向区域团队的内容、数据与发布工作台。',
    mailHost: 'smtp.guanlan.co',
    mailPort: '465',
    mailUser: 'notify@guanlan.co',
    uploadMax: '20',
    watermark: '观澜台',
    captcha: 'enabled',
    auditRetention: '90'
  };

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function read(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      if (!raw) return clone(fallback);
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) && Array.isArray(fallback) ? parsed : (Array.isArray(fallback) ? clone(fallback) : parsed);
    } catch (error) {
      return clone(fallback);
    }
  }

  function write(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      return false;
    }
  }

  function records() {
    return read(RECORD_KEY, baseRecords);
  }

  function saveRecords(list) {
    return write(RECORD_KEY, list);
  }

  function recycle() {
    return read(RECYCLE_KEY, baseRecycle);
  }

  function saveRecycle(list) {
    return write(RECYCLE_KEY, list);
  }

  function find(id) {
    return records().filter(function (record) { return record.id === id; })[0] || null;
  }

  function categories() { return read(CATEGORY_KEY, baseCategories); }
  function saveCategories(list) { return write(CATEGORY_KEY, list); }
  function bannerGroups() {
    var stored = read(BANNER_GROUP_KEY, baseBannerGroups);
    return Array.isArray(stored) && stored.length ? stored : baseBannerGroups;
  }
  function saveBannerGroups(list) { return write(BANNER_GROUP_KEY, list); }
  function normalizeBanner(item, index) {
    var groups = bannerGroups();
    var group = item.group;
    if (!group) {
      group = item.position === 'home-side' ? 'GRP-02' : (item.position === 'resources' ? 'GRP-03' : 'GRP-01');
      if (item.position === 'home-hero') group = 'GRP-01';
    }
    if (!groups.some(function (entry) { return entry.id === group; })) group = groups[index % groups.length].id;
    var fallbackMedia = {
      violet: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1600&q=80',
      sky: 'https://images.unsplash.com/photo-1551434678-e076c223a692?auto=format&fit=crop&w=1600&q=80',
      orange: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
      mint: 'https://images.unsplash.com/photo-1558655146-9f40138edfeb?auto=format&fit=crop&w=1400&q=80'
    }[item.tone] || 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1600&q=80';
    return Object.assign({}, item, {
      group: group,
      media: item.media || fallbackMedia,
      poster: item.poster || '',
      sort: item.sort || index + 1
    });
  }
  function banners() {
    var stored = read(BANNER_KEY, baseBanners);
    return (Array.isArray(stored) ? stored : baseBanners).map(normalizeBanner);
  }
  function saveBanners(list) { return write(BANNER_KEY, list); }
  function forms() { return read(FORM_KEY, baseForms); }
  function saveForms(list) { return write(FORM_KEY, list); }
  function submissions() { return read(SUBMISSION_KEY, baseSubmissions); }
  function saveSubmissions(list) { return write(SUBMISSION_KEY, list); }
  function models() { return read(MODEL_KEY, baseModels); }
  function saveModels(list) { return write(MODEL_KEY, list); }
  function model(id) { return models().filter(function (item) { return item.id === id || item.code === id; })[0] || models()[0]; }
  function form(id) { return forms().filter(function (item) { return item.id === id || item.code === id; })[0] || forms()[0]; }
  function formFields(id) {
    var store = read(FORM_FIELDS_KEY, baseFormFields);
    return Array.isArray(store[id]) ? store[id] : (baseFormFields[id] || []);
  }
  function saveFormFields(id, fields) {
    var store = read(FORM_FIELDS_KEY, baseFormFields);
    store[id] = fields;
    return write(FORM_FIELDS_KEY, store);
  }
  function members() { return read(MEMBER_KEY, baseMembers); }
  function saveMembers(list) { return write(MEMBER_KEY, list); }
  function member(id) { return members().filter(function (item) { return item.id === id; })[0] || null; }
  function config() { return read(CONFIG_KEY, baseConfig); }
  function saveConfig(value) { return write(CONFIG_KEY, value); }

  function user(key) {
    return users[key] || { id: key, name: key, email: key + '@guanlan.co', role: 'Member' };
  }

  function typeLabel(type) {
    return { article: 'Article', product: 'Product', announcement: 'Announcement' }[type] || 'Article';
  }

  function statusInfo(status) {
    return statusMeta[status] || statusMeta.draft;
  }

  function bodyFor(record) {
    var lines = {
      article: [
        record.summary,
        '区域团队将本季度拆成获客、激活和留存三个观察窗口，并按周同步内容、渠道与数据口径。北美市场保持稳定，亚太市场的新增用户主要来自本地化内容和伙伴联合发布。',
        '下一步重点是统一季度报告的取数口径，补齐每条内容的责任人和复核记录，并把高转化选题沉淀为可复用的编辑模板。'
      ],
      product: [
        record.summary,
        '产品资料覆盖能力范围、版本限制、计费边界和上线检查清单，所有变更都需要在发布前经过至少一次运营复核。',
        '当前版本已同步到工作区，历史版本保留在变更记录中，便于支持团队核对客户问题。'
      ],
      announcement: [
        record.summary,
        '本条公告面向全部区域工作区，包含变更说明、影响范围和需要团队配合的动作。',
        '如需补充细节，请在任务中心创建跟进事项，并在发布后 48 小时内完成确认。'
      ]
    };
    return lines[record.type] || lines.article;
  }

  function auth() {
    try {
      return JSON.parse(window.localStorage.getItem(AUTH_KEY) || 'null');
    } catch (error) {
      return null;
    }
  }

  function signIn(email) {
    var account = Object.keys(users).map(user).filter(function (item) { return item.email === email; })[0];
    var payload = { email: email, name: account ? account.name : 'Mina Chen', at: new Date().toISOString() };
    write(AUTH_KEY, payload);
    return payload;
  }

  function signOut() {
    try { window.localStorage.removeItem(AUTH_KEY); } catch (error) {}
  }

  function csv(rows) {
    var head = ['id', 'title', 'type', 'status', 'owner', 'updated'];
    var body = rows.map(function (record) {
      return [record.id, record.title, typeLabel(record.type), statusInfo(record.status).label, user(record.owner).name, record.updated].map(function (value) {
        return '"' + String(value).replace(/"/g, '""') + '"';
      }).join(',');
    });
    return head.join(',') + '\r\n' + body.join('\r\n');
  }

  function downloadCSV(filename, rows) {
    var blob = new Blob(['\ufeff' + csv(rows)], { type: 'text/csv;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1200);
  }

  window.GuanlanData = {
    records: records,
    saveRecords: saveRecords,
    recycle: recycle,
    saveRecycle: saveRecycle,
    find: find,
    categories: categories,
    saveCategories: saveCategories,
    bannerGroups: bannerGroups,
    saveBannerGroups: saveBannerGroups,
    banners: banners,
    saveBanners: saveBanners,
    forms: forms,
    saveForms: saveForms,
    formFields: formFields,
    saveFormFields: saveFormFields,
    submissions: submissions,
    saveSubmissions: saveSubmissions,
    models: models,
    saveModels: saveModels,
    model: model,
    form: form,
    members: members,
    saveMembers: saveMembers,
    member: member,
    config: config,
    saveConfig: saveConfig,
    users: users,
    user: user,
    typeLabel: typeLabel,
    statusInfo: statusInfo,
    bodyFor: bodyFor,
    auth: auth,
    signIn: signIn,
    signOut: signOut,
    downloadCSV: downloadCSV,
    resetRecords: function () { window.localStorage.removeItem(RECORD_KEY); },
    resetRecycle: function () { window.localStorage.removeItem(RECYCLE_KEY); },
    resetCMS: function () {
      [CATEGORY_KEY, BANNER_KEY, BANNER_GROUP_KEY, FORM_KEY, SUBMISSION_KEY, MODEL_KEY, FORM_FIELDS_KEY, MEMBER_KEY, CONFIG_KEY].forEach(function (key) { window.localStorage.removeItem(key); });
    },
    baseRecords: baseRecords,
    baseRecycle: baseRecycle,
    baseCategories: baseCategories,
    baseBannerGroups: baseBannerGroups,
    baseBanners: baseBanners,
    baseForms: baseForms,
    baseFormFields: baseFormFields,
    baseSubmissions: baseSubmissions,
    baseModels: baseModels,
    baseMembers: baseMembers,
    baseConfig: baseConfig
  };
})();
