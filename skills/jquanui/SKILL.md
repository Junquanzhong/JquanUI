---
name: jquanui
description: 使用 JquanUI 构建、重构或审查前端界面、原子类、主题、变体、组件及 runtime/build-time 提取。Use for JquanUI HTML/JS UI work; prefer semantic atomic classes and existing components over custom CSS or arbitrary values.
---

# JquanUI AI 开发规范

<!-- jquanui-version:start -->
JquanUI: 4.72.0
<!-- jquanui-version:end -->

Data 见 [DATA.md](./DATA.md)。Core 前设 window.JQUAN_CONFIG 和 componentLoader.baseURL。构建与发布见 README。版本由 npm run build:skill 同步。组件骨架在源码根目录用 `jquan-gen component NAME [--ui] [--write]`，或 `node scripts/scaffold-component.cjs NAME` 加相同可选参数。默认预览服务骨架。安装及重建见 docs/build-integrations.md#component-scaffold。

## 强制优先级

优先语义 HTML、原子类和变体。查 JquanUI.resolve()。复用令牌与 shortcuts，必要时用任意值或插件。

## 原子类、变体与主题

组合见 content/modern-css.js，如 position-try-order-* 和 view-transition-types-*。

ShadowRoot 用 adopt/JquanUI.detach，静态视图用 observe: false。诊断用 getAdoptionStatus/JquanUI.getMetrics()。borderRadius/boxShadow/fontSize/fontWeight、DEFAULT、customUtilities、darkMapping、configWarnings/invalid-value 见 content/theme-darkmode.js 和 check:core-config。

动态类写完整字符串。JquanUI.compile/JquanUI.flush 的 processed/pending/cancelled/unresolved/failed、stylesheet-unavailable/config-changed 见 content/jit-syntax.js 和 check:core-compile。

JquanUI.prefetch(classes, options) 用完整类，避开 hover:*，预算见 maxClasses/maxBytes/timeoutMs 和 max-classes。JquanUI.checkClasses 只读，含 resolved/unresolved/error/ignored(jquan-ready)/skipped。resolve-error/insert-error 与 check:core-diagnostics 见 content/architecture.js。

### JquanUI 全生态复用规范与文档闸门

先扩原组件/API。依赖查 docs/component-deps.md。新功能同步文档、skill、类型、回归测试和产物，跑 check:docs/check:component-docs。用 npm run check -- --list 查分组。完整验收用 npm run check。CSS 文档保留行内 code 样式，代码块内 code 用 bg-transparent。

## 组件调用规范

Core 后 await JquanUI.import(name)。命令式用 install:false 再 mount。动态声明用 JquanUI.enhance(root)。卸载释放监听并 destroy，细节见组件页。

### 常用组件

Dialog/Drawer 用 OverlayManager。模板用 safe:true。组件示例见 content/components/{name}.js。

Copy 用 jq-copy-trigger 或 copyText(text,{trigger})。仅最新请求更新反馈，本地化见 content/components/copy.js。

### Iframe 通信组件 / Favicon 图标组件

iframeBridgeApi 用 createParent/createChild 配置 targetOrigin，默认 MessageChannel。faviconApi.watch 跟随 prefers-color-scheme。示例见组件页。

### i18n 国际化

寻址为 locale→namespace→key。

| 组织 | 注册 | 节点 key |
| --- | --- | --- |
| 默认 common | registerMessages({'zh-CN':{greeting:'你好'}}) | greeting |
| 显式多 namespace | registerMessages({'zh-CN':{common:{greeting:'你好'}}},{nested:true}) | common.greeting |
| 单 namespace | registerLocale('zh-CN',{title:'账户'},{namespace:'account'}) | account.title |

registerMessages 后 init，再用 setLocale。持久化与卸载见 content/components/i18n.js。动态节点用 translate(root) 或 observe(root)，卸载 disconnect。data-i18n 写纯文本，结构化节点分配各自的 key，data-i18n-html 用净化后的内容。

SiteLocaleSwitcher 的内容语言联动示例见 content/components/siteLocaleSwitcher.js。

### 样式边界

布局用原子类与公开 classes。验收亮暗、键盘与 390/1280px。SSR 的 createVueSSRAdapter/createSvelteSSRAdapter/createNuxtSSRAdapter 见 content/build-toolchain.js。性能用 npm run benchmark:core、npm run check:core-performance，可设 JQUAN_BROWSER。

### Carousel / Tabs 最小闭环

Carousel/Tabs 的 lifecycle/api-lifecycle 含完整例。Modal 与 FormValidator 组合见 submit-owner。

## 可视化审查模式（reviewMode 0.18.1）

按需加载，manifest onDemandOnly，依赖 Copy。完整例见 content/components/reviewMode.js。

```js
const review=await JquanUI.import('reviewMode'); // JquanUIComponents.reviewModeApi
review.configure({enabled:true,root:'#preview',allowURL:false});
review.open(); review.select('#title'); review.setText('新标题');
review.setUtility('font-size','text-lg'); review.setAttribute('title','说明');
await review.copyPlan(); review.destroy();
```

唯一 data-jq-review-key/id，navigate 限 root。查看用 utilities/changes/exportPlan，回退用 undo/redo/reset/revert。componentOptions()/setComponentOption 支持 component:carousel.indicators、component:carousel.progress、component:tabs.loop、component:select.disabled、component:popover.open，对应 setIndicators/setProgress、setLoop、setDisabled/setSearchable/setClearable/control()、open/close。

copyPlan 可手动复制。Ctrl/Cmd+Z 与 aria-keyshortcuts 见组件页。草稿用 saveDraft/loadDraft/clearDraft。applyPlan 默认 dryRun:true，before-mismatch 零修改。跑 check:review-mode。

### 组件更新与卸载

ApprovalFlow 用 labels 本地化，审批保留焦点。卸载调用 destroy。用法见 [组件更新索引](../../docs/build-integrations.md#组件更新与卸载)。
