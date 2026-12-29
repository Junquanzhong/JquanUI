# 绿循 → uniapp 双端映射

演示站是纯静态 HTML，客户交付要跑小程序 + H5。这份清单把 15 页拆到 uniapp 的路由、分包和 API 上，照着建目录就能开工，不用重新想结构。

## 1. 目录与分包

```
pages/                   主包：tabbar 四页 + 登录
├─ index/index.vue        居民工作台
├─ orders/orders.vue      订单列表
├─ messages/messages.vue  消息
├─ profile/profile.vue    我的
└─ login/login.vue
pages-sub/               居民端二级页（按需加载，压主包体积）
├─ order/order.vue        预约回收
├─ order-detail/detail.vue
├─ chat/chat.vue
├─ stations/stations.vue
├─ mall/mall.vue
├─ category/category.vue
├─ report/report.vue
└─ states/states.vue
pages-collector/         回收员端整包分包（居民不会下到）
├─ workbench/workbench.vue
├─ tasks/tasks.vue
├─ route/route.vue
├─ income/income.vue
└─ me/me.vue
components/              跨页复用
├─ gl-nav/               自定义导航（替代静态顶栏）
├─ gl-tabbar/            tabbar + 中间扫码浮钮
├─ gl-card/ gl-chip/ gl-row/
└─ gl-empty/ gl-skeleton/ gl-error/
```

## 2. pages.json 关键片段

```json
{
  "pages": [
    { "path": "pages/index/index", "style": { "navigationStyle": "custom" } },
    { "path": "pages/orders/orders", "style": { "navigationStyle": "custom" } },
    { "path": "pages/messages/messages", "style": { "navigationStyle": "custom" } },
    { "path": "pages/profile/profile", "style": { "navigationStyle": "custom" } },
    { "path": "pages/login/login", "style": { "navigationStyle": "custom" } }
  ],
  "subPackages": [
    { "root": "pages-sub", "pages": [ "order/order", "order-detail/detail", "chat/chat", "stations/stations", "mall/mall", "category/category", "report/report", "states/states" ] },
    { "root": "pages-collector", "pages": [ "workbench/workbench", "tasks/tasks", "route/route", "income/income", "me/me" ] }
  ],
  "globalStyle": {
    "navigationStyle": "custom",
    "backgroundColor": "#F5F7F4",
    "backgroundColorTop": "#F5F7F4",
    "backgroundColorBottom": "#F5F7F4",
    "navigationBarTextStyle": "black"
  },
  "tabBar": { "custom": true, "list": [
    { "pagePath": "pages/index/index", "text": "首页" },
    { "pagePath": "pages/orders/orders", "text": "订单" },
    { "pagePath": "pages/messages/messages", "text": "消息" },
    { "pagePath": "pages/profile/profile", "text": "我的" }
  ] }
}
```

`tabBar.custom: true` 是必须的：演示站的中间扫码浮钮是凸起的圆形按钮，原生 tabbar 做不出来，只能自绘 `gl-tabbar`，再用 `uni.switchTab` 切页、`uni.navigateTo('/pages-sub/scan/scan')` 开扫码。

## 3. 静态页面 → 组件替换

| 演示站写法 | uniapp 写法 |
| --- | --- |
| `.gl-phone` 手机框 + 环境光 | **删掉**，真机就是屏。H5 演示可保留为外层容器 |
| `.gl-status` 假状态栏（9:41） | **删掉**，用 `uni.getSystemInfoSync().statusBarHeight` 撑 `gl-nav` 的 padding-top |
| `.gl-screen` `overflow:auto` | 交给页面滚动；列表页改 `scroll-view` + `bindscrolltolower` 做分页 |
| `<a href="x.html">` | `<navigator url="/pages-sub/x/x">`，tab 页用 `open-type="switchTab"` |
| `.gl-tabbar` 固定底栏 | 抽成组件，`padding-bottom: env(safe-area-inset-bottom)` |
| `.gl-upload` | `uni.chooseImage` 后在格子里回填 `image` |
| `.gl-scanbox` 扫描框 | `uni.scanCode({ scanType:['qrCode','barCode'] })`，扫描线动画保留 |
| `.gl-map` 地图占位 | `<map>` 组件，pin 用 `markers`，需要 `getLocation` 权限声明 |
| `.gl-chart` 纯 CSS 柱图 | 保留（比引图表库轻），`data-months` 换成 `:style` 绑定 |
| `.gl-switch` 深色开关 | `uni.setStorageSync('gl-theme')` + 根节点 class，`uni.onThemeChange` 跟随系统 |
| `localStorage` | `uni.getStorageSync` / `setStorageSync` |

## 4. 样式怎么带过去

`greenloop.config.js` 的 shortcuts 与 `greenloop-theme.css` 全部照搬，只在 `main.js` 里 `import` 一次：

```js
import '@/design-system/tokens/greenloop-theme.css'
```

三处必须改：

1. `html.dark` → `page.dark` 或根 `<view :class="{'is-dark': dark}">`，小程序没有 `html`；
2. `rem` 改 `rpx`（设计稿 390 宽 → `1px ≈ 0.5128rpx`，建议直接把 390 稿按 750 重标一次，别做换算）；
3. `:root` 变量在微信小程序里不可用，改挂 `page` 或容器类上。

`gl-*` 语义类保留不变，页面代码和演示站几乎一字不改，这是这套类名最大的价值。

## 5. 两个角色怎么切

- 登录时选身份 → 存 `role` 到 storage；
- 居民走 `tabBar` 四页，回收员走 `pages-collector` 分包的自绘 tabbar（不注册进原生 tabBar，避免两套 tabbar 打架）；
- 回收员入口只从 `pages-sub/states` 的「以回收员身份进入工作台」和登录页进，符合真实业务（回收员是另一条注册流程）。

## 6. 上线前要补的

- `manifest.json` 里小程序 `appid`、H5 `router.base`；
- 权限声明：`scope.userLocation`（附近站点）、`camera`（扫码/拍照）；
- 分页接口：订单列表、消息、站点、商城四处的列表目前是静态 mock，接后端时只换数据源，模板不动；
- 图片：演示站用 CSS 渐层当缩略图，真机换成 CDN 图 + `lazy-load`。
