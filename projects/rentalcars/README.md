# Rove 漫行 · 租车 App 演示

近黑底 + 电蓝光的移动优先租车 Web App，18 页可点通流程，基于 **JquanUI 4.75.0**（CDN 优先，本地 dist 兜底）与 `rv-` 私有设计系统构建。

> 演示项目：所有门店、车辆、价格、订单均为虚构数据，不含真实业务逻辑。

## 目录

```
projects/rentalcars/
├── assets/cars/               4 张车型影棚渲染图（1200×750，共 ~324 KB）
├── design-system/tokens/
│   ├── rv.config.js           色板 / 圆角 / 阴影 / 16 个 rv- 快捷类
│   ├── rv-theme.css           壳层、分段、开关、单选、进度、环形、徽章、dock、弹层、动效
│   └── rv-ui.css              租车专用件：车型卡、流程、计时器、手机钥匙、二维码、地图、底部操作条
├── scripts/
│   ├── rv-shell.js            13 个交互初始化
│   └── verify-rove.cjs        静态闸门
├── pages/                     18 个页面
└── verification/              验收截图（390 移动态 + 1440 桌面态）
```

## 页面清单

| 分组 | 页面 | 职责 |
| --- | --- | --- |
| 引导 | `onboarding.html` | 品牌欢迎、三个卖点、开始用车 |
| 主流程 | `index.html` | 租期搜索、本周推荐、附近可租、会员里程 |
| | `cars.html` | 车型列表、5 段分类、筛选弹层 |
| | `car.html` | 车型详情、参数、亮点、底部预订条 |
| | `booking.html` | 确认订单、5 步流程、附加服务、费用明细 |
| | `pay.html` | 支付方式单选、优惠券、指纹确认、成功回执 |
| 用车 | `unlock.html` | 手机钥匙（解锁/上锁）、鸣笛闪灯、剩余时长与里程 |
| | `trip.html` | 行程详情、取车码二维码、行程节点、门店、费用 |
| | `trips.html` | 行程列表（进行中 / 已完成 / 已取消） |
| | `map.html` | 门店地图、Pin 选中、附近门店列表、导航条 |
| | `station.html` | 门店详情、服务设施、在店可租、到店指引 |
| 交易与账号 | `insurance.html` | 四档保障方案、逐项对比表 |
| | `invoice.html` | 账单汇总、押金状态、开票申请弹层 |
| | `license.html` | 驾照认证（上传、表单、准驾车型选择） |
| | `profile.html` | 会员里程、行程统计、账号与用车偏好 |
| | `notifications.html` | 通知分类、未读态、标记已读 |
| | `support.html` | 客服入口、6 条常见问题、出险报案流程 |
| 样式 | `states.html` | 加载骨架、空状态、网络异常、校验失败 |

## 设计语言

| Token | 值 | 用途 |
| --- | --- | --- |
| `canvas` | `#07080B` | 页面底 |
| `surface` / `soft` | `#101319` / `#161A22` | 卡片 / 次级块 |
| `line` | `#232836` | 描边、分隔 |
| `ink` / `muted` / `faint` | `#F2F4F9` / `#9BA3B6` / `#5F6779` | 三级文字 |
| `primary` | `#2F6BFF` | 主操作、选中态、发光 |
| `primary-soft` | `#12233F` | 主色低饱和底 |
| `sky` / `mint` / `coral` / `amber` | `#7FD4FF` / `#2BD9A8` / `#FF6B5B` / `#FFB84D` | 信息 / 成功 / 警示 / 提醒 |
| `card` / `field` | `22px` / `16px` | 卡片与输入圆角 |

层级靠 **内描边 + 蓝光** 而不是投影堆叠：卡片统一 `1px solid line` + 极低对比的 `shadow-card`，主操作才用 `shadow-blue`。车身图是深底影棚渲染，直接与深色 UI 融合，不加白底容器。

## 交互能力（`rv-shell.js`）

| init | 触发 | 行为 |
| --- | --- | --- |
| `initSeg` | `[data-seg]` | 切换 `aria-selected`，供 `seg` 高亮 |
| `initSwitch` | `[data-switch]` | 切换 `aria-checked`，滑块位移 |
| `initRadio` / `initCheck` | `[data-radio-group]` | 单选互斥、方案联动 |
| `initSheet` | `[data-sheet-open]` | 弹层 + 遮罩 + 锁滚动 + Esc |
| `initBar` | `[data-bar]` | 进度条按横向/纵向分别写尺寸 |
| `initArc` / `initCount` | `[data-arc]` / `[data-count]` | 环形描边、千分位滚动 |
| `initFilter` | `[data-filter-group]` | 车型筛选，联动空态 |
| `initQr` | `[data-qr]` | FNV + xorshift 生成 25×25 伪二维码（`currentColor`） |
| `initKey` | `[data-key-toggle]` | 手机钥匙上/解锁，切图标与文案 |
| `initCopy` | `[data-copy]` | 复制取车码、邮箱 |
| `initReveal` | `.rv-rise` | 逐级上浮入场 |

## 跑起来

```powershell
cd "D:\OneDrive\Documents\web\JquanUI V3.2"
python -m http.server 5190
# http://127.0.0.1:5190/projects/rentalcars/pages/index.html
```

闸门：

```powershell
node projects/rentalcars/scripts/verify-rove.cjs
# ✓ 18 页 · 160.1 KB · 版本 20261228-a3
```

闸门覆盖 8 项：引用顺序、版本号唯一且为当前版本、禁 `<style>` / 内联 `style=""` / `href="#"` / 分数宽度 `w-x/y` / 小数透明度 `< /10` / 连续空格、`rv-` 类必须存在定义、`ph-*` 图标必须存在、站内链接与图片可达、反向可达提示。

## 工程约定（踩过的坑）

1. **`<button>` 上的 `background` 简写会静默失效**：所有带背景的胶囊、钥匙圆钮、方案卡都写成 `body.rv-app .rv-xxx` 前缀提权。
2. **`.rv-pill` 带 `flex: 1`**：放进 `justify-between` 的头部会被拉伸成整行宽，小尺寸胶囊改用原子类自写。
3. **`.rv-seg` 的子按钮高亮只认 `aria-selected`**，不要自造 `rv-seg-on`。
4. **`.rv-switch` 只认 `aria-checked`**（配 `role="switch"`），没有 `-on` 修饰类。
5. **分数宽度 `w-4/5`、含逗号/括号的任意值、`!important` 都不可靠**：骨架条改用 `w-32 / w-40`，图片渐变遮罩写成 `.rv-scrim` 类。
6. **底部 dock / 操作条会盖住最后一块内容**：每页末尾补 `data-spacer` 留 80px 余量。
7. 滚动条：手机框外层 3px 细条随主题变色，滚动区内部彻底隐藏（CDP 截图看不到滚动条不代表没生效）。

## 验收

`verification/` 内为当前版本截图：18 张 390×844 移动态，3 张 1440×950 桌面态（`v-index-1440` / `v-unlock-1440` / `v-profile-1440`）。桌面态是手机框居中 + ambient 蓝光，不做响应式重排——这是移动 App 演示的刻意选择。
