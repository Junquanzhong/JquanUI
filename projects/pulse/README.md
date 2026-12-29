# 脉冲 Pulse · 玻璃拟态 AI 助手（移动优先 Web App 演示）

企业案例 + JquanUI 能力检验的第六个演示项目。深色玻璃拟态、唤醒光团、多模态生成，全部纯 CSS 实现，零位图、零页面级样式。

## 起服

```powershell
# 仓库根目录（JquanUI V3.2）下
python -m http.server 5184
# 打开 http://127.0.0.1:5184/projects/pulse/pages/index.html
```

端口分配：pitchdeck 5180 · clarity 5181 · greenloop 5182 · lumen 5183 · **pulse 5184**

## 15 页

| 页 | 内容要点 |
| --- | --- |
| `index.html` | 首页：唤醒光团主视觉、语音/打字双入口、快问 chip、能力四宫格、最近会话 |
| `chat.html` | 对话：玻璃气泡、长列表回答、附件卡、生成结果网格、建议追问、输入条 |
| `voice.html` | 语音模式：252px 大球、12 柱波形、流式转写、双区（我说 / Pulse）录音卡 |
| `vision.html` | 创作：4:3 主预览 + 5 张变体选择条、提示词、比例/风格参数、生成中骨架、最近生成 |
| `history.html` | 会话历史：搜索、类型分段、今天/昨天/更早分组、清空入口 |
| `library.html` | 素材库：3×3 缩略图、视频片段列表、文档列表 |
| `agents.html` | 助手市场：官方推荐位、六宫格场景助手、最近使用 |
| `agent-detail.html` | 助手详情：112px 球、三项数据、能力清单（含限制说明）、示例提问、底部 CTA |
| `plans.html` | 订阅：月/年切换、三档卡（Pro 渐变描边）、额度对比表 |
| `profile.html` | 我的：用量环 + 双进度条 + 三项统计、快捷入口、设置列表 |
| `settings.html` | 设置：模型单选、语音四项（含开关）、外观、隐私 |
| `login.html` | 登录：球 + 手机号/验证码 + 第三方 + 协议 |
| `states.html` | 状态集合：生成中（骨架）、失败（含退还额度）、离线（草稿待发）、额度用尽、空会话 |
| `onboarding.html` | 首次引导：228px 球 + 波形示意 + 三页指示 + 下一步 |
| `share.html` | 分享：会话卡片（引用 + 双图 + 短链）、四渠道、链接权限、复制 |

## 设计语言

- **底色** `#060A12`，玻璃面板 `rgba(255,255,255,.075→.03)` + `backdrop-filter: blur(18px) saturate(1.2)`
- **主色** `#4C9CFF`，副色 青 `#35D6E8` / 紫 `#8B5CFF` / 薄荷 `#6EE7B7` / 琥珀 `#FFC24B`
- **唤醒光团**：三层合成——主体四枚错位色斑（紫 / 青 / 粉 / 过渡紫）+ `::before` `screen` 混合的慢速漂移外雾 + `::after` 冷白内核；整体 `blur(var(--blur))` 化边 + 8.4s 呼吸，`--blur` 按尺寸分档（220→9px / 112→4px / 44→0 / 30 头像不模糊）；外圈极淡呼吸环替代原虚线刻度
- **悬浮玻璃 dock**：`absolute` 圆角 24px 玻璃条，中间 48px 渐变语音键；dock 上方 120px 渐隐遮罩，让内容自然融入底色
- **对话**：`.pl-bubble-in` 玻璃左气泡（4px 直角朝内）、`.pl-bubble-out` 蓝渐变右气泡
- **字号档位**：一律语义类（`text-[26px]` 只用于页面主标题，`text-[13px]` 正文、`text-[11px]` 辅助、`text-[10px]` 元信息）
- **滚动条**：外层 3px 细条、手机内滚动区彻底隐藏（真机手感）

## 技术要点

- JquanUI **4.75.0 Core**（CDN + 本地 `dist` 兜底），**未引入任何组件**
- 页面零 `<style>`、零 ` style=""`，全部走 `pulse-theme.css` + `pulse.config.js` 的 `pl-*` 快捷类
- 图标用仓库内 Phosphor（`regular` + `fill` 两套），底部 dock 选中态与语音键用 `ph-fill`
- 无位图：全部封面/缩略图由 `data-tone` + 渐变 + 斜纹生成
- `scripts/pl-shell.js`：滚动渐隐（滚到底摘 `data-more`）、开关、输入条自适应、chip 填词、语音待命切换、复制、生成中→完成
- `scripts/verify-pulse.cjs`：静态闸门，校验 head 元信息、7 项引用、禁 `<style>`/内联样式/空链接、`pl-*` 类是否有定义、`ph-*` 图标是否存在、内部链接可达

```powershell
cd projects/pulse; node scripts/verify-pulse.cjs
# ✓ 全部通过 · 15 页 · 95.9 KB
```

## 踩过的坑

1. **`<button>` 上的背景渐变被吃掉**：裸类 `.pl-mic{background:linear-gradient(...)}` 在这套环境里 `getComputedStyle().backgroundImage` 返回 `none`（被按钮重置压过），宽高却生效，极易误判成"缓存没刷"。改成 `body.pl-app .pl-mic` 并拆成 `background-color` + `background-image` 后立即正常。
2. **球体旋转层溢出成方块**：`::before{inset:-34%; border-radius:50%; mix-blend-mode:screen}` 配 `filter: blur()` 时，玻璃卡里能看到两个直角色块。改成全部 `inset:0` + `repeating-conic-gradient` 流纹，永不溢出球面。
3. **球被 flex 压成椭圆**：`.pl-orb` 默认 220px，塞进 `size-[112px]` 的 flex 容器会被压扁。必须显式给尺寸类（`.pl-orb-sm`/`-mini`/`-avatar`）并加 `flex-shrink:0`。
4. **首屏被凸起键压住**：中间凸起 FAB 会盖住下面卡片；改成"悬浮玻璃 dock + dock 上方渐隐遮罩 + 内容 `pb-24`"后消失。
5. **整屏 2×2 结果网格过高**：预览区改为"1 张大图（4:3）+ 5 张 54px 变体条"，首屏才能同时放下提示词与参数。

## 与其他项目的分工

| 项目 | 形态 | 主打能力 |
| --- | --- | --- |
| pitchdeck | 桌面企业站 | 长页面、多语、动效 |
| guanlan-console | 桌面 B 端后台 | 表格、表单、图表 |
| clarity-editorial | 桌面内容编辑台 | 富文本、块编辑 |
| greenloop | 移动 App（双角色） | 业务流：预约/称重/结算 |
| lumen | 移动 App（消费） | 渐变主题、歌词、灯光 |
| **pulse** | **移动 App（AI 助手）** | **玻璃拟态、全息球、语音波形、多模态生成** |

## 2026-12-28 改造：玻璃球 → 唤醒光团

原 `.pl-orb` 是「全息玻璃球」：conic 彩虹 + inset 压暗边缘 + 内壁流纹，实拍像一颗带高光的肥皂泡/弹珠，球面暗角与硬边在深色卡上格外显脏。整体换成团状光雾（对标语音助手的唤醒态）：

- **去硬边**：删掉 `overflow: hidden`、`inset 压暗`、`conic-gradient` 与球内流纹层，改由 `filter: blur(var(--blur))` 把边缘直接化开。
- **三层结构**：主色斑（紫左上 / 青右上 / 粉下）+ `::before` 外雾（`inset:-7%`、`blur 24px`、`mix-blend-mode: screen`、13s 漂移）+ `::after` 冷白内核（`blur 13px`、反向呼吸）。
- **呼吸**：`scale 0.972 → 1.034` 与 `opacity 0.93 → 1` 同步 8.4s，`will-change` 上合成层，不再用 `hue-rotate`。
- **尺寸分档**：`--blur` 随直径收敛（220→9px / 112→4px / 44→0 + 收紧色斑 / 30px 头像不走模糊），否则 44px 的小球会变成一块紫斑。
- **留白**：`max-width / max-height: 88%`，让雾状外溢在容器内消化，避免被 `.pl-glass` 卡片裁出直边。
- **可访问性**：`prefers-reduced-motion` 下 `.pl-orb / -ring / ::before / ::after / -halo` 全部停动。

验收：`node scripts/verify-pulse.cjs` → `✓ 全部通过 · 15 页 · 95.9 KB`；版本 `20261228-a7`。