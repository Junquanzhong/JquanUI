# 浮光 Lumen · 移动优先音乐播放器演示

JquanUI 演示项目的第 5 个案例。与绿循 GreenLoop（业务型：预约、称重、结算）互补，这个项目专攻**消费级动效与视觉**：渐变主题、模糊光雾、呼吸光、波形与歌词，用来检验引擎在"好看"这件事上的表达上限。

## 预览

```powershell
cd "D:\OneDrive\Documents\web\JquanUI V3.2"
python -m http.server 5183
# http://127.0.0.1:5183/projects/lumen/pages/index.html
```

桌面下是 390×820 手机框 + 环境光；视口 ≤460px 自动全屏，刘海与边框消失。

## 页面清单（15）

| 页面 | 说明 |
| --- | --- |
| `index.html` | 发现：今日推荐大卡、继续收听、每日精选、新碟速递、场景电台 |
| `player.html` | 全屏播放：呼吸光封面、进度条、完整控制、实时歌词 |
| `library.html` | 音乐库：收藏统计、四宫格入口、最近播放、我的歌单 |
| `playlist.html` | 歌单：32 首，播放全部 / 随机 / 下载 |
| `album.html` | 专辑《夜航》：曲目、专辑介绍、收藏 |
| `artist.html` | 歌手林岸：热门 5 首、专辑、相似音乐人 |
| `search.html` | 搜索：最佳匹配、单曲、热搜榜、分类浏览 |
| `queue.html` | 播放队列：当前曲目、接下来 31 首、随机/循环 |
| `radio.html` | 场景电台：直播卡 + 波形 + 四人气电台 |
| `ranking.html` | 排行榜：飙升/新歌/热歌三榜 + 热歌榜前 6 |
| `profile.html` | 我的：本周 6.4 小时、七日均值柱、年度报告入口 |
| `settings.html` | 设置：**三套主题实时切换**、音质、下载、定时关闭 |
| `report.html` | 2026 年度报告：全年数字、年度歌手、时段分布、关键词 |
| `login.html` | 登录：手机验证码、微信 / Apple、先逛逛 |
| `states.html` | 空态 / 错误态 / 骨架屏 / 加载更多 |

## 三套主题

全部走 CSS 变量，切换只改 `documentElement[data-theme]`，整屏一起变（背景光、进度条、播放键、开关、chip、tabbar）：

| 主题 | 主色 | 渐变 | 气质 |
| --- | --- | --- | --- |
| `aurora` 极光（默认） | `#B14BFF` | `#C05CFF → #FF64B4` | 粉紫，夜里发光的城市 |
| `tide` 潮汐 | `#4C7BFF` | `#4C7BFF → #22D3EE` | 蓝青，冷、专注 |
| `ember` 余烬 | `#FF7A3D` | `#FF9A3D → #FF4FA0` | 橙粉，暖、复古 |

选择写入 `localStorage['lp-theme']`，每页 head 有一行内联引导，刷新不闪白；设置页切换即时生效，跨页保持。

## 技术要点

- **JquanUI 4.75 Core**，CDN + 本地 `dist` 兜底；本项目只用核心，没有引入组件（这套 UI 的交互是状态切换，不需要 select/overlay）。
- **两套图标字重**：`regular` 线性 + `fill` 实心。tabbar 选中、收藏、播放键用 `ph-fill`，其余 `ph`。这是音乐类 App 的标准做法，也是这个项目新增的能力点。
- **无位图封面**：8 组 `data-art` 渐变 + 一圈同心纹路（`data-ring`）代表专辑封面，跨页复用、随主题无关（封面就该是封面自己的颜色）。
- **页面零样式**：不写 `<style>`、不写 `style=""`，连波形柱高都用 `nth-child` 写在主题层。
- **闸门** `node scripts/verify-lumen.cjs`：元信息、禁止页面级样式与空锚点、资源接线、`lp-*` 类是否有定义、**图标是否真的存在于字体**、内部链接可达。当前 15/15 通过，111 KB。

## 踩到并记下的坑

1. **`ph-heart-fill` 不存在**：Phosphor regular 里只有 `ph-heart`，实心是另一个字体族（`ph-fill ph-heart` + 引入 `fill/style.css`）。空圈一个、图标不显示，就是这个原因。
2. **旋转的方形封面会变成菱形**：`.lp-disc` 的 `rotate` 只适合圆形元素。播放页改成静态封面 + `lp-breathe` 呼吸光，旋转只留给小唱片/头像。
3. **横滑容器 `scroll-snap` 会吃掉左边距**：`margin-inline:-20px` + `padding-inline:20px` 的组合被 `snap-align:start` 吸附后，卡片贴到屏幕边、标题被裁。去掉 snap 即恢复。
4. **别用 PowerShell `Contains` 核对图标**：`".ph.ph-$n:before"` 里的 `$n:` 会被解析成作用域变量，结果全变成"存在"，假通过。要用 Grep 正则。
5. **`lg` 断点外的 hero 文字必须显式给白色**：hero 内文字继承 `text-ink`，换到深色画布会糊；这类反色区一律显式 `text-white/xx`。

## 与绿循的分工

| | 绿循 GreenLoop | 浮光 Lumen |
| --- | --- | --- |
| 形态 | 移动端业务 App（双角色） | 移动端消费级 App（单角色） |
| 强调 | 状态机、表单、凭证、结算 | 动效、渐变、主题、沉浸 |
| 主题 | 浅色 + 深色 | 深色为底 + 三套渐变 |
| 适合汇报给 | 有流程要数字化的客户 | 要"看起来高级"的品牌方 |
