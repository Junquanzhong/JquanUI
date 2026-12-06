# 澄光编辑台 Clarity Editorial

基于 JquanUI 的纯 HTML 内容编辑后台效果展示。设计基准来自 `design-references/articles-reference.png` 和 `design-references/blog-reference.png`，关键词是：留白、摄影内容、编辑感、低对比度、天蓝色交互强调。

本案例没有后端。表单提交、上传、发布、关注等动作全部为前端模拟，状态保存在 `localStorage`，不会发出真实请求。

## 页面

| 页面 | 路径 | 主要内容 |
| --- | --- | --- |
| 工作区首页 | `index.html` | 统计卡、最近文章、快捷入口 |
| 文章画廊 | `pages/articles.html` | 3/6/12 月 Tabs、5 列摄影网格、真实分页 |
| 博客布局 | `pages/blog.html` | 大图 featured、右侧 3 卡、Related posts |
| 文章详情 | `pages/article-detail.html` | hero、状态/标签、修订记录、作者卡、评论 |
| 文章编辑器 | `pages/article-editor.html` | 字段校验、封面选择、预览、草稿/发布 |
| 作者列表 | `pages/authors.html` | 搜索、角色筛选、作者卡 |
| 作者档案 | `pages/author-detail.html` | 统计、关注、作品列表与分页 |
| 媒体库 | `pages/media-library.html` | 文件夹/关键词筛选、多选、上传、Media Picker |
| 登录 | `pages/login.html` | 预填演示账号、显示密码、演示账号填充、校验 |
| 注册 | `pages/signup.html` | 姓名/邮箱/密码/确认密码/条款校验 |
| 资料设置 | `pages/profile.html` | Profile / Security / Notifications 三面板 |
| 编辑日历 | `pages/calendar.html` | 月视图、今日高亮、排期、Upcoming 列表 |
| 搜索 | `pages/search.html` | `?q=` 结果、标题/摘要高亮、空态、标签入口 |

## 交互与数据

- `scripts/clarity-content.js`：25 篇文章、13 位作者、14 个素材、双语字典。文章正文由编辑段落池组合，页面不出现空正文。
- `scripts/clarity-interactions.js`：导航、页头、控制器、分页、Tabs、封面弹窗、媒体选择、表单校验、日历与搜索。
- `scripts/clarity-preferences.js`：明暗主题与中英切换；状态写入 `clarity:preferences`。
- `localStorage`：`clarity:article-overrides`（文章编辑结果）、`clarity:follows`（关注）、`clarity:preferences`（语言/主题）。
- 所有图片来自 `assets/articles/` 本地素材，不使用外链图床。

## 运行

服务根必须是仓库根，页面资源使用 `../../../dist` 与 `../../../assets`：

```powershell
cd E:\Documents\GitHub\JquanUI
py -m http.server 8137 --bind 127.0.0.1
```

打开 `http://127.0.0.1:8137/projects/clarity-editorial/index.html`。

## 验证

```powershell
node E:\Documents\GitHub\JquanUI\scripts\verify-clarity-pages.cjs
node E:\Documents\GitHub\JquanUI\projects\clarity-editorial\scripts\verify-clarity-scripts.cjs
```

静态校验覆盖 13 页、`data-ce-page` 标记、配置先于 Core 加载、组件源断言、本地链接存在性、禁用 Unsplash，以及 25/13/14 数据完整性与各页关键钩子。

## JquanUI 约束

- 页面使用全屏 `ce-stage` / `ce-screen` canvas，主内容在内部滚动。
- 主题配置脚本在 `dist/core/JquanUI@Core.js` 之前加载。
- 组件复用 `dist/components`：Tabs、Pagination、Media Picker、Select、Msg、Popover。
- 页面不使用 page-level `<style>` 与 inline `style=""`；偏好面板的少量样式由 `clarity-preferences.js` 统一注入。
