(function () {
  var storageKey = 'clarity:preferences';
  // 站点默认中文：新访客（localStorage 为空）必须是中文，不能靠上一台机器的偏好
  var defaultLocale = 'zh-CN';
  var defaultTheme = 'light';
  var textMap = {
    'Content': { 'zh-CN': '内容', 'en-US': 'Content' },
    'Articles': { 'zh-CN': '文章', 'en-US': 'Articles' },
    'Blog articles': { 'zh-CN': '博客文章', 'en-US': 'Blog articles' },
    'Article detail': { 'zh-CN': '文章详情', 'en-US': 'Article detail' },
    'Library': { 'zh-CN': '素材库', 'en-US': 'Library' },
    'Media library': { 'zh-CN': '媒体库', 'en-US': 'Media library' },
    'Authors': { 'zh-CN': '作者列表', 'en-US': 'Authors' },
    'Account': { 'zh-CN': '账户', 'en-US': 'Account' },
    'Profile': { 'zh-CN': '资料', 'en-US': 'Profile' },
    'Login': { 'zh-CN': '登录页', 'en-US': 'Login' },
    'Calendar': { 'zh-CN': '日历', 'en-US': 'Calendar' },
    'Menu': { 'zh-CN': '菜单', 'en-US': 'Menu' },
    'Search': { 'zh-CN': '搜索', 'en-US': 'Search' },
    'Select option': { 'zh-CN': '请选择', 'en-US': 'Select option' },
    'Create': { 'zh-CN': '创建', 'en-US': 'Create' },
    'Profile settings': { 'zh-CN': '资料设置', 'en-US': 'Profile settings' },
    'My assets': { 'zh-CN': '我的素材', 'en-US': 'My assets' },
    'Recent drafts': { 'zh-CN': '最近草稿', 'en-US': 'Recent drafts' },
    'Sign out': { 'zh-CN': '退出', 'en-US': 'Sign out' },
    'New article': { 'zh-CN': '新建文章', 'en-US': 'New article' },
    'Upload asset': { 'zh-CN': '上传素材', 'en-US': 'Upload asset' },
    'Invite author': { 'zh-CN': '邀请作者', 'en-US': 'Invite author' },
    'Articles gallery': { 'zh-CN': '文章画廊', 'en-US': 'Articles gallery' },
    'Blog layout': { 'zh-CN': '博客布局', 'en-US': 'Blog layout' },
    'Settings': { 'zh-CN': '设置', 'en-US': 'Settings' },
    'Author profile': { 'zh-CN': '作者资料', 'en-US': 'Author profile' },
    'Recent work': { 'zh-CN': '最近作品', 'en-US': 'Recent work' },
    'Published posts': { 'zh-CN': '已发布文章', 'en-US': 'Published posts' },
    'Photo essays': { 'zh-CN': '摄影专题', 'en-US': 'Photo essays' },
    'Approval rate': { 'zh-CN': '通过率', 'en-US': 'Approval rate' },
    'Back to blog': { 'zh-CN': '返回博客', 'en-US': 'Back to blog' },
    'Status': { 'zh-CN': '状态', 'en-US': 'Status' },
    'Tags': { 'zh-CN': '标签', 'en-US': 'Tags' },
    'Save article': { 'zh-CN': '保存文章', 'en-US': 'Save article' },
    'Ready to publish': { 'zh-CN': '可发布', 'en-US': 'Ready to publish' },
    'Join workspace': { 'zh-CN': '加入工作区', 'en-US': 'Join workspace' },
    'Create your account': { 'zh-CN': '创建账号', 'en-US': 'Create your account' },
    'Name': { 'zh-CN': '名称', 'en-US': 'Name' },
    'Email': { 'zh-CN': '邮箱', 'en-US': 'Email' },
    'Team role': { 'zh-CN': '团队角色', 'en-US': 'Team role' },
    'Signup': { 'zh-CN': '注册页', 'en-US': 'Signup' },
    'Already have access?': { 'zh-CN': '已有访问权限？', 'en-US': 'Already have access?' },
    'Full name': { 'zh-CN': '姓名', 'en-US': 'Full name' },
    'Role': { 'zh-CN': '角色', 'en-US': 'Role' },
    'Bio': { 'zh-CN': '简介', 'en-US': 'Bio' },
    'Save profile': { 'zh-CN': '保存资料', 'en-US': 'Save profile' },
    'Security': { 'zh-CN': '安全', 'en-US': 'Security' },
    'Notifications': { 'zh-CN': '通知', 'en-US': 'Notifications' },
    'Two-factor authentication': { 'zh-CN': '两步验证', 'en-US': 'Two-factor authentication' },
    'Update security': { 'zh-CN': '更新安全设置', 'en-US': 'Update security' },
    'Weekly editorial digest': { 'zh-CN': '每周编辑摘要', 'en-US': 'Weekly editorial digest' },
    'Asset approval reminders': { 'zh-CN': '素材审批提醒', 'en-US': 'Asset approval reminders' },
    'Comment mentions': { 'zh-CN': '评论提及', 'en-US': 'Comment mentions' },
    'Upload': { 'zh-CN': '上传', 'en-US': 'Upload' },
    'Storage': { 'zh-CN': '存储', 'en-US': 'Storage' },
    'Select assets for a story': { 'zh-CN': '为故事选择素材', 'en-US': 'Select assets for a story' }
  };
  Object.assign(textMap, {
    'Primary navigation': { 'zh-CN': '主导航', 'en-US': 'Primary navigation' },
    'Clarity Editorial home': { 'zh-CN': 'Clarity Editorial 首页', 'en-US': 'Clarity Editorial home' },
    'Content / Articles': { 'zh-CN': '内容 / 文章', 'en-US': 'Content / Articles' },
    'Library / Media library': { 'zh-CN': '素材库 / 媒体库', 'en-US': 'Library / Media library' },
    'Settings / Account': { 'zh-CN': '设置 / 账户', 'en-US': 'Settings / Account' },
    'Logout': { 'zh-CN': '退出登录', 'en-US': 'Logout' },
    '3 Months': { 'zh-CN': '3 个月', 'en-US': '3 Months' },
    '6 Months': { 'zh-CN': '6 个月', 'en-US': '6 Months' },
    '12 Months': { 'zh-CN': '12 个月', 'en-US': '12 Months' },
    'Article ranges': { 'zh-CN': '文章时间范围', 'en-US': 'Article ranges' },
    'Showing 1 to 20 of 25 elements': { 'zh-CN': '显示第 1-20 条，共 25 条', 'en-US': 'Showing 1 to 20 of 25 elements' },
    'Showing 1 to 9 of 42 posts': { 'zh-CN': '显示第 1-9 篇，共 42 篇', 'en-US': 'Showing 1 to 9 of 42 posts' },
    'Having problems with the web app?': { 'zh-CN': '使用应用时遇到问题？', 'en-US': 'Having problems with the web app?' },
    'Contact Us': { 'zh-CN': '联系我们', 'en-US': 'Contact Us' },
    'Senior contributor focused on architecture, light, and product culture. Her work keeps a high signal-to-noise ratio, pairing clean photography with direct editorial framing.': { 'zh-CN': '资深撰稿人，专注于建筑、光线与产品文化。她的作品保持高信噪比，用干净的摄影和直接的编辑框架传达观点。', 'en-US': 'Senior contributor focused on architecture, light, and product culture. Her work keeps a high signal-to-noise ratio, pairing clean photography with direct editorial framing.' },
    'Blue spaces and product patience': { 'zh-CN': '蓝色空间与产品耐心', 'en-US': 'Blue spaces and product patience' },
    'The office as a quiet signal': { 'zh-CN': '办公室是一种安静的信号', 'en-US': 'The office as a quiet signal' },
    'A process that leaves room': { 'zh-CN': '留有余地的流程', 'en-US': 'A process that leaves room' },
    'June 15 2016 / Funding': { 'zh-CN': '2016 年 6 月 15 日 / 融资', 'en-US': 'June 15 2016 / Funding' },
    'The startup funding': { 'zh-CN': '创业公司融资', 'en-US': 'The startup funding' },
    'Editorial review passed': { 'zh-CN': '编辑审核已通过', 'en-US': 'Editorial review passed' },
    'Hero image prepared for the funding feature package.': { 'zh-CN': '融资专题的主图已经准备就绪。', 'en-US': 'Hero image prepared for the funding feature package.' },
    'A clean editorial detail page keeps the story readable while still exposing the operational state editors need.': { 'zh-CN': '干净的编辑详情页让故事保持易读，同时展示编辑需要掌握的运营状态。', 'en-US': 'A clean editorial detail page keeps the story readable while still exposing the operational state editors need.' },
    'The page uses a broad photograph, quiet metadata, and narrow paragraphs. The related controls stay nearby but do not compete with the article itself.': { 'zh-CN': '页面使用宽幅照片、克制的元数据和窄栏段落。相关控件保持在附近，但不会抢走文章本身的注意力。', 'en-US': 'The page uses a broad photograph, quiet metadata, and narrow paragraphs. The related controls stay nearby but do not compete with the article itself.' },
    'For CMS work this template can host preview, revision, translation status, approval notes, and image rights without changing the visual language from the reference screens.': { 'zh-CN': '在 CMS 工作中，这个模板可以承载预览、修订、翻译状态、审核备注和图片版权信息，同时保持参考界面的视觉语言。', 'en-US': 'For CMS work this template can host preview, revision, translation status, approval notes, and image rights without changing the visual language from the reference screens.' },
    'June 15 2016': { 'zh-CN': '2016 年 6 月 15 日', 'en-US': 'June 15 2016' },
    'Read more': { 'zh-CN': '阅读更多', 'en-US': 'Read more' },
    'The very first article': { 'zh-CN': '第一篇文章', 'en-US': 'The very first article' },
    'How to do this process': { 'zh-CN': '如何完成这个流程', 'en-US': 'How to do this process' },
    'Marketing in the world': { 'zh-CN': '世界中的营销', 'en-US': 'Marketing in the world' },
    'Related posts': { 'zh-CN': '相关文章', 'en-US': 'Related posts' },
    'Are you ready to buy a home theater audio system': { 'zh-CN': '准备好购买家庭影院音响系统了吗', 'en-US': 'Are you ready to buy a home theater audio system' },
    'The thing is that I am quite fond of love, I think that it is a pretty all right deal. However, I am going to have to admit that my emotional baggage has built up walls.': { 'zh-CN': '事实上我很喜欢爱。我觉得这是一笔相当不错的交易。不过我也不得不承认，积累的情感负担已经筑起了墙。', 'en-US': 'The thing is that I am quite fond of love, I think that it is a pretty all right deal. However, I am going to have to admit that my emotional baggage has built up walls.' },
    'August 15 2016': { 'zh-CN': '2016 年 8 月 15 日', 'en-US': 'August 15 2016' },
    'Welcome back': { 'zh-CN': '欢迎回来', 'en-US': 'Welcome back' },
    'A quiet room for planning, editing, and publishing stories.': { 'zh-CN': '一个用于策划、编辑和发布故事的安静空间。', 'en-US': 'A quiet room for planning, editing, and publishing stories.' },
    'Sign in': { 'zh-CN': '登入', 'en-US': 'Sign in' },
    'New to the workspace?': { 'zh-CN': '第一次使用这个工作区？', 'en-US': 'New to the workspace?' },
    'Create an account': { 'zh-CN': '创建账户', 'en-US': 'Create an account' },
    'All folders': { 'zh-CN': '全部文件夹', 'en-US': 'All folders' },
    'Editorial covers': { 'zh-CN': '编辑封面集', 'en-US': 'Editorial covers' },
    'Author portraits': { 'zh-CN': '作者肖像集', 'en-US': 'Author portraits' },
    'JquanUI Media Picker is mounted with Clarity classes, so the same component fits this lighter editorial language.': { 'zh-CN': 'JquanUI Media Picker 已使用 Clarity 样式挂载，因此同一个组件也适合这种轻量的编辑风格。', 'en-US': 'JquanUI Media Picker is mounted with Clarity classes, so the same component fits this lighter editorial language.' },
    '6.2 GB of 10 GB used': { 'zh-CN': '已使用 10 GB 中的 6.2 GB', 'en-US': '6.2 GB of 10 GB used' },
    'Editor in chief': { 'zh-CN': '主编', 'en-US': 'Editor in chief' },
    'Photo editor': { 'zh-CN': '图片编辑', 'en-US': 'Photo editor' },
    'Keeps the editorial calendar calm, readable, and on time.': { 'zh-CN': '让编辑日历保持从容、清晰，并按时推进。', 'en-US': 'Keeps the editorial calendar calm, readable, and on time.' },
    'Require a second step when signing in.': { 'zh-CN': '登录时要求额外的验证步骤。', 'en-US': 'Require a second step when signing in.' },
    'Media': { 'zh-CN': '媒体', 'en-US': 'Media' },
    'Toggle theme': { 'zh-CN': '切换主题', 'en-US': 'Toggle theme' },
    'Switch to English': { 'zh-CN': '切换到英文', 'en-US': 'Switch to English' },
    'Light theme': { 'zh-CN': '浅色主题', 'en-US': 'Light theme' },
    'Dark theme': { 'zh-CN': '深色主题', 'en-US': 'Dark theme' },
    'White interior desk': { 'zh-CN': '白色室内书桌', 'en-US': 'White interior desk' },
    'Bowl of blueberries': { 'zh-CN': '蓝莓碗', 'en-US': 'Bowl of blueberries' },
    'Blueberry bowl': { 'zh-CN': '蓝莓果盘', 'en-US': 'Blueberry bowl' },
    'White building and blue sky': { 'zh-CN': '白色建筑与晴空', 'en-US': 'White building and blue sky' },
    'White plaza': { 'zh-CN': '白色广场', 'en-US': 'White plaza' },
    'Golden bridge detail': { 'zh-CN': '金色桥梁细节', 'en-US': 'Golden bridge detail' },
    'Cherry tomatoes': { 'zh-CN': '樱桃番茄', 'en-US': 'Cherry tomatoes' },
    'Coffee bar': { 'zh-CN': '咖啡吧', 'en-US': 'Coffee bar' },
    'White architecture ribs': { 'zh-CN': '白色建筑肋骨结构', 'en-US': 'White architecture ribs' },
    'Yellow flowers': { 'zh-CN': '黄色花朵', 'en-US': 'Yellow flowers' },
    'Hand holding pastry': { 'zh-CN': '手拿糕点', 'en-US': 'Hand holding pastry' },
    'White studio desk': { 'zh-CN': '白色工作室书桌', 'en-US': 'White studio desk' },
    'White office desk': { 'zh-CN': '白色办公室书桌', 'en-US': 'White office desk' },
    'Green plant': { 'zh-CN': '绿色植物', 'en-US': 'Green plant' },
    'Small colorful plants': { 'zh-CN': '彩色小植物', 'en-US': 'Small colorful plants' },
    'Minimal landscape with person': { 'zh-CN': '人物与极简风景', 'en-US': 'Minimal landscape with person' },
    'Bridge in blue sky': { 'zh-CN': '蓝天下的桥', 'en-US': 'Bridge in blue sky' },
    'Blue architecture': { 'zh-CN': '蓝色建筑', 'en-US': 'Blue architecture' },
    'Minimal courtyard': { 'zh-CN': '极简庭院', 'en-US': 'Minimal courtyard' },
    'Bridge against blue sky': { 'zh-CN': '蓝天下的桥梁', 'en-US': 'Bridge against blue sky' },
    'Light workspace': { 'zh-CN': '明亮工作区', 'en-US': 'Light workspace' },
    'Bright home': { 'zh-CN': '明亮住宅', 'en-US': 'Bright home' },
    'Office desk': { 'zh-CN': '办公室书桌', 'en-US': 'Office desk' },
    'Clear selection': { 'zh-CN': '清除选择', 'en-US': 'Clear selection' },
    'Clear date or time': { 'zh-CN': '清除日期或时间', 'en-US': 'Clear date or time' },
    '8 min read': { 'zh-CN': '阅读 8 分钟', 'en-US': '8 min read' },
    'Bridge detail against bright blue sky': { 'zh-CN': '蓝天下的桥梁细节', 'en-US': 'Bridge detail against bright blue sky' },
    'all': { 'zh-CN': '所有', 'en-US': 'all' },
    'image': { 'zh-CN': '图片', 'en-US': 'image' },
    'video': { 'zh-CN': '视频', 'en-US': 'video' },
    'file': { 'zh-CN': '文件', 'en-US': 'file' },
    'grid': { 'zh-CN': '网格', 'en-US': 'grid' },
    'list': { 'zh-CN': '列表', 'en-US': 'list' },
    'multiple': { 'zh-CN': '多选', 'en-US': 'multiple' },
    'Selected': { 'zh-CN': '已选择', 'en-US': 'Selected' },
    'editorial cover': { 'zh-CN': '编辑封面', 'en-US': 'editorial cover' },
    'food series': { 'zh-CN': '美食专题', 'en-US': 'food series' },
    'places': { 'zh-CN': '地点', 'en-US': 'places' },
    'city notes': { 'zh-CN': '城市笔记', 'en-US': 'city notes' },
    'still life': { 'zh-CN': '静物', 'en-US': 'still life' },
    'process': { 'zh-CN': '过程', 'en-US': 'process' },
    'Quiet workspace': { 'zh-CN': '安静工作区', 'en-US': 'Quiet workspace' },
    'Blueberry study': { 'zh-CN': '蓝莓研究', 'en-US': 'Blueberry study' },
    'Open architecture': { 'zh-CN': '开放建筑', 'en-US': 'Open architecture' },
    'Bridge in blue': { 'zh-CN': '蓝色桥梁', 'en-US': 'Bridge in blue' },
    'Market table': { 'zh-CN': '集市餐桌', 'en-US': 'Market table' },
    'Studio session': { 'zh-CN': '工作室拍摄', 'en-US': 'Studio session' },

    // ---- 导航分组与结构 ----
    'Editorial': { 'zh-CN': '编辑', 'en-US': 'Editorial' },
    'Community': { 'zh-CN': '社区', 'en-US': 'Community' },
    'Clarity Editorial': { 'zh-CN': '澄光编辑台', 'en-US': 'Clarity Editorial' },

    // ---- 页面标题与分组 ----
    'Dashboard': { 'zh-CN': '总览', 'en-US': 'Dashboard' },
    'Content list': { 'zh-CN': '内容列表', 'en-US': 'Content list' },
    'Editor': { 'zh-CN': '编辑器', 'en-US': 'Editor' },
    'Comments': { 'zh-CN': '评论管理', 'en-US': 'Comments' },
    'Categories and tags': { 'zh-CN': '分类与标签', 'en-US': 'Categories and tags' },
    'Subscribers': { 'zh-CN': '订阅者', 'en-US': 'Subscribers' },
    'Error 404': { 'zh-CN': '页面不存在', 'en-US': 'Error 404' },
    'Overview': { 'zh-CN': '概览', 'en-US': 'Overview' },
    'Writing': { 'zh-CN': '写作', 'en-US': 'Writing' },
    'Publication': { 'zh-CN': '站点资料', 'en-US': 'Publication' },
    'Publishing': { 'zh-CN': '发布规则', 'en-US': 'Publishing' },
    'Defaults': { 'zh-CN': '默认项', 'en-US': 'Defaults' },
    'Posts': { 'zh-CN': '篇数', 'en-US': 'Posts' },
    'Assets': { 'zh-CN': '素材资源', 'en-US': 'Assets' },

    // ---- KPI 与统计 ----
    'Articles in review': { 'zh-CN': '待审文章', 'en-US': 'Articles in review' },
    'Drafts': { 'zh-CN': '草稿箱', 'en-US': 'Drafts' },
    'Growth': { 'zh-CN': '增长', 'en-US': 'Growth' },
    'Open rate': { 'zh-CN': '打开率', 'en-US': 'Open rate' },
    'Total': { 'zh-CN': '合计', 'en-US': 'Total' },
    'Last 30 days, +9%': { 'zh-CN': '近 30 天，+9%', 'en-US': 'Last 30 days, +9%' },
    'This week': { 'zh-CN': '本周', 'en-US': 'This week' },
    'Peak 124 in December': { 'zh-CN': '12 月峰值 124', 'en-US': 'Peak 124 in December' },
    'Twelve months, net new subscribers': { 'zh-CN': '近十二个月净增订阅', 'en-US': 'Twelve months, net new subscribers' },
    'Recent subscribers': { 'zh-CN': '最近订阅', 'en-US': 'Recent subscribers' },
    'Recent activity': { 'zh-CN': '最近动态', 'en-US': 'Recent activity' },
    'Needs you': { 'zh-CN': '待你处理', 'en-US': 'Needs you' },
    'Latest published': { 'zh-CN': '最近发布', 'en-US': 'Latest published' },
    'Two editors are reviewing the queue': { 'zh-CN': '两位编辑正在复审队列', 'en-US': 'Two editors are reviewing the queue' },
    'Oldest waiting 2 days': { 'zh-CN': '最早一条已等 2 天', 'en-US': 'Oldest waiting 2 days' },

    // ---- 表头 ----
    'Title': { 'zh-CN': '标题', 'en-US': 'Title' },
    'Author': { 'zh-CN': '作者', 'en-US': 'Author' },
    'Section': { 'zh-CN': '栏目', 'en-US': 'Section' },
    'Views': { 'zh-CN': '阅读量', 'en-US': 'Views' },
    'Updated': { 'zh-CN': '更新时间', 'en-US': 'Updated' },
    'Actions': { 'zh-CN': '操作', 'en-US': 'Actions' },
    'Joined': { 'zh-CN': '加入时间', 'en-US': 'Joined' },
    'Created': { 'zh-CN': '创建时间', 'en-US': 'Created' },
    'Domain': { 'zh-CN': '域名', 'en-US': 'Domain' },
    'Slug': { 'zh-CN': '路径别名', 'en-US': 'Slug' },
    'Source': { 'zh-CN': '来源', 'en-US': 'Source' },
    'Folders': { 'zh-CN': '文件夹', 'en-US': 'Folders' },
    'Size': { 'zh-CN': '体积', 'en-US': 'Size' },

    // ---- 按钮与操作 ----
    'Publish': { 'zh-CN': '发布', 'en-US': 'Publish' },
    'Archive': { 'zh-CN': '归档', 'en-US': 'Archive' },
    'Approve': { 'zh-CN': '通过', 'en-US': 'Approve' },
    'Spam': { 'zh-CN': '标为垃圾', 'en-US': 'Spam' },
    'Save draft': { 'zh-CN': '存草稿', 'en-US': 'Save draft' },
    'Save changes': { 'zh-CN': '保存更改', 'en-US': 'Save changes' },
    'New category': { 'zh-CN': '新建分类', 'en-US': 'New category' },
    'Export list': { 'zh-CN': '导出列表', 'en-US': 'Export list' },
    'Clear filters': { 'zh-CN': '清除筛选', 'en-US': 'Clear filters' },
    'Insert': { 'zh-CN': '插入', 'en-US': 'Insert' },
    'Replace image': { 'zh-CN': '替换图片', 'en-US': 'Replace image' },
    'Back to the desk': { 'zh-CN': '返回工作台', 'en-US': 'Back to the desk' },
    'Open gallery': { 'zh-CN': '打开相册', 'en-US': 'Open gallery' },
    'Choose another': { 'zh-CN': '换一版', 'en-US': 'Choose another' },
    'Review the newsletter': { 'zh-CN': '预览这封邮件', 'en-US': 'Review the newsletter' },

    // ---- 状态词 ----
    'Draft': { 'zh-CN': '草稿', 'en-US': 'Draft' },
    'In review': { 'zh-CN': '待审', 'en-US': 'In review' },
    'Published': { 'zh-CN': '已发布', 'en-US': 'Published' },
    'Pending': { 'zh-CN': '待处理', 'en-US': 'Pending' },
    'Approved': { 'zh-CN': '已通过', 'en-US': 'Approved' },
    'All': { 'zh-CN': '全部', 'en-US': 'All' },
    'Paused': { 'zh-CN': '已暂停', 'en-US': 'Paused' },
    'Active': { 'zh-CN': '活跃', 'en-US': 'Active' },

    // ---- 表单标签 ----
    'Article title': { 'zh-CN': '文章标题', 'en-US': 'Article title' },
    'Article body': { 'zh-CN': '正文内容', 'en-US': 'Article body' },
    'Password': { 'zh-CN': '密码', 'en-US': 'Password' },
    'Current password': { 'zh-CN': '当前密码', 'en-US': 'Current password' },
    'New password': { 'zh-CN': '新密码', 'en-US': 'New password' },
    'Default language': { 'zh-CN': '默认语言', 'en-US': 'Default language' },
    'Default status': { 'zh-CN': '默认状态', 'en-US': 'Default status' },
    'Timezone': { 'zh-CN': '时区', 'en-US': 'Timezone' },
    'Site name': { 'zh-CN': '站点名称', 'en-US': 'Site name' },
    'Title template': { 'zh-CN': '标题模板', 'en-US': 'Title template' },
    'Meta description': { 'zh-CN': '页面描述', 'en-US': 'Meta description' },
    'Social image': { 'zh-CN': '分享图', 'en-US': 'Social image' },
    'Cover': { 'zh-CN': '封面', 'en-US': 'Cover' },
    'Require review before publishing': { 'zh-CN': '发布前需复核', 'en-US': 'Require review before publishing' },
    'Send a newsletter on publish': { 'zh-CN': '发布时发送邮件', 'en-US': 'Send a newsletter on publish' },
    'Author invites expiring': { 'zh-CN': '作者邀请到期提醒', 'en-US': 'Author invites expiring' },
    'Win-back after 90 days': { 'zh-CN': '90 天后唤回', 'en-US': 'Win-back after 90 days' },
    'Newsletter': { 'zh-CN': '邮件简报', 'en-US': 'Newsletter' },
    'Search assets': { 'zh-CN': '搜索素材', 'en-US': 'Search assets' },
    'Search titles, authors, tags': { 'zh-CN': '搜索标题、作者、标签', 'en-US': 'Search titles, authors, tags' },
    'Filter titles': { 'zh-CN': '筛选标题', 'en-US': 'Filter titles' },
    'Filter authors': { 'zh-CN': '筛选作者', 'en-US': 'Filter authors' },
    'Filter email': { 'zh-CN': '筛选邮箱', 'en-US': 'Filter email' },
    'All status': { 'zh-CN': '全部状态', 'en-US': 'All status' },
    'Add a tag': { 'zh-CN': '标签名称', 'en-US': 'Add a tag' },
    'Add tag': { 'zh-CN': '添加标签', 'en-US': 'Add tag' },
    'e.g. long exposure': { 'zh-CN': '例如：长曝光', 'en-US': 'e.g. long exposure' },
    'Add a tag and press Enter': { 'zh-CN': '输入标签后按回车', 'en-US': 'Add a tag and press Enter' },
    'All assets': { 'zh-CN': '全部素材', 'en-US': 'All assets' },
    'All changes': { 'zh-CN': '全部更改', 'en-US': 'All changes' },
    'Bold': { 'zh-CN': '加粗', 'en-US': 'Bold' },
    'Italic': { 'zh-CN': '斜体', 'en-US': 'Italic' },
    'Quote': { 'zh-CN': '引用', 'en-US': 'Quote' },
    'Insert link': { 'zh-CN': '插入链接', 'en-US': 'Insert link' },
    'Insert image': { 'zh-CN': '插入图片', 'en-US': 'Insert image' },

    // ---- 说明文案 ----
    'Essays and photo stories about quiet places, slow process, and the things worth looking at twice.': { 'zh-CN': '关于安静的场所、缓慢的过程，以及值得看两遍之物的随笔与影像故事。', 'en-US': 'Essays and photo stories about quiet places, slow process, and the things worth looking at twice.' },
    'Six people write here. Two are on a break.': { 'zh-CN': '这里有六位作者，两位正在休息。', 'en-US': 'Six people write here. Two are on a break.' },
    'Every author has a public profile': { 'zh-CN': '每位作者都有公开主页', 'en-US': 'Every author has a public profile' },
    'Defaults applied to every new draft.': { 'zh-CN': '以下默认值会应用到每篇新草稿。', 'en-US': 'Defaults applied to every new draft.' },
    'What readers see in the masthead and in previews.': { 'zh-CN': '读者在刊头与预览中看到的内容。', 'en-US': 'What readers see in the masthead and in previews.' },
    'Used when a page does not define its own copy.': { 'zh-CN': '页面未单独设置描述时使用。', 'en-US': 'Used when a page does not define its own copy.' },
    'Two long reads are queued for Thursday and the newsletter is drafted. Nothing is blocked.': { 'zh-CN': '周四已排入两篇长文，邮件简报已起草，没有阻塞项。', 'en-US': 'Two long reads are queued for Thursday and the newsletter is drafted. Nothing is blocked.' },
    'No articles match this filter. Clear the search or pick another status.': { 'zh-CN': '没有符合筛选条件的文章，清空搜索或换个状态试试。', 'en-US': 'No articles match this filter. Clear the search or pick another status.' },
    'Nothing matches that yet. Try a shorter phrase.': { 'zh-CN': '暂时没有匹配结果，试试更短的词。', 'en-US': 'Nothing matches that yet. Try a shorter phrase.' },
    'This page was unpublished, moved, or never existed. The library still has plenty to read.': { 'zh-CN': '这个页面已被取消发布、移动，或从未存在过。素材库里还有很多可读的内容。', 'en-US': 'This page was unpublished, moved, or never existed. The library still has plenty to read.' },
    'Click an asset to select, click again to drop it': { 'zh-CN': '点击素材选中，再点一次取消', 'en-US': 'Click an asset to select, click again to drop it' },
    'Comments to approve': { 'zh-CN': '待审评论', 'en-US': 'Comments to approve' },
    'Approved comments live here.': { 'zh-CN': '已通过的评论会留在这里。', 'en-US': 'Approved comments live here.' },
    'Spam is cleared automatically after 30 days.': { 'zh-CN': '垃圾评论 30 天后自动清理。', 'en-US': 'Spam is cleared automatically after 30 days.' },
    'Replies are emailed to the author': { 'zh-CN': '回复会以邮件通知作者', 'en-US': 'Replies are emailed to the author' },
    'Subscribers receive the excerpt within an hour.': { 'zh-CN': '订阅者会在一小时内收到摘要。', 'en-US': 'Subscribers receive the excerpt within an hour.' },
    'Exports include consent timestamps': { 'zh-CN': '导出内容包含授权时间戳', 'en-US': 'Exports include consent timestamps' },
    'Editors other than the owner need approval.': { 'zh-CN': '非所有者编辑需要复核。', 'en-US': 'Editors other than the owner need approval.' },
    'Tags are free-form. Merge duplicates before publishing.': { 'zh-CN': '标签可自由填写，发布前合并重复项。', 'en-US': 'Tags are free-form. Merge duplicates before publishing.' },
    'Last send, 20 Dec': { 'zh-CN': '上次发送 12 月 20 日', 'en-US': 'Last send, 20 Dec' },

    // 计数尾词：数字本身在独立节点里动态变化，这里只换尾部量词
    'selected': { 'zh-CN': ' 项已选', 'en-US': 'selected' },
    'of 64 articles': { 'zh-CN': ' / 64 篇', 'en-US': 'of 64 articles' },
    'Editorial desk': { 'zh-CN': '编辑台', 'en-US': 'Editorial desk' },
    'Comment': { 'zh-CN': '评论', 'en-US': 'Comment' },
    'Categories': { 'zh-CN': '分类', 'en-US': 'Categories' },
    'Sign up': { 'zh-CN': '注册', 'en-US': 'Sign up' },
    'words': { 'zh-CN': ' 字', 'en-US': 'words' },
    'results': { 'zh-CN': ' 条结果', 'en-US': 'results' },
    'Edit': { 'zh-CN': '修改', 'en-US': 'Edit' },
    'Contributors': { 'zh-CN': '撰稿人', 'en-US': 'Contributors' },
    'Sorted by newest': { 'zh-CN': '按最新排序', 'en-US': 'Sorted by newest' },
    'Author portrait': { 'zh-CN': '作者肖像', 'en-US': 'Author portrait' },
    'Open the gallery': { 'zh-CN': '打开图库', 'en-US': 'Open the gallery' },
    'Search the archive': { 'zh-CN': '搜索档案', 'en-US': 'Search the archive' },
    'Titles': { 'zh-CN': '标题匹配', 'en-US': 'Titles' },
    'Blog': { 'zh-CN': '博客', 'en-US': 'Blog' },
    'Article': { 'zh-CN': '单篇', 'en-US': 'Article' },
    'Remove': { 'zh-CN': '移除', 'en-US': 'Remove' },
    'Food, still life': { 'zh-CN': '美食静物', 'en-US': 'Food, still life' },

    // ---- 演示文章标题（精确词条，避免月份短语误伤标题里的 November 之类）----
    'Blue hour in Lisbon': { 'zh-CN': '里斯本的蓝色时刻', 'en-US': 'Blue hour in Lisbon' },
    'Notes on quiet rooms': { 'zh-CN': '关于安静房间的笔记', 'en-US': 'Notes on quiet rooms' },
    'Film grain, revisited': { 'zh-CN': '重看胶片颗粒', 'en-US': 'Film grain, revisited' },
    'Market table, still life': { 'zh-CN': '集市餐桌静物', 'en-US': 'Market table, still life' },
    'A courtyard in November': { 'zh-CN': '十一月的庭院', 'en-US': 'A courtyard in November' },
    'Coffee, slowly': { 'zh-CN': '慢慢喝咖啡', 'en-US': 'Coffee, slowly' },
    'White architecture, blue sky': { 'zh-CN': '白色建筑与蓝天', 'en-US': 'White architecture, blue sky' }
  });
  var phrasePairs = [
    ['Articles', '文章'], ['Blog articles', '博客文章'], ['Article detail', '文章详情'], ['Media library', '媒体库'],
    ['Profile', '资料'], ['Author', '作者'], ['Login', '登录'], ['Signup', '注册'],
    ['June', '6 月'], ['July', '7 月'], ['August', '8 月'], ['September', '9 月'], ['October', '10 月'], ['November', '11 月'], ['December', '12 月'],
    ['Jan', '1 月'], ['Feb', '2 月'], ['Mar', '3 月'], ['Apr', '4 月'], ['May', '5 月'], ['Jun', '6 月'], ['Jul', '7 月'], ['Aug', '8 月'], ['Sep', '9 月'], ['Oct', '10 月'], ['Nov', '11 月'], ['Dec', '12 月'],
    ['Showing 1 to 20 of 25 elements', '显示第 1-20 条，共 25 条'],
    ['Showing 1 to 9 of 42 posts', '显示第 1-9 篇，共 42 篇'],
    ['For one thing they usually step all over the hedges and plants on the side of someone house killing them and setting back.', '比如，他们常常踩过别人房子旁的树篱和植物，造成破坏并让它们难以恢复。'],
    ['Selected', '已选择'], ['Quiet workspace', '安静工作区'], ['Blueberry study', '蓝莓研究'],
    ['Open architecture', '开放建筑'], ['Bridge in blue', '蓝色桥梁'], ['Market table', '集市餐桌'],
    ['Studio session', '工作室拍摄'], ['editorial cover', '编辑封面'], ['food series', '美食专题'],
    ['places', '地点'], ['city notes', '城市笔记'], ['still life', '静物'], ['process', '过程'],
    ['startup', '创业'], ['funding', '融资'], ['feature', '专题'], ['image', '图片'], ['video', '视频'], ['file', '文件']
  ];
  var reverseMap = buildReverseMap();
  var nodeKeys = new WeakMap();

  // 句子模板：英文与中文的数字位置不同，靠词条替换无法处理，用占位符模板渲染。
  // 用法：<p data-ce-phrase="editedWeek" data-n="3">3 edited this week</p>
  var phraseTemplates = {
    lastSync: { 'en-US': 'Last sync {n} minutes ago', 'zh-CN': '上次同步 {n} 分钟前' },
    editedWeek: { 'en-US': '{n} edited this week', 'zh-CN': '本周编辑 {n} 篇' },
    newSubs: { 'en-US': '+{n} this month', 'zh-CN': '本月新增 +{n}' },
    assetsAdded: { 'en-US': '{n} assets', 'zh-CN': '{n} 张素材' },
    selectedCount: { 'en-US': '{n} selected', 'zh-CN': '已选 {n} 项' },
    ofArticles: { 'en-US': '{n} of {total} articles', 'zh-CN': '共 {total} 篇，当前 {n} 篇' },
    commentsSummary: { 'en-US': '{n} this month, {waiting} waiting', 'zh-CN': '本月 {n} 条，{waiting} 条待处理' },
    tabAll: { 'en-US': 'All {n}', 'zh-CN': '全部 {n}' },
    tabPending: { 'en-US': 'Pending {n}', 'zh-CN': '待处理 {n}' },
    tabApproved: { 'en-US': 'Approved {n}', 'zh-CN': '已通过 {n}' },
    tabSpam: { 'en-US': 'Spam {n}', 'zh-CN': '垃圾 {n}' },
    showingCount: { 'en-US': 'Showing {n} of {total}', 'zh-CN': '显示 {n} / 共 {total}' },
    contributors: { 'en-US': '{n} of {total} contributors', 'zh-CN': '{total} 位撰稿人' }
  };

  function renderPhrases(locale, root) {
    var scope = root && root.querySelectorAll ? root : document;
    var nodes = [];
    if (scope.nodeType === 1 && scope.matches && scope.matches('[data-ce-phrase]')) nodes.push(scope);
    nodes = nodes.concat(Array.from(scope.querySelectorAll('[data-ce-phrase]')));
    nodes.forEach(function (node) {
      var key = node.getAttribute('data-ce-phrase');
      var template = phraseTemplates[key];
      if (!template) return;
      var text = template[locale] || template[defaultLocale];
      Object.keys(node.dataset).forEach(function (name) {
        if (name === 'cePhrase') return;
        text = text.split('{' + name + '}').join(node.dataset[name]);
      });
      node.textContent = text;
    });
  }

  function readPreferences() {
    try {
      return Object.assign({ locale: defaultLocale, theme: defaultTheme }, JSON.parse(localStorage.getItem(storageKey) || '{}'));
    } catch (error) {
      return { locale: defaultLocale, theme: defaultTheme };
    }
  }

  function writePreferences(prefs) {
    try { localStorage.setItem(storageKey, JSON.stringify(prefs)); } catch (error) {}
  }

  function buildReverseMap() {
    var output = {};
    Object.keys(textMap).forEach(function (key) {
      output[key] = key;
      Object.keys(textMap[key]).forEach(function (locale) { output[textMap[key][locale]] = key; });
    });
    return output;
  }

  function getNodeKey(node) {
    if (nodeKeys.has(node)) return nodeKeys.get(node);
    var trimmed = (node.nodeValue || '').trim();
    var key = reverseMap[trimmed];
    if (key) nodeKeys.set(node, key);
    return key || null;
  }

  function localizeValue(value, locale) {
    var trimmed = (value || '').trim();
    var key = reverseMap[trimmed];
    if (key && textMap[key]) return value.replace(trimmed, textMap[key][locale] || textMap[key][defaultLocale] || key);
    var next = value;
    if (locale === 'zh-CN') {
      next = next.replace(/(\d+)\s+min\s+read/gi, '阅读 $1 分钟');
      // 日期整段转换，必须早于 phrasePairs 的月份词条，否则 "02 Oct 2017" 会被拼成 "02 10 月 2017"
      next = next.replace(/(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+(\d{4})/gi, function (_, day, month, year) {
        var index = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'].indexOf(month.toLowerCase().slice(0, 3));
        return year + ' 年 ' + (index + 1) + ' 月 ' + Number(day) + ' 日';
      });
      next = next.replace(/(image|video|file)\s*·/gi, function (_, kind) {
        return ({ image: '图片', video: '视频', file: '文件' }[kind.toLowerCase()] || kind) + ' ·';
      });
      // 列表计数 / 相对时间：这类串里带数字，无法靠整节点词条覆盖
      next = next.replace(/(\d+)\s+of\s+([\d,]+)\s+articles?/gi, '$1 / $2 篇');
      next = next.replace(/(\d+)\s+of\s+([\d,]+)\s+elements?/gi, '$1 / $2 个');
      next = next.replace(/(\d+)\s+of\s+([\d,]+)/g, '$1 / $2');
      next = next.replace(/(\d+)\s+selected/gi, '已选 $1');
      next = next.replace(/(\d+)\s+words?\b/gi, '$1 字');
      next = next.replace(/(\d+)\s+results?\b/gi, '$1 条结果');
      next = next.replace(/(\d+)\s+assets?\b/gi, '$1 张素材');
      next = next.replace(/(\d+)\s+articles?\b/gi, '$1 篇文章');
      next = next.replace(/(\d+)\s+posts?\b/gi, '$1 篇文章');
      next = next.replace(/(\d+)\s+minutes?\s+ago/gi, '$1 分钟前');
      next = next.replace(/(\d+)\s+hours?\s+ago/gi, '$1 小时前');
      next = next.replace(/(\d+)\s+days?\s+ago/gi, '$1 天前');
      next = next.replace(/(\d+)\s+weeks?\s+ago/gi, '$1 周前');
      next = next.replace(/^Yesterday$/i, '昨天');
      next = next.replace(/\bYesterday\b/gi, '昨天');
      next = next.replace(/^Today,?\s*/i, '今天 ');
    } else {
      next = next.replace(/阅读\s*(\d+)\s*分钟/g, '$1 min read');
      next = next.replace(/(\d{4})\s*年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日/g, function (_, year, month, day) {
        var names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        var pad = String(Number(day)).padStart(2, '0');
        return pad + ' ' + (names[Number(month) - 1] || 'Jan') + ' ' + year;
      });
      next = next.replace(/(图片|视频|文件)\s*·/g, function (_, kind) {
        return ({ 图片: 'image', 视频: 'video', 文件: 'file' }[kind] || kind) + ' ·';
      });
      // 与中文规则对称，保证来回切换能还原
      next = next.replace(/(\d+)\s*\/\s*([\d,]+)\s*篇/g, '$1 of $2 articles');
      next = next.replace(/(\d+)\s*\/\s*([\d,]+)\s*个/g, '$1 of $2 elements');
      next = next.replace(/已选\s*(\d+)/g, '$1 selected');
      next = next.replace(/(\d+)\s*字\b/g, '$1 words');
      next = next.replace(/(\d+)\s*条结果/g, '$1 results');
      next = next.replace(/(\d+)\s*张素材/g, '$1 assets');
      next = next.replace(/(\d+)\s*篇文章/g, '$1 articles');
      next = next.replace(/(\d+)\s*分钟前/g, '$1 minutes ago');
      next = next.replace(/(\d+)\s*小时前/g, '$1 hours ago');
      next = next.replace(/(\d+)\s*天前/g, '$1 days ago');
      next = next.replace(/(\d+)\s*周前/g, '$1 weeks ago');
      next = next.replace(/^昨天$/g, 'Yesterday');
      next = next.replace(/^今天\s+/g, 'Today, ');
    }
    phrasePairs.forEach(function (pair) {
      var from = locale === 'zh-CN' ? pair[0] : pair[1];
      var to = locale === 'zh-CN' ? pair[1] : pair[0];
      var escaped = from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      var pattern = /^[A-Za-z0-9][A-Za-z0-9 &/-]*$/.test(from)
        ? '(?<![A-Za-z0-9])' + escaped + '(?![A-Za-z0-9])'
        : escaped;
      next = next.replace(new RegExp(pattern, 'g'), to);
    });
    return next;
  }

  function translateAttributes(locale, root) {
    var scope = root && root.querySelectorAll ? root : document;
    var nodes = [];
    var attributeSelector = 'textarea,input,select,[placeholder],[title],[aria-label],[alt]';
    if (scope.nodeType === 1 && scope.matches && scope.matches(attributeSelector)) nodes.push(scope);
    nodes = nodes.concat(Array.from(scope.querySelectorAll(attributeSelector)));
      nodes.forEach(function (node) {
      ['placeholder', 'title', 'aria-label', 'alt'].forEach(function (attribute) {
        if (!node.hasAttribute(attribute)) return;
        node.setAttribute(attribute, localizeValue(node.getAttribute(attribute), locale));
      });
      if ((node.tagName === 'TEXTAREA' || node.tagName === 'INPUT') && node.value) {
        node.value = localizeValue(node.value, locale);
      }
    });
  }

  function translateText(locale, root) {
    var walker = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        var parent = node.parentElement;
        if (!parent || /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA)$/.test(parent.tagName)) return NodeFilter.FILTER_REJECT;
        // 数据层（slug、标签、分类名、专有名词）不参与翻译
        if (parent.closest && parent.closest('[data-ce-raw]')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (node) {
      node.nodeValue = localizeValue(node.nodeValue, locale);
    });
    translateAttributes(locale, root || document);
    document.title = localizeValue(document.title, locale);
  }

  function applyTheme(theme) {
    var root = document.documentElement;
    root.dataset.theme = theme;
    root.classList.toggle('dark', theme === 'dark');
    root.classList.toggle('light', theme !== 'dark');
    document.querySelectorAll('[data-ce-theme-toggle]').forEach(function (button) {
      button.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
      var locale = readPreferences().locale;
      button.setAttribute('title', theme === 'dark'
        ? (locale === 'zh-CN' ? '浅色主题' : 'Light theme')
        : (locale === 'zh-CN' ? '深色主题' : 'Dark theme'));
      var icon = button.querySelector('i');
      if (icon) icon.className = theme === 'dark' ? 'ph ph-sun' : 'ph ph-moon';
    });
  }

  // select 组件的搜索框占位与空态文案是它内部写死的英文，i18n 词条扫不到，这里按语言补一次。
  function applySelectCopy(locale, root) {
    var scope = root && root.querySelectorAll ? root : document;
    var searchPlaceholder = locale === 'zh-CN' ? '搜索…' : 'Search...';
    var emptyText = locale === 'zh-CN' ? '没有匹配项' : 'No matches';
    scope.querySelectorAll('[jq-select-search]').forEach(function (input) {
      input.placeholder = searchPlaceholder;
      input.setAttribute('aria-label', searchPlaceholder);
    });
    scope.querySelectorAll('[jq-select-empty]').forEach(function (node) {
      if (node.hasAttribute('data-ce-raw')) return;
      node.textContent = emptyText;
    });
  }

  function applyLocale(locale) {
    var ready = Promise.resolve();
    if (window.JquanUIComponents && JquanUIComponents.i18nApi) {
      ready = JquanUIComponents.i18nApi.setLocale(locale).catch(function () {});
    } else {
      document.documentElement.lang = locale;
    }
    return ready.then(function () {
      translateText(locale, document.body);
      renderPhrases(locale, document.body);
      applySelectCopy(locale, document);
      refreshPagination();
      markActive();
    });
  }

  function refreshPagination() {
    if (!window.JquanUIComponents || !JquanUIComponents.paginationApi) return;
    document.querySelectorAll('[jq-pagination], [data-jq-pagination]').forEach(function (node) {
      var handle = JquanUIComponents.paginationApi.get(node);
      if (handle && typeof handle.update === 'function') handle.update({}, 'locale');
    });
  }

  function createButton(label, icon, attrs) {
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'ce-preference-button';
    Object.keys(attrs || {}).forEach(function (name) { button.setAttribute(name, attrs[name]); });
    button.innerHTML = icon ? '<i class="ph ' + icon + '"></i><span>' + label + '</span>' : '<span>' + label + '</span>';
    return button;
  }

  function mountControls(prefs) {
    if (document.querySelector('[data-ce-preferences]')) return;
    var headerActions = document.querySelector('.ce-header > .flex');
    var authCard = document.querySelector('.ce-auth-card');
    var host = headerActions || authCard || document.querySelector('.ce-workspace') || document.body;
    var controls = document.createElement('div');
    controls.className = 'ce-preferences';
    controls.setAttribute('data-ce-preferences', '');
    controls.innerHTML = '<span class="ce-preferences-label lang-en:tracking-wide" data-i18n="preferences">Prefs</span>';
    controls.appendChild(createButton('中', '', { 'data-ce-locale': 'zh-CN', 'data-i18n-switcher': 'zh-CN', 'aria-label': '切换到中文' }));
    controls.appendChild(createButton('EN', '', { 'data-ce-locale': 'en-US', 'data-i18n-switcher': 'en-US', 'aria-label': 'Switch to English' }));
    controls.appendChild(createButton('', prefs.theme === 'dark' ? 'ph-sun' : 'ph-moon', { 'data-ce-theme-toggle': '', 'aria-label': 'Toggle theme' }));
    if (headerActions) headerActions.insertAdjacentElement('afterbegin', controls);
    else host.insertAdjacentElement('afterbegin', controls);
  }

  // 深色样式现在全部由 shortcut 的 dark: 变体 + clarity-theme.css 承担，
  // 这里只负责把「当前状态」落在属性上，不再往 head 里注样式表。
  function markActive() {
    var prefs = readPreferences();
    document.querySelectorAll('[data-ce-locale]').forEach(function (button) {
      var on = button.getAttribute('data-ce-locale') === prefs.locale;
      button.setAttribute('aria-pressed', on ? 'true' : 'false');
      button.setAttribute('data-active', on ? 'true' : 'false');
    });
  }


  function initI18n(prefs) {
    if (!window.JquanUI || !window.JquanUIComponents || !JquanUIComponents.i18nApi) return Promise.resolve();
    JquanUI.use(JquanUIComponents.i18n);
    JquanUIComponents.i18nApi.registerMessages({
      'zh-CN': { preferences: '偏好', pagination: { total: '共 {{total}} 条', prev: '上一页', next: '下一页', pageSize: '{{size}} 条/页', go: '跳至' }, numberInput: { decrease: '减少数值', increase: '增加数值' } },
      'en-US': { preferences: 'Prefs', pagination: { total: 'Total {{total}}', prev: 'Prev', next: 'Next', pageSize: '{{size}} / page', go: 'Go' }, numberInput: { decrease: 'Decrease value', increase: 'Increase value' } }
    });
    JquanUIComponents.i18nApi.on('change', function (event) {
      var next = readPreferences();
      next.locale = event.locale;
      writePreferences(next);
      translateText(event.locale, document.body);
      refreshPagination();
    });
    return JquanUIComponents.i18nApi.init({ locale: prefs.locale, fallbackLocale: 'en-US', availableLocales: ['zh-CN', 'en-US'], persist: false, autoObserve: true, detectOrder: ['default'] });
  }

  function init() {
    var prefs = readPreferences();
    mountControls(prefs);
    initI18n(prefs).then(function () { applyLocale(prefs.locale); });
    applyTheme(prefs.theme);
    document.addEventListener('click', function (event) {
      var localeButton = event.target.closest('[data-ce-locale]');
      if (localeButton) {
        prefs.locale = localeButton.getAttribute('data-ce-locale') || defaultLocale;
        writePreferences(prefs);
        applyLocale(prefs.locale);
      }
      var themeButton = event.target.closest('[data-ce-theme-toggle]');
      if (themeButton) {
        prefs.theme = prefs.theme === 'dark' ? 'light' : 'dark';
        writePreferences(prefs);
        applyTheme(prefs.theme);
      }
    });
    new MutationObserver(function (mutations) {
      mutations.forEach(function (mutation) {
        Array.from(mutation.addedNodes || []).forEach(function (node) {
          if (node.nodeType === 1) {
            translateText(readPreferences().locale, node);
            renderPhrases(readPreferences().locale, node);
            applySelectCopy(readPreferences().locale, node);
          }
          if (node.nodeType === 3 && node.nodeValue) node.nodeValue = localizeValue(node.nodeValue, readPreferences().locale);
        });
      });
    }).observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
