# Prism 棱镜 · 数字银行 App 演示

一套移动优先的数字银行 Web App 演示站，18 页。既是可直接演示交付的银行/钱包类产品案例，也是 JquanUI 原子引擎的能力检验。

- 视觉方向：紫渐变 + 白卡 + 橙色斜切片，对标 Prakthis 风格的数字银行 UI
- 技术底座：JquanUI 4.75.0 Core（CDN，本地 `dist` 兜底）、Phosphor Icons
- 全部页面单文件 HTML，无框架、无构建；纯语义原子类 + 三个自有 CSS/JS 文件

## 预览

```powershell
# 在仓库根目录起服
python -m http.server 5189
# 打开
http://127.0.0.1:5189/projects/prism/pages/index.html
```

桌面浏览时页面居中显示为 390×844 的手机框，移动端直接全屏铺满。

## 页面清单（18）

| 页面 | 内容 |
| --- | --- |
| `index.html` | 首页：账户总额 hero、转账/收款、新客促销、四快捷入口、收支开口环、最近交易 |
| `assistant.html` | 账务助手：AI 对话、建议胶囊、交易摘要卡、底部输入条 |
| `card.html` | 卡片管理：白卡 + 橙斜片 + 芯片、额度、快捷操作、境外/线上/无卡三开关 |
| `transfer.html` | 转账：收款人、金额大字带光标、快捷额、备注、12 键数字盘 |
| `request.html` | 收款：伪二维码、指定金额、保存图片、三种收款方式 |
| `pay.html` | 付款码：确定性伪二维码、付款方式、限额提示 |
| `scan.html` | 扫一扫：深紫取景框 + 四角 + 扫描线、相册/付款码、扫描记录 |
| `transactions.html` | 流水：收支汇总、筛选 chips、按日分组 |
| `tx.html` | 交易详情：金额、商户、七行明细、加备注/分账/争议 |
| `accounts.html` | 我的账户：净资产 hero、活期/储蓄/信用卡三张账户卡 |
| `budget.html` | 本月预算：已用环、五类额度条、助手建议 |
| `analytics.html` | 统计：收支开口环、近六个月柱图、支出分类排行 |
| `bills.html` | 账单：待缴 hero、本月待缴四项、自动扣款开关 |
| `goals.html` | 储蓄目标：总进度环、三个目标卡（首付/旅行/应急金） |
| `profile.html` | 我的：会员卡、信用分/等级/积分、四组设置入口 |
| `onboarding.html` | 开户：品牌 hero、三步进度、手机号表单、协议勾选 |
| `states.html` | 状态样式：加载骨架、空状态、断网、无权限、异常 |
| `support.html` | 客服：在线人数 hero、四条高频问题、三种联系方式、安全提示 |

## 目录结构

```
projects/prism/
├─ pages/                       # 18 个页面
├─ design-system/tokens/
│  ├─ prism.config.js           # JquanUI 配置：色板、圆角、阴影、pr- 快捷类
│  ├─ prism-theme.css           # 壳层与通用组件：手机框、顶栏、分段、开关、弹层、横滑、进度条、环
│  └─ prism-bank.css            # 银行专用组件：hero、卡面、二维码、数字盘、气泡、消费环、取景框
├─ scripts/
│  ├─ pr-shell.js               # 交互层（15 个 init）
│  └─ verify-prism.cjs          # 静态闸门
├─ verification/                # 验收截图（18 张 390 手机态 + 3 张 1440 桌面态）
└─ README.md
```

## 交互（pr-shell.js）

| init | 说明 |
| --- | --- |
| switch / radio / check | 开关、单选、复选的状态与 `aria-*` 同步 |
| seg | 分段控件，点击切换 `aria-selected` |
| sheet | 底部弹层：`data-sheet-open` / `data-sheet-close` + 遮罩 |
| bar / count / cup | 进度条与环形充能（`data-bar` 自动区分横向宽度与竖向高度） |
| arc | SVG 环 `pathLength=100` + dasharray |
| step | 步骤条推进 |
| filter | 流水按标签筛选（`data-filter-group` + `data-tag`） |
| reveal | 滚动进场（`pr-rise-1..6`） |
| mask | 余额打码（`data-mask-toggle` → `body.pr-secret`） |
| pad | 数字键盘：全局唯一输出源、千分位格式化、删除/清零/快捷额 |
| qr | 确定性伪二维码（FNV + xorshift，25×25，含三定位符），`data-qr` 作为种子 |

所有交互都只操作 class 与 `aria-*`，没有内联样式写入视觉，页面里也没有 `<style>` 与 `style=""`。

## 静态闸门

```powershell
cd projects/prism
node scripts/verify-prism.cjs
```

逐页检查：`theme-color`、8 项资源引用顺序、同页 `?v=` 唯一、禁 `<style>` / `style=""` / `href="#"`、`pr-` 类是否在样式或配置中真实存在、`ph-*` 图标是否在对应 weight 中存在、站内链接可达、class 连续空格、反向可达性。

当前结果：

```
✓ 全部通过 · 18 页 · 136.6 KB · 版本 20261228-r5
```

## 缓存穿透

页面引用统一带 `?v=20261228-r5`。改 CSS / JS 后把 18 页的版本号一起 bump，避免浏览器用旧样式。
