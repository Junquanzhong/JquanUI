# Lilac 丁香 · 备考学习分析与专注管理 App

移动优先的学习类 Web App 演示项目，紫色系（淡薰衣草画布 + 紫罗兰主色 + 黄绿荧光提亮），20 页，K12/考研备考场景。与 Stride（浅青运动）、Mint（深墨绿钱包）、Prism（理财分账）同属移动演示矩阵，色相与信息结构互相区分。

- 入口：`http://127.0.0.1:5193/projects/lilac/pages/index.html`
- 起服：`python -m http.server 5193`，工作目录 `D:\OneDrive\Documents\web\JquanUI V3.2`
- 版本：`20261228-l3`（页面 `?v=` 与闸门 `VER` 同步）
- 依赖：JquanUI 4.75 Core（CDN + 本地 dist 兜底）、Phosphor icons（regular + fill）

## 页面（20）

| 分组 | 页面 |
| --- | --- |
| 启动与首页 | `onboarding`（三步引导 + 每日目标选择）、`index`（今日环 + 周条 + 计划勾选） |
| 专注与数据 | `focus`（沉浸深色计时器 + 白噪音）、`stats`（周柱状 + 热力图 + 科目分布）、`calendar`（连续打卡 + 月历） |
| 计划与科目 | `plan`（日/周/月 + 时间线 + 新建任务 sheet）、`subjects`（科目列表 + 分段筛选）、`subject`（单科详情 + 章节掌握） |
| 练习与复习 | `quiz`（答题 + 选项态）、`result`（成绩环 + 逐题结果）、`review`（错题本 + 记忆曲线） |
| 笔记 | `notes`（筛选列表）、`note`（排版正文 + 底部双按钮） |
| 课程 | `courses`（课程库 + 筛选）、`course`（大图详情 + 章节目录） |
| 其它 | `assistant`（AI 对话 + 建议卡）、`rank`（排行榜）、`profile`（个人中心 + 设置开关）、`notifications`（分类通知 + 全部已读）、`states`（加载/空/失败/离线四态） |

底部 dock 统一 5 项：今日 / 计划 / FAB 专注 / 数据 / 我的；详情页用 `li-bottombar` 或 `li-composer` 取代 dock。

## 色板

canvas `#F7F5FF` · surface `#FFFFFF` · soft `#EFEAFF` · line `#E3DDF7` · ink `#1A1433` · muted `#6A628F` · primary `#6C4CF1`（deep `#4523C9`）· lime `#DDF06A` · mint `#2BB79A` · sky `#4C8DF6` · amber `#F0A83C` · coral `#F0607E` · violet `#A78BFA`。

圆角 card 24 / field 16 / pill 999；语义色文字一律配 `-deep` 变体，浅色项目显式 `color-scheme: light`。

## 脚本契约（`scripts/li-shell.js`）

`data-seg` 分段过滤 · `data-filter-group` chip 过滤 · `data-switch` 开关 · `data-radio-group`/`data-radio` 单选 · `data-week` 周条 · `data-sheet-open/close` 底部弹层 · `data-bar` 进度 · `data-arc` 环形 · `data-count`（含 `data-count-dec` / `data-count-fix` / `data-count-cur`）计数 · `data-timer` 计时器 · `data-check` 计划勾选 · `data-copy` 复制 · `data-read-all` 通知全部已读。

本版新增：`data-read-all`（清空所有 `.li-dot-unread` 并置灰按钮）、`data-count-fix` 固定小数位、`initCheck` 勾选同步 `[data-checkable]` 的 `data-done`。

## 专属组件（`li-ui.css`）

`li-heat` 热力图 · `li-cal` 月历 · `li-ord` 时间线序号 · `li-tile` · `li-prose` 正文排版 · `li-opt-right/opt-wrong` 判定态 · `li-tint-*` 图标底片 · `li-check` 勾选圆 · `li-chip-on` · `li-btn-square` · `li-avarank` · `li-set-i` · `li-skel-box`。

## 闸门

```
cd projects\lilac
node scripts/verify-lilac.cjs
```

校验 20 页字节/版本唯一、head 引用顺序、`li-` 类必须有定义、`ph-*` 图标存在、站内链接与图片可用、禁内联 style 与禁用写法（`w-[..px]`、`bg-[#hex]`、`bg-white/1-7`、`h-[1px]` 等）。

## 已知取舍

- 纯静态演示：分段筛选、开关、计时器、弹层、勾选为真实交互；列表数据为静态示例，不接后端。
- 移动视口（≤460px）自动满屏并隐藏 notch；桌面视口画布带紫雾网格与手机框外发光。
