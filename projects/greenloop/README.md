# 绿循 GreenLoop · 移动优先 Web App 演示

JquanUI 演示项目的第 4 个案例，也是第一个**移动端**形态：居民端 + 回收员端的固废回收 App。
业务对应真实客户询价（小程序 + Web 双端），因此这一套的结构、状态机与页面清单按可交付标准搭建。

## 预览

仓库根目录起服务：

```powershell
cd "D:\OneDrive\Documents\web\JquanUI V3.2"
python -m http.server 5182
# 打开 http://127.0.0.1:5182/projects/greenloop/pages/index.html
```

桌面下以 390px 手机框居中展示（深绿环境光），视口 ≤460px 时自动全屏铺满，同一套页面两种呈现。

## 页面清单（15）

| 页面 | 角色 | 说明 |
| --- | --- | --- |
| `index.html` | 居民 | 工作台：环保账单、进行中订单、快捷入口、今日回收价、社区动态 |
| `order.html` | 居民 | 预约回收：品类多选、预估重量、日期时段、地址、拍照、结算条 |
| `order-detail.html` | 居民 | 订单详情：四段状态机、回收员、品类明细、称重凭证、环保贡献 |
| `orders.html` | 居民 | 订单列表：状态筛选、四类卡片（上门中/待确认/已完成/已取消） |
| `profile.html` | 居民 | 我的：等级环形、三数、服务网格、成就徽章、偏好设置（含深色开关） |
| `messages.html` | 居民 | 消息：系统通知 + 会话列表（未读角标） |
| `chat.html` | 居民 | 会话：气泡、称重凭证图、快捷回复、输入栏 |
| `scan.html` | 双端 | 扫码：取景框 + 扫描线动画、两种场景说明 |
| `stations.html` | 居民 | 附近站点：地图占位 + 筛选 + 站点卡（拥挤度/品类/时段） |
| `mall.html` | 居民 | 积分商城：积分卡、分类、商品网格、兑换券 |
| `category.html` | 居民 | 品类详情：今日价、七日走势、可收/不可收、小技巧、附近收运 |
| `report.html` | 居民 | 2026 环保年报：环形减碳、月度柱状、构成占比、年度高光 |
| `collector.html` | 回收员 | 工作台：今日进度、下一单、任务队列、独立 tabbar |
| `login.html` | 双端 | 登录：品牌区、身份切换（居民/回收员）、验证码 |
| `states.html` | 通用 | 空态 / 错误态 / 骨架屏 / 列表终止提示 |

## 设计语言

- 主色苔绿 `#12A150` → 深 `#0A7C3B`，画布微绿米白 `#F5F7F4`，深色画布 `#0B1410`；
- 琥珀 `#F0A03C` 只用于待处理与积分，天蓝 `#2E9BD6` 用于塑料类，危险色 `#E5573F` 只做错误与未读；
- 圆角：卡片 18px、字段 14px、胶囊 999px；手机框 44px；
- 图标 Phosphor Regular；字号用 `text-[11px]` / `text-[13px]` 这类移动端细档，标题 `text-lg`。

## 技术要点

- **JquanUI 4.75 Core**：CDN + 本地 `dist` 兜底（`window.JquanUI||document.write(...)`），组件按需引入（仅 overlayManager / popover）。
- **`gl-*` shortcut**：全部结构类收在 `design-system/tokens/greenloop.config.js`，页面只用类名。
- **页面零样式**：不写 `<style>`、不写 `style=""`；手机框、渐变卡、扫描线、骨架屏、地图网格等收在 `greenloop-theme.css`。
- **壳层脚本** `scripts/gl-shell.js`：滚动到折叠处自动摘除底部渐隐；深色开关读写 `localStorage['gl-theme']`，页面 head 里有一行内联引导防止刷新闪白。
- **闸门**：`node scripts/verify-greenloop.cjs` —— 校验 title/description/theme-color/viewport-fit、禁止页面级样式与空锚点、`gl-*` 类必须有定义、内部链接必须可达。当前 15/15 通过。

## 已踩的坑（写下来免得重犯）

1. **core 会重置 `button` 背景**：`background` 写在单类选择器上无效（计算值 `rgba(0,0,0,0)`），必须 `button.gl-send` 提特异性。凡自定义按钮类都要带元素名。
2. **core 运行时注入的原子类会盖掉 theme.css**：`h-[844px]` 压过了媒体查询里的 `height:100dvh`，手机框在窄屏不铺满；改 `body.gl-app .gl-phone` 提特异性才生效。
3. **分数宽度不可靠**：`w-4/5`、`w-2/5` 不确定被生成，占比条与骨架宽度一律走 `.gl-bar[data-v]`、`.gl-skeleton[data-w]`。
4. **图标名要核对**：`ph-seedling` 在 4.75 的 Phosphor 字体里不存在（渲染空白），已换 `ph-plant`；新增图标前进 `assets/phosphor/regular/style.css` 里 grep 一次。
5. **内容在折叠线被切断不是层级问题**：量 `scrollHeight/clientHeight` 确认是正常滚动，改用底部渐隐提示，而不是加 `z-index`。

## 双端延伸

详细映射见 [`docs/uniapp-mapping.md`](docs/uniapp-mapping.md)：目录与分包、`pages.json` 片段（自定义 tabbar + 中间扫码浮钮）、静态页面到 uniapp 组件的替换表、样式搬迁的三处必改、双角色切换方式、上线前清单。

一句话概括：`gl-*` 语义类原样保留，页面代码几乎不用改；手机框、假状态栏删掉，地图/扫码/上传/存储换成 uni API。
