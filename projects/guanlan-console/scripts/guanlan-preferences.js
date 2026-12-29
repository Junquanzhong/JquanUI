(function () {
  var storageKey = 'guanlan:preferences';
  var defaultLocale = 'zh-CN';
  var defaultTheme = 'light';
  var textMap = {
    'Workspace': { 'zh-CN': '工作区', 'en-US': 'Workspace' },
    'Overview': { 'zh-CN': '总览', 'en-US': 'Overview' },
    'Content': { 'zh-CN': '内容', 'en-US': 'Content' },
    'All content': { 'zh-CN': '全部内容', 'en-US': 'All content' },
    'Content studio': { 'zh-CN': '内容工作台', 'en-US': 'Content studio' },
    'New article': { 'zh-CN': '新建文章', 'en-US': 'New article' },
    'Administration': { 'zh-CN': '管理', 'en-US': 'Administration' },
    'Configuration': { 'zh-CN': '配置中心', 'en-US': 'Configuration' },
    'Model schema': { 'zh-CN': '模型结构', 'en-US': 'Model schema' },
    'Media library': { 'zh-CN': '媒体库', 'en-US': 'Media library' },
    'Permissions': { 'zh-CN': '权限配置', 'en-US': 'Permissions' },
    'Review queue': { 'zh-CN': '审核队列', 'en-US': 'Review queue' },
    'Audit log': { 'zh-CN': '审计日志', 'en-US': 'Audit log' },
    'Notifications': { 'zh-CN': '通知中心', 'en-US': 'Notifications' },
    'Recycle bin': { 'zh-CN': '回收站', 'en-US': 'Recycle bin' },
    'Task center': { 'zh-CN': '任务中心', 'en-US': 'Task center' },
    'Personal profile': { 'zh-CN': '个人资料', 'en-US': 'Personal profile' },
    '管理个人资料、安全设置和登录设备。': { 'zh-CN': '管理个人资料、安全设置和登录设备。', 'en-US': 'Manage personal information, security settings, and signed-in devices.' },
    '这些信息会展示在团队活动和审核记录中。': { 'zh-CN': '这些信息会展示在团队活动和审核记录中。', 'en-US': 'This information appears in team activity and review records.' },
    '定期更新密码并开启多因素认证。': { 'zh-CN': '定期更新密码并开启多因素认证。', 'en-US': 'Update passwords regularly and enable multi-factor authentication.' },
    '登录时要求额外的验证步骤。': { 'zh-CN': '登录时要求额外的验证步骤。', 'en-US': 'Require an extra verification step at sign-in.' },
    '查看最近登录设备并撤销异常会话。': { 'zh-CN': '查看最近登录设备并撤销异常会话。', 'en-US': 'Review recent sign-in devices and revoke unusual sessions.' },
    'Configuration center': { 'zh-CN': '配置中心', 'en-US': 'Configuration center' },
    'Import & export': { 'zh-CN': '导入导出', 'en-US': 'Import & export' },
    'Save changes': { 'zh-CN': '保存更改', 'en-US': 'Save changes' },
    'Save schema': { 'zh-CN': '保存模型', 'en-US': 'Save schema' },
    'Save policy': { 'zh-CN': '保存策略', 'en-US': 'Save policy' },
    'Settings': { 'zh-CN': '设置', 'en-US': 'Settings' },
    'Profile': { 'zh-CN': '资料', 'en-US': 'Profile' },
    'Security': { 'zh-CN': '安全', 'en-US': 'Security' },
    'Sessions': { 'zh-CN': '会话', 'en-US': 'Sessions' },
    'Profile information': { 'zh-CN': '资料信息', 'en-US': 'Profile information' },
    'Full name': { 'zh-CN': '姓名', 'en-US': 'Full name' },
    'Email': { 'zh-CN': '邮箱', 'en-US': 'Email' },
    'Role': { 'zh-CN': '角色', 'en-US': 'Role' },
    'Locale': { 'zh-CN': '语言', 'en-US': 'Locale' },
    'Administrator': { 'zh-CN': '管理员', 'en-US': 'Administrator' },
    'Editor': { 'zh-CN': '编辑', 'en-US': 'Editor' },
    'Reviewer': { 'zh-CN': '审核员', 'en-US': 'Reviewer' },
    'Current password': { 'zh-CN': '当前密码', 'en-US': 'Current password' },
    'New password': { 'zh-CN': '新密码', 'en-US': 'New password' },
    'Two-factor authentication': { 'zh-CN': '两步验证', 'en-US': 'Two-factor authentication' },
    'Active sessions': { 'zh-CN': '活跃会话', 'en-US': 'Active sessions' },
    'Current': { 'zh-CN': '当前', 'en-US': 'Current' },
    'Revoke': { 'zh-CN': '撤销', 'en-US': 'Revoke' },
    'Browse content': { 'zh-CN': '浏览内容', 'en-US': 'Browse content' },
    'Back to home': { 'zh-CN': '返回首页', 'en-US': 'Back to home' },
    'Try again': { 'zh-CN': '重试', 'en-US': 'Try again' },
    'Restore': { 'zh-CN': '恢复', 'en-US': 'Restore' },
    'Empty recycle bin': { 'zh-CN': '清空回收站', 'en-US': 'Empty recycle bin' }
  };
  Object.assign(textMap, {
    'Audit Log': { 'zh-CN': '审计日志', 'en-US': 'Audit Log' },
    'Home': { 'zh-CN': '首页', 'en-US': 'Home' },
    'Detail': { 'zh-CN': '详情', 'en-US': 'Detail' },
    'Editor | 观澜台': { 'zh-CN': '编辑器 | 观澜台', 'en-US': 'Editor | 观澜台' },
    'Editor': { 'zh-CN': '编辑器', 'en-US': 'Editor' },
    'Model Designer': { 'zh-CN': '模型设计器', 'en-US': 'Model Designer' },
    'Task Center': { 'zh-CN': '任务中心', 'en-US': 'Task Center' },
    'Recycle Bin': { 'zh-CN': '回收站', 'en-US': 'Recycle Bin' },
    'Content library': { 'zh-CN': '内容库', 'en-US': 'Content library' },
    'Growth report': { 'zh-CN': '增长报告', 'en-US': 'Growth report' },
    'Members & roles': { 'zh-CN': '成员与角色', 'en-US': 'Members & roles' },
    'Administration / Governance': { 'zh-CN': '管理 / 治理', 'en-US': 'Administration / Governance' },
    'Administration / Assets': { 'zh-CN': '管理 / 资产', 'en-US': 'Administration / Assets' },
    'Administration / Content model': { 'zh-CN': '管理 / 内容模型', 'en-US': 'Administration / Content model' },
    'Administration / Access control': { 'zh-CN': '管理 / 访问控制', 'en-US': 'Administration / Access control' },
    'Administration / Publishing': { 'zh-CN': '管理 / 发布', 'en-US': 'Administration / Publishing' },
    'Workspace / Content library': { 'zh-CN': '工作区 / 内容库', 'en-US': 'Workspace / Content library' },
    'Workspace / Account': { 'zh-CN': '工作区 / 账户', 'en-US': 'Workspace / Account' },
    'Workspace / Administration': { 'zh-CN': '工作区 / 管理', 'en-US': 'Workspace / Administration' },
    'Workspace / Inbox': { 'zh-CN': '工作区 / 收件箱', 'en-US': 'Workspace / Inbox' },
    'Workspace / Operations': { 'zh-CN': '工作区 / 运营', 'en-US': 'Workspace / Operations' },
    'Export log': { 'zh-CN': '导出日志', 'en-US': 'Export log' },
    'All actors': { 'zh-CN': '全部操作者', 'en-US': 'All actors' },
    'All actions': { 'zh-CN': '全部操作', 'en-US': 'All actions' },
    'Recent activity': { 'zh-CN': '最近活动', 'en-US': 'Recent activity' },
    'Events this month': { 'zh-CN': '本月事件', 'en-US': 'Events this month' },
    'Retention policy': { 'zh-CN': '保留策略', 'en-US': 'Retention policy' },
    'General statistics': { 'zh-CN': '常规统计', 'en-US': 'General statistics' },
    'All users': { 'zh-CN': '全部用户', 'en-US': 'All users' },
    'Active users': { 'zh-CN': '活跃用户', 'en-US': 'Active users' },
    'New users': { 'zh-CN': '新增用户', 'en-US': 'New users' },
    'Most engaged': { 'zh-CN': '互动最活跃', 'en-US': 'Most engaged' },
    'See all': { 'zh-CN': '查看全部', 'en-US': 'See all' },
    'Total coverage': { 'zh-CN': '总覆盖率', 'en-US': 'Total coverage' },
    'Style DNA': { 'zh-CN': '风格 DNA', 'en-US': 'Style DNA' },
    'Components': { 'zh-CN': '组件', 'en-US': 'Components' },
    'Parameters': { 'zh-CN': '参数', 'en-US': 'Parameters' },
    'Back to library': { 'zh-CN': '返回内容库', 'en-US': 'Back to library' },
    'Q3 Regional Growth Report': { 'zh-CN': '第三季度区域增长报告', 'en-US': 'Q3 Regional Growth Report' },
    'Current report': { 'zh-CN': '当前报告', 'en-US': 'Current report' },
    'Edit article': { 'zh-CN': '编辑文章', 'en-US': 'Edit article' },
    'Total reach': { 'zh-CN': '总触达', 'en-US': 'Total reach' },
    'Engagement': { 'zh-CN': '互动', 'en-US': 'Engagement' },
    'Read time': { 'zh-CN': '阅读时长', 'en-US': 'Read time' },
    'Average per visitor': { 'zh-CN': '访客平均值', 'en-US': 'Average per visitor' },
    'Coverage map': { 'zh-CN': '覆盖地图', 'en-US': 'Coverage map' },
    'Regional activity': { 'zh-CN': '区域活动', 'en-US': 'Regional activity' },
    'Worldwide': { 'zh-CN': '全球', 'en-US': 'Worldwide' },
    'North America': { 'zh-CN': '北美洲', 'en-US': 'North America' },
    'South America': { 'zh-CN': '南美洲', 'en-US': 'South America' },
    'Editorial flow': { 'zh-CN': '编辑流程', 'en-US': 'Editorial flow' },
    'Activity history': { 'zh-CN': '活动历史', 'en-US': 'Activity history' },
    'View log': { 'zh-CN': '查看日志', 'en-US': 'View log' },
    'Published to workspace': { 'zh-CN': '已发布到工作区', 'en-US': 'Published to workspace' },
    'Approved by operations': { 'zh-CN': '已由运营批准', 'en-US': 'Approved by operations' },
    'Draft updated': { 'zh-CN': '草稿已更新', 'en-US': 'Draft updated' },
    'Content studio / New article': { 'zh-CN': '内容工作台 / 新建文章', 'en-US': 'Content studio / New article' },
    'Create a content record': { 'zh-CN': '创建内容记录', 'en-US': 'Create a content record' },
    'Save draft': { 'zh-CN': '保存草稿', 'en-US': 'Save draft' },
    'Basic information': { 'zh-CN': '基本信息', 'en-US': 'Basic information' },
    'Content type': { 'zh-CN': '内容类型', 'en-US': 'Content type' },
    'Announcement': { 'zh-CN': '公告', 'en-US': 'Announcement' },
    'Language': { 'zh-CN': '语言', 'en-US': 'Language' },
    'English': { 'zh-CN': '英语', 'en-US': 'English' },
    'Content body': { 'zh-CN': '内容正文', 'en-US': 'Content body' },
    'Summary': { 'zh-CN': '摘要', 'en-US': 'Summary' },
    'Body': { 'zh-CN': '正文', 'en-US': 'Body' },
    'Images & attachments': { 'zh-CN': '图片与附件', 'en-US': 'Images & attachments' },
    'Up to 12 files': { 'zh-CN': '最多 12 个文件', 'en-US': 'Up to 12 files' },
    'Use a remote URL': { 'zh-CN': '使用远程 URL', 'en-US': 'Use a remote URL' },
    'Image or attachment URL': { 'zh-CN': '图片或附件 URL', 'en-US': 'Image or attachment URL' },
    'Add URL': { 'zh-CN': '添加 URL', 'en-US': 'Add URL' },
    'Metadata': { 'zh-CN': '元数据', 'en-US': 'Metadata' },
    'Owner': { 'zh-CN': '所有者', 'en-US': 'Owner' },
    'Publish date': { 'zh-CN': '发布日期', 'en-US': 'Publish date' },
    'Publish time': { 'zh-CN': '发布时间', 'en-US': 'Publish time' },
    'Publish window': { 'zh-CN': '发布窗口', 'en-US': 'Publish window' },
    'Tags': { 'zh-CN': '标签', 'en-US': 'Tags' },
    'Live preview': { 'zh-CN': '实时预览', 'en-US': 'Live preview' },
    'Article card': { 'zh-CN': '文章卡片', 'en-US': 'Article card' },
    'Visible': { 'zh-CN': '可见', 'en-US': 'Visible' },
    '6 min read': { 'zh-CN': '预计阅读 6 分钟', 'en-US': '6 min read' },
    'Publishing checklist': { 'zh-CN': '发布检查清单', 'en-US': 'Publishing checklist' },
    'Title and summary are complete': { 'zh-CN': '标题和摘要已完成', 'en-US': 'Title and summary are complete' },
    'Owner and publish date selected': { 'zh-CN': '已选择所有者和发布日期', 'en-US': 'Owner and publish date selected' },
    'Approval still required': { 'zh-CN': '仍需审核', 'en-US': 'Approval still required' },
    'Wednesday, September 17, 2026 / Overview': { 'zh-CN': '2026 年 9 月 17 日，星期三 / 总览', 'en-US': 'Wednesday, September 17, 2026 / Overview' },
    'Good morning,': { 'zh-CN': '早上好，', 'en-US': 'Good morning,' },
    'New report': { 'zh-CN': '新建报告', 'en-US': 'New report' },
    'Total users': { 'zh-CN': '用户总数', 'en-US': 'Total users' },
    'Monthly revenue': { 'zh-CN': '月收入', 'en-US': 'Monthly revenue' },
    'Active projects': { 'zh-CN': '活跃项目', 'en-US': 'Active projects' },
    'Service health': { 'zh-CN': '服务健康度', 'en-US': 'Service health' },
    'All systems': { 'zh-CN': '全部系统', 'en-US': 'All systems' },
    'operational': { 'zh-CN': '运行正常', 'en-US': 'operational' },
    'Performance pulse': { 'zh-CN': '性能脉搏', 'en-US': 'Performance pulse' },
    'Revenue overview': { 'zh-CN': '收入概览', 'en-US': 'Revenue overview' },
    'Last 30 days': { 'zh-CN': '近 30 天', 'en-US': 'Last 30 days' },
    'Workspace activity': { 'zh-CN': '工作区动态', 'en-US': 'Workspace activity' },
    'Recent updates': { 'zh-CN': '最近更新', 'en-US': 'Recent updates' },
    'View all': { 'zh-CN': '查看全部', 'en-US': 'View all' },
    'Q3 regional report published': { 'zh-CN': '第三季度区域报告已发布', 'en-US': 'Q3 regional report published' },
    'Product sync completed': { 'zh-CN': '产品同步已完成', 'en-US': 'Product sync completed' },
    '8 new members joined': { 'zh-CN': '新增 8 位成员', 'en-US': '8 new members joined' },
    'Review 3 pending approvals': { 'zh-CN': '有 3 项审核待处理', 'en-US': 'Review 3 pending approvals' },
    'Import & Export': { 'zh-CN': '导入导出', 'en-US': 'Import & Export' },
    'Content / Data operations': { 'zh-CN': '内容 / 数据操作', 'en-US': 'Content / Data operations' },
    'CSV ready': { 'zh-CN': 'CSV 已就绪', 'en-US': 'CSV ready' },
    'Tasks': { 'zh-CN': '任务', 'en-US': 'Tasks' },
    'Import records': { 'zh-CN': '导入记录', 'en-US': 'Import records' },
    'Target model': { 'zh-CN': '目标模型', 'en-US': 'Target model' },
    'Article collection': { 'zh-CN': '文章集合', 'en-US': 'Article collection' },
    'Product collection': { 'zh-CN': '产品集合', 'en-US': 'Product collection' },
    'Member directory': { 'zh-CN': '成员目录', 'en-US': 'Member directory' },
    'Import mode': { 'zh-CN': '导入模式', 'en-US': 'Import mode' },
    'Upsert by ID': { 'zh-CN': '按 ID 更新或新增', 'en-US': 'Upsert by ID' },
    'Create only': { 'zh-CN': '仅创建', 'en-US': 'Create only' },
    'Update only': { 'zh-CN': '仅更新', 'en-US': 'Update only' },
    'Validate & preview': { 'zh-CN': '校验并预览', 'en-US': 'Validate & preview' },
    'Export records': { 'zh-CN': '导出记录', 'en-US': 'Export records' },
    'Scope': { 'zh-CN': '范围', 'en-US': 'Scope' },
    'Format': { 'zh-CN': '格式', 'en-US': 'Format' },
    'Download export': { 'zh-CN': '下载导出文件', 'en-US': 'Download export' },
    'Last export': { 'zh-CN': '上次导出', 'en-US': 'Last export' },
    'Articles & products': { 'zh-CN': '文章与产品', 'en-US': 'Articles & products' },
    'Export': { 'zh-CN': '导出', 'en-US': 'Export' },
    'Create new': { 'zh-CN': '新建', 'en-US': 'Create new' },
    'All types': { 'zh-CN': '全部类型', 'en-US': 'All types' },
    'Any status': { 'zh-CN': '任意状态', 'en-US': 'Any status' },
    'Any owner': { 'zh-CN': '任意所有者', 'en-US': 'Any owner' },
    'All items': { 'zh-CN': '全部项目', 'en-US': 'All items' },
    '0 selected': { 'zh-CN': '已选择 0 项', 'en-US': '0 selected' },
    'Select items to enable bulk actions.': { 'zh-CN': '选择项目后即可启用批量操作。', 'en-US': 'Select items to enable bulk actions.' },
    'Archive': { 'zh-CN': '归档', 'en-US': 'Archive' },
    'Assign': { 'zh-CN': '分配', 'en-US': 'Assign' },
    'Delete': { 'zh-CN': '删除', 'en-US': 'Delete' },
    'Type': { 'zh-CN': '类型', 'en-US': 'Type' },
    'Updated': { 'zh-CN': '更新时间', 'en-US': 'Updated' },
    'Action': { 'zh-CN': '操作', 'en-US': 'Action' },
    'Content list': { 'zh-CN': '内容列表', 'en-US': 'Content list' },
    'Login': { 'zh-CN': '登录', 'en-US': 'Login' },
    'Welcome back': { 'zh-CN': '欢迎回来', 'en-US': 'Welcome back' },
    'Sign in to your workspace': { 'zh-CN': '登录你的工作区', 'en-US': 'Sign in to your workspace' },
    'Email address': { 'zh-CN': '邮箱地址', 'en-US': 'Email address' },
    'Forgot password?': { 'zh-CN': '忘记密码？', 'en-US': 'Forgot password?' },
    'Remember me for 30 days': { 'zh-CN': '记住我 30 天', 'en-US': 'Remember me for 30 days' },
    'Sign in': { 'zh-CN': '登录', 'en-US': 'Sign in' },
    'or continue with': { 'zh-CN': '或使用以下方式继续', 'en-US': 'or continue with' },
    'Continue with Google': { 'zh-CN': '使用 Google 继续', 'en-US': 'Continue with Google' },
    'New to Guanlan?': { 'zh-CN': '第一次使用观澜？', 'en-US': 'New to Guanlan?' },
    'Create an account': { 'zh-CN': '创建账户', 'en-US': 'Create an account' },
    'Media Library': { 'zh-CN': '媒体库', 'en-US': 'Media Library' },
    'Upload assets': { 'zh-CN': '上传资产', 'en-US': 'Upload assets' },
    'Workspace assets': { 'zh-CN': '工作区资产', 'en-US': 'Workspace assets' },
    'Quick upload': { 'zh-CN': '快速上传', 'en-US': 'Quick upload' },
    'Add new assets': { 'zh-CN': '添加新资产', 'en-US': 'Add new assets' },
    'Storage usage': { 'zh-CN': '存储用量', 'en-US': 'Storage usage' },
    'Model field designer': { 'zh-CN': '模型字段设计器', 'en-US': 'Model field designer' },
    'CMS model field designer': { 'zh-CN': 'CMS 模型字段设计器', 'en-US': 'CMS model field designer' },
    'Settings': { 'zh-CN': '设置', 'en-US': 'Settings' },
    'Configuration center': { 'zh-CN': '配置中心', 'en-US': 'Configuration center' },
    'Draft schema': { 'zh-CN': '草稿模型', 'en-US': 'Draft schema' },
    'Schema health': { 'zh-CN': '模型健康度', 'en-US': 'Schema health' },
    'Ready to publish': { 'zh-CN': '可以发布', 'en-US': 'Ready to publish' },
    'Required fields': { 'zh-CN': '必填字段', 'en-US': 'Required fields' },
    'Optional fields': { 'zh-CN': '可选字段', 'en-US': 'Optional fields' },
    'Relations': { 'zh-CN': '关联关系', 'en-US': 'Relations' },
    'Field behavior': { 'zh-CN': '字段行为', 'en-US': 'Field behavior' },
    'Preview article form': { 'zh-CN': '预览文章表单', 'en-US': 'Preview article form' },
    'Workspace Inbox': { 'zh-CN': '工作区收件箱', 'en-US': 'Workspace Inbox' },
    'Mark all read': { 'zh-CN': '全部标为已读', 'en-US': 'Mark all read' },
    'All notifications': { 'zh-CN': '全部通知', 'en-US': 'All notifications' },
    'Unread': { 'zh-CN': '未读', 'en-US': 'Unread' },
    'Preferences': { 'zh-CN': '偏好设置', 'en-US': 'Preferences' },
    'Approval requests': { 'zh-CN': '审核请求', 'en-US': 'Approval requests' },
    'Data imports': { 'zh-CN': '数据导入', 'en-US': 'Data imports' },
    'Weekly digest': { 'zh-CN': '每周摘要', 'en-US': 'Weekly digest' },
    'Access control': { 'zh-CN': '访问控制', 'en-US': 'Access control' },
    'Role permission matrix': { 'zh-CN': '角色权限矩阵', 'en-US': 'Role permission matrix' },
    'Assign members to roles': { 'zh-CN': '将成员分配到角色', 'en-US': 'Assign members to roles' },
    'English (US)': { 'zh-CN': '英语（美国）', 'en-US': 'English (US)' },
    'Current password': { 'zh-CN': '当前密码', 'en-US': 'Current password' },
    'New password': { 'zh-CN': '新密码', 'en-US': 'New password' },
    'Two-factor authentication': { 'zh-CN': '两步验证', 'en-US': 'Two-factor authentication' },
    'Active sessions': { 'zh-CN': '活跃会话', 'en-US': 'Active sessions' },
    'Current': { 'zh-CN': '当前', 'en-US': 'Current' },
    'Auto delete': { 'zh-CN': '自动删除', 'en-US': 'Auto delete' },
    'Deleted': { 'zh-CN': '已删除', 'en-US': 'Deleted' },
    'Deleted by': { 'zh-CN': '删除者', 'en-US': 'Deleted by' },
    'Auto-delete after 30 days': { 'zh-CN': '30 天后自动删除', 'en-US': 'Auto-delete after 30 days' },
    '12 items': { 'zh-CN': '12 项', 'en-US': '12 items' },
    'Publishing': { 'zh-CN': '发布', 'en-US': 'Publishing' },
    'Pending content': { 'zh-CN': '待审核内容', 'en-US': 'Pending content' },
    'Approval rate': { 'zh-CN': '审核通过率', 'en-US': 'Approval rate' },
    'Policy note': { 'zh-CN': '策略说明', 'en-US': 'Policy note' },
    'Review permissions': { 'zh-CN': '审核权限', 'en-US': 'Review permissions' },
    '3 pending': { 'zh-CN': '3 项待处理', 'en-US': '3 pending' },
    'Queue settings': { 'zh-CN': '队列设置', 'en-US': 'Queue settings' },
    'Workspace profile': { 'zh-CN': '工作区资料', 'en-US': 'Workspace profile' },
    'Workspace name': { 'zh-CN': '工作区名称', 'en-US': 'Workspace name' },
    'Timezone': { 'zh-CN': '时区', 'en-US': 'Timezone' },
    'Description': { 'zh-CN': '描述', 'en-US': 'Description' },
    'Publishing policy': { 'zh-CN': '发布策略', 'en-US': 'Publishing policy' },
    'Require approval before publishing': { 'zh-CN': '发布前需要审核', 'en-US': 'Require approval before publishing' },
    'Auto-save drafts': { 'zh-CN': '自动保存草稿', 'en-US': 'Auto-save drafts' },
    'Start with clarity': { 'zh-CN': '从清晰开始', 'en-US': 'Start with clarity' },
    'Create your workspace': { 'zh-CN': '创建你的工作区', 'en-US': 'Create your workspace' },
    'Work email': { 'zh-CN': '工作邮箱', 'en-US': 'Work email' },
    'I agree to the': { 'zh-CN': '我同意', 'en-US': 'I agree to the' },
    'Terms': { 'zh-CN': '服务条款', 'en-US': 'Terms' },
    'Privacy Policy': { 'zh-CN': '隐私政策', 'en-US': 'Privacy Policy' },
    'Create workspace': { 'zh-CN': '创建工作区', 'en-US': 'Create workspace' },
    '3 open tasks': { 'zh-CN': '3 项进行中的任务', 'en-US': '3 open tasks' },
    'My tasks': { 'zh-CN': '我的任务', 'en-US': 'My tasks' },
    'Completed this week': { 'zh-CN': '本周已完成', 'en-US': 'Completed this week' },
    'Average response': { 'zh-CN': '平均响应', 'en-US': 'Average response' },
    'Across content operations': { 'zh-CN': '覆盖全部内容运营', 'en-US': 'Across content operations' },
    'Access denied': { 'zh-CN': '拒绝访问', 'en-US': 'Access denied' },
    'Page not found': { 'zh-CN': '页面未找到', 'en-US': 'Page not found' },
    'Something went wrong': { 'zh-CN': '出了点问题', 'en-US': 'Something went wrong' }
    ,'Search': { 'zh-CN': '搜索', 'en-US': 'Search' }
    ,'Clear selection': { 'zh-CN': '清除选择', 'en-US': 'Clear selection' }
    ,'Content team': { 'zh-CN': '内容团队', 'en-US': 'Content team' }
    ,'System': { 'zh-CN': '系统', 'en-US': 'System' }
    ,'Operations': { 'zh-CN': '运营', 'en-US': 'Operations' }
    ,'Switch to English': { 'zh-CN': '切换到英文', 'en-US': 'Switch to English' }
    ,'Toggle theme': { 'zh-CN': '切换主题', 'en-US': 'Toggle theme' }
    ,'Light theme': { 'zh-CN': '浅色主题', 'en-US': 'Light theme' }
    ,'Dark theme': { 'zh-CN': '深色主题', 'en-US': 'Dark theme' }
    ,'White interior desk': { 'zh-CN': '白色室内书桌', 'en-US': 'White interior desk' }
    ,'Blueberry bowl': { 'zh-CN': '蓝莓碗', 'en-US': 'Blueberry bowl' }
    ,'White building and blue sky': { 'zh-CN': '白色建筑与蓝天', 'en-US': 'White building and blue sky' }
    ,'White plaza': { 'zh-CN': '白色广场', 'en-US': 'White plaza' }
    ,'Golden bridge detail': { 'zh-CN': '金色桥梁细节', 'en-US': 'Golden bridge detail' }
    ,'Cherry tomatoes': { 'zh-CN': '樱桃番茄', 'en-US': 'Cherry tomatoes' }
    ,'Coffee bar': { 'zh-CN': '咖啡吧', 'en-US': 'Coffee bar' }
    ,'White architecture ribs': { 'zh-CN': '白色建筑肋骨结构', 'en-US': 'White architecture ribs' }
    ,'Yellow flowers': { 'zh-CN': '黄色花朵', 'en-US': 'Yellow flowers' }
    ,'Hand holding pastry': { 'zh-CN': '手拿糕点', 'en-US': 'Hand holding pastry' }
  });
  Object.assign(textMap, {
    'Article': { 'zh-CN': '文章', 'en-US': 'Article' },
    'Articles': { 'zh-CN': '文章', 'en-US': 'Articles' },
    'Product': { 'zh-CN': '产品', 'en-US': 'Product' },
    'Products': { 'zh-CN': '产品', 'en-US': 'Products' },
    'Announcement': { 'zh-CN': '公告', 'en-US': 'Announcement' },
    'Published': { 'zh-CN': '已发布', 'en-US': 'Published' },
    'Draft': { 'zh-CN': '草稿', 'en-US': 'Draft' },
    'Review': { 'zh-CN': '审核', 'en-US': 'Review' },
    'Share': { 'zh-CN': '分享', 'en-US': 'Share' },
    'Cancel': { 'zh-CN': '取消', 'en-US': 'Cancel' },
    'Month': { 'zh-CN': '月份', 'en-US': 'Month' },
    'Unique': { 'zh-CN': '独立', 'en-US': 'Unique' },
    'Trend': { 'zh-CN': '趋势', 'en-US': 'Trend' },
    'Total': { 'zh-CN': '总计', 'en-US': 'Total' },
    'January': { 'zh-CN': '1 月', 'en-US': 'January' },
    'February': { 'zh-CN': '2 月', 'en-US': 'February' },
    'Asia / Shanghai': { 'zh-CN': '亚洲 / 上海', 'en-US': 'Asia / Shanghai' },
    'America / New York': { 'zh-CN': '美洲 / 纽约', 'en-US': 'America / New York' },
    'Europe / London': { 'zh-CN': '欧洲 / 伦敦', 'en-US': 'Europe / London' },
    'Showing': { 'zh-CN': '显示', 'en-US': 'Showing' },
    'items': { 'zh-CN': '项', 'en-US': 'items' },
    'records': { 'zh-CN': '条记录', 'en-US': 'records' },
    'rows': { 'zh-CN': '行', 'en-US': 'rows' },
    'sections': { 'zh-CN': '个章节', 'en-US': 'sections' },
    'Filters': { 'zh-CN': '筛选', 'en-US': 'Filters' },
    'Search content': { 'zh-CN': '搜索内容', 'en-US': 'Search content' },
    'Status': { 'zh-CN': '状态', 'en-US': 'Status' },
    'STATUS': { 'zh-CN': '状态', 'en-US': 'STATUS' },
    'Title': { 'zh-CN': '标题', 'en-US': 'Title' },
    'Password': { 'zh-CN': '密码', 'en-US': 'Password' },
    'Report': { 'zh-CN': '报告', 'en-US': 'Report' },
    'Choose': { 'zh-CN': '选择文件', 'en-US': 'Choose' },
    'Upload All': { 'zh-CN': '全部上传', 'en-US': 'Upload All' },
    'Clear': { 'zh-CN': '清空', 'en-US': 'Clear' },
    'Click, drag, or paste files here': { 'zh-CN': '点击、拖拽或粘贴文件到这里', 'en-US': 'Click, drag, or paste files here' },
    'Article images and attachments uploader': { 'zh-CN': '文章图片与附件上传器', 'en-US': 'Article images and attachments uploader' },
    'Clear date or time': { 'zh-CN': '清除日期或时间', 'en-US': 'Clear date or time' },
    'tag(s)': { 'zh-CN': '个标签', 'en-US': 'tag(s)' },
    'A calm operating system for regional growth and content work.': { 'zh-CN': '一个服务于区域增长和内容工作的平稳运营系统。', 'en-US': 'A calm operating system for regional growth and content work.' },
    '一份关于区域增长、活跃用户和市场覆盖的运营分析报告。': { 'zh-CN': '一份关于区域增长、活跃用户和市场覆盖的运营分析报告。', 'en-US': 'An operations analysis report about regional growth, active users, and market coverage.' },
    '本季度的区域数据保持稳定增长。北美区域贡献了最大的活跃用户规模，亚太区域的新增用户增速最为明显。': { 'zh-CN': '本季度的区域数据保持稳定增长。北美区域贡献了最大的活跃用户规模，亚太区域的新增用户增速最为明显。', 'en-US': 'Regional data kept growing steadily this quarter. North America contributed the largest active-user base, while APAC showed the clearest new-user growth.' }
  });

  // 第三批：按审计补齐的缺口（中文态残留英文 / 英文态残留中文）。
  // 约定：以英文文案为 key 的条目服务中文态；以中文文案为 key 的条目服务英文态。
  Object.assign(textMap, {
    // 中文态：按钮、菜单、占位符
    'Open report': { 'zh-CN': '打开报告', 'en-US': 'Open report' },
    'Edit current': { 'zh-CN': '编辑当前内容', 'en-US': 'Edit current' },
    'Search': { 'zh-CN': '搜索', 'en-US': 'Search' },
    'Edit': { 'zh-CN': '编辑', 'en-US': 'Edit' },
    'Switch account': { 'zh-CN': '切换账号', 'en-US': 'Switch account' },
    'System': { 'zh-CN': '系统', 'en-US': 'System' },
    'Data': { 'zh-CN': '数据', 'en-US': 'Data' },
    'vs last month': { 'zh-CN': '较上月', 'en-US': 'vs last month' },
    '18.2% vs last month': { 'zh-CN': '较上月 18.2%', 'en-US': '18.2% vs last month' },
    '+18.6% this quarter': { 'zh-CN': '本季度 +18.6%', 'en-US': '+18.6% this quarter' },
    '+8.2% this quarter': { 'zh-CN': '本季度 +8.2%', 'en-US': '+8.2% this quarter' },
    '+6.4% this month': { 'zh-CN': '本月 +6.4%', 'en-US': '+6.4% this month' },
    '92% on time': { 'zh-CN': '92% 按时完成', 'en-US': '92% on time' },
    'All content · 248 records': { 'zh-CN': '全部内容 · 248 条记录', 'en-US': 'All content · 248 records' },
    'Published articles · 184 records': { 'zh-CN': '已发布文章 · 184 条记录', 'en-US': 'Published articles · 184 records' },
    'Products · 64 records': { 'zh-CN': '产品 · 64 条记录', 'en-US': 'Products · 64 records' },
    'Content / Recovery': { 'zh-CN': '内容 / 回收', 'en-US': 'Content / Recovery' },
    'Search title, owner or ID': { 'zh-CN': '搜索标题、所有者或 ID', 'en-US': 'Search title, owner or ID' },
    'Search actor, target or action': { 'zh-CN': '搜索操作者、对象或动作', 'en-US': 'Search actor, target or action' },
    'Search audit log': { 'zh-CN': '搜索审计日志', 'en-US': 'Search audit log' },
    'Import data uploader': { 'zh-CN': '导入数据上传区', 'en-US': 'Import data uploader' },
    'Quick asset uploader': { 'zh-CN': '快速上传素材', 'en-US': 'Quick asset uploader' },
    'Select content type': { 'zh-CN': '选择内容类型', 'en-US': 'Select content type' },
    'Select language': { 'zh-CN': '选择语言', 'en-US': 'Select language' },
    'Select owner': { 'zh-CN': '选择所有者', 'en-US': 'Select owner' },
    'Select publish date': { 'zh-CN': '选择发布日期', 'en-US': 'Select publish date' },
    'Select publish time': { 'zh-CN': '选择发布时间', 'en-US': 'Select publish time' },
    'Select publish window': { 'zh-CN': '选择发布时段', 'en-US': 'Select publish window' },
    'Select timezone': { 'zh-CN': '选择时区', 'en-US': 'Select timezone' },
    'Add a tag and press Enter': { 'zh-CN': '输入标签后回车', 'en-US': 'Add a tag and press Enter' },
    'Enter your password': { 'zh-CN': '请输入密码', 'en-US': 'Enter your password' },
    'Enter current password': { 'zh-CN': '请输入当前密码', 'en-US': 'Enter current password' },
    'Use 12 or more characters': { 'zh-CN': '至少 12 个字符', 'en-US': 'Use 12 or more characters' },
    '8+ characters': { 'zh-CN': '8 个字符以上', 'en-US': '8+ characters' },
    'Dataset import finished': { 'zh-CN': '数据集导入已完成', 'en-US': 'Dataset import finished' },
    '3 hours ago · Data operations': { 'zh-CN': '3 小时前 · 数据运营', 'en-US': '3 hours ago · Data operations' },
    'Access policy updated': { 'zh-CN': '权限策略已更新', 'en-US': 'Access policy updated' },
    '1 hour ago · Administration': { 'zh-CN': '1 小时前 · 管理', 'en-US': '1 hour ago · Administration' },
    'In review': { 'zh-CN': '审核中', 'en-US': 'In review' },
    'Joined': { 'zh-CN': '新成员', 'en-US': 'Joined' },

    // 第四批：增长大屏（dashboard-preview）
    'Growth cockpit': { 'zh-CN': '增长驾驶舱', 'en-US': 'Growth cockpit' },
    'Growth cockpit | 观澜台': { 'zh-CN': 'Growth cockpit | 观澜台', 'en-US': 'Growth cockpit | Guanlan' },
    'Workspace / Analytics': { 'zh-CN': '工作区 / 数据大屏', 'en-US': 'Workspace / Analytics' },
    '区域态势、用户增长与内容覆盖，一屏读完本周经营状态。': { 'zh-CN': '区域态势、用户增长与内容覆盖，一屏读完本周经营状态。', 'en-US': 'Regional activity, user growth, and content coverage — the whole week on one screen.' },
    'Live · 30s': { 'zh-CN': '实时 · 30 秒', 'en-US': 'Live · 30s' },
    'Export snapshot': { 'zh-CN': '导出快照', 'en-US': 'Export snapshot' },
    'Global reach': { 'zh-CN': '全球覆盖', 'en-US': 'Global reach' },
    'Share': { 'zh-CN': '占比', 'en-US': 'Share' },
    'of goal': { 'zh-CN': '目标达成', 'en-US': 'of goal' },
    'regions': { 'zh-CN': '个区域', 'en-US': 'regions' },
    'Coverage map': { 'zh-CN': '覆盖地图', 'en-US': 'Coverage map' },
    '4 regions': { 'zh-CN': '4 个区域', 'en-US': '4 regions' },
    '12 hubs': { 'zh-CN': '12 个枢纽', 'en-US': '12 hubs' },
    'All routes healthy': { 'zh-CN': '线路全部正常', 'en-US': 'All routes healthy' },
    'Top markets': { 'zh-CN': '主要市场', 'en-US': 'Top markets' },
    'Month over month': { 'zh-CN': '月度对比', 'en-US': 'Month over month' },
    'Monthly new users': { 'zh-CN': '月度新增用户', 'en-US': 'Monthly new users' },
    'New': { 'zh-CN': '新增', 'en-US': 'New' },
    'February': { 'zh-CN': '2 月', 'en-US': 'February' },
    'March': { 'zh-CN': '3 月', 'en-US': 'March' },
    'United States': { 'zh-CN': '美国', 'en-US': 'United States' },
    'China': { 'zh-CN': '中国', 'en-US': 'China' },
    'India': { 'zh-CN': '印度', 'en-US': 'India' },
    'France': { 'zh-CN': '法国', 'en-US': 'France' },
    'Spain': { 'zh-CN': '西班牙', 'en-US': 'Spain' },

    // 英文态：无障碍标签
    '观澜台首页': { 'zh-CN': '观澜台首页', 'en-US': 'Guanlan home' },
    '主导航': { 'zh-CN': '主导航', 'en-US': 'Primary navigation' },
    '退出': { 'zh-CN': '退出', 'en-US': 'Sign out' },
    '搜索': { 'zh-CN': '搜索', 'en-US': 'Search' },
    '更多操作': { 'zh-CN': '更多操作', 'en-US': 'More actions' },
    '通知': { 'zh-CN': '通知', 'en-US': 'Notifications' },
    '趋势折线': { 'zh-CN': '趋势折线', 'en-US': 'Trend line' },
    '负责人': { 'zh-CN': '负责人', 'en-US': 'Owner' },
    '个人设置': { 'zh-CN': '个人设置', 'en-US': 'Personal settings' },
    '配置分类': { 'zh-CN': '配置分类', 'en-US': 'Configuration categories' },
    '内容工作流': { 'zh-CN': '内容工作流', 'en-US': 'Content workflow' },
    '配置工作流': { 'zh-CN': '配置工作流', 'en-US': 'Administration workflow' },
    '工作流': { 'zh-CN': '工作流', 'en-US': 'Workflow' },
    '观澜台 Guanlan Console': { 'zh-CN': '观澜台 Guanlan Console', 'en-US': 'Guanlan Console' },
    '上一页': { 'zh-CN': '上一页', 'en-US': 'Previous page' },
    '下一页': { 'zh-CN': '下一页', 'en-US': 'Next page' },
    '选择全部内容': { 'zh-CN': '选择全部内容', 'en-US': 'Select all content' },
    '选择全部已删除内容': { 'zh-CN': '选择全部已删除内容', 'en-US': 'Select all deleted content' },
    '选择 Q3 Regional Growth Report': { 'zh-CN': '选择 Q3 Regional Growth Report', 'en-US': 'Select Q3 Regional Growth Report' },
    '选择 Atlas Analytics Suite': { 'zh-CN': '选择 Atlas Analytics Suite', 'en-US': 'Select Atlas Analytics Suite' },
    '选择 The New Operating Model': { 'zh-CN': '选择 The New Operating Model', 'en-US': 'Select The New Operating Model' },
    '选择 Signal Mapping API': { 'zh-CN': '选择 Signal Mapping API', 'en-US': 'Select Signal Mapping API' },
    '选择 Q2 Regional Review': { 'zh-CN': '选择 Q2 Regional Review', 'en-US': 'Select Q2 Regional Review' },
    '选择 Legacy product notes': { 'zh-CN': '选择 Legacy product notes', 'en-US': 'Select Legacy product notes' },
    '回收站内容': { 'zh-CN': '回收站内容', 'en-US': 'Recycle bin content' },

    // 英文态：页面标题
    'Editor | 观澜台': { 'zh-CN': 'Editor | 观澜台', 'en-US': 'Editor | Guanlan' },
    'Home | 观澜台': { 'zh-CN': 'Home | 观澜台', 'en-US': 'Home | Guanlan' },
    'Detail | 观澜台': { 'zh-CN': 'Detail | 观澜台', 'en-US': 'Detail | Guanlan' },
    'Content list | 观澜台': { 'zh-CN': 'Content list | 观澜台', 'en-US': 'Content list | Guanlan' },
    'Import & Export | 观澜台': { 'zh-CN': 'Import & Export | 观澜台', 'en-US': 'Import & Export | Guanlan' },
    'Login | 观澜台': { 'zh-CN': 'Login | 观澜台', 'en-US': 'Login | Guanlan' },
    'Sign up | 观澜台': { 'zh-CN': 'Sign up | 观澜台', 'en-US': 'Sign up | Guanlan' },
    'Media Library | 观澜台': { 'zh-CN': 'Media Library | 观澜台', 'en-US': 'Media Library | Guanlan' },
    'Model Designer | 观澜台': { 'zh-CN': 'Model Designer | 观澜台', 'en-US': 'Model Designer | Guanlan' },
    'Notifications | 观澜台': { 'zh-CN': 'Notifications | 观澜台', 'en-US': 'Notifications | Guanlan' },
    'Permissions | 观澜台': { 'zh-CN': 'Permissions | 观澜台', 'en-US': 'Permissions | Guanlan' },
    'Profile | 观澜台': { 'zh-CN': 'Profile | 观澜台', 'en-US': 'Profile | Guanlan' },
    'Recycle Bin | 观澜台': { 'zh-CN': 'Recycle Bin | 观澜台', 'en-US': 'Recycle Bin | Guanlan' },
    'Review Queue | 观澜台': { 'zh-CN': 'Review Queue | 观澜台', 'en-US': 'Review Queue | Guanlan' },
    'Settings | 观澜台': { 'zh-CN': 'Settings | 观澜台', 'en-US': 'Settings | Guanlan' },
    'Task Center | 观澜台': { 'zh-CN': 'Task Center | 观澜台', 'en-US': 'Task Center | Guanlan' },
    'Audit Log | 观澜台': { 'zh-CN': 'Audit Log | 观澜台', 'en-US': 'Audit Log | Guanlan' },
    '403 | 观澜台': { 'zh-CN': '403 | 观澜台', 'en-US': '403 | Guanlan' },
    '404 | 观澜台': { 'zh-CN': '404 | 观澜台', 'en-US': '404 | Guanlan' },
    '500 | 观澜台': { 'zh-CN': '500 | 观澜台', 'en-US': '500 | Guanlan' },

    // 英文态：状态页文案
    '你没有访问这个工作区资源的权限。请联系管理员，或返回自己的工作台。': { 'zh-CN': '你没有访问这个工作区资源的权限。请联系管理员，或返回自己的工作台。', 'en-US': 'You do not have access to this workspace resource. Contact an administrator or return to your own workspace.' },
    '这个页面可能已经移动、删除，或者链接本身不再有效。': { 'zh-CN': '这个页面可能已经移动、删除，或者链接本身不再有效。', 'en-US': 'This page may have moved, been deleted, or the link is no longer valid.' },
    '系统遇到一个临时问题。你的草稿已保留，可以稍后重试。': { 'zh-CN': '系统遇到一个临时问题。你的草稿已保留，可以稍后重试。', 'en-US': 'Something went wrong on our side. Your draft is saved, so please try again shortly.' },

    // 英文态：页面说明文字
    '这里是今天的业务总览，所有区域都在稳定运行。': { 'zh-CN': '这里是今天的业务总览，所有区域都在稳定运行。', 'en-US': 'Today’s business overview — every region is running steadily.' },
    '追踪内容、权限和数据任务的每一次关键变化。': { 'zh-CN': '追踪内容、权限和数据任务的每一次关键变化。', 'en-US': 'Track every key change across content, permissions, and data tasks.' },
    '保留最近 90 天的操作记录。': { 'zh-CN': '保留最近 90 天的操作记录。', 'en-US': 'Keeps the last 90 days of activity.' },
    '日志只允许管理员查看，删除操作会永久保留审计记录。': { 'zh-CN': '日志只允许管理员查看，删除操作会永久保留审计记录。', 'en-US': 'Only administrators can read the log, and deletions always leave an audit record.' },
    '用结构化字段快速完成内容创建，并在发布前确认预览。': { 'zh-CN': '用结构化字段快速完成内容创建，并在发布前确认预览。', 'en-US': 'Create content with structured fields and confirm the preview before publishing.' },
    '定义内容的身份、分类和发布语言。': { 'zh-CN': '定义内容的身份、分类和发布语言。', 'en-US': 'Define identity, category, and publishing language.' },
    '支持正文、摘要和封面信息。': { 'zh-CN': '支持正文、摘要和封面信息。', 'en-US': 'Covers body, summary, and cover media.' },
    '拖拽或选择本地文件，支持多图预览、删除、手动上传和 URL 资源。': { 'zh-CN': '拖拽或选择本地文件，支持多图预览、删除、手动上传和 URL 资源。', 'en-US': 'Drop or pick local files, preview and remove images, upload manually, or reference a URL.' },
    '帮助团队检索和分发内容。': { 'zh-CN': '帮助团队检索和分发内容。', 'en-US': 'Helps the team find and distribute content.' },
    '用字段映射和导出预设完成批量数据交换。': { 'zh-CN': '用字段映射和导出预设完成批量数据交换。', 'en-US': 'Bulk data exchange with field mapping and export presets.' },
    '支持 CSV、XLSX 和 JSON，导入前可预览并检查错误。': { 'zh-CN': '支持 CSV、XLSX 和 JSON，导入前可预览并检查错误。', 'en-US': 'Supports CSV, XLSX, and JSON — preview and validate before importing.' },
    '导出当前筛选结果，生成团队可复用的文件。': { 'zh-CN': '导出当前筛选结果，生成团队可复用的文件。', 'en-US': 'Export the current filter as a file the team can reuse.' },
    '管理已发布内容、产品资料和待审核条目。': { 'zh-CN': '管理已发布内容、产品资料和待审核条目。', 'en-US': 'Manage published content, product records, and items awaiting review.' },
    '继续管理内容、指标和团队协作。': { 'zh-CN': '继续管理内容、指标和团队协作。', 'en-US': 'Pick up content, metrics, and teamwork where you left off.' },
    '统一管理图片、视频和附件，并在内容表单中快速复用。': { 'zh-CN': '统一管理图片、视频和附件，并在内容表单中快速复用。', 'en-US': 'Manage images, video, and attachments in one place, then reuse them in content forms.' },
    '搜索、过滤、切换视图，并多选内容中需要的媒体资产。': { 'zh-CN': '搜索、过滤、切换视图，并多选内容中需要的媒体资产。', 'en-US': 'Search, filter, switch views, and multi-select the assets you need.' },
    '本月新增 42 个文件，空间状态良好。': { 'zh-CN': '本月新增 42 个文件，空间状态良好。', 'en-US': '42 files added this month; storage looks healthy.' },
    '编排 CMS 模型字段，控制字段顺序、类型、必填状态和默认值。': { 'zh-CN': '编排 CMS 模型字段，控制字段顺序、类型、必填状态和默认值。', 'en-US': 'Arrange CMS model fields and control their order, type, required state, and defaults.' },
    '拖动左侧握柄调整展示顺序，或使用上下移动按钮完成精确排序。': { 'zh-CN': '拖动左侧握柄调整展示顺序，或使用上下移动按钮完成精确排序。', 'en-US': 'Drag the handle to reorder, or use the move buttons for precise sorting.' },
    '字段配置会同步影响新增、编辑和列表页面的表单结构。': { 'zh-CN': '字段配置会同步影响新增、编辑和列表页面的表单结构。', 'en-US': 'Field settings also shape the create, edit, and list forms.' },
    '审核、导入、成员和系统状态都在这里汇总。': { 'zh-CN': '审核、导入、成员和系统状态都在这里汇总。', 'en-US': 'Reviews, imports, members, and system status all land here.' },
    '未读通知会以浅色背景突出显示。': { 'zh-CN': '未读通知会以浅色背景突出显示。', 'en-US': 'Unread notifications are highlighted.' },
    '需要你处理的事项': { 'zh-CN': '需要你处理的事项', 'en-US': 'Items waiting on you' },
    '为每个角色设置模块操作范围，再把角色分配给团队成员。': { 'zh-CN': '为每个角色设置模块操作范围，再把角色分配给团队成员。', 'en-US': 'Set module-level scope for each role, then assign roles to teammates.' },
    '当前角色：Admin。按行或按列快速设置整组权限。': { 'zh-CN': '当前角色：Admin。按行或按列快速设置整组权限。', 'en-US': 'Current role: Admin. Toggle a whole row or column at once.' },
    '切换角色后，为成员分配或移除当前角色。': { 'zh-CN': '切换角色后，为成员分配或移除当前角色。', 'en-US': 'After switching roles, add or remove members for the active role.' },
    '恢复误删内容，或在保留期结束后永久删除。': { 'zh-CN': '恢复误删内容，或在保留期结束后永久删除。', 'en-US': 'Restore deleted items, or let them expire once the retention window ends.' },
    '集中处理待发布内容，审批结果会回写到内容工作流。': { 'zh-CN': '集中处理待发布内容，审批结果会回写到内容工作流。', 'en-US': 'Work through items pending publish; decisions flow back into the content workflow.' },
    '逐条查看提交信息，并快速批准或驳回。': { 'zh-CN': '逐条查看提交信息，并快速批准或驳回。', 'en-US': 'Inspect each submission and approve or reject it quickly.' },
    '只有拥有 Publish 权限的成员才能完成最终批准，编辑权限不会自动获得发布权限。': { 'zh-CN': '只有拥有 Publish 权限的成员才能完成最终批准，编辑权限不会自动获得发布权限。', 'en-US': 'Only members with Publish permission can give final approval; edit access does not grant publishing.' },
    '管理工作区、成员权限和内容发布规则。': { 'zh-CN': '管理工作区、成员权限和内容发布规则。', 'en-US': 'Manage the workspace, member permissions, and publishing rules.' },
    '对外展示和团队内部使用的基础信息。': { 'zh-CN': '对外展示和团队内部使用的基础信息。', 'en-US': 'Basics used both publicly and inside the team.' },
    '决定内容什么时候可以被公开。': { 'zh-CN': '决定内容什么时候可以被公开。', 'en-US': 'Decides when content can go public.' },
    '所有新内容都需要一名管理员确认。': { 'zh-CN': '所有新内容都需要一名管理员确认。', 'en-US': 'Every new item needs an administrator to confirm it.' },
    '每 2 分钟自动保存正在编辑的草稿。': { 'zh-CN': '每 2 分钟自动保存正在编辑的草稿。', 'en-US': 'Autosaves drafts every 2 minutes.' },
    '让每个人都拥有刚刚好的工作权限。': { 'zh-CN': '让每个人都拥有刚刚好的工作权限。', 'en-US': 'Give everyone exactly the access they need.' },
    '控制哪些变化需要提醒团队。': { 'zh-CN': '控制哪些变化需要提醒团队。', 'en-US': 'Choose which changes should notify the team.' },
    '有人提交内容审核时通知我。': { 'zh-CN': '有人提交内容审核时通知我。', 'en-US': 'Notify me when someone submits content for review.' },
    '每周一上午收到业务摘要。': { 'zh-CN': '每周一上午收到业务摘要。', 'en-US': 'Send me a business digest on Monday mornings.' },
    '创建一个安静、清晰、可协作的业务空间。': { 'zh-CN': '创建一个安静、清晰、可协作的业务空间。', 'en-US': 'Create a calm, clear space for collaborative work.' },
    '集中处理导入、审核和团队协作中的待办事项。': { 'zh-CN': '集中处理导入、审核和团队协作中的待办事项。', 'en-US': 'Handle imports, reviews, and team follow-ups in one place.' },
    '完成任务后，相关状态会同步到工作区。': { 'zh-CN': '完成任务后，相关状态会同步到工作区。', 'en-US': 'Completed tasks sync their state back to the workspace.' },
    '浅色、轻玻璃、蓝紫主轴': { 'zh-CN': '浅色、轻玻璃、蓝紫主轴', 'en-US': 'Light surfaces, soft glass, blue-violet axis' },
    '适合作为经营看板、区域态势、增长分析和数据资产管理的统一视觉底盘。': { 'zh-CN': '适合作为经营看板、区域态势、增长分析和数据资产管理的统一视觉底盘。', 'en-US': 'A shared visual foundation for business dashboards, regional insight, growth analysis, and data asset management.' },
    '卡片浮层 + 图标导航 + 地图标记': { 'zh-CN': '卡片浮层 + 图标导航 + 地图标记', 'en-US': 'Floating cards + icon rail + map markers' },
    '基础组件用 JquanUI 原子类沉淀，复杂交互优先复用现有组件包。': { 'zh-CN': '基础组件用 JquanUI 原子类沉淀，复杂交互优先复用现有组件包。', 'en-US': 'Primitives are captured as JquanUI atoms; complex interactions reuse the existing component packages.' },
    '8px 网格，28px 面板圆角': { 'zh-CN': '8px 网格，28px 面板圆角', 'en-US': '8px grid, 28px panel radius' },
    '间距、圆角、阴影和语义色已经进入 token 与 shortcut，后续页面可直接继承。': { 'zh-CN': '间距、圆角、阴影和语义色已经进入 token 与 shortcut，后续页面可直接继承。', 'en-US': 'Spacing, radius, shadow, and semantic colors live in tokens and shortcuts, so later pages inherit them directly.' }
  });

  // 第五批：4.75 迁移后由「静态布局 + 业务接线」承担的治理页文案（审计、任务、审核、媒体、模型、权限）
  Object.assign(textMap, {
    'Published content': { 'zh-CN': '已发布内容', 'en-US': 'Published content' },
    'Changed status from Review to Published and synced the public content endpoint.': { 'zh-CN': '把状态从「审核中」改为「已发布」，并同步了公开内容接口。', 'en-US': 'Changed status from Review to Published and synced the public content endpoint.' },
    'Updated role policy': { 'zh-CN': '已更新角色策略', 'en-US': 'Updated role policy' },
    'Editor role': { 'zh-CN': '编辑者角色', 'en-US': 'Editor role' },
    'Granted edit access to the media library and removed delete access.': { 'zh-CN': '授予媒体库的编辑权限，并移除了删除权限。', 'en-US': 'Granted edit access to the media library and removed delete access.' },
    'Imported records': { 'zh-CN': '已导入记录', 'en-US': 'Imported records' },
    'products-september.csv': { 'zh-CN': 'products-september.csv', 'en-US': 'products-september.csv' },
    'Imported 128 records. 4 rows need manual review.': { 'zh-CN': '导入 128 条记录，其中 4 行需要人工复核。', 'en-US': 'Imported 128 records. 4 rows need manual review.' },
    'Changed model schema': { 'zh-CN': '已修改模型结构', 'en-US': 'Changed model schema' },
    'Added cover_image relation and made summary required.': { 'zh-CN': '新增 cover_image 关联字段，并把 summary 设为必填。', 'en-US': 'Added cover_image relation and made summary required.' },
    'Review 4 imported records': { 'zh-CN': '复核 4 条导入记录', 'en-US': 'Review 4 imported records' },
    'Data quality': { 'zh-CN': '数据质量', 'en-US': 'Data quality' },
    'Due today': { 'zh-CN': '今日到期', 'en-US': 'Due today' },
    'Tomorrow': { 'zh-CN': '明天', 'en-US': 'Tomorrow' },
    'Product': { 'zh-CN': '产品', 'en-US': 'Product' },
    'Announcement': { 'zh-CN': '公告', 'en-US': 'Announcement' },
    'Content': { 'zh-CN': '内容', 'en-US': 'Content' },
    'Workspace': { 'zh-CN': '工作区', 'en-US': 'Workspace' },
    '字段名': { 'zh-CN': '字段名', 'en-US': 'Field name' },
    'Model health': { 'zh-CN': '模型健康度', 'en-US': 'Model health' },
    'Ready to publish': { 'zh-CN': '可以发布', 'en-US': 'Ready to publish' },
    'Pending': { 'zh-CN': '待处理', 'en-US': 'Pending' },
    'Done': { 'zh-CN': '已完成', 'en-US': 'Done' },
    'Snoozed': { 'zh-CN': '已推迟', 'en-US': 'Snoozed' },
    'Snooze': { 'zh-CN': '推迟', 'en-US': 'Snooze' },
    'Resolve rows with missing category or owner before publishing.': { 'zh-CN': '发布前先处理缺少分类或负责人的行。', 'en-US': 'Resolve rows with missing category or owner before publishing.' },
    'Approve article cover': { 'zh-CN': '审核文章封面', 'en-US': 'Approve article cover' },
    'Confirm the final cover image for Q3 Regional Growth Report.': { 'zh-CN': '确认《第三季度区域增长报告》的最终封面图。', 'en-US': 'Confirm the final cover image for Q3 Regional Growth Report.' },
    'Invite regional editor': { 'zh-CN': '邀请区域编辑', 'en-US': 'Invite regional editor' },
    'Complete the invitation for the APAC editorial team.': { 'zh-CN': '完成亚太编辑团队的邀请流程。', 'en-US': 'Complete the invitation for the APAC editorial team.' },
    'Approved': { 'zh-CN': '已通过', 'en-US': 'Approved' },
    'Rejected': { 'zh-CN': '已驳回', 'en-US': 'Rejected' },
    'Approve': { 'zh-CN': '通过', 'en-US': 'Approve' },
    'Reject': { 'zh-CN': '驳回', 'en-US': 'Reject' },
    'September workspace update': { 'zh-CN': '九月工作区更新', 'en-US': 'September workspace update' },
    '新增区域增长报告，包含封面、摘要和 4 个正文段落。': { 'zh-CN': '新增区域增长报告，包含封面、摘要和 4 个正文段落。', 'en-US': 'New regional growth report with a cover, a summary, and four body paragraphs.' },
    '产品资料已更新，等待运营团队确认定价和公开范围。': { 'zh-CN': '产品资料已更新，等待运营团队确认定价和公开范围。', 'en-US': 'Product data updated; the operations team still needs to confirm pricing and visibility.' },
    '团队公告准备发布到全部区域工作区。': { 'zh-CN': '团队公告准备发布到全部区域工作区。', 'en-US': 'A team announcement is ready to publish to every regional workspace.' },
    '全部': { 'zh-CN': '全部', 'en-US': 'All' },
    '图片': { 'zh-CN': '图片', 'en-US': 'Image' },
    '视频': { 'zh-CN': '视频', 'en-US': 'Video' },
    '文件': { 'zh-CN': '文件', 'en-US': 'File' },
    '网格': { 'zh-CN': '网格', 'en-US': 'Grid' },
    '列表': { 'zh-CN': '列表', 'en-US': 'List' },
    '素材类型': { 'zh-CN': '素材类型', 'en-US': 'Asset type' },
    '视图方式': { 'zh-CN': '视图方式', 'en-US': 'Layout' },
    '搜索媒体名称或说明': { 'zh-CN': '搜索媒体名称或说明', 'en-US': 'Search media name or description' },
    '搜索媒体': { 'zh-CN': '搜索媒体', 'en-US': 'Search media' },
    'Regional map': { 'zh-CN': '区域地图', 'en-US': 'Regional map' },
    'Operations desk': { 'zh-CN': '运营工作台', 'en-US': 'Operations desk' },
    'Brand guidelines.pdf': { 'zh-CN': '品牌规范.pdf', 'en-US': 'Brand guidelines.pdf' },
    '图片 · 234 KB · 封面素材': { 'zh-CN': '图片 · 234 KB · 封面素材', 'en-US': 'Image · 234 KB · Campaign cover' },
    '图片 · 176 KB · 编辑素材': { 'zh-CN': '图片 · 176 KB · 编辑素材', 'en-US': 'Image · 176 KB · Editorial asset' },
    '文件 · 1.3 MB · 参考文件': { 'zh-CN': '文件 · 1.3 MB · 参考文件', 'en-US': 'File · 1.3 MB · Reference file' },
    '已选择': { 'zh-CN': '已选择', 'en-US': 'Selected' },
    'Regional map · 图片': { 'zh-CN': 'Regional map · 图片', 'en-US': 'Regional map · Image' },
    '运营工作台 · 图片': { 'zh-CN': '运营工作台 · 图片', 'en-US': 'Operations desk · Image' },
    'Brand guidelines.pdf · 文件': { 'zh-CN': 'Brand guidelines.pdf · 文件', 'en-US': 'Brand guidelines.pdf · File' },
    '选中的素材会随内容表单一起提交，也可以在内容编辑器中直接替换。': { 'zh-CN': '选中的素材会随内容表单一起提交，也可以在内容编辑器中直接替换。', 'en-US': 'Selected assets travel with the content form and can be swapped inside the editor.' },
    '共 4 个字段 · 拖动或使用按钮调整顺序': { 'zh-CN': '共 4 个字段 · 拖动或使用按钮调整顺序', 'en-US': '4 fields · drag or use the buttons to reorder' },
    '添加字段': { 'zh-CN': '添加字段', 'en-US': 'Add field' },
    '必填': { 'zh-CN': '必填', 'en-US': 'Required' },
    '可选': { 'zh-CN': '可选', 'en-US': 'Optional' },
    '字段类型': { 'zh-CN': '字段类型', 'en-US': 'Field type' },
    '文本': { 'zh-CN': '文本', 'en-US': 'Text' },
    '长文本': { 'zh-CN': '长文本', 'en-US': 'Long text' },
    '关联': { 'zh-CN': '关联', 'en-US': 'Relation' },
    '日期': { 'zh-CN': '日期', 'en-US': 'Date' },
    '字段名': { 'zh-CN': '字段名', 'en-US': 'Field name' },
    '默认值': { 'zh-CN': '默认值', 'en-US': 'Default value' },
    '留空则不预设': { 'zh-CN': '留空则不预设', 'en-US': 'Leave empty for no default' },
    '上移字段': { 'zh-CN': '上移字段', 'en-US': 'Move field up' },
    '下移字段': { 'zh-CN': '下移字段', 'en-US': 'Move field down' },
    '删除字段': { 'zh-CN': '删除字段', 'en-US': 'Delete field' },
    '全选': { 'zh-CN': '全选', 'en-US': 'Select all' },
    '当前角色：Admin': { 'zh-CN': '当前角色：Admin', 'en-US': 'Current role: Admin' },
    '模块': { 'zh-CN': '模块', 'en-US': 'Module' },
    '查看': { 'zh-CN': '查看', 'en-US': 'View' },
    '创建': { 'zh-CN': '创建', 'en-US': 'Create' },
    '提交载荷是按行到权限键的布尔矩阵，可直接映射到接口的角色策略。': { 'zh-CN': '提交载荷是按行到权限键的布尔矩阵，可直接映射到接口的角色策略。', 'en-US': 'The payload is a row-to-permission boolean matrix that maps straight onto role policies.' },
    '已分配': { 'zh-CN': '已分配', 'en-US': 'Assigned' },
    '未分配': { 'zh-CN': '未分配', 'en-US': 'Unassigned' },
    '移除': { 'zh-CN': '移除', 'en-US': 'Remove' },
    '分配': { 'zh-CN': '分配', 'en-US': 'Assign' },
    'Analytics': { 'zh-CN': '数据分析', 'en-US': 'Analytics' },
    '角色权限矩阵': { 'zh-CN': '角色权限矩阵', 'en-US': 'Role permission matrix' }
  });

  // 第六批：平台类页面（数据源 / API 密钥 / 系统健康）与侧栏导航
  Object.assign(textMap, {
    'Platform': { 'zh-CN': '平台', 'en-US': 'Platform' },
    'Data sources': { 'zh-CN': '数据源', 'en-US': 'Data sources' },
    'API keys': { 'zh-CN': 'API 密钥', 'en-US': 'API keys' },
    'System health': { 'zh-CN': '系统健康', 'en-US': 'System health' },
    'Data Sources | 观澜台': { 'zh-CN': '数据源 · 观澜台', 'en-US': 'Data Sources · Guanlan Console' },
    'API Keys | 观澜台': { 'zh-CN': 'API 密钥 · 观澜台', 'en-US': 'API Keys · Guanlan Console' },
    'System Health | 观澜台': { 'zh-CN': '系统健康 · 观澜台', 'en-US': 'System Health · Guanlan Console' },
    'Platform / Data': { 'zh-CN': '平台 / 数据', 'en-US': 'Platform / Data' },
    'Platform / Integration': { 'zh-CN': '平台 / 集成', 'en-US': 'Platform / Integration' },
    'Platform / Operations': { 'zh-CN': '平台 / 运维', 'en-US': 'Platform / Operations' },
    '连接业务库、分析副本与第三方接口，统一管控同步节奏和失败重试。': { 'zh-CN': '连接业务库、分析副本与第三方接口，统一管控同步节奏和失败重试。', 'en-US': 'Connect business databases, analytics replicas and third-party endpoints under one sync rhythm and retry policy.' },
    '为集成方签发最小权限令牌，登记回调地址并追踪调用用量。': { 'zh-CN': '为集成方签发最小权限令牌，登记回调地址并追踪调用用量。', 'en-US': 'Issue least-privilege tokens for integrators, register callback endpoints and track call volume.' },
    '服务可用性、接口延迟与队列积压的实时视图，异常自动汇总为事故单。': { 'zh-CN': '服务可用性、接口延迟与队列积压的实时视图，异常自动汇总为事故单。', 'en-US': 'A live view of availability, latency and queue backlog; anomalies roll up into incidents.' },
    'New source': { 'zh-CN': '新建数据源', 'en-US': 'New source' },
    'Create key': { 'zh-CN': '新建密钥', 'en-US': 'Create key' },
    'Rotate': { 'zh-CN': '轮换', 'en-US': 'Rotate' },
    'Export report': { 'zh-CN': '导出报告', 'en-US': 'Export report' },
    'Connected sources': { 'zh-CN': '已连接数据源', 'en-US': 'Connected sources' },
    '4 sources': { 'zh-CN': '4 个数据源', 'en-US': '4 sources' },
    '3 healthy': { 'zh-CN': '3 个正常', 'en-US': '3 healthy' },
    '1 delayed': { 'zh-CN': '1 个延迟', 'en-US': '1 delayed' },
    '3 keys': { 'zh-CN': '3 个密钥', 'en-US': '3 keys' },
    '1 expiring in 6 days': { 'zh-CN': '1 个 6 天后到期', 'en-US': '1 expiring in 6 days' },
    'Source': { 'zh-CN': '数据源', 'en-US': 'Source' },
    'Cadence': { 'zh-CN': '同步节奏', 'en-US': 'Cadence' },
    'Last sync': { 'zh-CN': '最近同步', 'en-US': 'Last sync' },
    'Content primary': { 'zh-CN': '内容主库', 'en-US': 'Content primary' },
    'Analytics replica': { 'zh-CN': '分析副本', 'en-US': 'Analytics replica' },
    'Lead capture': { 'zh-CN': '客户线索', 'en-US': 'Lead capture' },
    'Media archive': { 'zh-CN': '素材归档', 'en-US': 'Media archive' },
    'read-only': { 'zh-CN': '只读', 'en-US': 'read-only' },
    'cold storage': { 'zh-CN': '冷存储', 'en-US': 'cold storage' },
    '1 endpoint': { 'zh-CN': '1 个端点', 'en-US': '1 endpoint' },
    'PostgreSQL 16': { 'zh-CN': 'PostgreSQL 16', 'en-US': 'PostgreSQL 16' },
    'MySQL 8': { 'zh-CN': 'MySQL 8', 'en-US': 'MySQL 8' },
    'REST webhook': { 'zh-CN': 'REST webhook', 'en-US': 'REST webhook' },
    'S3 compatible': { 'zh-CN': 'S3 兼容存储', 'en-US': 'S3 compatible' },
    'Healthy': { 'zh-CN': '正常', 'en-US': 'Healthy' },
    'Delayed': { 'zh-CN': '延迟', 'en-US': 'Delayed' },
    'Every 15 min': { 'zh-CN': '每 15 分钟', 'en-US': 'Every 15 min' },
    'Hourly': { 'zh-CN': '每小时', 'en-US': 'Hourly' },
    'Real time': { 'zh-CN': '实时', 'en-US': 'Real time' },
    'Daily 02:00': { 'zh-CN': '每日 02:00', 'en-US': 'Daily 02:00' },
    'Today\'s syncs': { 'zh-CN': '今日同步', 'en-US': 'Today\'s syncs' },
    '6.4% vs yesterday': { 'zh-CN': '较昨日 6.4%', 'en-US': '6.4% vs yesterday' },
    '21.8% vs last month': { 'zh-CN': '较上月 21.8%', 'en-US': '21.8% vs last month' },
    'Retry queue': { 'zh-CN': '重试队列', 'en-US': 'Retry queue' },
    '3 fails': { 'zh-CN': '3 次失败', 'en-US': '3 fails' },
    '1 fail': { 'zh-CN': '1 次失败', 'en-US': '1 fail' },
    'Next retry in 10 min': { 'zh-CN': '10 分钟后重试', 'en-US': 'Next retry in 10 min' },
    'Backoff until 14:20': { 'zh-CN': '退避至 14:20', 'en-US': 'Backoff until 14:20' },
    'Credentials': { 'zh-CN': '连接凭证', 'en-US': 'Credentials' },
    '数据源列表': { 'zh-CN': '数据源列表', 'en-US': 'Data source list' },
    '延迟的数据源不会阻塞内容发布，仅影响素材冷备进度。': { 'zh-CN': '延迟的数据源不会阻塞内容发布，仅影响素材冷备进度。', 'en-US': 'A delayed source never blocks publishing; it only slows the cold backup of media.' },
    '连接串保存在密钥服务中，页面只显示掩码，回收站保留 30 天历史。': { 'zh-CN': '连接串保存在密钥服务中，页面只显示掩码，回收站保留 30 天历史。', 'en-US': 'Connection strings live in the secret store; this page only shows masked values and keeps 30 days of history.' },
    'Active keys': { 'zh-CN': '生效中的密钥', 'en-US': 'Active keys' },
    'Scopes': { 'zh-CN': '权限范围', 'en-US': 'Scopes' },
    'Last used': { 'zh-CN': '最近使用', 'en-US': 'Last used' },
    'Website front end': { 'zh-CN': '官网前端', 'en-US': 'Website front end' },
    'CRM sync job': { 'zh-CN': 'CRM 同步任务', 'en-US': 'CRM sync job' },
    'Partner sandbox': { 'zh-CN': '合作方沙箱', 'en-US': 'Partner sandbox' },
    'read': { 'zh-CN': '读取', 'en-US': 'read' },
    'write': { 'zh-CN': '写入', 'en-US': 'write' },
    'Active': { 'zh-CN': '生效中', 'en-US': 'Active' },
    'Expiring': { 'zh-CN': '即将到期', 'en-US': 'Expiring' },
    'Calls this month': { 'zh-CN': '本月调用', 'en-US': 'Calls this month' },
    'Signing': { 'zh-CN': '回调签名', 'en-US': 'Signing' },
    'Name': { 'zh-CN': '名称', 'en-US': 'Name' },
    'Created': { 'zh-CN': '创建时间', 'en-US': 'Created' },
    'State': { 'zh-CN': '状态', 'en-US': 'State' },
    'media': { 'zh-CN': '素材', 'en-US': 'media' },
    'webhook': { 'zh-CN': '回调', 'en-US': 'webhook' },
    'Webhooks': { 'zh-CN': '回调地址', 'en-US': 'Webhooks' },
    'Syncs today': { 'zh-CN': '今日同步', 'en-US': 'Syncs today' },
    'Success rate': { 'zh-CN': '同步成功率', 'en-US': 'Success rate' },
    'Last 7 days': { 'zh-CN': '近 7 天', 'en-US': 'Last 7 days' },
    'Avg run': { 'zh-CN': '平均耗时', 'en-US': 'Avg run' },
    'Across 4 sources': { 'zh-CN': '4 个数据源平均', 'en-US': 'Across 4 sources' },
    'Pending retries': { 'zh-CN': '待重试', 'en-US': 'Pending retries' },
    'Auto-clears in 10 min': { 'zh-CN': '10 分钟内自动清空', 'en-US': 'Auto-clears in 10 min' },
    'Read calls': { 'zh-CN': '读取调用', 'en-US': 'Read calls' },
    'Write calls': { 'zh-CN': '写入调用', 'en-US': 'Write calls' },
    'Webhook calls': { 'zh-CN': '回调调用', 'en-US': 'Webhook calls' },
    '76% of traffic': { 'zh-CN': '占流量 76%', 'en-US': '76% of traffic' },
    '23% of traffic': { 'zh-CN': '占流量 23%', 'en-US': '23% of traffic' },
    '1% of traffic': { 'zh-CN': '占流量 1%', 'en-US': '1% of traffic' },
    '左右滑动可查看完整表格': { 'zh-CN': '左右滑动可查看完整表格', 'en-US': 'Swipe sideways for the full table' },
    'API 密钥列表': { 'zh-CN': 'API 密钥列表', 'en-US': 'API key list' },
    '密钥仅在创建时完整显示一次。轮换后旧密钥保留 24 小时以便平滑切换，随后自动失效。': { 'zh-CN': '密钥仅在创建时完整显示一次。轮换后旧密钥保留 24 小时以便平滑切换，随后自动失效。', 'en-US': 'A key is shown in full only once at creation. After rotation the old key stays valid for 24 hours to allow a clean switch, then expires.' },
    '回调使用 HMAC-SHA256 签名，时间戳容差 5 分钟，重放窗口内重复签名会被拒绝。': { 'zh-CN': '回调使用 HMAC-SHA256 签名，时间戳容差 5 分钟，重放窗口内重复签名会被拒绝。', 'en-US': 'Callbacks are signed with HMAC-SHA256; timestamps tolerate 5 minutes and replayed signatures are rejected.' },
    'Uptime 30d': { 'zh-CN': '30 天可用性', 'en-US': 'Uptime 30d' },
    'Within SLO': { 'zh-CN': '符合 SLO', 'en-US': 'Within SLO' },
    'p95 latency': { 'zh-CN': 'p95 延迟', 'en-US': 'p95 latency' },
    '12% faster': { 'zh-CN': '快了 12%', 'en-US': '12% faster' },
    'Queue backlog': { 'zh-CN': '队列积压', 'en-US': 'Queue backlog' },
    'Clears in ~4 min': { 'zh-CN': '约 4 分钟清空', 'en-US': 'Clears in ~4 min' },
    'Error rate': { 'zh-CN': '错误率', 'en-US': 'Error rate' },
    '142 of 318k requests': { 'zh-CN': '318k 次请求中的 142 次', 'en-US': '142 of 318k requests' },
    'Services': { 'zh-CN': '服务状态', 'en-US': 'Services' },
    '6 services': { 'zh-CN': '6 个服务', 'en-US': '6 services' },
    'all responding': { 'zh-CN': '全部响应正常', 'en-US': 'all responding' },
    'API gateway': { 'zh-CN': '接口网关', 'en-US': 'API gateway' },
    'Content service': { 'zh-CN': '内容服务', 'en-US': 'Content service' },
    'Media pipeline': { 'zh-CN': '素材流水线', 'en-US': 'Media pipeline' },
    'Search indexer': { 'zh-CN': '搜索索引', 'en-US': 'Search indexer' },
    'Scheduler': { 'zh-CN': '调度器', 'en-US': 'Scheduler' },
    'Webhook dispatcher': { 'zh-CN': '回调分发器', 'en-US': 'Webhook dispatcher' },
    'Incidents': { 'zh-CN': '事故记录', 'en-US': 'Incidents' },
    'Search reindex lag': { 'zh-CN': '搜索重建索引滞后', 'en-US': 'Search reindex lag' },
    'Media worker restart': { 'zh-CN': '素材工作进程重启', 'en-US': 'Media worker restart' },
    'Investigating': { 'zh-CN': '排查中', 'en-US': 'Investigating' },
    'Resolved': { 'zh-CN': '已恢复', 'en-US': 'Resolved' },
    'degraded relevance': { 'zh-CN': '检索相关性下降', 'en-US': 'degraded relevance' },
    '6 min downtime': { 'zh-CN': '中断 6 分钟', 'en-US': '6 min downtime' },
    'Next window': { 'zh-CN': '下次维护', 'en-US': 'Next window' },
    'Deploys today': { 'zh-CN': '今日发布', 'en-US': 'Deploys today' },
    'All rolled out cleanly': { 'zh-CN': '全部平滑上线', 'en-US': 'All rolled out cleanly' },
    '周五 02:00–02:30 维护窗口，期间仅只读可用，排期任务会自动顺延。': { 'zh-CN': '周五 02:00–02:30 维护窗口，期间仅只读可用，排期任务会自动顺延。', 'en-US': 'Friday 02:00–02:30 maintenance window: read-only access, scheduled jobs roll to the next slot.' }
  });
  // 第七批：成员 / 安全 / 分类标签 / SEO / 账单 / 集成，以及侧栏 People 组
  Object.assign(textMap, {
    'People': { 'zh-CN': '成员与安全', 'en-US': 'People' },
    '成员与安全': { 'zh-CN': '成员与安全', 'en-US': 'People & security' },
    'Members': { 'zh-CN': '团队成员', 'en-US': 'Members' },
    'Taxonomy': { 'zh-CN': '分类与标签', 'en-US': 'Taxonomy' },
    'SEO & redirects': { 'zh-CN': 'SEO 与重定向', 'en-US': 'SEO & redirects' },
    'Billing': { 'zh-CN': '账单', 'en-US': 'Billing' },
    'Integrations': { 'zh-CN': '应用集成', 'en-US': 'Integrations' },
    'Members | 观澜台': { 'zh-CN': '团队成员 · 观澜台', 'en-US': 'Members · Guanlan Console' },
    'Security | 观澜台': { 'zh-CN': '安全策略 · 观澜台', 'en-US': 'Security · Guanlan Console' },
    'Taxonomy | 观澜台': { 'zh-CN': '分类与标签 · 观澜台', 'en-US': 'Taxonomy · Guanlan Console' },
    'SEO | 观澜台': { 'zh-CN': 'SEO 与重定向 · 观澜台', 'en-US': 'SEO & redirects · Guanlan Console' },
    'Billing | 观澜台': { 'zh-CN': '账单 · 观澜台', 'en-US': 'Billing · Guanlan Console' },
    'Integrations | 观澜台': { 'zh-CN': '应用集成 · 观澜台', 'en-US': 'Integrations · Guanlan Console' },
    'Workspace / People': { 'zh-CN': '工作区 / 成员', 'en-US': 'Workspace / People' },
    'Workspace / Security': { 'zh-CN': '工作区 / 安全', 'en-US': 'Workspace / Security' },
    'Workspace / Billing': { 'zh-CN': '工作区 / 账单', 'en-US': 'Workspace / Billing' },
    'Content / Taxonomy': { 'zh-CN': '内容 / 分类', 'en-US': 'Content / Taxonomy' },
    'Content / SEO': { 'zh-CN': '内容 / SEO', 'en-US': 'Content / SEO' },
    'Platform / Integrations': { 'zh-CN': '平台 / 集成应用', 'en-US': 'Platform / Integrations' },
    '维护成员角色、邀请状态与最近活跃，席位变更即时生效。': { 'zh-CN': '维护成员角色、邀请状态与最近活跃，席位变更即时生效。', 'en-US': 'Keep roles, invitations and recent activity in one place; seat changes apply instantly.' },
    '登录策略、多因素认证与会话管控，策略变更留痕可回溯。': { 'zh-CN': '登录策略、多因素认证与会话管控，策略变更留痕可回溯。', 'en-US': 'Sign-in policy, MFA and session control, with every policy change recorded.' },
    '组织分类树与标签，让归档、检索和导航保持一致。': { 'zh-CN': '组织分类树与标签，让归档、检索和导航保持一致。', 'en-US': 'Organize categories and tags so filing, search and navigation stay consistent.' },
    '站点级标题模板、301 规则与索引状态，一页收口。': { 'zh-CN': '站点级标题模板、301 规则与索引状态，一页收口。', 'en-US': 'Title templates, 301 rules and index status on a single page.' },
    '套餐、用量与发票记录，费用变化一眼看完。': { 'zh-CN': '套餐、用量与发票记录，费用变化一眼看完。', 'en-US': 'Plan, usage and invoices, with cost changes visible at a glance.' },
    '连接搜索、分析与协作工具，按最小权限授权并可随时撤销。': { 'zh-CN': '连接搜索、分析与协作工具，按最小权限授权并可随时撤销。', 'en-US': 'Connect search, analytics and collaboration tools with least-privilege scopes you can revoke.' },
    'Invite member': { 'zh-CN': '邀请成员', 'en-US': 'Invite member' },
    'Team members': { 'zh-CN': '团队成员', 'en-US': 'Team members' },
    '12 members': { 'zh-CN': '12 名成员', 'en-US': '12 members' },
    '2 invites pending': { 'zh-CN': '2 个邀请待接受', 'en-US': '2 invites pending' },
    'Export list': { 'zh-CN': '导出名单', 'en-US': 'Export list' },
    'Member': { 'zh-CN': '成员', 'en-US': 'Member' },
    'Last active': { 'zh-CN': '最近活跃', 'en-US': 'Last active' },
    'Just now': { 'zh-CN': '刚刚', 'en-US': 'Just now' },
    'Viewer': { 'zh-CN': '只读', 'en-US': 'Viewer' },
    'Reviewer': { 'zh-CN': '审核', 'en-US': 'Reviewer' },
    'Editor': { 'zh-CN': '编辑', 'en-US': 'Editor' },
    'Invited': { 'zh-CN': '已邀请', 'en-US': 'Invited' },
    'Never signed in': { 'zh-CN': '尚未登录', 'en-US': 'Never signed in' },
    'Active seats': { 'zh-CN': '已用席位', 'en-US': 'Active seats' },
    'of 12': { 'zh-CN': '/ 共 12', 'en-US': 'of 12' },
    'Plan limit 20': { 'zh-CN': '套餐上限 20', 'en-US': 'Plan limit 20' },
    'Pending invites': { 'zh-CN': '待接受邀请', 'en-US': 'Pending invites' },
    'Expire in 5 days': { 'zh-CN': '5 天后过期', 'en-US': 'Expire in 5 days' },
    'Admins': { 'zh-CN': '管理员', 'en-US': 'Admins' },
    'MFA required': { 'zh-CN': '强制多因素', 'en-US': 'MFA required' },
    'Team size': { 'zh-CN': '团队规模', 'en-US': 'Team size' },
    '10 active': { 'zh-CN': '10 个在用', 'en-US': '10 active' },
    '2 invited': { 'zh-CN': '2 个待接受', 'en-US': '2 invited' },
    'sent 2 days ago': { 'zh-CN': '2 天前发出', 'en-US': 'sent 2 days ago' },
    'sent yesterday': { 'zh-CN': '昨天发出', 'en-US': 'sent yesterday' },
    'Role split': { 'zh-CN': '角色分布', 'en-US': 'Role split' },
    '成员列表': { 'zh-CN': '成员列表', 'en-US': 'Member list' },
    'Save policy': { 'zh-CN': '保存策略', 'en-US': 'Save policy' },
    'Sign-in policy': { 'zh-CN': '登录策略', 'en-US': 'Sign-in policy' },
    'Applies to every workspace member': { 'zh-CN': '对工作区全部成员生效', 'en-US': 'Applies to every workspace member' },
    'MFA for admins': { 'zh-CN': '管理员强制多因素认证', 'en-US': 'MFA for admins' },
    'Admin seats must confirm a second factor at every new device.': { 'zh-CN': '管理员在新设备登录时需完成二次验证。', 'en-US': 'Admin seats must confirm a second factor at every new device.' },
    'SAML single sign-on': { 'zh-CN': 'SAML 单点登录', 'en-US': 'SAML single sign-on' },
    'Route sign-in through the company identity provider.': { 'zh-CN': '登录统一走公司身份提供方。', 'en-US': 'Route sign-in through the company identity provider.' },
    'Session timeout': { 'zh-CN': '会话超时', 'en-US': 'Session timeout' },
    'Idle sessions sign out after 8 hours.': { 'zh-CN': '闲置会话 8 小时后自动退出。', 'en-US': 'Idle sessions sign out after 8 hours.' },
    '8 hours': { 'zh-CN': '8 小时', 'en-US': '8 hours' },
    'IP allowlist': { 'zh-CN': 'IP 白名单', 'en-US': 'IP allowlist' },
    'Restrict the console to office and VPN ranges.': { 'zh-CN': '限制只允许办公网与 VPN 网段访问。', 'en-US': 'Restrict the console to office and VPN ranges.' },
    'Recent sessions': { 'zh-CN': '最近会话', 'en-US': 'Recent sessions' },
    '3 devices': { 'zh-CN': '3 台设备', 'en-US': '3 devices' },
    '1 signed out': { 'zh-CN': '1 台已退出', 'en-US': '1 signed out' },
    'Device': { 'zh-CN': '设备', 'en-US': 'Device' },
    'Location': { 'zh-CN': '位置', 'en-US': 'Location' },
    'Started': { 'zh-CN': '开始时间', 'en-US': 'Started' },
    'Signed out': { 'zh-CN': '已退出', 'en-US': 'Signed out' },
    'Revoke': { 'zh-CN': '强制下线', 'en-US': 'Revoke' },
    'Security score': { 'zh-CN': '安全评分', 'en-US': 'Security score' },
    '2 checks pending': { 'zh-CN': '2 项待处理', 'en-US': '2 checks pending' },
    'Identity provider': { 'zh-CN': '身份提供方', 'en-US': 'Identity provider' },
    'Last sync 6 minutes ago': { 'zh-CN': '最近同步 6 分钟前', 'en-US': 'Last sync 6 minutes ago' },
    'To review': { 'zh-CN': '待处理', 'en-US': 'To review' },
    'IP allowlist is off': { 'zh-CN': 'IP 白名单未开启', 'en-US': 'IP allowlist is off' },
    '2 members without MFA': { 'zh-CN': '2 名成员未启用多因素', 'en-US': '2 members without MFA' },
    '最近会话': { 'zh-CN': '最近会话', 'en-US': 'Recent sessions' },
    'New category': { 'zh-CN': '新建分类', 'en-US': 'New category' },
    'Category tree': { 'zh-CN': '分类树', 'en-US': 'Category tree' },
    '3 levels': { 'zh-CN': '3 级', 'en-US': '3 levels' },
    '14 categories': { 'zh-CN': '14 个分类', 'en-US': '14 categories' },
    'Research': { 'zh-CN': '研究', 'en-US': 'Research' },
    'Regional growth': { 'zh-CN': '区域增长', 'en-US': 'Regional growth' },
    'Market notes': { 'zh-CN': '市场笔记', 'en-US': 'Market notes' },
    'Company': { 'zh-CN': '公司', 'en-US': 'Company' },
    'Product': { 'zh-CN': '产品', 'en-US': 'Product' },
    '12 tags': { 'zh-CN': '12 个标签', 'en-US': '12 tags' },
    '2 unused': { 'zh-CN': '2 个未使用', 'en-US': '2 unused' },
    'Tag': { 'zh-CN': '标签', 'en-US': 'Tag' },
    'Unused': { 'zh-CN': '未使用', 'en-US': 'Unused' },
    '1 week ago': { 'zh-CN': '1 周前', 'en-US': '1 week ago' },
    '2 weeks ago': { 'zh-CN': '2 周前', 'en-US': '2 weeks ago' },
    'Updated': { 'zh-CN': '更新时间', 'en-US': 'Updated' },
    'Tagged content': { 'zh-CN': '已打标签内容', 'en-US': 'Tagged content' },
    'Across 12 tags': { 'zh-CN': '分布在 12 个标签', 'en-US': 'Across 12 tags' },
    'Top tags': { 'zh-CN': '热门标签', 'en-US': 'Top tags' },
    'Cleanup': { 'zh-CN': '清理建议', 'en-US': 'Cleanup' },
    '删除分类时内容会移动到「未分类」，不会丢失。': { 'zh-CN': '删除分类时内容会移动到「未分类」，不会丢失。', 'en-US': 'Deleting a category moves its content to Uncategorized instead of losing it.' },
    '标签列表': { 'zh-CN': '标签列表', 'en-US': 'Tag list' },
    '发票列表': { 'zh-CN': '发票列表', 'en-US': 'Invoice list' },
    '2 个标签已无内容引用，可批量合并或删除。': { 'zh-CN': '2 个标签已无内容引用，可批量合并或删除。', 'en-US': 'Two tags are no longer referenced and can be merged or deleted in bulk.' },
    'Save changes': { 'zh-CN': '保存修改', 'en-US': 'Save changes' },
    'Title templates': { 'zh-CN': '标题模板', 'en-US': 'Title templates' },
    'Used when a page has no custom title': { 'zh-CN': '页面未单独设置标题时使用', 'en-US': 'Used when a page has no custom title' },
    'Article': { 'zh-CN': '文章', 'en-US': 'Article' },
    'Listing': { 'zh-CN': '列表', 'en-US': 'Listing' },
    '{title} — Guanlan Console': { 'zh-CN': '{title} — 观澜台', 'en-US': '{title} — Guanlan Console' },
    '{name} | {category} — Guanlan': { 'zh-CN': '{name} | {category} — 观澜台', 'en-US': '{name} | {category} — Guanlan' },
    '{category} articles': { 'zh-CN': '{category} 文章', 'en-US': '{category} articles' },
    '42 chars': { 'zh-CN': '42 字符', 'en-US': '42 chars' },
    '38 chars': { 'zh-CN': '38 字符', 'en-US': '38 chars' },
    '44 chars': { 'zh-CN': '44 字符', 'en-US': '44 chars' },
    'Redirects': { 'zh-CN': '重定向', 'en-US': 'Redirects' },
    '3 rules': { 'zh-CN': '3 条规则', 'en-US': '3 rules' },
    '1 temporary': { 'zh-CN': '1 条临时', 'en-US': '1 temporary' },
    'From': { 'zh-CN': '来源', 'en-US': 'From' },
    'To': { 'zh-CN': '目标', 'en-US': 'To' },
    'Hits': { 'zh-CN': '命中', 'en-US': 'Hits' },
    'Indexed pages': { 'zh-CN': '已索引页面', 'en-US': 'Indexed pages' },
    '12 new this week': { 'zh-CN': '本周新增 12', 'en-US': '12 new this week' },
    'Sitemap': { 'zh-CN': '站点地图', 'en-US': 'Sitemap' },
    'Last generated 6 hours ago': { 'zh-CN': '6 小时前生成', 'en-US': 'Last generated 6 hours ago' },
    '248 URLs': { 'zh-CN': '248 个链接', 'en-US': '248 URLs' },
    'no errors': { 'zh-CN': '无错误', 'en-US': 'no errors' },
    'Robots': { 'zh-CN': 'robots 规则', 'en-US': 'Robots' },
    'User-agent: *': { 'zh-CN': 'User-agent: *', 'en-US': 'User-agent: *' },
    'Allow: /': { 'zh-CN': 'Allow: /', 'en-US': 'Allow: /' },
    'Disallow: /admin': { 'zh-CN': 'Disallow: /admin', 'en-US': 'Disallow: /admin' },
    '建议控制在 60 字符以内，超出后搜索结果里会被截断。': { 'zh-CN': '建议控制在 60 字符以内，超出后搜索结果里会被截断。', 'en-US': 'Keep titles under 60 characters; longer ones get truncated in search results.' },
    '重定向列表': { 'zh-CN': '重定向列表', 'en-US': 'Redirect list' },
    'Manage plan': { 'zh-CN': '管理套餐', 'en-US': 'Manage plan' },
    'Current plan': { 'zh-CN': '当前套餐', 'en-US': 'Current plan' },
    'Scale': { 'zh-CN': 'Scale 版', 'en-US': 'Scale' },
    'Annual': { 'zh-CN': '按年付费', 'en-US': 'Annual' },
    'renews 2027-01-05': { 'zh-CN': '2027-01-05 续费', 'en-US': 'renews 2027-01-05' },
    'Seats': { 'zh-CN': '席位', 'en-US': 'Seats' },
    'of 20': { 'zh-CN': '/ 共 20', 'en-US': 'of 20' },
    '60% used': { 'zh-CN': '已用 60%', 'en-US': '60% used' },
    'Media storage': { 'zh-CN': '素材存储', 'en-US': 'Media storage' },
    'of 10 GB': { 'zh-CN': '/ 共 10 GB', 'en-US': 'of 10 GB' },
    'Cold backup excluded': { 'zh-CN': '不含冷备', 'en-US': 'Cold backup excluded' },
    'Next invoice': { 'zh-CN': '下期账单', 'en-US': 'Next invoice' },
    'Due in 11 days': { 'zh-CN': '11 天后到期', 'en-US': 'Due in 11 days' },
    'Usage this cycle': { 'zh-CN': '本期用量', 'en-US': 'Usage this cycle' },
    'Reset in 11 days': { 'zh-CN': '11 天后重置', 'en-US': 'Reset in 11 days' },
    'API calls': { 'zh-CN': 'API 调用', 'en-US': 'API calls' },
    'Invoices': { 'zh-CN': '发票', 'en-US': 'Invoices' },
    '3 paid': { 'zh-CN': '3 张已付', 'en-US': '3 paid' },
    '1 open': { 'zh-CN': '1 张待付', 'en-US': '1 open' },
    'Invoice': { 'zh-CN': '发票号', 'en-US': 'Invoice' },
    'Issued': { 'zh-CN': '开具日期', 'en-US': 'Issued' },
    'Amount': { 'zh-CN': '金额', 'en-US': 'Amount' },
    'Open': { 'zh-CN': '待支付', 'en-US': 'Open' },
    'Paid': { 'zh-CN': '已支付', 'en-US': 'Paid' },
    'Payment method': { 'zh-CN': '支付方式', 'en-US': 'Payment method' },
    'Expires 09 / 2028': { 'zh-CN': '有效期 09 / 2028', 'en-US': 'Expires 09 / 2028' },
    'Update card': { 'zh-CN': '更新卡片', 'en-US': 'Update card' },
    'Plan change': { 'zh-CN': '套餐变更', 'en-US': 'Plan change' },
    '升级即刻生效并按天折算，降级在续费日生效。': { 'zh-CN': '升级即刻生效并按天折算，降级在续费日生效。', 'en-US': 'Upgrades apply immediately with proration; downgrades start on the renewal date.' },
    'Saved this year': { 'zh-CN': '本年节省', 'en-US': 'Saved this year' },
    'Annual billing': { 'zh-CN': '按年付费', 'en-US': 'Annual billing' },
    'App docs': { 'zh-CN': '接入文档', 'en-US': 'App docs' },
    'Connected': { 'zh-CN': '已连接', 'en-US': 'Connected' },
    'Available': { 'zh-CN': '可接入', 'en-US': 'Available' },
    'Configure': { 'zh-CN': '配置', 'en-US': 'Configure' },
    'Connect': { 'zh-CN': '接入', 'en-US': 'Connect' },
    'Algolia search': { 'zh-CN': 'Algolia 搜索', 'en-US': 'Algolia search' },
    'Plausible analytics': { 'zh-CN': 'Plausible 分析', 'en-US': 'Plausible analytics' },
    'Slack alerts': { 'zh-CN': 'Slack 告警', 'en-US': 'Slack alerts' },
    'Cloudflare CDN': { 'zh-CN': 'Cloudflare CDN', 'en-US': 'Cloudflare CDN' },
    'DeepL translate': { 'zh-CN': 'DeepL 翻译', 'en-US': 'DeepL translate' },
    'Snowflake export': { 'zh-CN': 'Snowflake 导出', 'en-US': 'Snowflake export' },
    'Permission scopes': { 'zh-CN': '权限范围', 'en-US': 'Permission scopes' },
    'Every app requests the minimum it needs': { 'zh-CN': '每个应用只申请必需权限', 'en-US': 'Every app requests the minimum it needs' },
    'Read content': { 'zh-CN': '读取内容', 'en-US': 'Read content' },
    'Write content': { 'zh-CN': '写入内容', 'en-US': 'Write content' },
    'Read analytics': { 'zh-CN': '读取分析', 'en-US': 'Read analytics' },
    '3 apps': { 'zh-CN': '3 个应用', 'en-US': '3 apps' },
    '1 app': { 'zh-CN': '1 个应用', 'en-US': '1 app' },
    '2 apps': { 'zh-CN': '2 个应用', 'en-US': '2 apps' },
    'Installed apps': { 'zh-CN': '已安装应用', 'en-US': 'Installed apps' },
    'of 6 available': { 'zh-CN': '/ 共 6 个可接入', 'en-US': 'of 6 available' },
    'Review': { 'zh-CN': '待复核', 'en-US': 'Review' },
    '同步内容到站点搜索索引，支持多语言与同义词。': { 'zh-CN': '同步内容到站点搜索索引，支持多语言与同义词。', 'en-US': 'Sync content into the site search index, with multilingual and synonym support.' },
    '页面访问与转化事件回流到增长驾驶舱。': { 'zh-CN': '页面访问与转化事件回流到增长驾驶舱。', 'en-US': 'Page views and conversion events flow back into the growth cockpit.' },
    '审核、发布与事故通知推送到运营频道。': { 'zh-CN': '审核、发布与事故通知推送到运营频道。', 'en-US': 'Review, publish and incident notices land in the operations channel.' },
    '边缘缓存与图片压缩，发布时自动清理缓存。': { 'zh-CN': '边缘缓存与图片压缩，发布时自动清理缓存。', 'en-US': 'Edge caching and image compression, with cache purges on publish.' },
    '双语站点按段落预翻译，人工确认后写入。': { 'zh-CN': '双语站点按段落预翻译，人工确认后写入。', 'en-US': 'Pre-translate bilingual pages paragraph by paragraph, then confirm before writing.' },
    '每日增量导出内容与访问指标到数仓。': { 'zh-CN': '每日增量导出内容与访问指标到数仓。', 'en-US': 'Export content and traffic metrics to the warehouse as a daily increment.' },
    'Algolia 令牌将在 14 天后到期，需在应用内重新授权。': { 'zh-CN': 'Algolia 令牌将在 14 天后到期，需在应用内重新授权。', 'en-US': 'The Algolia token expires in 14 days; reauthorize inside the app.' }
  });
  Object.assign(textMap, {
    '在用': { 'zh-CN': '在用', 'en-US': 'in use' },
    '待接受': { 'zh-CN': '待接受', 'en-US': 'pending' },
    '2 天前发出': { 'zh-CN': '2 天前发出', 'en-US': 'sent 2 days ago' },
    '昨天发出': { 'zh-CN': '昨天发出', 'en-US': 'sent yesterday' },
    '3 台设备': { 'zh-CN': '3 台设备', 'en-US': '3 devices' },
    '1 台已退出': { 'zh-CN': '1 台已退出', 'en-US': '1 signed out' },
    '8 项': { 'zh-CN': '8 项', 'en-US': '8 items' },
    '5 项': { 'zh-CN': '5 项', 'en-US': '5 items' },
    '3 项': { 'zh-CN': '3 项', 'en-US': '3 items' },
    '6 项': { 'zh-CN': '6 项', 'en-US': '6 items' },
    '4 项': { 'zh-CN': '4 项', 'en-US': '4 items' },
    '12 个标签': { 'zh-CN': '12 个标签', 'en-US': '12 tags' },
    '2 个未使用': { 'zh-CN': '2 个未使用', 'en-US': '2 unused' },
    '3 条规则': { 'zh-CN': '3 条规则', 'en-US': '3 rules' },
    '1 条临时': { 'zh-CN': '1 条临时', 'en-US': '1 temporary' },
    '248 个 URL': { 'zh-CN': '248 个 URL', 'en-US': '248 URLs' },
    '无错误': { 'zh-CN': '无错误', 'en-US': 'no errors' },
    '按年付费': { 'zh-CN': '按年付费', 'en-US': 'Annual billing' },
    '续费 2027-01-05': { 'zh-CN': '续费 2027-01-05', 'en-US': 'renews 2027-01-05' },
    '3 张已付': { 'zh-CN': '3 张已付', 'en-US': '3 paid' },
    '1 张待付': { 'zh-CN': '1 张待付', 'en-US': '1 open' },
    '{category} 文章 — 观澜台': { 'zh-CN': '{category} 文章 — 观澜台', 'en-US': '{category} articles — Guanlan Console' },
    '下一档': { 'zh-CN': '下一档', 'en-US': 'Next tier' },
    '对比套餐': { 'zh-CN': '对比套餐', 'en-US': 'Compare plans' },
    'Enterprise': { 'zh-CN': 'Enterprise', 'en-US': 'Enterprise' },
    '共 6 个可接入': { 'zh-CN': '共 6 个可接入', 'en-US': '6 available' },
    'Admin': { 'zh-CN': '管理员', 'en-US': 'Admin' },
    '按年付费，含专属成功经理与单点登录。': { 'zh-CN': '按年付费，含专属成功经理与单点登录。', 'en-US': 'Annual billing with a dedicated success manager and SSO.' }
  });
  Object.assign(textMap, {
    '2 个邀请已过期': { 'zh-CN': '2 个邀请已过期', 'en-US': '2 invites expired' },
    '发送超过 7 天未接受的邀请会自动失效，席位已释放，可重新发送。': { 'zh-CN': '发送超过 7 天未接受的邀请会自动失效，席位已释放，可重新发送。', 'en-US': 'Invites older than 7 days expire automatically, release the seat, and can be resent.' },
    '重新发送': { 'zh-CN': '重新发送', 'en-US': 'Resend' },
    '1 个管理员会话已被临时锁定': { 'zh-CN': '1 个管理员会话已被临时锁定', 'en-US': '1 admin session is temporarily locked' },
    '检测到来自陌生设备（Frankfurt）的登录尝试，已按策略阻断并要求二次验证。': { 'zh-CN': '检测到来自陌生设备（Frankfurt）的登录尝试，已按策略阻断并要求二次验证。', 'en-US': 'A sign-in from an unfamiliar device (Frankfurt) was blocked by policy; a second factor is required.' },
    '查看会话': { 'zh-CN': '查看会话', 'en-US': 'View sessions' },
    '3 篇内容引用的分类已被删除': { 'zh-CN': '3 篇内容引用的分类已被删除', 'en-US': '3 items reference a deleted category' },
    '这些内容暂归入「未分类」，重新归类后会自动回到原标签页。': { 'zh-CN': '这些内容暂归入「未分类」，重新归类后会自动回到原标签页。', 'en-US': 'They fall back to Uncategorized and return once re-filed.' },
    '去归类': { 'zh-CN': '去归类', 'en-US': 'Re-file' },
    '上次 sitemap 生成失败': { 'zh-CN': '上次 sitemap 生成失败', 'en-US': 'Last sitemap build failed' },
    '上游返回 504 超时，检索器仍在自动重试（第 2 次）。': { 'zh-CN': '上游返回 504 超时，检索器仍在自动重试（第 2 次）。', 'en-US': 'Upstream timed out (504); the crawler is retrying (attempt 2).' },
    '重新生成': { 'zh-CN': '重新生成', 'en-US': 'Rebuild' },
    '本期发票缺少纳税人识别号': { 'zh-CN': '本期发票缺少纳税人识别号', 'en-US': 'This invoice is missing the tax ID' },
    '补全后可在 24 小时内重开发票，已开具的发票不受影响。': { 'zh-CN': '补全后可在 24 小时内重开发票，已开具的发票不受影响。', 'en-US': 'Add it to reissue within 24 hours; issued invoices are unaffected.' },
    '补全信息': { 'zh-CN': '补全信息', 'en-US': 'Add details' },
    'Slack 告警连续 3 次投递失败': { 'zh-CN': 'Slack 告警连续 3 次投递失败', 'en-US': 'Slack alerts failed 3 times in a row' },
    'Webhook 返回 403，令牌可能已被工作区管理员撤销。': { 'zh-CN': 'Webhook 返回 403，令牌可能已被工作区管理员撤销。', 'en-US': 'The webhook returned 403; the token may have been revoked by a workspace admin.' },
    '排查': { 'zh-CN': '排查', 'en-US': 'Investigate' }
  });
  Object.assign(textMap, {
    'Workspace / States': { 'zh-CN': '工作区 / 状态', 'en-US': 'Workspace / States' },
    '状态与空态': { 'zh-CN': '状态与空态', 'en-US': 'States & empty states' },
    '状态 | 观澜台': { 'zh-CN': '状态 | 观澜台', 'en-US': 'States | Guanlan Console' },
    'States | 观澜台': { 'zh-CN': 'States | 观澜台', 'en-US': 'States | Guanlan Console' },
    '状态规范': { 'zh-CN': '状态规范', 'en-US': 'State guide' },
    '空列表、无结果、加载、权限与故障的统一样式，避免每个页面各写一套。': { 'zh-CN': '空列表、无结果、加载、权限与故障的统一样式，避免每个页面各写一套。', 'en-US': 'One set of styles for empty, no-result, loading, permission and failure states, so pages stop inventing their own.' },
    'Empty table': { 'zh-CN': '空表格', 'en-US': 'Empty table' },
    '列表没有数据时保留表头，并给出下一步动作': { 'zh-CN': '列表没有数据时保留表头，并给出下一步动作', 'en-US': 'Keep the header when there is no data, and offer the next action' },
    '空表格示例': { 'zh-CN': '空表格示例', 'en-US': 'Empty table example' },
    'No content yet': { 'zh-CN': '还没有内容', 'en-US': 'No content yet' },
    '这个工作区还没有任何内容，新建第一篇后会出现在这里。': { 'zh-CN': '这个工作区还没有任何内容，新建第一篇后会出现在这里。', 'en-US': 'This workspace has no content yet; your first article will show up here.' },
    'No search results': { 'zh-CN': '没有搜索结果', 'en-US': 'No search results' },
    '保留筛选条件，让用户知道为什么是空的': { 'zh-CN': '保留筛选条件，让用户知道为什么是空的', 'en-US': 'Keep the filters visible so users know why the list is empty' },
    '2 filters': { 'zh-CN': '2 个筛选', 'en-US': '2 filters' },
    'No matches for「growth」': { 'zh-CN': '「growth」没有匹配结果', 'en-US': 'No matches for "growth"' },
    '试试更短的关键词，或清空类型筛选。': { 'zh-CN': '试试更短的关键词，或清空类型筛选。', 'en-US': 'Try a shorter keyword, or clear the type filter.' },
    'Clear filters': { 'zh-CN': '清空筛选', 'en-US': 'Clear filters' },
    'Loading skeleton': { 'zh-CN': '加载骨架', 'en-US': 'Loading skeleton' },
    '首屏只放骨架，不用转圈，避免布局跳动': { 'zh-CN': '首屏只放骨架，不用转圈，避免布局跳动', 'en-US': 'Skeletons on first paint instead of spinners, so the layout never jumps' },
    'Permission denied': { 'zh-CN': '权限不足', 'en-US': 'Permission denied' },
    '你的角色是审核者，只能查看与审核；修改模型需要管理员权限。': { 'zh-CN': '你的角色是审核者，只能查看与审核；修改模型需要管理员权限。', 'en-US': 'You are a reviewer, so you can view and approve; editing models requires admin rights.' },
    'Request access': { 'zh-CN': '申请权限', 'en-US': 'Request access' },
    'Sync failed': { 'zh-CN': '同步失败', 'en-US': 'Sync failed' },
    '上次同步在 09:12 中断，已重试 2 次，最近一次错误为上游连接超时。': { 'zh-CN': '上次同步在 09:12 中断，已重试 2 次，最近一次错误为上游连接超时。', 'en-US': 'The last sync stopped at 09:12; two retries so far, latest error is an upstream timeout.' },
    'Retry sync': { 'zh-CN': '重试同步', 'en-US': 'Retry sync' },
    'Read-only mode': { 'zh-CN': '只读模式', 'en-US': 'Read-only mode' },
    '套餐到期或账单未结清时工作区转为只读，浏览与导出不受影响。': { 'zh-CN': '套餐到期或账单未结清时工作区转为只读，浏览与导出不受影响。', 'en-US': 'When the plan lapses or a bill is unpaid the workspace turns read-only; browsing and exports keep working.' }
  });

  Object.assign(textMap, {
    'Categories': { 'zh-CN': '栏目', 'en-US': 'Categories' },
    'Forms': { 'zh-CN': '表单', 'en-US': 'Forms' },
    'Inquiries': { 'zh-CN': '询盘', 'en-US': 'Inquiries' },
    'Structured form': { 'zh-CN': '结构化表单', 'en-US': 'Structured form' },
    'Templates': { 'zh-CN': '模板', 'en-US': 'Templates' },
    'Categories | 观澜台': { 'zh-CN': '栏目 | 观澜台', 'en-US': 'Categories | 观澜台' },
    'Edit article | 观澜台': { 'zh-CN': '编辑文章 | 观澜台', 'en-US': 'Edit article | 观澜台' },
    'Forms | 观澜台': { 'zh-CN': '表单 | 观澜台', 'en-US': 'Forms | 观澜台' },
    'Inquiries | 观澜台': { 'zh-CN': '询盘 | 观澜台', 'en-US': 'Inquiries | 观澜台' },
    'Templates | 观澜台': { 'zh-CN': '模板 | 观澜台', 'en-US': 'Templates | 观澜台' },
    'Edit category': { 'zh-CN': '编辑栏目', 'en-US': 'Edit category' },
    'Content / Categories': { 'zh-CN': '内容 / 栏目', 'en-US': 'Content / Categories' },
    'Categories & columns': { 'zh-CN': '栏目与分类', 'en-US': 'Categories & columns' },
    'Columns decide the list template, paging and URL shape; content is filed first, tagged second.': { 'zh-CN': '栏目决定列表模板、分页与 URL 结构，内容按栏目归档后再挂标签。', 'en-US': 'Columns decide the list template, paging and URL shape; content is filed first, tagged second.' },
    'Reindex': { 'zh-CN': '重建索引', 'en-US': 'Reindex' },
    'Column tree': { 'zh-CN': '栏目树', 'en-US': 'Column tree' },
    'Drag to change order and nesting; changes apply immediately.': { 'zh-CN': '拖动可调整排序与层级，改动即时生效。', 'en-US': 'Drag to change order and nesting; changes apply immediately.' },
    'Insights': { 'zh-CN': '洞察', 'en-US': 'Insights' },
    '/insights · 12 articles': { 'zh-CN': '/insights · 12 篇', 'en-US': '/insights · 12 articles' },
    'Editing': { 'zh-CN': '编辑中', 'en-US': 'Editing' },
    'Reports': { 'zh-CN': '报告', 'en-US': 'Reports' },
    '/insights/reports · 7 articles': { 'zh-CN': '/insights/reports · 7 篇', 'en-US': '/insights/reports · 7 articles' },
    'Briefings': { 'zh-CN': '简报', 'en-US': 'Briefings' },
    '/insights/briefings · 5 articles': { 'zh-CN': '/insights/briefings · 5 篇', 'en-US': '/insights/briefings · 5 articles' },
    '3 sub': { 'zh-CN': '3 个子栏目', 'en-US': '3 sub' },
    '2 sub': { 'zh-CN': '2 个子栏目', 'en-US': '2 sub' },
    'Support': { 'zh-CN': '支持', 'en-US': 'Support' },
    'Orphans': { 'zh-CN': '孤立内容', 'en-US': 'Orphans' },
    'Content that still points to a deleted column needs a new home.': { 'zh-CN': '栏目被删除后仍被引用的内容，需要重新归档。', 'en-US': 'Content that still points to a deleted column needs a new home.' },
    '3 articles point to a deleted column': { 'zh-CN': '3 篇文章指向已删除的栏目', 'en-US': '3 articles point to a deleted column' },
    'Originally filed under Legacy product notes.': { 'zh-CN': '原归档于「历史产品说明」。', 'en-US': 'Originally filed under Legacy product notes.' },
    'Reassign': { 'zh-CN': '重新归档', 'en-US': 'Reassign' },
    'Slug': { 'zh-CN': '链接别名', 'en-US': 'Slug' },
    'Parent column': { 'zh-CN': '上级栏目', 'en-US': 'Parent column' },
    'Top level': { 'zh-CN': '顶级栏目', 'en-US': 'Top level' },
    'List template': { 'zh-CN': '列表模板', 'en-US': 'List template' },
    'Select template': { 'zh-CN': '选择模板', 'en-US': 'Select template' },
    'Per page': { 'zh-CN': '每页条数', 'en-US': 'Per page' },
    'Order': { 'zh-CN': '排序', 'en-US': 'Order' },
    'Show in navigation': { 'zh-CN': '显示在导航', 'en-US': 'Show in navigation' },
    'Also listed in the site navigation': { 'zh-CN': '同时出现在站点主导航', 'en-US': 'Also listed in the site navigation' },
    'Column stats': { 'zh-CN': '栏目统计', 'en-US': 'Column stats' },
    'Sub columns': { 'zh-CN': '子栏目', 'en-US': 'Sub columns' },
    'Drafts inside': { 'zh-CN': '其中草稿', 'en-US': 'Drafts inside' },
    'Last update': { 'zh-CN': '最近更新', 'en-US': 'Last update' },
    'Search categories': { 'zh-CN': '搜索栏目', 'en-US': 'Search categories' },
    'More': { 'zh-CN': '更多', 'en-US': 'More' },
    'Content / Editor': { 'zh-CN': '内容 / 编辑器', 'en-US': 'Content / Editor' },
    'Block-based editing; confirm status, categories and snippet on the right.': { 'zh-CN': '块式正文编辑，右侧确认状态、栏目与搜索摘要。', 'en-US': 'Block-based editing; confirm status, categories and snippet on the right.' },
    'Back to list': { 'zh-CN': '返回列表', 'en-US': 'Back to list' },
    'Preview': { 'zh-CN': '预览', 'en-US': 'Preview' },
    'words': { 'zh-CN': '字', 'en-US': 'words' },
    'Three forces carried this quarter: seat expansion in North America, ramp-up of new APAC sites, and a shorter delivery cycle. All numbers are as of September 30.': { 'zh-CN': '本季度增长来自三处：北美存量扩席、亚太新站点爬坡，以及交付周期整体压缩。数据截至 9 月 30 日。', 'en-US': 'Three forces carried this quarter: seat expansion in North America, ramp-up of new APAC sites, and a shorter delivery cycle. All numbers are as of September 30.' },
    '1 · North America holds the base': { 'zh-CN': '1 · 北美稳住基本盘', 'en-US': '1 · North America holds the base' },
    'North America carries 62% of active seats, with 18% expansion and 94% renewal. Average seats per new account moved from 12 to 17, mostly manufacturing clients digitizing their lines.': { 'zh-CN': '北美承载 62% 的活跃席位，扩席率 18%，续约率 94%。新签客户平均席位从 12 提升到 17，多来自制造业客户的产线数字化项目。', 'en-US': 'North America carries 62% of active seats, with 18% expansion and 94% renewal. Average seats per new account moved from 12 to 17, mostly manufacturing clients digitizing their lines.' },
    '84 expanding accounts, +27% year over year': { 'zh-CN': '扩席客户 84 家，同比 +27%', 'en-US': '84 expanding accounts, +27% year over year' },
    '21-day average delivery, five days faster than last quarter': { 'zh-CN': '平均交付 21 天，比上季度快 5 天', 'en-US': '21-day average delivery, five days faster than last quarter' },
    '91% first-contact resolution on support tickets': { 'zh-CN': '支持工单一次解决率 91%', 'en-US': '91% first-contact resolution on support tickets' },
    '2 · APAC is the growth engine': { 'zh-CN': '2 · 亚太是增长引擎', 'en-US': '2 · APAC is the growth engine' },
    'APAC added users 46% faster, and Shanghai plus Singapore absorbed 71% of new logos. The regional team reused the rollout template across a fourth industry and cut rework on first delivery to 6%.': { 'zh-CN': '亚太新增用户增速 46%，上海与新加坡承接了 71% 的新签。区域团队把实施模板复用到第 4 个行业，首次交付返工率降到 6%。', 'en-US': 'APAC added users 46% faster, and Shanghai plus Singapore absorbed 71% of new logos. The regional team reused the rollout template across a fourth industry and cut rework on first delivery to 6%.' },
    'Takeaway: go deeper in the base, faster in the new. Next quarter we ship the APAC rollout template back to mid-market accounts in North America.': { 'zh-CN': '结论：存量做深、增量做快。下一季度把亚太的实施模板反向输出到北美中型客户。', 'en-US': 'Takeaway: go deeper in the base, faster in the new. Next quarter we ship the APAC rollout template back to mid-market accounts in North America.' },
    '4 min read': { 'zh-CN': '4 分钟读完', 'en-US': '4 min read' },
    'Autosaved 1 min ago': { 'zh-CN': '1 分钟前自动保存', 'en-US': 'Autosaved 1 min ago' },
    'Revision history': { 'zh-CN': '修订记录', 'en-US': 'Revision history' },
    'Every save creates a version you can compare and restore.': { 'zh-CN': '每次保存生成一个版本，可对比、可回滚。', 'en-US': 'Every save creates a version you can compare and restore.' },
    'Mina Chen edited body and summary': { 'zh-CN': 'Mina Chen 修改了正文与摘要', 'en-US': 'Mina Chen edited body and summary' },
    'v14 · Today, 09:41': { 'zh-CN': 'v14 · 今天 09:41', 'en-US': 'v14 · Today, 09:41' },
    'Alex Wu changed categories': { 'zh-CN': 'Alex Wu 调整了栏目', 'en-US': 'Alex Wu changed categories' },
    'v13 · Yesterday, 18:02': { 'zh-CN': 'v13 · 昨天 18:02', 'en-US': 'v13 · Yesterday, 18:02' },
    'Draft created from template': { 'zh-CN': '从模板创建草稿', 'en-US': 'Draft created from template' },
    'v1 · Sep 12, 2026': { 'zh-CN': 'v1 · 2026-09-12', 'en-US': 'v1 · Sep 12, 2026' },
    'Publishing needs reviewer approval; saving a draft leaves the live version untouched.': { 'zh-CN': '发布需要审核者批准；保存草稿不影响线上版本。', 'en-US': 'Publishing needs reviewer approval; saving a draft leaves the live version untouched.' },
    'Regional': { 'zh-CN': '区域', 'en-US': 'Regional' },
    'Add': { 'zh-CN': '添加', 'en-US': 'Add' },
    'Cover': { 'zh-CN': '封面', 'en-US': 'Cover' },
    'Replace': { 'zh-CN': '更换', 'en-US': 'Replace' },
    'Remove cover': { 'zh-CN': '移除封面', 'en-US': 'Remove cover' },
    'Search snippet': { 'zh-CN': '搜索摘要', 'en-US': 'Search snippet' },
    'SEO title': { 'zh-CN': 'SEO 标题', 'en-US': 'SEO title' },
    'Recommended under 60 characters': { 'zh-CN': '建议不超过 60 个字符', 'en-US': 'Recommended under 60 characters' },
    'Meta description': { 'zh-CN': '描述标签', 'en-US': 'Meta description' },
    'Quarterly review of regional growth, active seats and delivery cycle, with North America and APAC side by side.': { 'zh-CN': '区域增长、活跃席位与交付周期的季度复盘，含北美与亚太对照。', 'en-US': 'Quarterly review of regional growth, active seats and delivery cycle, with North America and APAC side by side.' },
    'Recommended under 160 characters': { 'zh-CN': '建议不超过 160 个字符', 'en-US': 'Recommended under 160 characters' },
    'Text style': { 'zh-CN': '文字样式', 'en-US': 'Text style' },
    'Bold': { 'zh-CN': '加粗', 'en-US': 'Bold' },
    'Italic': { 'zh-CN': '斜体', 'en-US': 'Italic' },
    'Underline': { 'zh-CN': '下划线', 'en-US': 'Underline' },
    'Strikethrough': { 'zh-CN': '删除线', 'en-US': 'Strikethrough' },
    'Paragraph style': { 'zh-CN': '段落样式', 'en-US': 'Paragraph style' },
    'Heading 2': { 'zh-CN': '二级标题', 'en-US': 'Heading 2' },
    'Heading 3': { 'zh-CN': '三级标题', 'en-US': 'Heading 3' },
    'Quote': { 'zh-CN': '引用', 'en-US': 'Quote' },
    'Lists': { 'zh-CN': '列表', 'en-US': 'Lists' },
    'Bulleted list': { 'zh-CN': '无序列表', 'en-US': 'Bulleted list' },
    'Numbered list': { 'zh-CN': '有序列表', 'en-US': 'Numbered list' },
    'Insert link': { 'zh-CN': '插入链接', 'en-US': 'Insert link' },
    'Divider': { 'zh-CN': '分割线', 'en-US': 'Divider' },
    'History': { 'zh-CN': '历史', 'en-US': 'History' },
    'Undo': { 'zh-CN': '撤销', 'en-US': 'Undo' },
    'Redo': { 'zh-CN': '重做', 'en-US': 'Redo' },
    'Content / Forms': { 'zh-CN': '内容 / 表单', 'en-US': 'Content / Forms' },
    'Forms & field design': { 'zh-CN': '表单与字段设计', 'en-US': 'Forms & field design' },
    'Assemble forms from fields; submissions land in the inquiry inbox with a source tag.': { 'zh-CN': '用字段拼装表单，提交自动进入询盘收件箱并按来源打标。', 'en-US': 'Assemble forms from fields; submissions land in the inquiry inbox with a source tag.' },
    'Embed code': { 'zh-CN': '嵌入代码', 'en-US': 'Embed code' },
    'New form': { 'zh-CN': '新建表单', 'en-US': 'New form' },
    'Each form maps to one inbox label, and submissions can be assigned to an owner.': { 'zh-CN': '每个表单对应一个收件箱标签，提交可分配到负责人。', 'en-US': 'Each form maps to one inbox label, and submissions can be assigned to an owner.' },
    'Product inquiry': { 'zh-CN': '产品询价', 'en-US': 'Product inquiry' },
    'Live': { 'zh-CN': '已上线', 'en-US': 'Live' },
    '6 fields · 42 submissions this month · avg 38 min first reply': { 'zh-CN': '6 个字段 · 本月 42 条提交 · 首次回复均 38 分钟', 'en-US': '6 fields · 42 submissions this month · avg 38 min first reply' },
    'Region': { 'zh-CN': '区域', 'en-US': 'Region' },
    'Message': { 'zh-CN': '留言', 'en-US': 'Message' },
    'Contact us': { 'zh-CN': '联系我们', 'en-US': 'Contact us' },
    '5 fields · 128 submissions this month': { 'zh-CN': '5 个字段 · 本月 128 条提交', 'en-US': '5 fields · 128 submissions this month' },
    'Warranty claim': { 'zh-CN': '售后保修', 'en-US': 'Warranty claim' },
    '11 fields · 17 submissions this month · needs serial number validation': { 'zh-CN': '11 个字段 · 本月 17 条提交 · 需校验序列号', 'en-US': '11 fields · 17 submissions this month · needs serial number validation' },
    'Fields': { 'zh-CN': '字段', 'en-US': 'Fields' },
    'Drag to reorder; the field type drives validation and the stored shape.': { 'zh-CN': '拖动调整顺序，字段类型决定校验与入库结构。', 'en-US': 'Drag to reorder; the field type drives validation and the stored shape.' },
    'Required, 2-40 characters': { 'zh-CN': '必填，2-40 个字符', 'en-US': 'Required, 2-40 characters' },
    'Validated against disposable domains': { 'zh-CN': '校验一次性邮箱域名', 'en-US': 'Validated against disposable domains' },
    'Optional, helps routing to sales': { 'zh-CN': '选填，便于分派给销售', 'en-US': 'Optional, helps routing to sales' },
    'Integer between 1 and 5,000': { 'zh-CN': '1 至 5,000 的整数', 'en-US': 'Integer between 1 and 5,000' },
    'Number': { 'zh-CN': '数字', 'en-US': 'Number' },
    'APAC / EMEA / Americas': { 'zh-CN': '亚太 / 欧洲中东非 / 美洲', 'en-US': 'APAC / EMEA / Americas' },
    'Select': { 'zh-CN': '下拉选择', 'en-US': 'Select' },
    'Max 1,200 characters': { 'zh-CN': '最多 1,200 字符', 'en-US': 'Max 1,200 characters' },
    'Textarea': { 'zh-CN': '多行文本', 'en-US': 'Textarea' },
    'Tell us your seat count and region, we reply within one business day.': { 'zh-CN': '告诉我们席位规模与区域，一个工作日内回复。', 'en-US': 'Tell us your seat count and region, we reply within one business day.' },
    'Send inquiry': { 'zh-CN': '提交询价', 'en-US': 'Send inquiry' },
    'Routing': { 'zh-CN': '分派规则', 'en-US': 'Routing' },
    'Assign to': { 'zh-CN': '负责人', 'en-US': 'Assign to' },
    'Notify': { 'zh-CN': '通知频道', 'en-US': 'Notify' },
    'Auto tag': { 'zh-CN': '自动标签', 'en-US': 'Auto tag' },
    'Spam filter': { 'zh-CN': '垃圾过滤', 'en-US': 'Spam filter' },
    'On': { 'zh-CN': '开启', 'en-US': 'On' },
    'Remove field': { 'zh-CN': '删除字段', 'en-US': 'Remove field' },
    'Content / Inquiries': { 'zh-CN': '内容 / 询盘', 'en-US': 'Content / Inquiries' },
    'Inquiries & messages': { 'zh-CN': '询盘与留言', 'en-US': 'Inquiries & messages' },
    'Messages from the contact form, product inquiries and warranty claims, triaged in one place.': { 'zh-CN': '来自联系表单、产品询价与售后工单的留言，集中分派与回复。', 'en-US': 'Messages from the contact form, product inquiries and warranty claims, triaged in one place.' },
    'In progress': { 'zh-CN': '处理中', 'en-US': 'In progress' },
    'Replied': { 'zh-CN': '已回复', 'en-US': 'Replied' },
    'Spam': { 'zh-CN': '垃圾', 'en-US': 'Spam' },
    'New today': { 'zh-CN': '今日新增', 'en-US': 'New today' },
    '2 from product pages': { 'zh-CN': '2 条来自产品页', 'en-US': '2 from product pages' },
    'Waiting reply': { 'zh-CN': '待回复', 'en-US': 'Waiting reply' },
    'Oldest 4 hours': { 'zh-CN': '最长等待 4 小时', 'en-US': 'Oldest 4 hours' },
    'Replied this week': { 'zh-CN': '本周已回复', 'en-US': 'Replied this week' },
    'Median first reply 38 min': { 'zh-CN': '首次回复中位数 38 分钟', 'en-US': 'Median first reply 38 min' },
    'Spam blocked': { 'zh-CN': '已拦截垃圾', 'en-US': 'Spam blocked' },
    'Filter caught both': { 'zh-CN': '过滤器全部命中', 'en-US': 'Filter caught both' },
    'Contact': { 'zh-CN': '联系人', 'en-US': 'Contact' },
    'Received': { 'zh-CN': '时间', 'en-US': 'Received' },
    'Inquiry list': { 'zh-CN': '询盘列表', 'en-US': 'Inquiry list' },
    'Inquiry status': { 'zh-CN': '询盘状态', 'en-US': 'Inquiry status' },
    'Select all inquiries': { 'zh-CN': '选择全部询盘', 'en-US': 'Select all inquiries' },
    'Select Mika Tanaka': { 'zh-CN': '选择 Mika Tanaka', 'en-US': 'Select Mika Tanaka' },
    'Select Daniel Okafor': { 'zh-CN': '选择 Daniel Okafor', 'en-US': 'Select Daniel Okafor' },
    'Select Elena Rossi': { 'zh-CN': '选择 Elena Rossi', 'en-US': 'Select Elena Rossi' },
    'Select Priya Nair': { 'zh-CN': '选择 Priya Nair', 'en-US': 'Select Priya Nair' },
    'Contact form': { 'zh-CN': '联系表单', 'en-US': 'Contact form' },
    'of 53 inquiries': { 'zh-CN': '共 53 条', 'en-US': 'of 53 inquiries' },
    '8 min ago · from Product inquiry': { 'zh-CN': '8 分钟前 · 来自产品询价', 'en-US': '8 min ago · from Product inquiry' },
    'Reply': { 'zh-CN': '回复', 'en-US': 'Reply' },
    'Pricing sheet': { 'zh-CN': '报价单', 'en-US': 'Pricing sheet' },
    'Onboarding scope': { 'zh-CN': '实施范围', 'en-US': 'Onboarding scope' },
    'Book a call': { 'zh-CN': '约会议', 'en-US': 'Book a call' },
    'Send reply': { 'zh-CN': '发送回复', 'en-US': 'Send reply' },
    'Convert to opportunity': { 'zh-CN': '转为商机', 'en-US': 'Convert to opportunity' },
    'Thread': { 'zh-CN': '往来记录', 'en-US': 'Thread' },
    'First contact': { 'zh-CN': '首次联系', 'en-US': 'First contact' },
    'Messages': { 'zh-CN': '消息数', 'en-US': 'Messages' },
    'Write a reply, or pick a template below': { 'zh-CN': '输入回复，或使用下方快捷模板', 'en-US': 'Write a reply, or pick a template below' },
    'Attach file': { 'zh-CN': '附件', 'en-US': 'Attach file' },
    'Administration / Templates': { 'zh-CN': '系统 / 模板', 'en-US': 'Administration / Templates' },
    'Template files': { 'zh-CN': '模板文件', 'en-US': 'Template files' },
    'Site templates and partials; saving purges the column cache, and every change keeps a restorable version.': { 'zh-CN': '站点模板与局部组件；保存后按栏目清缓存生效，改动有版本可回滚。', 'en-US': 'Site templates and partials; saving purges the column cache, and every change keeps a restorable version.' },
    'Unsaved changes': { 'zh-CN': '有未保存改动', 'en-US': 'Unsaved changes' },
    'Rollback': { 'zh-CN': '回滚', 'en-US': 'Rollback' },
    'Save template': { 'zh-CN': '保存模板', 'en-US': 'Save template' },
    'Cache': { 'zh-CN': '缓存', 'en-US': 'Cache' },
    'Saving only purges the affected column cache; the full cache rebuilds within about three seconds.': { 'zh-CN': '保存后只刷新相关栏目缓存，整站缓存预计 3 秒内重建。', 'en-US': 'Saving only purges the affected column cache; the full cache rebuilds within about three seconds.' },
    'Clear cache now': { 'zh-CN': '立即清除缓存', 'en-US': 'Clear cache now' },
    '19 lines': { 'zh-CN': '19 行', 'en-US': '19 lines' },
    'Edited': { 'zh-CN': '已修改', 'en-US': 'Edited' },
    'Template engine': { 'zh-CN': '模板引擎', 'en-US': 'Template engine' },
    'Last saved': { 'zh-CN': '最近保存', 'en-US': 'Last saved' },
    'Variables': { 'zh-CN': '可用变量', 'en-US': 'Variables' },
    'Context variables available to list templates; click to insert at the caret.': { 'zh-CN': '列表模板可用的上下文变量，点击插入到光标位置。', 'en-US': 'Context variables available to list templates; click to insert at the caret.' },
    'Column slug, used for classes and analytics': { 'zh-CN': '当前栏目别名，用于 class 与埋点', 'en-US': 'Column slug, used for classes and analytics' },
    'Column title, used for the h1 and breadcrumbs': { 'zh-CN': '栏目标题，用于 h1 与面包屑', 'en-US': 'Column title, used for the h1 and breadcrumbs' },
    'Content set for the current page, ordered by the column rules': { 'zh-CN': '当前页内容集合，按排序规则输出', 'en-US': 'Content set for the current page, ordered by the column rules' },
    'Publish time, pipe it through the date filter': { 'zh-CN': '发布时间，可接 date 过滤器', 'en-US': 'Publish time, pipe it through the date filter' },
    'New file': { 'zh-CN': '新建文件', 'en-US': 'New file' },
  });


  Object.assign(textMap, {
    'Save': { 'zh-CN': '保存', 'en-US': 'Save' },
    'Assigned to': { 'zh-CN': '负责人', 'en-US': 'Assigned to' },
  });


  Object.assign(textMap, {
    '/products · 64 items': { 'zh-CN': '/products · 64 项', 'en-US': '/products · 64 items' },
    '/company · 9 items': { 'zh-CN': '/company · 9 项', 'en-US': '/company · 9 items' },
    '/support · 24 items': { 'zh-CN': '/support · 24 项', 'en-US': '/support · 24 items' },
  });

  var phrasePairs = [
    ['Home', '首页'], ['Profile', '资料'], ['Settings', '设置'], ['Login', '登录'], ['Sign up', '注册'],
    ['Media Library', '媒体库'], ['Model Designer', '模型设计器'], ['Detail', '详情'], ['Audit Log', '审计日志'],
    ['Import & Export', '导入导出'], ['Content list', '内容列表'], ['Notifications', '通知中心'], ['Recycle Bin', '回收站'],
    ['Review Queue', '审核队列'], ['Task Center', '任务中心'],
    ['vs last month', '较上月'],
    ['this quarter', '本季度'],
    ['this month', '本月'],
    ['minutes ago', '分钟前'],
    ['minute ago', '分钟前'],
    ['min ago', '分钟前'],
    ['hours ago', '小时前'],
    ['hour ago', '小时前'],
    ['days ago', '天前'],
    ['day ago', '天前'],
    ['Yesterday', '昨天'],
    ['Today', '今天'],
    ['Last 30 days', '近 30 天'],
    ['January', '1 月'], ['February', '2 月'], ['March', '3 月'], ['April', '4 月'],
    ['May', '5 月'], ['June', '6 月'], ['July', '7 月'], ['August', '8 月'],
    ['September', '9 月'], ['October', '10 月'], ['November', '11 月'], ['December', '12 月'],
    ['Jan', '1 月'], ['Feb', '2 月'], ['Mar', '3 月'], ['Apr', '4 月'], ['Jun', '6 月'],
    ['Jul', '7 月'], ['Aug', '8 月'], ['Sep', '9 月'], ['Oct', '10 月'], ['Nov', '11 月'], ['Dec', '12 月'],
    ['Content team', '内容团队'], ['Content', '内容'], ['System', '系统'], ['Workspace', '工作区'], ['Operations', '运营'],
    ['Editor', '编辑器'], ['Publish time', '发布时间']
  ];
  var reverseMap = buildReverseMap();
  var nodeKeys = new WeakMap();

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
      Object.keys(textMap[key]).forEach(function (locale) {
        output[textMap[key][locale]] = key;
      });
    });
    return output;
  }

  function getNodeKey(node) {
    if (nodeKeys.has(node)) return nodeKeys.get(node);
    var raw = node.nodeValue || '';
    var trimmed = raw.trim();
    var key = reverseMap[trimmed];
    if (key) nodeKeys.set(node, key);
    return key || null;
  }

  function localizeValue(value, locale) {
    var trimmed = value.trim();
    var key = reverseMap[trimmed];
    if (key && textMap[key]) return value.replace(trimmed, textMap[key][locale] || textMap[key][defaultLocale] || key);
    var next = value;
    if (locale === 'zh-CN') {
      next = next.replace(/^(\s*)(\d+)\s+selected(\s*)$/i, '$1已选择 $2 项$3');
      next = next.replace(/^(\s*)(\d+)\s+items?\s+ready\s+for\s+a\s+bulk\s+action\.(\s*)$/i, '$1$2 项已准备好执行批量操作。$3');
      next = next.replace(/Showing\s+(\d+)\s+to\s+(\d+)\s+of\s+(\d+)\s+items?/i, '显示第 $1-$2 条，共 $3 项');
      next = next.replace(/^(\s*)of\s+(\d+)\s+items?(\s*)$/i, '$1共 $2 项$3');
      next = next.replace(/(\d+)\s+sections?/gi, '$1 个章节');
      next = next.replace(/(\d+)\s+tag\(s\)/gi, '$1 个标签');
      next = next.replace(/(All items|Articles|Products)\s*·\s*(\d+)/i, function (_, label, count) {
        var labels = { 'all items': '全部项目', articles: '文章', products: '产品' };
        return labels[label.toLowerCase()] + ' · ' + count;
      });
      // 回收站：整串「类型 · 编号」与「剩余 N 天」。只认整串，避免误伤正文里的 days / Product
      next = next.replace(/^(\s*)(Article|Product)\s*·\s*(.+?)(\s*)$/, function (_, lead, kind, rest, tail) {
        return lead + (kind.toLowerCase() === 'article' ? '文章' : '产品') + ' · ' + rest + tail;
      });
      next = next.replace(/^(\s*)(\d+)\s+days?(\s*)$/i, '$1$2 天$3');
    } else {
      next = next.replace(/^(\s*)已选择\s*(\d+)\s*项(\s*)$/, '$1$2 selected$3');
      next = next.replace(/^(\s*)(\d+)\s*项已准备好执行批量操作。(\s*)$/, '$1$2 items ready for a bulk action.$3');
      next = next.replace(/显示第\s*(\d+)-(\d+)\s*条，共\s*(\d+)\s*项/, 'Showing $1 to $2 of $3 items');
      next = next.replace(/^(\s*)共\s*(\d+)\s*项(\s*)$/, '$1of $2 items$3');
      next = next.replace(/(\d+)\s*个章节/g, '$1 sections');
      next = next.replace(/(\d+)\s*个标签/g, '$1 tag(s)');
      next = next.replace(/(全部项目|文章|产品)\s*·\s*(\d+)/g, function (_, label, count) {
        var labels = { '全部项目': 'All items', '文章': 'Articles', '产品': 'Products' };
        return labels[label] + ' · ' + count;
      });
      next = next.replace(/^(\s*)(文章|产品)\s*·\s*(.+?)(\s*)$/, function (_, lead, kind, rest, tail) {
        return lead + (kind === '文章' ? 'Article' : 'Product') + ' · ' + rest + tail;
      });
      next = next.replace(/^(\s*)(\d+)\s*天(\s*)$/, '$1$2 days$3');
    }
    phrasePairs.forEach(function (pair) {
      var from = locale === 'zh-CN' ? pair[0] : pair[1];
      var to = locale === 'zh-CN' ? pair[1] : pair[0];
      var escaped = from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      // 中文回英文时，"12 月" 里的 "2 月" 会被 "February" 抢先命中，必须挡住前面的数字
      var guard = locale !== 'zh-CN' && /^\d{1,2} 月$/.test(from) ? '(?<!\\d)' : '';
      var pattern = /^[A-Za-z0-9][A-Za-z0-9 &/-]*$/.test(from)
        ? '(?<![A-Za-z0-9])' + escaped + '(?![A-Za-z0-9])'
        : guard + escaped;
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
    // 原生控件（select 下拉、滚动条、日期选择器）的配色由 color-scheme 决定，
    // 不跟着切的话深色下会弹出白底 + 浅字，几乎读不出来
    root.style.colorScheme = theme === 'dark' ? 'dark' : 'light';
    document.querySelectorAll('[data-gl-theme-toggle]').forEach(function (button) {
      button.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
      var locale = readPreferences().locale;
      var label = theme === 'dark'
        ? (locale === 'zh-CN' ? '浅色主题' : 'Light theme')
        : (locale === 'zh-CN' ? '深色主题' : 'Dark theme');
      button.setAttribute('title', label);
      var icon = button.querySelector('i');
      if (icon) icon.className = theme === 'dark' ? 'ph ph-sun' : 'ph ph-moon';
    });
  }

  function applyLocale(locale) {
    var ready = Promise.resolve();
    document.documentElement.lang = locale;
    if (window.JquanUIComponents && JquanUIComponents.i18nApi) {
      // setLocale 可能因外部词典未就绪而长期挂起，这里用超时兜底，保证文案替换一定会执行
      var switched = Promise.resolve(JquanUIComponents.i18nApi.setLocale(locale)).catch(function () {});
      var timeout = new Promise(function (resolve) { setTimeout(resolve, 250); });
      ready = Promise.race([switched, timeout]);
    }
    return ready.then(function () {
      translateText(locale, document.body);
      refreshPagination();
      paintToday(locale);
      document.querySelectorAll('[data-gl-locale]').forEach(function (button) {
        button.setAttribute('aria-pressed', button.getAttribute('data-gl-locale') === locale ? 'true' : 'false');
      });
    });
  }

  function refreshPagination() {
    if (!window.JquanUIComponents || !JquanUIComponents.paginationApi) return;
    document.querySelectorAll('[jq-pagination], [data-jq-pagination]').forEach(function (node) {
      var handle = JquanUIComponents.paginationApi.get(node);
      if (handle && typeof handle.update === 'function') handle.update({}, 'locale');
    });
  }

  // 首页 kicker 的「今天」由脚本按当前语言现算，避免把某一天写死在页面里
  function paintToday(locale) {
    var nodes = document.querySelectorAll('[data-gl-today]');
    if (!nodes.length) return;
    var now = new Date();
    var text;
    if (locale === 'zh-CN') {
      text = now.getFullYear() + ' 年 ' + (now.getMonth() + 1) + ' 月 ' + now.getDate() + ' 日，星期' + '日一二三四五六'.charAt(now.getDay());
    } else {
      text = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    }
    nodes.forEach(function (node) { node.textContent = text; });
  }

  function createButton(label, icon, attrs) {
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'gl-preference-button';
    Object.keys(attrs || {}).forEach(function (name) { button.setAttribute(name, attrs[name]); });
    button.innerHTML = icon ? '<i class="ph ' + icon + '"></i><span>' + label + '</span>' : '<span>' + label + '</span>';
    return button;
  }

  function mountControls(prefs) {
    if (document.querySelector('[data-gl-preferences]')) return;
    var host = document.querySelector('.gl-toolbar') || document.querySelector('.gl-auth-card') || document.querySelector('.gl-screen');
    if (!host) return;
    var controls = document.createElement('div');
    controls.className = 'gl-preferences';
    controls.setAttribute('data-gl-preferences', '');
    controls.innerHTML = '<span class="gl-preferences-label lang-en:tracking-wide" data-i18n="preferences">偏好</span>';
    controls.appendChild(createButton('中', '', { 'data-gl-locale': 'zh-CN', 'data-i18n-switcher': 'zh-CN', 'aria-label': '切换到中文' }));
    controls.appendChild(createButton('EN', '', { 'data-gl-locale': 'en-US', 'data-i18n-switcher': 'en-US', 'aria-label': 'Switch to English' }));
    controls.appendChild(createButton('', prefs.theme === 'dark' ? 'ph-sun' : 'ph-moon', { 'data-gl-theme-toggle': '', 'aria-label': '切换深浅色' }));
    if (host.classList.contains('gl-toolbar')) host.appendChild(controls);
    else host.insertAdjacentElement('afterbegin', controls);
  }

  function injectStyle() {
    if (document.getElementById('guanlan-preferences-style')) return;
    var style = document.createElement('style');
    style.id = 'guanlan-preferences-style';
    style.textContent = `
.gl-preferences{display:inline-flex;align-items:center;gap:4px;margin-left:auto;border:1px solid rgba(231,234,246,.82);border-radius:999px;background:rgba(255,255,255,.74);padding:4px;box-shadow:0 16px 40px rgba(86,103,214,.10);backdrop-filter:blur(18px)}
/* 偏好条是 toolbar 的第三个子元素。让它和主行动按钮一起靠右，而不是把按钮挤到标题旁边：
   首个子元素吃掉全部剩余空间，偏好条自己的 auto 外边距归零。 */
.gl-toolbar{justify-content:flex-start}
.gl-toolbar>:first-child{margin-right:auto}
.gl-toolbar>.gl-preferences{margin-left:0}
.gl-preferences-label{padding:0 8px;font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.14em;color:#747BA8}
.gl-preference-button{display:inline-flex;min-width:34px;height:34px;align-items:center;justify-content:center;gap:5px;border:0;border-radius:999px;background:transparent;color:#747BA8;font-size:12px;font-weight:900;cursor:pointer;transition:background-color .2s ease,color .2s ease}
.gl-preference-button:hover,.gl-preference-button[aria-pressed="true"]{background:rgba(89,107,232,.12);color:#596BE8}
html[data-theme="dark"] body.gl-page{background:#0b1220!important;color:#e8eef7!important;color-scheme:dark}
html[data-theme="dark"] .gl-screen{background:#0f1726!important;color:#e8eef7!important}
html[data-theme="dark"] .gl-screen> .absolute{background:linear-gradient(135deg,#0b1220 0%,#111c2d 56%,#18263a 100%)!important;opacity:1!important}
html[data-theme="dark"] .gl-content{background:#0f1726!important}
html[data-theme="dark"] .gl-sidebar,html[data-theme="dark"] .gl-toolbar{border-color:#26374b!important;background:#0d1625!important}
html[data-theme="dark"] .gl-panel,html[data-theme="dark"] .gl-card,html[data-theme="dark"] .gl-form-section,html[data-theme="dark"] .gl-table-wrap,html[data-theme="dark"] .gl-auth-card{border-color:#2a3d53!important;background:#162235!important;box-shadow:0 24px 60px rgba(0,0,0,.28)!important}
html[data-theme="dark"] .gl-flyout-menu,html[data-theme="dark"] .gl-preferences{border-color:#30465e!important;background:#121e2e!important;box-shadow:0 24px 60px rgba(0,0,0,.36)!important}
html[data-theme="dark"] .gl-map-marker,html[data-theme="dark"] .gl-chip{border-color:#30465e!important;background:#17263a!important;color:#edf3fb!important}
html[data-theme="dark"] .gl-nav-icon{color:#8fa2b9!important}
html[data-theme="dark"] .gl-nav-icon:hover,html[data-theme="dark"] .gl-nav-icon:focus-visible,html[data-theme="dark"] .gl-nav-active{background:rgba(123,145,255,.16)!important;color:#aebaff!important}
html[data-theme="dark"] .gl-action{background:#6d7ff2!important;box-shadow:0 14px 32px rgba(65,86,190,.28)!important}
html[data-theme="dark"] .gl-action:hover{background:#8190ff!important}
html[data-theme="dark"] .text-ink,html[data-theme="dark"] .gl-section-title,html[data-theme="dark"] .gl-number,html[data-theme="dark"] .gl-field-label{color:#edf3fb!important}
html[data-theme="dark"] .text-muted,html[data-theme="dark"] .gl-label,html[data-theme="dark"] .gl-kicker,html[data-theme="dark"] .gl-preferences-label{color:#a4b2c4!important}
html[data-theme="dark"] .gl-input,html[data-theme="dark"] .gl-select,html[data-theme="dark"] .gl-action-soft{border-color:#30465e!important;background:#101b2b!important;color:#edf3fb!important}
html[data-theme="dark"] .gl-action-soft:hover{border-color:#6d7ff2!important;background:#182941!important}
html[data-theme="dark"] .gl-table-head{background:#101b2b!important;color:#aebdce!important}
html[data-theme="dark"] .gl-table-row{border-color:#26384d!important;color:#c2cedc!important}
html[data-theme="dark"] .gl-table-row:hover{background:#1a2b40!important}
html[data-theme="dark"] .bg-white,html[data-theme="dark"] .bg-white\/55,html[data-theme="dark"] .bg-white\/60,html[data-theme="dark"] .bg-white\/80,html[data-theme="dark"] .bg-white\/88,html[data-theme="dark"] .bg-white\/92{background-color:#162235!important}
html[data-theme="dark"] [jq-select-trigger],html[data-theme="dark"] [jq-select-panel]{border-color:#30465e!important;background:#121e2e!important;color:#edf3fb!important}
html[data-theme="dark"] [jq-select-option]:hover,html[data-theme="dark"] [jq-select-option][aria-selected="true"]{background:#1d3550!important;color:#edf3fb!important}
html:lang(en) .gl-section-title{letter-spacing:0}
@media(max-width:720px){.gl-preferences{width:100%;justify-content:flex-end;margin-left:0}.gl-preferences-label{margin-right:auto}}
`;
    document.head.appendChild(style);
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
    reverseMap = buildReverseMap();
    var prefs = readPreferences();
    injectStyle();
    mountControls(prefs);
    initI18n(prefs).then(function () { applyLocale(prefs.locale); });
    applyTheme(prefs.theme);
    document.addEventListener('click', function (event) {
      var localeButton = event.target.closest('[data-gl-locale]');
      if (localeButton) {
        prefs.locale = localeButton.getAttribute('data-gl-locale') || defaultLocale;
        writePreferences(prefs);
        applyLocale(prefs.locale);
      }
      var themeButton = event.target.closest('[data-gl-theme-toggle]');
      if (themeButton) {
        prefs.theme = prefs.theme === 'dark' ? 'light' : 'dark';
        writePreferences(prefs);
        applyTheme(prefs.theme);
      }
    });
    new MutationObserver(function (mutations) {
      mutations.forEach(function (mutation) {
        // 组件常常先挂 DOM、再异步补 aria-label / title，这类改动不发 childList，必须单独听 attributes
        if (mutation.type === 'attributes') {
          var el = mutation.target;
          if (!el || el.nodeType !== 1) return;
          var attr = mutation.attributeName;
          if (!attr || !/^(aria-label|title|placeholder|alt)$/.test(attr)) return;
          var current = el.getAttribute(attr);
          if (!current) return;
          var localized = localizeValue(current, readPreferences().locale);
          if (localized !== current) el.setAttribute(attr, localized);
          return;
        }
        Array.from(mutation.addedNodes || []).forEach(function (node) {
          if (node.nodeType === 1) translateText(readPreferences().locale, node);
          if (node.nodeType === 3 && node.nodeValue) node.nodeValue = localizeValue(node.nodeValue, readPreferences().locale);
        });
      });
    }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-label', 'title', 'placeholder', 'alt'] });
  }


  // —— Single pages & Banners 批次（含既有词条语义校正） ——
  Object.assign(textMap, {
    'Single pages': { 'zh-CN': '单页内容', 'en-US': 'Single pages' },
    'Orders': { 'zh-CN': '订单', 'en-US': 'Orders' },
    'Banners': { 'zh-CN': '轮播', 'en-US': 'Banners' },
    'Links': { 'zh-CN': '友情链接', 'en-US': 'Links' },
    'Site / Banners': { 'zh-CN': '站点 / 轮播', 'en-US': 'Site / Banners' },
    'Banners & promo': { 'zh-CN': '轮播与广告位', 'en-US': 'Banners & promo' },
    'Homepage slots and campaign strips — schedule, reorder and switch without a release.': { 'zh-CN': '首页轮播与活动横幅：排期、排序、上下线都无需发版。', 'en-US': 'Homepage slots and campaign strips — schedule, reorder and switch without a release.' },
    'Preview homepage': { 'zh-CN': '预览首页', 'en-US': 'Preview homepage' },
    'New banner': { 'zh-CN': '新建轮播', 'en-US': 'New banner' },
    'Slots': { 'zh-CN': '广告位', 'en-US': 'Slots' },
    'Home hero': { 'zh-CN': '首页首屏', 'en-US': 'Home hero' },
    '3 live': { 'zh-CN': '3 张在线', 'en-US': '3 live' },
    'Home mid': { 'zh-CN': '首页中段', 'en-US': 'Home mid' },
    '1 live': { 'zh-CN': '1 张在线', 'en-US': '1 live' },
    'Product list top': { 'zh-CN': '产品列表顶部', 'en-US': 'Product list top' },
    '2 live': { 'zh-CN': '2 张在线', 'en-US': '2 live' },
    'Footer strip': { 'zh-CN': '页脚横幅', 'en-US': 'Footer strip' },
    '0 live': { 'zh-CN': '0 张在线', 'en-US': '0 live' },
    'Schedule': { 'zh-CN': '排期', 'en-US': 'Schedule' },
    'Next switch': { 'zh-CN': '下次切换', 'en-US': 'Next switch' },
    'Asia/Shanghai': { 'zh-CN': 'Asia/Shanghai', 'en-US': 'Asia/Shanghai' },
    'Slides rotate in list order, one every six seconds.': { 'zh-CN': '按列表顺序轮播，每 6 秒切换一张。', 'en-US': 'Slides rotate in list order, one every six seconds.' },
    '1920 × 720 · three slides in rotation': { 'zh-CN': '1920 × 720 · 三张轮播', 'en-US': '1920 × 720 · three slides in rotation' },
    'Manufacturing, documented': { 'zh-CN': '制造，可被记录', 'en-US': 'Manufacturing, documented' },
    'One workspace, nine plants': { 'zh-CN': '一个工作区，九座工厂', 'en-US': 'One workspace, nine plants' },
    'Audit-ready in a week': { 'zh-CN': '一周内可审计', 'en-US': 'Audit-ready in a week' },
    'Add a slide': { 'zh-CN': '添加轮播图', 'en-US': 'Add a slide' },
    'Drop an image or pick from the media library': { 'zh-CN': '拖入图片，或从媒体库选取', 'en-US': 'Drop an image or pick from the media library' },
    'JPG or PNG, 1920 × 720 recommended, under 400 KB': { 'zh-CN': 'JPG 或 PNG，建议 1920 × 720，小于 400 KB', 'en-US': 'JPG or PNG, 1920 × 720 recommended, under 400 KB' },
    'Choose file': { 'zh-CN': '选择文件', 'en-US': 'Choose file' },
    'Edit banner': { 'zh-CN': '编辑轮播', 'en-US': 'Edit banner' },
    'Delete banner': { 'zh-CN': '删除轮播', 'en-US': 'Delete banner' },
    'Content / Single pages': { 'zh-CN': '内容 / 单页', 'en-US': 'Content / Single pages' },
    'Fixed corporate pages — copy, media and modules, published the moment you save.': { 'zh-CN': '企业站固定页面：文案、媒体与模块，保存即发布。', 'en-US': 'Fixed corporate pages — copy, media and modules, published the moment you save.' },
    'Preview site': { 'zh-CN': '预览站点', 'en-US': 'Preview site' },
    'New page': { 'zh-CN': '新建单页', 'en-US': 'New page' },
    'Pages': { 'zh-CN': '页面', 'en-US': 'Pages' },
    'About us': { 'zh-CN': '关于我们', 'en-US': 'About us' },
    '/about · 6 modules': { 'zh-CN': '/about · 6 个模块', 'en-US': '/about · 6 modules' },
    '2 h ago': { 'zh-CN': '2 小时前', 'en-US': '2 h ago' },
    '/contact · 4 modules': { 'zh-CN': '/contact · 4 个模块', 'en-US': '/contact · 4 modules' },
    'Quality & certificates': { 'zh-CN': '资质与证书', 'en-US': 'Quality & certificates' },
    '/quality · 5 modules': { 'zh-CN': '/quality · 5 个模块', 'en-US': '/quality · 5 modules' },
    'Careers': { 'zh-CN': '招聘', 'en-US': 'Careers' },
    '/careers · 3 modules': { 'zh-CN': '/careers · 3 个模块', 'en-US': '/careers · 3 modules' },
    'Privacy policy': { 'zh-CN': '隐私政策', 'en-US': 'Privacy policy' },
    '/privacy · 1 module': { 'zh-CN': '/privacy · 1 个模块', 'en-US': '/privacy · 1 module' },
    'Terms of service': { 'zh-CN': '服务条款', 'en-US': 'Terms of service' },
    '/terms · 1 module': { 'zh-CN': '/terms · 1 个模块', 'en-US': '/terms · 1 module' },
    'Last publish': { 'zh-CN': '上次发布', 'en-US': 'Last publish' },
    'Saving a page purges the CDN entry for that route only.': { 'zh-CN': '保存只刷新该路由的 CDN 缓存。', 'en-US': 'Saving a page purges the CDN entry for that route only.' },
    'Fixed page': { 'zh-CN': '固定页面', 'en-US': 'Fixed page' },
    'Edited by Mina Chen': { 'zh-CN': '由 Mina Chen 编辑', 'en-US': 'Edited by Mina Chen' },
    'View live': { 'zh-CN': '查看已发布', 'en-US': 'View live' },
    'Page title': { 'zh-CN': '页面标题', 'en-US': 'Page title' },
    'Menu label': { 'zh-CN': '菜单名称', 'en-US': 'Menu label' },
    'Guanlan Console started in 2016 as a two-person workshop and now ships editorial systems for manufacturers across Asia and Europe.': { 'zh-CN': '观澜台创立于 2016 年，从两人的工作坊起步，如今为亚洲与欧洲的制造业客户交付内容系统。', 'en-US': 'Guanlan Console started in 2016 as a two-person workshop and now ships editorial systems for manufacturers across Asia and Europe.' },
    'Modules': { 'zh-CN': '模块', 'en-US': 'Modules' },
    'Add module': { 'zh-CN': '添加模块', 'en-US': 'Add module' },
    'Hero copy': { 'zh-CN': '首屏文案', 'en-US': 'Hero copy' },
    'Headline, intro and one call to action': { 'zh-CN': '标题、导语与一个行动按钮', 'en-US': 'Headline, intro and one call to action' },
    'Certificate highlights': { 'zh-CN': '证书亮点', 'en-US': 'Certificate highlights' },
    'Three numbers pulled from the certificate library': { 'zh-CN': '三项取自证书库的数字', 'en-US': 'Three numbers pulled from the certificate library' },
    'Team gallery': { 'zh-CN': '团队相册', 'en-US': 'Team gallery' },
    'Eight photos with lightbox captions': { 'zh-CN': '八张照片，灯箱带说明', 'en-US': 'Eight photos with lightbox captions' },
    'Contact block': { 'zh-CN': '联系方式区块', 'en-US': 'Contact block' },
    'Address, hours, map and a short form': { 'zh-CN': '地址、营业时间、地图与简短表单', 'en-US': 'Address, hours, map and a short form' },
    'Discard': { 'zh-CN': '放弃', 'en-US': 'Discard' },
    'Save and publish': { 'zh-CN': '保存并发布', 'en-US': 'Save and publish' },
    'Edit module': { 'zh-CN': '编辑模块', 'en-US': 'Edit module' },
    'Banners | 观澜台': { 'zh-CN': '轮播 | 观澜台', 'en-US': 'Banners | 观澜台' },
    'Single pages | 观澜台': { 'zh-CN': '单页内容 | 观澜台', 'en-US': 'Single pages | 观澜台' },
    'Meta description': { 'zh-CN': '元描述', 'en-US': 'Meta description' }
  });
  textMap['Meta description'] = { 'zh-CN': '元描述', 'en-US': 'Meta description' };
  textMap['Banners | 观澜台'] = { 'zh-CN': '轮播 | 观澜台', 'en-US': 'Banners | Guanlan Console' };
  textMap['Single pages | 观澜台'] = { 'zh-CN': '单页内容 | 观澜台', 'en-US': 'Single pages | Guanlan Console' };
  // —— Orders & Links 批次 ——
  Object.assign(textMap, {
    'Banners and promo': { 'zh-CN': '轮播与广告位', 'en-US': 'Banners and promo' },
    'Site / Links': { 'zh-CN': '站点 / 友情链接', 'en-US': 'Site / Links' },
    'Partner and directory links rendered in the footer, grouped and rel-tagged for crawlers.': { 'zh-CN': '页脚展示的合作与目录链接，按分组排列，并为爬虫标注 rel。', 'en-US': 'Partner and directory links rendered in the footer, grouped and rel-tagged for crawlers.' },
    'Preview footer': { 'zh-CN': '预览页脚', 'en-US': 'Preview footer' },
    'New link': { 'zh-CN': '新建链接', 'en-US': 'New link' },
    'Partners': { 'zh-CN': '合作伙伴', 'en-US': 'Partners' },
    'Directories': { 'zh-CN': '行业目录', 'en-US': 'Directories' },
    'Press & mentions': { 'zh-CN': '媒体与报道', 'en-US': 'Press & mentions' },
    'Add a link': { 'zh-CN': '添加链接', 'en-US': 'Add a link' },
    'URL': { 'zh-CN': '链接地址', 'en-US': 'URL' },
    'Group': { 'zh-CN': '分组', 'en-US': 'Group' },
    'rel attribute': { 'zh-CN': 'rel 属性', 'en-US': 'rel attribute' },
    'Open in a new tab': { 'zh-CN': '在新标签页打开', 'en-US': 'Open in a new tab' },
    'Add link': { 'zh-CN': '添加链接', 'en-US': 'Add link' },
    'rel matters': { 'zh-CN': 'rel 的意义', 'en-US': 'rel matters' },
    'Paid placements must carry sponsored, and user-contributed links ugc. Google ignores dofollow on footer link farms, so keep the list short and relevant.': { 'zh-CN': '付费位置必须标 sponsored，用户投稿标 ugc。页脚堆链接会被 Google 忽略，保持精简与相关即可。', 'en-US': 'Paid placements must carry sponsored, and user-contributed links ugc. Google ignores dofollow on footer link farms, so keep the list short and relevant.' },
    'Edit link': { 'zh-CN': '编辑链接', 'en-US': 'Edit link' },
    'Delete link': { 'zh-CN': '删除链接', 'en-US': 'Delete link' },
    'Company or publication': { 'zh-CN': '公司或媒体名称', 'en-US': 'Company or publication' },
    'Link name': { 'zh-CN': '链接名称', 'en-US': 'Link name' },
    'Link URL': { 'zh-CN': '链接地址', 'en-US': 'Link URL' },
    'Link group': { 'zh-CN': '链接分组', 'en-US': 'Link group' },
    'Commerce / Orders': { 'zh-CN': '交易 / 订单', 'en-US': 'Commerce / Orders' },
    'Quotes, orders and revenue in one ledger — every line traces back to an inquiry.': { 'zh-CN': '报价、订单与营收记在同一本账上，每一行都能追溯到来询。', 'en-US': 'Quotes, orders and revenue in one ledger — every line traces back to an inquiry.' },
    'Export CSV': { 'zh-CN': '导出 CSV', 'en-US': 'Export CSV' },
    'New order': { 'zh-CN': '新建订单', 'en-US': 'New order' },
    'Open orders': { 'zh-CN': '待处理订单', 'en-US': 'Open orders' },
    '4 more than last week': { 'zh-CN': '较上周增加 4 单', 'en-US': '4 more than last week' },
    'Awaiting payment': { 'zh-CN': '待收款', 'en-US': 'Awaiting payment' },
    '$42,800 outstanding': { 'zh-CN': '未收款 $42,800', 'en-US': '$42,800 outstanding' },
    'Shipped this week': { 'zh-CN': '本周已发货', 'en-US': 'Shipped this week' },
    '96% on time': { 'zh-CN': '96% 准时', 'en-US': '96% on time' },
    'Revenue MTD': { 'zh-CN': '本月营收', 'en-US': 'Revenue MTD' },
    '12.4% vs last month': { 'zh-CN': '较上月 +12.4%', 'en-US': '12.4% vs last month' },
    'All statuses': { 'zh-CN': '全部状态', 'en-US': 'All statuses' },
    'Shipped': { 'zh-CN': '已发货', 'en-US': 'Shipped' },
    'Cancelled': { 'zh-CN': '已取消', 'en-US': 'Cancelled' },
    'Channel': { 'zh-CN': '渠道', 'en-US': 'Channel' },
    'All channels': { 'zh-CN': '全部渠道', 'en-US': 'All channels' },
    'Website form': { 'zh-CN': '网站表单', 'en-US': 'Website form' },
    'Trade fair': { 'zh-CN': '展会', 'en-US': 'Trade fair' },
    'Reset': { 'zh-CN': '重置', 'en-US': 'Reset' },
    'Recent orders': { 'zh-CN': '最近订单', 'en-US': 'Recent orders' },
    'Synced 2 min ago': { 'zh-CN': '2 分钟前同步', 'en-US': 'Synced 2 min ago' },
    'Customer': { 'zh-CN': '客户', 'en-US': 'Customer' },
    'Items': { 'zh-CN': '数量', 'en-US': 'Items' },
    'Placed': { 'zh-CN': '下单日期', 'en-US': 'Placed' },
    'Actions': { 'zh-CN': '操作', 'en-US': 'Actions' },
    'Awaiting': { 'zh-CN': '待确认', 'en-US': 'Awaiting' },
    'Showing 1 to 6 of 41 orders': { 'zh-CN': '显示第 1-6 条，共 41 单', 'en-US': 'Showing 1 to 6 of 41 orders' },
    'Previous': { 'zh-CN': '上一页', 'en-US': 'Previous' },
    'Next': { 'zh-CN': '下一页', 'en-US': 'Next' },
    'Orders are tax-exclusive until the invoice is issued; currency follows the customer record.': { 'zh-CN': '开票前金额不含税；币种随客户档案。', 'en-US': 'Orders are tax-exclusive until the invoice is issued; currency follows the customer record.' },
    'Ledger settings': { 'zh-CN': '账本设置', 'en-US': 'Ledger settings' },
    'Order number, customer or SKU': { 'zh-CN': '订单号、客户或 SKU', 'en-US': 'Order number, customer or SKU' },
    'Search orders': { 'zh-CN': '搜索订单', 'en-US': 'Search orders' },
    'Edit order': { 'zh-CN': '编辑订单', 'en-US': 'Edit order' },
    'Open detail': { 'zh-CN': '打开详情', 'en-US': 'Open detail' },
    'Northline Systems': { 'zh-CN': 'Northline Systems', 'en-US': 'Northline Systems' },
    'Kessler Werkstoffe': { 'zh-CN': 'Kessler Werkstoffe', 'en-US': 'Kessler Werkstoffe' },
    'Harbour Marine': { 'zh-CN': 'Harbour Marine', 'en-US': 'Harbour Marine' },
    'Bengal Textiles': { 'zh-CN': 'Bengal Textiles', 'en-US': 'Bengal Textiles' },
    'Sierra Foods': { 'zh-CN': 'Sierra Foods', 'en-US': 'Sierra Foods' },
    'Meridian Labs': { 'zh-CN': 'Meridian Labs', 'en-US': 'Meridian Labs' },
    'Europages': { 'zh-CN': 'Europages', 'en-US': 'Europages' },
    'Industrial Weekly': { 'zh-CN': 'Industrial Weekly', 'en-US': 'Industrial Weekly' },
    'Made in China Directory': { 'zh-CN': 'Made in China Directory', 'en-US': 'Made in China Directory' },
    'dofollow': { 'zh-CN': 'dofollow', 'en-US': 'dofollow' },
    'nofollow': { 'zh-CN': 'nofollow', 'en-US': 'nofollow' },
    'sponsored': { 'zh-CN': 'sponsored', 'en-US': 'sponsored' },
    'ugc': { 'zh-CN': 'ugc', 'en-US': 'ugc' },
    'nofollow ugc': { 'zh-CN': 'nofollow ugc', 'en-US': 'nofollow ugc' },
    'Reykjavík · DAP': { 'zh-CN': 'Reykjavík · DAP', 'en-US': 'Reykjavík · DAP' },
    'Stuttgart · FOB': { 'zh-CN': 'Stuttgart · FOB', 'en-US': 'Stuttgart · FOB' },
    'Rotterdam · CIF': { 'zh-CN': 'Rotterdam · CIF', 'en-US': 'Rotterdam · CIF' },
    'Dhaka · EXW': { 'zh-CN': 'Dhaka · EXW', 'en-US': 'Dhaka · EXW' },
    'Valencia · DDP': { 'zh-CN': 'Valencia · DDP', 'en-US': 'Valencia · DDP' },
    'Busan · FOB': { 'zh-CN': 'Busan · FOB', 'en-US': 'Busan · FOB' }
  });
  textMap['Links | 观澜台'] = { 'zh-CN': '友情链接 | 观澜台', 'en-US': 'Links | Guanlan Console' };
  textMap['Orders | 观澜台'] = { 'zh-CN': '订单 | 观澜台', 'en-US': 'Orders | Guanlan Console' };
  // —— 新页 title（英文源码 + 中文品牌） ——
  Object.assign(textMap, {
    'Single pages | Guanlan Console': { 'zh-CN': '单页内容 | 观澜台', 'en-US': 'Single pages | Guanlan Console' },
    'Banners | Guanlan Console': { 'zh-CN': '轮播 | 观澜台', 'en-US': 'Banners | Guanlan Console' },
    'Orders | Guanlan Console': { 'zh-CN': '订单 | 观澜台', 'en-US': 'Orders | Guanlan Console' },
    'Links | Guanlan Console': { 'zh-CN': '友情链接 | 观澜台', 'en-US': 'Links | Guanlan Console' }
  });
  reverseMap = buildReverseMap();
  // —— 订单/链接/轮播补充批次 ——
  Object.assign(textMap, {
    'Order no.': { 'zh-CN': '订单号', 'en-US': 'Order no.' },
    'Rotation': { 'zh-CN': '轮播节奏', 'en-US': 'Rotation' },
    'Autoplay': { 'zh-CN': '自动播放', 'en-US': 'Autoplay' },
    'Pause on hover': { 'zh-CN': '悬停暂停', 'en-US': 'Pause on hover' },
    'Transition': { 'zh-CN': '切换方式', 'en-US': 'Transition' },
    'Slide': { 'zh-CN': '滑动', 'en-US': 'Slide' },
    'Fade': { 'zh-CN': '淡入', 'en-US': 'Fade' },
    'Performance': { 'zh-CN': '曝光表现', 'en-US': 'Performance' },
    '30 days': { 'zh-CN': '近 30 天', 'en-US': '30 days' },
    'Impressions': { 'zh-CN': '曝光', 'en-US': 'Impressions' },
    'Clicks': { 'zh-CN': '点击', 'en-US': 'Clicks' },
    'CTR': { 'zh-CN': '点击率', 'en-US': 'CTR' },
    'Footer preview': { 'zh-CN': '页脚预览', 'en-US': 'Footer preview' },
    'Rendered under the footer columns on every page.': { 'zh-CN': '在每个页面的页脚栏目下方渲染。', 'en-US': 'Rendered under the footer columns on every page.' }
  });
  // —— 订单渠道 / 链接健康批次 ——
  Object.assign(textMap, {
    'Link health': { 'zh-CN': '链接健康', 'en-US': 'Link health' },
    '0 broken': { 'zh-CN': '0 个失效', 'en-US': '0 broken' },
    'Checked': { 'zh-CN': '已检查', 'en-US': 'Checked' },
    '6 links': { 'zh-CN': '6 个链接', 'en-US': '6 links' },
    'Last crawl': { 'zh-CN': '最近抓取', 'en-US': 'Last crawl' },
    'Redirects': { 'zh-CN': '跳转', 'en-US': 'Redirects' },
    'Check all links': { 'zh-CN': '检查全部链接', 'en-US': 'Check all links' },
    'Email': { 'zh-CN': '邮件', 'en-US': 'Email' }
  });
  // —— 中文值去重（英文态反查歧义修复） ——
  Object.assign(textMap, {
    'States': { 'zh-CN': '状态库', 'en-US': 'States' }
  });
  // —— 报价单 / 客户档案批次 ——
  Object.assign(textMap, {
    'Quotes': { 'zh-CN': '报价单', 'en-US': 'Quotes' },
    'Quotes | Guanlan Console': { 'zh-CN': '报价单 | 观澜台', 'en-US': 'Quotes | Guanlan Console' },
    'Accounts': { 'zh-CN': '客户', 'en-US': 'Accounts' },
    'Accounts | Guanlan Console': { 'zh-CN': '客户 | 观澜台', 'en-US': 'Accounts | Guanlan Console' },
    'Commerce / Quotes': { 'zh-CN': '交易 / 报价', 'en-US': 'Commerce / Quotes' },
    'Line items, discounts and approval in one sheet — send it, then it becomes an order.': { 'zh-CN': '明细、折扣与审批集中在一张单里，发出后即成订单。', 'en-US': 'Line items, discounts and approval in one sheet — send it, then it becomes an order.' },
    'Export PDF': { 'zh-CN': '导出 PDF', 'en-US': 'Export PDF' },
    'New quote': { 'zh-CN': '新建报价', 'en-US': 'New quote' },
    'Recent quotes': { 'zh-CN': '最近报价', 'en-US': 'Recent quotes' },
    'Approval': { 'zh-CN': '审批', 'en-US': 'Approval' },
    'Valid until': { 'zh-CN': '有效期至', 'en-US': 'Valid until' },
    'Next step': { 'zh-CN': '下一步', 'en-US': 'Next step' },
    'Customer reply': { 'zh-CN': '等待客户回复', 'en-US': 'Customer reply' },
    'A quote becomes an order the moment the customer accepts; the order keeps this sheet as its line-item source.': { 'zh-CN': '客户接受后报价即转订单，订单的商品明细沿用这张单。', 'en-US': 'A quote becomes an order the moment the customer accepts; the order keeps this sheet as its line-item source.' },
    'Quotation': { 'zh-CN': '报价', 'en-US': 'Quotation' },
    'Awaiting reply': { 'zh-CN': '待回复', 'en-US': 'Awaiting reply' },
    'Line items': { 'zh-CN': '明细行', 'en-US': 'Line items' },
    '3 items · 483 units': { 'zh-CN': '3 项 · 483 件', 'en-US': '3 items · 483 units' },
    'Unit price': { 'zh-CN': '单价', 'en-US': 'Unit price' },
    'Qty': { 'zh-CN': '数量', 'en-US': 'Qty' },
    'Editorial platform licence': { 'zh-CN': '内容平台授权', 'en-US': 'Editorial platform licence' },
    'Annual, nine plants': { 'zh-CN': '年度，九座工厂', 'en-US': 'Annual, nine plants' },
    'Content migration': { 'zh-CN': '内容迁移', 'en-US': 'Content migration' },
    '480 articles, bilingual': { 'zh-CN': '480 篇文章，双语', 'en-US': '480 articles, bilingual' },
    'On-site training': { 'zh-CN': '现场培训', 'en-US': 'On-site training' },
    'Two days, six editors': { 'zh-CN': '两天，六位编辑', 'en-US': 'Two days, six editors' },
    'Add line': { 'zh-CN': '添加明细', 'en-US': 'Add line' },
    'Payment terms': { 'zh-CN': '付款条款', 'en-US': 'Payment terms' },
    '50% on signing, 50% on acceptance. Prices exclude travel and third-party licences. Quote valid for 30 days from issue.': { 'zh-CN': '签约付 50%，验收付 50%。报价不含差旅与第三方授权，自开具起 30 天内有效。', 'en-US': '50% on signing, 50% on acceptance. Prices exclude travel and third-party licences. Quote valid for 30 days from issue.' },
    'Subtotal': { 'zh-CN': '小计', 'en-US': 'Subtotal' },
    'Discount (5%)': { 'zh-CN': '折扣（5%）', 'en-US': 'Discount (5%)' },
    'VAT (6%)': { 'zh-CN': '税额（6%）', 'en-US': 'VAT (6%)' },
    'Draft saved 4 min ago': { 'zh-CN': '草稿已保存 4 分钟前', 'en-US': 'Draft saved 4 min ago' },
    'Send to customer': { 'zh-CN': '发送给客户', 'en-US': 'Send to customer' },
    'Activity': { 'zh-CN': '动态记录', 'en-US': 'Activity' },
    'Sent to customer': { 'zh-CN': '已发送给客户', 'en-US': 'Sent to customer' },
    'Opened by Priya Raman': { 'zh-CN': 'Priya Raman 已查看', 'en-US': 'Opened by Priya Raman' },
    'Dec 22, 16:02 · twice': { 'zh-CN': '12/22 16:02 · 已读 2 次', 'en-US': 'Dec 22, 16:02 · twice' },
    'Question about licence term': { 'zh-CN': '客户询问授权期限', 'en-US': 'Question about licence term' },
    'Dec 23, 09:40 · can you extend to 24 months?': { 'zh-CN': '12/23 09:40 · 能否延长到 24 个月？', 'en-US': 'Dec 23, 09:40 · can you extend to 24 months?' },
    'Remove line': { 'zh-CN': '删除明细', 'en-US': 'Remove line' },
    'Customers / Accounts': { 'zh-CN': '客户 / 档案', 'en-US': 'Customers / Accounts' },
    'Every company you sell to, with contacts, orders and terms in one record.': { 'zh-CN': '每个成交企业一份档案：联系人、订单与交易条款都在这里。', 'en-US': 'Every company you sell to, with contacts, orders and terms in one record.' },
    'New account': { 'zh-CN': '新建客户', 'en-US': 'New account' },
    '9 new this month': { 'zh-CN': '本月新增 9 家', 'en-US': '9 new this month' },
    '67% of book': { 'zh-CN': '占客户总数 67%', 'en-US': '67% of book' },
    'Repeat rate': { 'zh-CN': '复购率', 'en-US': 'Repeat rate' },
    '4.2 orders per account': { 'zh-CN': '每客户 4.2 单', 'en-US': '4.2 orders per account' },
    'Average order': { 'zh-CN': '客单价', 'en-US': 'Average order' },
    '8.1% vs last quarter': { 'zh-CN': '较上季度 +8.1%', 'en-US': '8.1% vs last quarter' },
    'All accounts': { 'zh-CN': '全部客户', 'en-US': 'All accounts' },
    'Account': { 'zh-CN': '客户名称', 'en-US': 'Account' },
    'Value': { 'zh-CN': '累计金额', 'en-US': 'Value' },
    'Quiet': { 'zh-CN': '沉默', 'en-US': 'Quiet' },
    'Dormant': { 'zh-CN': '沉睡', 'en-US': 'Dormant' },
    'Showing 1 to 6 of 128 accounts': { 'zh-CN': '显示第 1-6 条，共 128 家', 'en-US': 'Showing 1 to 6 of 128 accounts' },
    'Reykjavík, Iceland · since 2019': { 'zh-CN': 'Reykjavík, 冰岛 · 2019 年起合作', 'en-US': 'Reykjavík, Iceland · since 2019' },
    'Net 30': { 'zh-CN': '账期 30 天', 'en-US': 'Net 30' },
    'Tax ID': { 'zh-CN': '税号', 'en-US': 'Tax ID' },
    'Credit limit': { 'zh-CN': '信用额度', 'en-US': 'Credit limit' },
    'Contacts': { 'zh-CN': '联系人', 'en-US': 'Contacts' },
    'Procurement lead': { 'zh-CN': '采购负责人', 'en-US': 'Procurement lead' },
    'Finance': { 'zh-CN': '财务', 'en-US': 'Finance' },
    'Open quote': { 'zh-CN': '打开报价单', 'en-US': 'Open quote' },
    'Search accounts': { 'zh-CN': '搜索客户', 'en-US': 'Search accounts' },
    'Send email': { 'zh-CN': '发送邮件', 'en-US': 'Send email' },
    'QT-2412-08': { 'zh-CN': 'QT-2412-08', 'en-US': 'QT-2412-08' },
    'QT-2412-07': { 'zh-CN': 'QT-2412-07', 'en-US': 'QT-2412-07' },
    'QT-2412-05': { 'zh-CN': 'QT-2412-05', 'en-US': 'QT-2412-05' },
    'QT-2411-22': { 'zh-CN': 'QT-2411-22', 'en-US': 'QT-2411-22' },
    'Reykjavík, Iceland': { 'zh-CN': 'Reykjavík, 冰岛', 'en-US': 'Reykjavík, Iceland' },
    'Reykjavík, IS': { 'zh-CN': 'Reykjavík, IS', 'en-US': 'Reykjavík, IS' },
    'Stuttgart, DE': { 'zh-CN': 'Stuttgart, DE', 'en-US': 'Stuttgart, DE' },
    'Rotterdam, NL': { 'zh-CN': 'Rotterdam, NL', 'en-US': 'Rotterdam, NL' },
    'Dhaka, BD': { 'zh-CN': 'Dhaka, BD', 'en-US': 'Dhaka, BD' },
    'Valencia, ES': { 'zh-CN': 'Valencia, ES', 'en-US': 'Valencia, ES' },
    'Busan, KR': { 'zh-CN': 'Busan, KR', 'en-US': 'Busan, KR' },
    'Leo Wu': { 'zh-CN': 'Leo Wu', 'en-US': 'Leo Wu' },
    'Amir Hossain': { 'zh-CN': 'Amir Hossain', 'en-US': 'Amir Hossain' },
    'Ji-woo Park': { 'zh-CN': 'Ji-woo Park', 'en-US': 'Ji-woo Park' },
    'Priya Raman': { 'zh-CN': 'Priya Raman', 'en-US': 'Priya Raman' },
    'Jonas Stefánsson': { 'zh-CN': 'Jonas Stefánsson', 'en-US': 'Jonas Stefánsson' },
    'DAP': { 'zh-CN': 'DAP', 'en-US': 'DAP' },
    'EUR': { 'zh-CN': 'EUR', 'en-US': 'EUR' }
  });
  // —— 客户档案补充批次 ——
  Object.assign(textMap, {
    'Aurora Ceramics': { 'zh-CN': 'Aurora Ceramics', 'en-US': 'Aurora Ceramics' },
    'Oslo, NO': { 'zh-CN': 'Oslo, NO', 'en-US': 'Oslo, NO' },
    'Delta Plastics': { 'zh-CN': 'Delta Plastics', 'en-US': 'Delta Plastics' },
    'Gdańsk, PL': { 'zh-CN': 'Gdańsk, PL', 'en-US': 'Gdańsk, PL' },
    'Showing 1 to 8 of 128 accounts': { 'zh-CN': '显示第 1-8 条，共 128 家', 'en-US': 'Showing 1 to 8 of 128 accounts' }
  });
  // —— 编辑器块插入批次 ——
  Object.assign(textMap, {
    'Insert block': { 'zh-CN': '插入块', 'en-US': 'Insert block' },
    'Image block': { 'zh-CN': '图片块', 'en-US': 'Image block' },
    'Code block': { 'zh-CN': '代码块', 'en-US': 'Code block' },
    'Table': { 'zh-CN': '表格', 'en-US': 'Table' },
    'Figure 1 · Active seats by region, Q3 2026': { 'zh-CN': '图 1 · 各区域活跃席位，2026 Q3', 'en-US': 'Figure 1 · Active seats by region, Q3 2026' },
    'Δ YoY': { 'zh-CN': '同比变化', 'en-US': 'Δ YoY' },
    'North America': { 'zh-CN': '北美', 'en-US': 'North America' },
    'APAC': { 'zh-CN': '亚太', 'en-US': 'APAC' },
    'EMEA': { 'zh-CN': 'EMEA', 'en-US': 'EMEA' },
    'chars': { 'zh-CN': '字符', 'en-US': 'chars' }
  });
  // —— 版本对比批次 ——
  Object.assign(textMap, {
    'Compare': { 'zh-CN': '对比', 'en-US': 'Compare' },
    'Compare versions': { 'zh-CN': '版本对比', 'en-US': 'Compare versions' },
    'Removed': { 'zh-CN': '删除', 'en-US': 'Removed' },
    'Added': { 'zh-CN': '新增', 'en-US': 'Added' },
    'Close': { 'zh-CN': '关闭', 'en-US': 'Close' },
    'Restore this version': { 'zh-CN': '恢复这一版', 'en-US': 'Restore this version' },
    'Restoring replaces the current body with this snapshot.': { 'zh-CN': '恢复会用这一版快照替换当前正文。', 'en-US': 'Restoring replaces the current body with this snapshot.' },
    'v14 · Current': { 'zh-CN': 'v14 · 当前', 'en-US': 'v14 · Current' },
    'v15 · Just now': { 'zh-CN': 'v15 · 刚刚', 'en-US': 'v15 · Just now' },
    'Restored from v13': { 'zh-CN': '已恢复到 v13', 'en-US': 'Restored from v13' },
    'Restored from v1': { 'zh-CN': '已恢复到 v1', 'en-US': 'Restored from v1' },
    'Restored body from v13': { 'zh-CN': '从 v13 恢复了正文', 'en-US': 'Restored body from v13' },
    'Restored body from v1': { 'zh-CN': '从 v1 恢复了正文', 'en-US': 'Restored body from v1' },
    'Untitled section': { 'zh-CN': '未命名章节', 'en-US': 'Untitled section' },
    'Write the opening paragraph here.': { 'zh-CN': '在这里写开篇段落。', 'en-US': 'Write the opening paragraph here.' },
    'Three forces carried this quarter: seat expansion in North America, ramp-up of new APAC sites.': { 'zh-CN': '本季度增长来自两处：北美存量扩容、亚太新站点爬坡。', 'en-US': 'Three forces carried this quarter: seat expansion in North America, ramp-up of new APAC sites.' },
    'North America carries 62% of active seats, with 18% expansion and 94% renewal. Average seats per new account moved from 12 to 15, mostly manufacturing clients digitizing their lines.': { 'zh-CN': '北美承载 62% 的活跃席位，扩容率 18%，续约率 94%。新签客户平均席位从 12 提升到 15，多来自制造业客户的产线数字化项目。', 'en-US': 'North America carries 62% of active seats, with 18% expansion and 94% renewal. Average seats per new account moved from 12 to 15, mostly manufacturing clients digitizing their lines.' }
  });

  // —— 侧栏统一后的面包屑整串批次（面包屑整串匹配，组名换词就得配一条）——
  Object.assign(textMap, {
    'Administration / Accounts': { 'zh-CN': '配置中心 / 客户', 'en-US': 'Administration / Accounts' },
    'Administration / Banners': { 'zh-CN': '配置中心 / 轮播', 'en-US': 'Administration / Banners' },
    'Administration / Billing': { 'zh-CN': '配置中心 / 账单', 'en-US': 'Administration / Billing' },
    'Administration / Links': { 'zh-CN': '配置中心 / 友情链接', 'en-US': 'Administration / Links' },
    'Administration / Settings': { 'zh-CN': '配置中心 / 设置', 'en-US': 'Administration / Settings' },
    'Content / All content': { 'zh-CN': '内容 / 全部内容', 'en-US': 'Content / All content' },
    'Content / Orders': { 'zh-CN': '内容 / 订单', 'en-US': 'Content / Orders' },
    'Content / Quotes': { 'zh-CN': '内容 / 报价单', 'en-US': 'Content / Quotes' },
    'People / Members': { 'zh-CN': '成员与安全 / 成员', 'en-US': 'People / Members' },
    'People / Permissions': { 'zh-CN': '成员与安全 / 权限配置', 'en-US': 'People / Permissions' },
    'People / Security': { 'zh-CN': '成员与安全 / 安全', 'en-US': 'People / Security' }
  });
  /* 台账列头：「客户」这个中文已归 Accounts，订单表改用独立中文，避免英文态反查串成 Accounts */
  Object.assign(textMap, {
    'Ordering customer': { 'zh-CN': '下单客户', 'en-US': 'Customer' }
  });

  // —— 运行时生成内容与组件 aria 批次（2026-12-26 全站中文态运行时扫描补漏）——
  // 静态闸门只扫 HTML 源码，组件/脚本生成的文案必须在这里配整串词条，否则中文态会露英文
  Object.assign(textMap, {
    'Toggle': { 'zh-CN': '切换', 'en-US': 'Toggle' },
    'Select option': { 'zh-CN': '选择选项', 'en-US': 'Select option' },
    'Block actions': { 'zh-CN': '块操作', 'en-US': 'Block actions' },
    'Move block up': { 'zh-CN': '上移此块', 'en-US': 'Move block up' },
    'Move block down': { 'zh-CN': '下移此块', 'en-US': 'Move block down' },
    'Duplicate block': { 'zh-CN': '复制此块', 'en-US': 'Duplicate block' },
    'Delete block': { 'zh-CN': '删除此块', 'en-US': 'Delete block' },
    'Remove growth': { 'zh-CN': '移除 growth', 'en-US': 'Remove growth' },
    'Remove regional': { 'zh-CN': '移除 regional', 'en-US': 'Remove regional' },
    'Remove q3': { 'zh-CN': '移除 q3', 'en-US': 'Remove q3' },
    'and': { 'zh-CN': '与', 'en-US': 'and' },
    'Approval request': { 'zh-CN': '待审核请求', 'en-US': 'Approval request' },
    'Q3 Regional Growth Report is ready for your review.': { 'zh-CN': '《Q3 区域增长报告》已可审核。', 'en-US': 'Q3 Regional Growth Report is ready for your review.' },
    'Mark read': { 'zh-CN': '标为已读', 'en-US': 'Mark read' },
    'Import completed': { 'zh-CN': '导入完成', 'en-US': 'Import completed' },
    'products-september.csv imported 124 of 128 records.': { 'zh-CN': 'products-september.csv 已导入 128 条中的 124 条。', 'en-US': 'products-september.csv imported 124 of 128 records.' },
    'New workspace member': { 'zh-CN': '新成员加入', 'en-US': 'New workspace member' },
    'Read': { 'zh-CN': '已读', 'en-US': 'Read' },
    'Jordan Lee joined the Guanlan Operations workspace.': { 'zh-CN': 'Jordan Lee 已加入观澜台运营工作区。', 'en-US': 'Jordan Lee joined the Guanlan Operations workspace.' }
  });

  // —— 订单台账第二页文案（分页的两套预渲染 span 之一，另一套早已存在） ——
  Object.assign(textMap, {
    'Showing 7 to 12 of 41 orders': { 'zh-CN': '显示第 7-12 条，共 41 单', 'en-US': 'Showing 7 to 12 of 41 orders' }
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
