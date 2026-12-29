# 伏特 Volt · 电动汽车充电 App 演示

深蓝黑 + 亮青的移动优先充电 App，16 个页面，纯静态、零依赖（除 JquanUI 与 Phosphor 字体）。
同时兼作 **JquanUI 原子引擎能力检验**：全站无页面级 `<style>`、无内联 `style=""`，所有视觉件都在主题层。

- 预览：`http://127.0.0.1:5187/projects/volt/pages/index.html`（在仓库根目录起 `python -m http.server 5187`）
- 端口分配：pitchdeck 5180 / clarity 5181 / greenloop 5182 / lumen 5183 / pulse 5184 / aurum 5185 / **volt 5187**（5186 被系统控件占用）

## 页面

| # | 页面 | 说明 |
|---|------|------|
| 1 | `index.html` | 首页：车辆状态卡（发光车线框）、昨日账单条、快捷四键、附近站点地图、充电套餐 |
| 2 | `map.html` | 附近站点：SVG 路网 + 4 个可点节点 + 定位脉冲 + 筛选与站点列表 |
| 3 | `station.html` | 站点详情：桩位选择（可用/占用/维护）、分时电价、超时占位费、车主评价 |
| 4 | `scan.html` | 扫码启动：扫描框 + 扫描线、手电筒/相册/输桩号、识别成功卡 |
| 5 | `charging.html` | **充电中**：232px SOC 流动环、实时四格数据（会自动跳动）、功率曲线三段切换、停止确认弹层 |
| 6 | `receipt.html` | 充电账单：完成态、分项费用与减免、支付与开票、星级评价 |
| 7 | `history.html` | 充电记录：月度汇总、周柱状图、标签过滤、逐笔明细 |
| 8 | `car.html` | 我的车辆：车线框、电池健康（SOH/循环/快充占比）、充电上限、预约与预热开关 |
| 9 | `plan.html` | 伏特会员：权益卡、三档续费（月/季/年）、权益清单 |
| 10 | `wallet.html` | 钱包：余额滚动、4 种支付方式、自动充值、流水、充值弹层 |
| 11 | `coupons.html` | 优惠券：带虚线切口的券卡、已用态置灰、兑换码 |
| 12 | `notifications.html` | 通知：分类分段、未读点、充电/占位/活动/系统四类 |
| 13 | `onboarding.html` | 首次引导：三步指示、品牌横滑、车型单选、权限开关 |
| 14 | `support.html` | 帮助与报障：快捷入口、报障表单（含照片位）、FAQ 折叠 |
| 15 | `invoice.html` | 开具发票：选单、抬头类型、表单、汇总 |
| 16 | `me.html` | 我的：会员状态、累计数据、三组菜单、版本信息 |

底部导航五项：首页 / 地图 / [扫码 FAB] / 记录 / 我的；`charging`、`receipt`、`invoice` 等流程页改用固定底部操作条。

## 设计语言

| 角色 | 值 |
|------|-----|
| canvas | `#050A14` |
| surface / soft / field | `#0A1220` / `#0F1B2D` / `#061020` |
| line | `#17293F` |
| ink / muted / faint | `#E8F4FF` / `#8FA6C4` / `#5A718E` |
| primary（亮青） | `#2FE6FF` |
| primary-deep | `#12B8D8` |
| volt（充电绿） | `#3DFFA8` |
| indigo / amber / danger | `#6E8CFF` / `#FFB84D` / `#FF5E7A` |

- **深蓝黑底 + 单色亮青**：所有"状态"都用亮青表达（环、曲线、主按钮），绿色只留给"电"（电量、已充 kWh、会员省下的钱），琥珀色留给"占位/低电量/维护"。
- **点阵环境**：`.vt-dots` 用 18px 圆点阵 + 顶部遮罩，给深色底一点"工程感"，不做满屏网格。
- **hero 卡**：`.vt-hero` 顶部有 1px 渐隐青光边，告诉眼睛"这是当前最重要的卡"。
- **荧光描边**：`.vt-edge` 用 `padding-box / border-box` 双层渐变，只给"进行中"和"推荐"用两处。

## 技术要点

**1. 手绘发光车线框**（`index` / `car`）
`viewBox="0 0 320 120"`，一条主轮廓 path + 两段轮拱弧 + 四个底盘线段拼成车身；车窗、轮圈、门把手、后视镜放 `.vt-car-dim`（35% 透明度），只有车灯与充电口放 `.vt-car-pulse` 做呼吸。外层 `filter: drop-shadow(0 0 10px rgba(47,230,255,.45))` 出光。
车轮中心压在车底线（y=92）、半径 16，上半圆留在车内，读起来是"轮子嵌进车身"而不是"四个圈贴在外面"。

**2. SOC 流动环**（`.vt-ring`）
三层叠：
- 底层 `conic-gradient(from -90deg, 青 0 var(--pct), 白7% var(--pct) 100%)` —— 进度本身
- `::after` inset 17px 的径向渐变内圆 —— 挖出"环"
- `::before` 一段 `conic-gradient` 只占 10% 的亮青白，用 `mask: radial-gradient(...)` 裁成环带，再 `animation: spin 2.8s linear infinite` —— 环上跑的高光

`--pct` 由 JS 每 2.6s +0.1%，所以"充电中"是真的在往前走。

**3. 实时数据**
`vt-shell.js` 的 `initLive()` 用一个 2.6s 的 `setInterval`：SOC +0.1%、kWh +0.02、功率在 121±3 抖动、剩余分钟按 `(92-pct)*0.72` 反算。四个数字一起动，才像真的在充。

**4. 地图全 SVG**
路网 `.vt-road`（7px 暗灰）/ `.vt-road-thin`（4px）、虚线 `.vt-route`（`stroke-dashoffset` 动画出"流动"）、节点 `<g class="vt-node">` 内含圆底 + 闪电 path + `<text>`、当前定位用 `.vt-me-dot` + `.vt-me-ring`（`transform-box: fill-box` 做脉冲）。
**不用 HTML 绝对定位**——那样必须写 `style="left:.."`，与"禁内联样式"的约束冲突。

**5. 曲线切换**
`SERIES` 里存三条 path 的 `d`，分段按钮切 `data-key` 时同时改 `[data-series-path]` 与其面积 `[data-series-area]`，不用重绘整张图。

**6. 底部弹层**
`.vt-sheet` 默认 `translateY(102%)`，`data-open="true"` 时归零 + `.vt-veil` 淡入；`Esc` 与点遮罩都能关。停止充电、充值两处用它。

## 踩坑记录

1. **`vt-btn` 不要内置 `w-full`**。底部并排"报障 + 停止充电"时无法局部覆盖宽度，改成默认自适应、需要整宽的页面自己加 `w-full`。
2. **`vt-btn-ghost` 与 `vt-btn` 默认高度要对齐**。ghost 原来 `py-2.5`、主按钮 `py-3.5`，并排时差 8px 非常明显，统一到 `py-3.5`。
3. **透明档位只用已验证的**：`/12`、`/10`、`/5`、`/8` 可用；`/3`、`/35` 会静默失效（写成 `/5`、`/30`）。
4. **不要用 `!` 重要修饰符**（如 `!border-solid`）。JquanUI 4.75 不吃，改成专门的类 `.vt-upload-file`。
5. **地图节点要避开浮层控件**。"回到定位"在左下、"缩放"在右下，节点文字若落在 y>190 会被压住；第一次排布就踩了，第二版把四个站点的文字全部压到 y<180。
6. **`conic-gradient` 高光不要用 `mix-blend-mode: screen`**。白色 screen 到青色上会变灰，读起来像"环脏了"；直接不混合、颜色改成 `rgba(196,250,255,.95)` 才干净。
7. **`data-filter-group` 里的日期分组标题**也要给 `data-tag="__none"`，否则过滤时标题留在原地、下面空一片。
8. **金额类文案必须自洽**。最初账单顶部写 `¥46.66`、明细合计 `¥28.74`，视觉验收时一眼看出矛盾——先把"电费 + 服务费 − 会员折扣 − 优惠券"算清楚，再回填所有页面。

## 验收

```bash
node scripts/verify-volt.cjs   # ✓ 全部通过 · 16 页 · 128.7 KB
```

闸门校验：`<html lang>`、title 前缀、description、theme-color、四条引用（主题层 / tokens / JquanUI 4.75 CDN / 本地兜底 / vt-shell）、无 `<style>`、无内联 `style=""`、无 `href="#"`、所有 `vt-*` 类在主题层有定义、所有 `ph-*` 图标在 phosphor 中存在、站内 `.html` 链接可达。

截图：`verification/v-<page>-390.png` ×16、`v-{index,charging,map}-1440.png` ×3，已逐张目视验收。

## 与其它演示项目的分工

| 项目 | 形态 | 视觉主线 |
|------|------|----------|
| pitchdeck | 企业门户，多页 + i18n | 深色 + 自定义光标 + Three.js |
| guanlan-console | B 端后台，42 页 | 浅色数据密集 |
| clarity-editorial | 内容编辑台 | 性冷淡、大留白 |
| greenloop | 固废回收双角色 App | 绿色环保 |
| lumen | 音乐播放器 App | 三套渐变主题 |
| pulse | AI 助手 App | 玻璃拟态 + 全息球 |
| aurum | 加密钱包 App | 纯黑 + 荧光黄绿 + 金属币 |
| **volt** | **充电 App** | **深蓝黑 + 亮青 + 发光线框 + 实时曲线** |
