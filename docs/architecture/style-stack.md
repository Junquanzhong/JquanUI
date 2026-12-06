# 当前样式栈与遗留 CSS 边界

日期：2026-11-17。关联 A4 遗留 CSS 裁决；Core 4.72.0、Review Mode 0.18.1。

## 当前加载链路

机器可读登记为 `config/docs-style-stack.json`。正式文档入口 `index.html`、`components.html`、`admin-blocks.html` 按以下顺序加载样式与引擎：

| 顺序 | 文件 | 用途 |
|---|---|---|
| 1 | `assets/phosphor/regular/style.css` | 文档站图标字体 |
| 2 | `css/app.css` | 文档壳滚动条、路由/弹窗过渡、代码块与侧栏交互 |
| 2.1 | `JquanUIex@3.0.css`（相对 app.css，实际为 `css/JquanUIex@3.0.css`） | 字体注册、旧展示类与遗留全局规则，导入到 legacy 层 |
| 3 | `dist/core/JquanUI@Core.js` | 当前原子 CSS、主题、组件注册与按需导入 |
| 4 | 页面所需组件 | 各页面按当前入口加载，不从遗留 CSS 推断组件已安装 |

`css/app.css` 的完整导入列表为一项：

```css
@import url('JquanUIex@3.0.css') layer(legacy);
```

图标 CSS 不依赖旧引擎。`qa-smoke.html` 与 `qa-regression-4.html` 保持只使用当前 Core 的独立 QA 场景，不加载上述文档壳与 legacy 样式。

## A4 裁决与兼容边界

旧文件仍被三个正式入口间接加载，字体与旧展示规则仍有用途，因此保留现路径，用 `layer(legacy)` 明确标记用途。没有移动 CSS/字体资源，`url(../fonts/...)` 等相对路径继续按旧 CSS 的地址解析；原文件字节不变，避免通过移目录破坏本地字体和静态展示。

普通 legacy 声明位于该命名层。默认 Core 的普通未分层规则优先于普通 legacy 规则；启用 `cascadeLayers:true` 时，legacy 首先建立，Core 的 reset/theme/components/utilities 层随后建立，因此 Core 的普通原子类可覆盖同字段的普通旧类。修复前旧文件未分层，主题 font-mono 在启用 Core 分层时会被旧字体类覆盖；本轮浏览器夹具已复现该问题。

这不是对整个旧文件的自动迁移。既有 `!important` 声明仍有效，分层的重要声明遵循 CSS 的反向层顺序，不能承诺任意普通原子类覆盖它们。app.css 的文档壳规则仍未分层；不要把它作为业务页面的通用样式库。若后续删除遗留规则或改其 important，须逐项定位消费者并做行为/视觉核验。

文档站需要支持 cascade layers 和带 layer 的 CSS import 的现代浏览器；旧浏览器可能忽略这一导入，不额外重复加载未分层旧样式。独立旧页面直接引用旧 CSS 的历史方式没有被本轮移除。业务项目使用当前 Core 或构建提取 CSS，并按需加载组件，不复制文档站 app.css。

本轮引用范围为三个正式文档入口、公共样式和现有可读样例。根目录 `.jquan-home.html` 引用的是外部 `/app/template/css/app.css`，不归为这里的相对 `css/app.css`。相邻项目与部分 OneDrive 超时文件未完成内容审计，不声称已清理所有外部消费者。npm 包由 dist/skills 等发布白名单组成，未加入这些文档 CSS。

## 检查与最小用法

```sh
npm run check:styles
npm run check:visual
npm run check:docs
npm run check:component-docs:browser
```

`check:styles` 先检查登记的三入口 stylesheet 顺序、app.css 的完整导入列表与 legacy 层、两个纯 Core QA 页面，再运行真实 Chromium 回归。依赖 Node、本地文件与 Chromium（默认查找 Edge；可通过 `JQUAN_BROWSER` 指定），成功退出 0，失败退出非零；只读检查，无持久化配置，浏览器与服务在结束后关闭。参数无需传入；脚本的 snapshot 参数仅用于本轮基线/隔离回退证据。

浏览器验证默认/分层 Core 的项目字体覆盖、旧字体声明/13 条 font-face 保留、侧栏 display，以及三个文档入口在 1280px/390px 的真实加载与横向溢出。字体断言验证 CSS 注册/计算样式，不承诺所有字体二进制下载成功；截图用于人工核对。静态链路与故障注入检查接入完整 check，独立浏览器项仍由上述命令显式执行。

既有组件文档浏览器检查继续验证交互与移动布局；导航项按 content/components/index.js 的全部模块 ID 对账，避免组件增加后固定数量过时。两个浏览器测试服务均以 text/css 提供 CSS，确保浏览器真实应用样式。

复用提示词：

```text
修改 JquanUI 文档样式时先读 config/docs-style-stack.json 和本页。保留 legacy 层与相对字体路径，业务页面只加载当前 Core；不要用旧 CSS 类证明当前组件存在。同步样式登记、开发者文档和项目 skill，执行 check:styles、check:visual、check:docs，并核对三个入口的桌面/移动端实际渲染。
```

基线、修改、隔离回退与哈希记录见 [VERIFICATION.txt](../../verification/legacy-style-stack-2026-11-17/VERIFICATION.txt)。A4 当前完成的是使用裁决、层隔离与入口闸门；旧展示规则的逐条迁移不计为本轮已完成。
