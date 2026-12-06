# 观澜台 Guanlan Console

基于 JquanUI 的 B 端浅色大屏设计项目。视觉基准来自 `design-references/reference-dashboard.png`，关键词是：浅色、蓝紫、玻璃浮层、柔和 3D、数据驾驶舱。

这是一个**纯 HTML 效果展示**：没有后端、没有真实接口，所有列表、筛选、表单发布、审核流转、回收站、登录注册、导入预览都只在前端状态中模拟，刷新页面后由 `localStorage` 保留演示数据。

## 页面

共 30 个可直接打开的页面，全部位于 `pages/`。

| 分组 | 页面 |
| --- | --- |
| 入口 | `dashboard-preview.html`、`login.html`、`signup.html` |
| 工作区 | `home.html`、`settings.html`、`config.html`、`profile.html`、`notifications.html`、`members.html` |
| 内容 | `list.html`、`detail.html`、`form.html`、`media-library.html`、`import-export.html`、`recycle-bin.html` |
| 栏目与扩展 | `category.html`、`banner.html`、`forms.html`、`form-fields.html`、`form-data.html` |
| 模型与权限 | `model-new.html`、`model-fields.html`、`model-designer.html`、`permissions.html` |
| 运营 | `review-queue.html`、`task-center.html`、`audit-log.html` |
| 错误页 | `403.html`、`404.html`、`500.html` |

## 目录

- `design-references/`：原始参考图与视觉样本。
- `style-extraction/`：设计语言、参数与落地规则。
- `design-system/tokens/`：JquanUI 主题令牌、shortcut 与样式入口。
- `design-system/components/`：业务组件规范。
- `pages/`：30 个可预览页面。
- `scripts/`：交互、演示数据、偏好与分享逻辑。
- `verification/`：视觉校验截图与检查记录。

## 演示数据

`scripts/guanlan-data.js` 提供统一演示数据层：

- 25 条初始内容：13 篇文章、9 个产品、3 条公告。
- 4 位演示成员：Mina Chen、Alex Wu、Sam Rivera、Jordan Lee。
- 5 条回收站记录。
- 12 个栏目（含二级、三级节点）、5 条轮播（图片与视频背景，3 个分组）、4 个自定义表单及其字段 schema、7 条表单提交、3 个内容模型、8 位会员和 1 份全局配置。
- `localStorage` 键：`guanlan:records`、`guanlan:recycle`、`guanlan:auth`、`guanlan:categories`、`guanlan:banners`、`guanlan:forms`、`guanlan:submissions`、`guanlan:models`、`guanlan:config`。
- 公开接口：`window.GuanlanData.records / saveRecords / recycle / saveRecycle / categories / saveCategories / banners / saveBanners / forms / saveForms / submissions / saveSubmissions / models / saveModels / model / config / saveConfig / find / user / auth / signIn / signOut / downloadCSV / reset / resetCMS`。

页面上的新增、发布、归档、删除、恢复、登录等操作都会写入这份前端状态。需要回到初始演示数据时，在浏览器控制台执行：

```js
localStorage.removeItem('guanlan:records');
localStorage.removeItem('guanlan:recycle');
localStorage.removeItem('guanlan:auth');
localStorage.removeItem('guanlan:categories');
localStorage.removeItem('guanlan:banners');
localStorage.removeItem('guanlan:forms');
localStorage.removeItem('guanlan:submissions');
localStorage.removeItem('guanlan:models');
localStorage.removeItem('guanlan:config');
location.reload();
```

也可以直接执行 `GuanlanData.resetCMS();` 恢复 CMS 配置、栏目、轮播、表单、提交和模型。

## 交互范围

- 列表：搜索、类型/状态/负责人/日期筛选、6 条分页、真实计数、全选与批量归档/分配/删除、行菜单查看/编辑/复制/归档/删除、CSV 导出。
- 表单：`?id=` 编辑预填、预览、脏数据标记、必填校验、草稿/发布、发布后跳转详情。
- 详情：按 `?id=` 载入内容，修改状态、编号、摘要、指标、正文段落；Share 复制链接；审核/发布工作流切换。
- 回收站：恢复、永久删除、清空，条数与列表同步。
- 登录/注册：Demo 账号填充、自定义校验、模拟登录跳转、注册提示；不向任何服务提交凭证。
- 导入：校验并生成 6 行预览（4 条可导入、2 条有问题），可模拟插入。
- 设置、通知、个人资料：保存反馈、全部已读、资料保存提示。
- 全局配置：站点、SEO、邮件、上传、安全五组配置，保存后写入本地配置。
- 栏目管理：真实二级、三级栏目树，子栏目紧跟父级递归展示；支持展开收起、模型绑定、启停、子栏目新增、编辑与级联删除。
- 轮播图：仿 PbootCMS 的轮播分组（首页主视觉 / 首页侧栏 / 资源中心），左侧图片或视频背景实时预览，右侧分组内播放队列；支持本地上传、图片/视频 URL、视频封面、分组内排序、启停、编辑和删除。
- 表单与表单数据：表单新增、启停、删除；`form-fields.html` 提供三栏可视化字段构建器；提交记录支持搜索、按表单/状态筛选、详情、处理状态切换和 CSV 导出。
- 内容模型：新增模型并自动生成基础字段；`model-fields.html` 使用 Strapi 风格字段构建器，支持类型面板、拖拽排序、属性检查器和保存。
- 会员中心：会员列表、搜索与等级/状态筛选、等级结构占比、最近活跃、详情、编辑、新增、启停和 CSV 导出。
- 运营总览：4 个实时 KPI、趋势图、审核待办、最近内容、区域分布，以及 Canvas 绘制的旋转地球、节点脉冲和轨道动效。
- 列表页操作区：有筛选的页面把导出、新建等操作放在筛选行右侧；没有筛选但有选项卡的页面放在选项卡下方一行并右对齐，面板内的新增/保存按钮同样靠右。
- 页面跳转：沿用左侧栏一级图标 + 二级悬浮菜单，Workspace、Content、Content studio、Administration 四组覆盖运营总览、工作台、内容库、栏目、轮播、表单、模型、会员、配置等入口；不再额外注入顶部横条导航。内容 Tab、`?type=article|product` 深链与类型下拉仍保持同步。

所有反馈使用页面内的 toast、dialog 与状态标签，不产生真实网络请求。

## 本地预览

服务根必须是仓库根，页面通过 `projects/guanlan-console/` 路径访问：

```powershell
py -m http.server 8137 --bind 127.0.0.1
```

打开 `http://127.0.0.1:8137/projects/guanlan-console/pages/dashboard-preview.html`。

## 校验

```powershell
node scripts/verify-guanlan-pages.cjs
```

静态校验覆盖 30 个页面、共享运行时、数据层记录数/唯一 ID/成员/回收站/栏目层级/轮播分组与图片视频素材/表单/字段 schema/提交/模型/会员/全局配置，以及列表、表单、详情、回收站、登录注册、导入、Dashboard、栏目、轮播、表单、字段构建器、表单数据、会员、模型和配置控制器是否存在；同时检查左侧栏分组入口、轮播分组过滤、媒体上传字段和 FileReader 预览。

```powershell
cd projects/guanlan-console
node ../../dist/cli/jquan-extract.cjs --doctor --input pages --config jquan.config.cjs
```

当前结果：30 个文件、435 个类、492 条规则、0 警告。

## JquanUI 使用约束

- 配置脚本放在 JquanUI Core 之前。
- 页面使用语义 HTML + JquanUI 原子类，不新增页面级 CSS，不写 `style=""`。
- 品牌色、重复阴影、圆角和渐变进入 theme token 或 shortcut。
- 优先复用 `dist/components` 已有能力，业务状态使用 `data-*` 与 ARIA。
- 新增交互后至少检查 1280px 桌面端；390px 窄屏下 Dashboard、全局配置、栏目、轮播、表单、表单数据、新增模型、字段配置的代表页面文档宽度均未溢出，宽表在卡片内部横向滚动。
