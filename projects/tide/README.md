# 潮 Tide · 深海生鲜消费品电商独立站

JquanUI 演示矩阵第 18 个项目。定位是「消费品水产」的独立站：整站都在水里，同时走通完整商城选购链路。

- 视觉：`scripts/ti-sea.js` 自建**全站固定海层**（WebGL2 焦散 canvas + 2D 气泡 canvas）。三层扭曲焦散 + 光柱 + 深度调色 + 指针光斑 + 点击涟漪，深度由整页滚动进度驱动；鼠标点击/拖动冒泡（粒子带径向渐变、描边、高光点、寿命淡出）
- 活物：浅海 / 中层两段图框是水族馆玻璃窗，进入视口后由 `scripts/ti-fish3d.js` 懒加载 three.js（CDN importmap，锁 0.149）+ `vendor/threejs-toys.module.js` 的 GPGPU 3D 鱼群：8 列纹理 `assets/img/fishes8.png`、指数雾、顶点摆尾、相机按水层校正。不支持 WebGL、系统开启减少动态或模块加载失败时，保留窗内原照片兜底。冻舱与商品图由 Frost 叠冷雾；`data-fish-window` / `data-frost` 触发，其他页面空跑。
- 商业：商城列表 → 商品详情 → 购物车 → 结算 → 支付 → 订单完成 → 订单查询，购物车落 localStorage
- 叙事：首页四段下潜（−12m / −120m / −800m / −45℃）把「船上急冻」讲成一条物理路径。四段**不铺底色**，深度感交给 shader 的 `uDepth`；左侧固定深度刻度轴随滚动点亮；四段版式各不相同（文左图右 → 图左文右 → 大字 + 巴掌大实拍 → 居中 −45℃ 仪表压在船冻舱照片上），并用超大深度水印（`−12 / −120 / −800 / −45`）当背景层次

## 目录

```
tide/
├── design-system/tokens/tide-theme.css   私有主题（token + 组件 + 三档响应式 + 深海覆盖段）
├── design-system/tokens/tide.config.js   JquanUI 设计 token 注册
├── pages/                                15 页
├── scripts/ti-shell.js                   购物车 / 顶栏 / 深度计 / 筛选 / 规格 / 抽屉菜单 / 入场
├── scripts/ti-sea.js                     全站海层：WebGL2 焦散 + 2D 气泡
├── scripts/build-pages.cjs               14 页生成器（index.html 手写）
├── scripts/verify-tide.cjs               静态闸门
├── assets/img/                           12 张生成素材（1200×900 JPEG）
└── verification/                         桌面 1440 / 移动 390 / 中间 1024 截图
```

## 页面

| slug | 说明 |
| --- | --- |
| `index` | 首屏下潜 + 四段深度叙事 + 当季四品 + 溯源 CTA（手写，hero 共用全局海层） |
| `products` | 商城列表，分类 tab + 排序，8 个 SKU |
| `product` | 商品详情，主图 / 缩略图 / 规格切换 / 参数表 / 加购 |
| `cart` | 购物车，数量增减、移除、汇总 |
| `checkout` | 收货信息 / 发票 / 支付方式 + 实时汇总 |
| `pay` | 支付方式选择（演示，不跳真实支付） |
| `order` | 订单完成，订单号 + 配送时间线 |
| `orders` | 订单查询 + 三条示例订单 |
| `trace` | 批次溯源，批次号 → 船号 / 海域 / 温度链 |
| `about` | 船队与港口 |
| `recipe` | 做法与菜谱 |
| `cold-chain` | 冷链说明，四个温度节点 |
| `contact` | 联系与留言 |
| `legal` | 条款与隐私 |
| `404` | 这一网空了 |

## 本地预览

在仓库根起静态服务（路径要保留 `projects/tide/` 前缀）：

```bash
python -m http.server 5193
# http://127.0.0.1:5193/projects/tide/pages/index.html
```

## 静态闸门

```bash
node scripts/verify-tide.cjs
```

当前覆盖 11 项：页数（16）、doctype 与 `lang="zh-CN"`、charset / viewport / description / title、引用顺序（phosphor → theme → config → 引擎 CDN → 本地兜底 → 脚本）、版本号唯一且为 `20261230-u15`、禁用写法（页面级 `<style>`、内联 `style=`、裸 `href="#"`、分数宽度、内联 innerHTML）、`ti-*` 类必须有定义、`ph-*` 图标必须存在、`<img>` 必须有 alt + width/height + lazy（首屏主图用 `fetchpriority="high"`）、站内链接不断、全部页面从首页可达（404 除外）。

## 设计要点

- **token**：深海八阶（void → foam）+ 珊瑚橙强调；`color-scheme: dark`，正文色 `--ti-ink` 挂在 `body.ti-app`；缓动统一 `--ti-ease`
- **层叠顺序（关键）**：`html` 画深海底色、`body` 透明，`.ti-ocean` 用负 `z-index` 落到根层叠上下文 —— 海在内容**之下**；气泡层 `.ti-fizz` 单独提到 body 顶层（`z-index: 30` + `pointer-events: none`）才看得见
- **可读性**：海面本身是亮青，白字靠 `text-shadow` 压住；玻璃面板统一 `backdrop-filter` + 深青底（不是白色系），避免在深海里发灰
- **顶栏**：`position: fixed`，滚动超过一屏加 `data-stuck`，向下滚动收起，回溯出现；全站深色态（logo / 菜单 / 购物车 / 汉堡 都是浅色）
- **移动端**：≤860 汉堡按钮 + 通栏抽屉（**实底深青**，不依赖 backdrop-filter 合成 —— 浅底 + 浅字会变成白底白字）、点链接 / 点外部 / Esc 自动收起
- **购物车**：`localStorage` key `ti-cart-v1`，`window.TiCart` 暴露 add/setQty/remove/count/total/paint，`ti:cart` 事件驱动重渲染；列表外边包一层玻璃容器，行不再直接漂在海上
- **购买闭环**：商城分类支持 `products.html?cat=fresh|frozen|gift` 深链并同步 tab；详情页“立即购买”按当前规格/数量先写入购物车再跳结算；结算页空车时隐藏表单与汇总、显示“去商城选购”引导
- **`hidden` 兜底（易踩）**：组件自身的 `display:grid/flex` 会覆盖浏览器对 `[hidden]` 的默认 `display:none`，必须在基础样式显式写 `[hidden]{display:none!important}`，否则分类筛选、空/满购物车切换会出现“状态对了但元素还在”
- **凝露 Dew**：商品主图 `data-dew="fresh"`（细密冷凝珠）与冻舱图 `data-dew="glass"`（大珠、按概率滑落留水尾）由 `ti-sea.js` 的 `Dew()` 生成，纯 DOM+CSS、进视口才运行、离屏清空、`prefers-reduced-motion` 与移动端自动减量；与 `data-frost` 冷雾分层共存（雾 z2、露 z3）
- **商品图库 / 支付单选**：PDP 缩略图点击切换主图（淡入 + `aria-current` 同步）；结算与收银台 `.ti-pay-opt[role=radio]` 由 `initPay()` 做同组互斥，并支持 Enter/Space 与方向键切换，选中样式仍走 `[aria-checked="true"]`
- **首屏鲜货橱窗**：宽屏（>1080px）首屏为左文案 / 右橱窗两栏；橱窗三层分离——外层待机浮动、内层按指针 `rotateX/Y ≤ 5°`（rAF + lerp，收敛时吸附目标角度而非归零，避免停在边缘时回弹）、镜面高光跟随 `--mx/--my`，叠加 `data-frost` 冷雾与玻璃浮签；≤1080px、触屏与 `prefers-reduced-motion` 自动降级为单栏静态
- **内容闭环（u14）**：冷链页补齐第四个温度节点「到家验温」，与“一共四个节点”文案一致；联系表单用原生 `required` / `pattern` 校验（不过校验不触发 `data-demo` 提交），电话与邮箱为可点的 `tel:` / `mailto:` 链接；做法页三张卡片新增“查看步骤”，点击平滑滚动并展开对应 `<details>`（事件委托 + `open=true`，无 JS 时退化为普通锚点）
- **用户中心（u15）**：新增 `account.html`（第 16 页）——会员资料与积分/券/余额/收藏资产、五态订单快捷入口（待发货角标与静态订单一致）、最近订单、常用功能磁贴与“常买回购”商品卡；订单行、徽章、商品卡与 `data-add-cart` 全部复用既有结构，未落地的账户能力统一用 `data-demo-tip` 弹演示提示（不造死链）；顶栏用户图标与页脚“用户中心”为全站入口，≤980/560px 断点下资产与磁贴转两列
- **降级**：无 WebGL2 时写 `body[data-no-webgl="true"]` 走 CSS 渐变兜底；`prefers-reduced-motion` 只画一帧且不起气泡；离屏自动暂停

## 已知取舍

- 所有表单与支付都是演示：`form[data-demo]` 拦截提交并弹 toast，不产生真实订单
- 商品图是生成素材，非真实 SKU 摄影
- 只有中文单语，未做 i18n
- 气泡层浮在内容之上（不透明度低、尺寸小），密集文字区会有轻微干扰，属于"点击才有反馈"的取舍
