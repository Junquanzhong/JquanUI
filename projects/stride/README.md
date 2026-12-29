# Stride 步野 · 运动健身 App 演示

JquanUI 原子引擎做的第七个移动 App 演示项目，浅色系（前面 Rove 是深色），
浅青底 + 深青主色 + 青柠荧光点缀。既是可交付的企业案例，也是引擎能力的检验。

- 预览：`python -m http.server 5191`（仓库根目录），入口 `projects/stride/pages/index.html`
- 技术：JquanUI 4.75.0 Core（CDN + 本地兜底）、Phosphor Icons、纯静态 16 页

## 页面

| 页面 | 说明 |
| --- | --- |
| `onboarding.html` | 欢迎引导：跑者大图、三条卖点、分页点 |
| `index.html` | 今日：步数环 8,432 / 10,000、周历、推荐课、四快捷入口 |
| `workouts.html` | 课程库：分类 seg 联动筛选、横滑精选、课程列表 |
| `workout.html` | 课程详情：大图浮层按钮、教练卡、三格数据、器械、动作清单 |
| `live.html` | 运动中（深青沉浸）：计时、心率区间、当前动作、下一动作、暂停 |
| `summary.html` | 训练总结：完成卡、心率曲线、动作完成度、成就解锁 |
| `plan.html` | 训练计划：本周进度、周历、今日三项、下周预览、调整弹层 |
| `coach.html` | AI 教练：对话气泡、数据徽章、建议清单、底部输入条 |
| `stats.html` | 数据：步数竖柱、三格汇总、训练分布、个人最佳 |
| `body.html` | 身体数据：体重趋势、体脂肌肉、围度、记录弹层 |
| `nutrition.html` | 饮食：热量环、三大营养素条、三餐、喝水 |
| `sleep.html` | 睡眠：得分环、阶段分布、一周柱、改善建议 |
| `challenges.html` | 挑战与排行：主挑战、好友榜单、可参加挑战 |
| `profile.html` | 我的：累计数据、徽章墙、设置列表 |
| `notifications.html` | 通知：分类 seg、未读点、今天/更早分组 |
| `states.html` | 状态样式：骨架、空状态、网络异常、训练中断恢复、灰度中 |

## 设计系统

`design-system/tokens/`

- `sd.config.js` — 色板与快捷类。canvas `#F1F7F5`、primary `#0E7C6B`、lime `#CBF25B`；
  语义色（mint / sky / amber / coral / violet）都配了 `-deep` 版本，专门给浅底上的彩色文字用。
- `sd-theme.css` — 手机壳、状态栏、seg、switch、radio、进度条、竖柱、环、7 色徽章、
  横滑轨、底部 dock（白玻璃 + lime 描边的 FAB）、遮罩与弹层、骨架、动效（rise 6 级），
  末尾是 `body.sd-live` 深色沉浸段与心率区间配色。
- `sd-ui.css` — 胶囊按钮、图片块、课程卡、三格数据、周历、心率区间、计时器、底部条、
  肌群、成就徽章、引用块、占比条、对话气泡与输入条、排行名次。
- `scripts/sd-shell.js` — 13 个交互初始化，全部走 `data-*`，文件头写了约定。

动效统一 `cubic-bezier(0.22, 1, 0.36, 1)`，进出场用 `sd-rise` 逐段错开。

## 交互约定

| 属性 | 行为 |
| --- | --- |
| `data-seg="key"` + 子项 `data-filter` | 分段切换，命中 `[data-seg-key=key]` 的元素按 `data-tag` 过滤 |
| `data-switch` / `data-radio-group` | 开关（写 `aria-checked`）、单选（写 `aria-checked` + `.sd-opt-on`） |
| `data-week` / `data-week-day` | 周历单选 |
| `data-sheet-open="id"` / `data-sheet-close` | 底部弹层开合 |
| `data-bar="72"` | 进度条宽度，父级是 `.sd-vbar` 时改写成高度 |
| `data-arc="84"` | 环形进度，挂在 `.sd-ring-wrap` 上，写到内部 `.sd-arc-fill` 的 dash |
| `data-count="8432"` | 数字滚动，`data-count-dec` 走千分位 |
| `data-timer` + `data-timer-toggle` | 计时，内部 `[data-timer-mm]` / `[data-timer-ss]` |
| `data-copy="文本"` | 点击复制 |

## 验收

```bash
node scripts/verify-stride.cjs
```

检查 8 项 head 引用顺序、同页 `?v=` 唯一、禁用写法（页面级 `<style>`、内联 `style`、
`href="#"`、分数宽度、`w-[..px]` / `w-[..%]` 任意值宽度、`bg-white/<10`）、
`sd-` 类是否有定义、`ph-*` 图标是否存在、站内链接与图片是否可达、页面是否被引用。

截图存 `verification/`，390×844 手机态 16 张 + 1440×950 桌面态 3 张。

### 本轮踩到的坑

- `w-[262px]`、`w-4/5` 这类宽度静默失效 → 改 `sd-course-w` / `sd-thumb` 固定类。
- `.sd-bar > i` 的渐变会吃掉子元素上的 `bg-sky` 等原子类 → 颜色挂到 track 上（`sd-bar-sky`）。
- 环的正确写法是 `.sd-ring-wrap[data-arc]` + `svg.sd-arc` + `circle.sd-arc-track/.sd-arc-fill`，
  把 `sd-arc` 当 circle 用会渲染成实心黑圆。
- `.sd-bar-thin` 只是高度修饰，必须同时带 `.sd-bar`。
