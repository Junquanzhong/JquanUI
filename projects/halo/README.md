# 衡光 Halo · 卡路里与营养 App

浅色蓝系的移动端健康管理演示站：记录饮食、拍餐识别、营养拆解、体重趋势、AI 营养师对话。既是可交付的企业案例，也是 JquanUI 原子引擎在**浅色 + 弧环 + 俯视餐盘**这类图形上的能力检验。

- 端口：`5188`（在仓库根 `JquanUI V3.2` 下起服）
- 入口：`http://127.0.0.1:5188/projects/halo/pages/index.html`
- 引擎：JquanUI 4.75.0（CDN `core.min`，带本地 `dist` 兜底）
- 页面版本号：`?v=20261227-h9`

## 页面（15）

| 页 | 文件 | 内容 |
| --- | --- | --- |
| 今日 | `index.html` | 蓝色 hero 大弧环 1286/2000、四快捷键、三餐清单、三层营养环、喝水杯、打卡条 |
| 拍餐 | `scan.html` | 取景框、俯视三色分格餐盘、识别标签、份量增减、合计 592 kcal、修正弹层 |
| 餐次 | `meal.html` | 33% 弧环 hero、四项食物分解带条形、本餐营养占比、餐后建议、编辑弹层 |
| 日记 | `diary.html` | 周条、汇总、按餐次四条、本周柱图、常吃横滑 |
| 添加 | `add.html` | 搜索、六类过滤、常吃七项带圆形加号、最近添加、自定义弹层 |
| 运动 | `exercise.html` | 80% 绿环、六宫格快记、今日两条、时间线竖柱、净热量 968 |
| 体重 | `weight.html` | 68.4 kg、下降曲线、BMI/体脂/骨骼肌、双环体成分、目标进度、步进记录 |
| 趋势 | `trend.html` | 日均 1742、七根竖柱、三格、六轴雷达、体重小图、三条洞察 |
| 计划 | `plan.html` | 2000 kcal hero、三目标单选、节奏分段、热量来源四行、30/45/25 分配、三开关 |
| 食谱 | `recipe.html` | 搜索、五 chips、建议卡、大封面菜谱、四条更多、一周菜单 CTA |
| 营养师 | `coach.html` | AI 对话三轮、数据清单、推荐菜卡、底部输入条 |
| 成就 | `achievements.html` | 12 天 hero、七格打卡、里程碑、六枚徽章、动态 |
| 我的 | `profile.html` | 头像 hero、三格、身体数据、设备、设置、退出弹层 |
| 引导 | `onboarding.html` | 三层错开环、大标题、三目标单选、下一步 |
| 状态 | `states.html` | 骨架 / 空态 / 断网 / 权限 / 错误 |

## 设计 token

`design-system/tokens/halo.config.js` 只放**值**（颜色 / 圆角 / 阴影），不含 component 规则；`halo-theme.css` 里用 raw CSS 写组件与图形。

- 底 `#F2F6FC`、卡 `#FFFFFF`、软 `#EAF1FB`、线 `#E3EAF6`、字 `#0F2137`、次 `#5C7290`、弱 `#93A6BE`、输入 `#F5F8FE`
- 主 `#2F6BFF`、天蓝 `#3FC0FF`、薄荷 `#20C9A0`、珊瑚 `#FF8A5B`、琥珀 `#FFB020`、紫 `#7C6BFF`
- 圆角：卡 22 / field 16 / pill 999；阴影：`card` `float` `phone` `blue`

## 技术要点

**弧环**：SVG `<circle>` 的 stroke 起点在 3 点、方向是逆时针，所以 `.ha-arc` 必须写 `transform: rotate(var(--ha-rot,-90deg)) scaleX(-1)` —— 先镜像成顺时针，再旋转让起点落在 12 点。三层环用 `--ha-rot` 错开缺口（默认 -90 / -30 / -150），避免三条缺口叠在一处。进度由 `data-arc` 在 `pathLength=100` 上设 `stroke-dasharray`，900 ms 过渡。

**俯视餐盘** `.ha-plate`：`conic-gradient` 三色分区 + 外圈白环与淡蓝描边；`::before` 用 `repeating-conic-gradient` 画三条白色分格缝并带一点径向高光；`::after` 用点阵 `radial-gradient` 配 `mask-image` 只在橙区露出米粒。

**竖柱** `.ha-vbar`：容器 56px 高、柱宽 12px，内部 `<i>` 由 `data-bar` 设百分比高度（`data-bar` 可写在容器或 `<i>` 上，脚本两种都认）。横柱同理走 `.ha-bar`。

**其他组件**：`.ha-hero` 蓝渐变 + 双光斑、`.ha-ai-dot` 32px 渐变圆、`.ha-cover` 152px 封面、`.ha-plus` 圆形加号、`.ha-plate`、`.ha-donut`、`.ha-opt` 单选卡、`.ha-switch` 开关、`.ha-sheet` 底部弹层、`.ha-dock` 悬浮 dock。

**交互层** `scripts/ha-shell.js`（12 个 init）：`data-switch`、`data-radio-group`、`data-check`、`data-seg`（含 `data-key` 切曲线数据）、`data-sheet-open/close`（蒙层 + Esc）、`data-count`（IntersectionObserver）、`data-bar`、`data-arc`、`data-step`、`data-cup`、`data-filter-group`、`data-reveal`。

**两个坑（已修）**：
1. `<button>` 上的背景渐变会被按钮 UA 样式吃掉，宽高生效但背景静默为 `none` —— `.ha-plus` / `.ha-dock-fab` / `.ha-btn-danger` 全部加 `body.ha-app` 前缀提高特异性才对。
2. 体重与趋势是**下降**曲线，SVG 原始 path 必须写成"左上 → 右下"；照着上升写，视觉就反了。

## 运行

```powershell
# 在仓库根启动（端口已占用则跳过）
Start-Process python -ArgumentList "-m","http.server","5188" -WorkingDirectory "D:\OneDrive\Documents\web\JquanUI V3.2" -WindowStyle Hidden
```

浏览器打开 `http://127.0.0.1:5188/projects/halo/pages/index.html`。

## 验收

```powershell
cd projects\halo
node scripts/verify-halo.cjs
```

闸门检查：每页 meta theme-color、7 项引用顺序与版本号一致、禁 `<style>` 与 inline `style=""`、禁 `href="#"`、`ha-*` 类必须在 theme 里定义、`ph-*` 图标必须在 phosphor 中存在、站内链接可达、class 连续空格告警。

当前：`✓ 全部通过 · 15 页 · 134.3 KB`

截图在 `verification/`：`h-<page>-390.png` × 15、`h-{index,trend,coach}-1440.png` × 3。
