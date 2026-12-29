# 动效

前端动画先回答一个问题：这次动效是让状态变化可被看见，还是只是让页面看起来在动。前者必须做，后者不做。

可用性：语义令牌、`motion-fast|base|slow`、`ease-*` 与通用 `@keyframes` 自 4.76 起提供。项目里先读 `JquanUI.version`，低于 4.76 用数字刻度（`duration-150`、`duration-200`、`ease-out`）与主题 `keyframes` 自己声明，不要引用不存在的类。

## 令牌

| 令牌 | 值 | 用在哪 |
|---|---|---|
| `--jq-motion-1` | 120ms | 微交互：hover、按下、勾选、颜色切换 |
| `--jq-motion-2` | 180ms | 状态切换：开关、展开、浮层进出 |
| `--jq-motion-3` | 240ms | 面板、抽屉、轮播 |
| `--jq-motion-4` | 320ms | 全屏层、页面转场 |
| `--jq-ease-standard` | `cubic-bezier(.2,0,0,1)` | 默认 |
| `--jq-ease-decel` | `cubic-bezier(0,0,.2,1)` | 进入 |
| `--jq-ease-accel` | `cubic-bezier(.4,0,1,1)` | 退出 |
| `--jq-ease-spring` | `cubic-bezier(.34,1.56,.64,1)` | 只给 ≤48px 的小元件，例如开关滑块 |

对应原子类：`motion-fast` / `motion-base` / `motion-slow`，`ease-standard` / `ease-decel` / `ease-accel` / `ease-spring`。语义层优先于数字刻度：`motion-base` 优于 `duration-200`，因为前者会随 `data-motion` 一起失效。

通用关键帧只此三条，组件里不许各写一份同名动画：

| 关键帧 | 内容 | 用途 |
|---|---|---|
| `jq-fade-in` | opacity 0→1 | 浮层、遮罩、轻提示 |
| `jq-rise-in` | translateY(8px)+fade | 面板、卡片、列表项进入 |
| `jq-scale-in` | scale(.96)+fade | 弹窗、气泡、下拉 |

项目专属动画进 `theme.extend.keyframes`，用 `animate-*` 消费，不为关键帧单独建 CSS 文件。

## 契约

每条都能被判据打到，验收按条打回。

1. **只动合成属性**：`transform`、`opacity`、`filter`、`clip-path`、`color`、`background-color`、`border-color`、`box-shadow`。禁 `width`、`height`、`top`、`left`、`margin`。唯一例外是折叠类，允许 `grid-template-rows: 0fr→1fr`，无 `interpolate-size` 支持时直接跳变。
2. **进入用 `@starting-style` 加 transition**，不用"插入后加类再移除"的 keyframes 套路，那会在重渲染时重播。
3. **退场留在层里**：transition 结束前不得 `display:none` 或移出 DOM；退出期间层 `inert`，但 **不能吞掉 Esc**。
4. **可中断**：动画进行中反向操作，从当前计算值继续，不跳回起点、不叠加。Modal、Select、Drawer 三个必须有专门回归。
5. **首帧不动**：初次渲染的可见元素不加进入动画，只有新插入节点才动。
6. **`prefers-reduced-motion: reduce`**：位移与缩放归零，只留 ≤120ms 或直接跳变；不留 `animation-fill-mode: both` 造成的半帧卡住。
7. **`data-motion="none"`**：整棵子树零动效，包括 JS 驱动的；`data-motion="subtle"` 走四档的一半时长。
8. **不阻塞输入**：动画期间按钮仍可点，只有遮罩层拦点击。
9. **不引发布局抖动**：动效前后 `getBoundingClientRect()` 的宽高不变，列表项进入不推动滚动位置。
10. **时长上限**：微交互 ≤150ms，组件级 ≤250ms，全屏层 ≤350ms。超了要在交付说明里写理由。

## 组件动效档案

| 组件 | 进入 | 退出 | 时长 | 关键约束 |
|---|---|---|---|---|
| Modal | opacity 0→1 + translateY(8px)→0 | 反向 | 180ms `accel` | `phase` 退场期为 `closing`，`close()` 返回 Promise |
| Drawer | translateX(100%)→0 | 反向 | 240ms | 焦点回 opener，opener 没了回 `body` |
| Select 面板 | scaleY(.98)→1 + fade，origin 跟随触发按钮上下缘 | fade | 120ms / 关闭 80ms | 选项高亮不做动画 |
| Tree 展开 | `ul` 的 `grid-template-rows: 0fr→1fr` | 反向 | 220ms | 箭头 `rotate(90deg)` 180ms；缩进导轨用渐变画在 padding 上 |
| Accordion | 同上 | 同上 | 220ms | 内容不换行抖动 |
| Table 排序 | 箭头 rotate 120ms | — | 120ms | 骨架行高与真实行一致，加载不改变表高 |
| Toast | translateY(-8px)→0 + fade | fade | 180ms | 退场结束再移除节点 |
| Tabs | 面板 fade，滑块跟随 | fade | 320ms | 显式 `duration: 0` 立即完成 |

Carousel 的转场风格由 `transition` 决定，默认 `slide` 与 4.75 逐帧一致：

| 值 | 做法 |
|---|---|
| `slide` | track `translateX`，不动现有实现 |
| `fade` | 两层叠放，新层 opacity 0→1，旧层 1→0，不得出现中间黑场 |
| `zoom` | 进入层 scale(1.04)→1 + fade，退出层反向，容器 `overflow:hidden` |
| `cover` | 新层从 12% 推入并带阴影，旧层 -6% 后退 + `brightness(.94)`，PPT 推入感 |
| `flip` | `perspective:1200px`，rotateY(12deg)→0 + fade，不做真 3D 立方体 |

`direction: vertical` 时位移换轴。拖拽用橡皮筋阻尼（越界位移 ×0.35），拖拽中暂停自动播放，松手按剩余时长继续。`kenBurns` 只允许单图模式，幅度 ≤1.04、周期 ≥8s，reduced-motion 下关闭。

Switch 是唯一允许 `ease-spring` 的地方：滑块 180ms，轨道颜色 120ms，按下 `scale(.92)` 回弹，Space 触发同样反馈，`loading` 时滑块内 2px 旋转指示且禁止再次触发。

## 减少动效与全局关闭

```html
<div class="transition-transform motion-base ease-standard motion-reduce:transition-none hover:-translate-y-0.5"></div>
<aside data-motion="none"></aside>
```

`data-motion` 比 `prefers-reduced-motion` 优先，用于同一站点里"演示页要动、后台不要动"的场景。三级开关：系统偏好 < `data-motion="subtle"` < `data-motion="none"`。

## 反例

- `setTimeout(180, () => el.remove())` 假装等动画结束：慢机器上会闪，快机器上会拖。
- `close()` 里立刻 `display:none`：用户看不到退出，观感是"闪没了"。
- 用 `width: 0→100%` 做进度条：每帧布局，长列表里必掉帧；用 `transform: scaleX()`。
- 首屏 hero 加 fade-in：LCP 被推后，视觉上也没人需要。
- 每个组件各写一份 `@keyframes fade`：样式表膨胀，节奏对不齐。
- 动画期间 `pointer-events: none` 全页禁用：用户点了没反应，比不动更糟。

## 验收

`npm run check:motion` 在真实浏览器里逐组件采样：`transitionProperty` 不含禁用属性、`transitionDuration` 不超类目上限、reduced-motion 下 `transform` 为 `none`、open→close→open 连打三次终态与单次一致、单次交互无 >50ms 长任务。

手工补四项：连点五次轮播是否停在正确页；Esc 是否只关最上层；`data-motion="none"` 下状态是否仍正确；390px 宽 `visibleCount: 2` 时转场是否错位。
