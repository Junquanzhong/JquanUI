# 页面骨架

十段可直接复制的结构。全部假设已配置 `theme.semantic` 的七个角色（`surface`、`surface-muted`、`text`、`text-muted`、`border`、`accent`、`focus`）；没有配置就把 `bg-surface` 这类角色类换成具体色阶，例如 `bg-white dark:bg-slate-900`。骨架里不出现一行页面级 CSS。

## 1. 站点骨架

`header` 固定、`main` 承接、`footer` 收口，中间不留自造容器。

```html
<body class="min-h-screen bg-surface text-text antialiased">
  <a href="#main" class="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-surface focus:px-3 focus:py-2">跳到主内容</a>

  <header class="sticky top-0 z-30 border-b border-border/60 bg-surface/80 backdrop-blur-md">
    <div class="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 md:px-6">
      <a href="/" class="text-lg font-semibold tracking-tight">ACME</a>
      <nav aria-label="主导航" class="hidden items-center gap-6 text-sm md:flex">
        <a href="/products" class="text-text-muted transition-colors hover:text-text">产品</a>
        <a href="/cases" class="text-text-muted transition-colors hover:text-text">案例</a>
        <a href="/about" class="text-text-muted transition-colors hover:text-text">关于</a>
      </nav>
      <a href="/contact" class="rounded-lg bg-accent px-4 py-2 text-sm text-white hover:bg-accent/90">获取报价</a>
    </div>
  </header>

  <main id="main" class="mx-auto max-w-7xl px-4 py-8 md:px-6 md:py-12"></main>

  <footer class="border-t border-border/60 py-8 text-sm text-text-muted">
    <div class="mx-auto max-w-7xl px-4 md:px-6">© 2026 ACME</div>
  </footer>
</body>
```

移动端导航不要复制一份桌面导航：用 `<details>` 或 `drawer` 组件，见第 10 条。

## 2. 文章详情

一页一个 `h1`，正文进 `prose`，阅读宽度交给容器而不是给每段加宽度。

```html
<nav aria-label="面包屑" class="mb-6 text-sm text-text-muted">
  <ol class="flex flex-wrap items-center gap-2">
    <li><a href="/" class="hover:text-text">首页</a></li>
    <li aria-hidden="true">/</li>
    <li aria-current="page">耐腐蚀泵选型指南</li>
  </ol>
</nav>

<article class="mx-auto max-w-3xl">
  <header class="mb-8">
    <h1 class="text-balance text-3xl font-semibold tracking-tight md:text-4xl">耐腐蚀泵选型指南</h1>
    <p class="mt-3 text-sm text-text-muted">
      <time datetime="2026-12-27">2026 年 12 月 27 日</time> · 阅读约 8 分钟
    </p>
  </header>

  <div class="jq-prose max-w-none" lang="zh-CN">
    <p data-geo="answer">化工场景优先选氟塑料衬里离心泵，介质含固量超过 5% 时改用开式叶轮或渣浆泵。</p>
    <h2>介质决定了泵型</h2>
    <p>正文……</p>
  </div>
</article>
```

`prose` 自带 `text-spacing-trim`，中英混排额外加 `text-autospace`。

## 3. CMS 列表页

筛选行、批量操作、表格、分页四件套。表格命令式挂载，声明式没有 `jq-table`。

```html
<section class="space-y-4">
  <form class="flex flex-wrap items-end gap-3" role="search" aria-label="内容筛选">
    <label class="flex min-w-48 flex-1 flex-col gap-1 text-sm">
      <span class="text-text-muted">关键词</span>
      <input type="search" name="q" class="h-10 rounded-md border border-border bg-surface px-3 focus-visible:ring-2 focus-visible:ring-focus">
    </label>
    <label class="flex flex-col gap-1 text-sm">
      <span class="text-text-muted">状态</span>
      <select name="status" class="h-10 rounded-md border border-border bg-surface px-3">
        <option value="">全部</option>
        <option value="published">已发布</option>
      </select>
    </label>
    <button type="submit" class="h-10 rounded-md bg-accent px-4 text-sm text-white hover:bg-accent/90">筛选</button>
  </form>

  <div class="flex items-center justify-between">
    <p class="text-sm text-text-muted">共 <span class="tabular-nums">128</span> 条</p>
    <a href="/admin/articles/new" class="rounded-md border border-border px-3 py-2 text-sm hover:bg-surface-muted">新建</a>
  </div>

  <div id="articles" class="overflow-x-auto rounded-lg border border-border"></div>
  <div id="articles-pager"></div>
</section>
```

```js
const tableApi = await JquanUI.import('table');
const table = tableApi.mount('#articles', {
  columns: [
    { key: 'title', label: '标题', sortable: true },
    { key: 'status', label: '状态' },
    { key: 'updatedAt', label: '更新时间', sortable: true },
    { key: 'actions', label: '操作', width: 120 }
  ],
  data: rows,
  loading: true      // 先渲染骨架行，行高与真实行一致
});
// 卸载：table.destroy();
```

`loading` / `empty` / `error` 三态如果由组件插槽提供就交给组件；自己渲染的话见 [ANTI-PATTERNS.md](./ANTI-PATTERNS.md) 第 9 条。

## 4. 产品详情

左图右参数，规格用表格不用图片，CTA 直连询价。

```html
<div class="grid gap-8 lg:grid-cols-2">
  <div class="grid gap-3">
    <img src="/p/c1.jpg" width="1200" height="900" alt="氟塑料衬里离心泵正面"
         class="aspect-4/3 w-full rounded-xl object-cover" fetchpriority="high">
    <div class="grid grid-cols-4 gap-3">
      <img src="/p/c1-1.jpg" width="300" height="300" alt="细节一" class="aspect-square w-full rounded-lg object-cover" loading="lazy">
      <img src="/p/c1-2.jpg" width="300" height="300" alt="细节二" class="aspect-square w-full rounded-lg object-cover" loading="lazy">
    </div>
  </div>

  <div>
    <h1 class="text-balance text-2xl font-semibold md:text-3xl">IHF 氟塑料衬里离心泵</h1>
    <p class="mt-2 text-sm text-text-muted">型号 IHF50-32-160 · 流量 12.5 m³/h · 扬程 32 m</p>
    <p class="mt-4 text-2xl font-semibold tabular-nums">¥ 8,600 <span class="text-sm font-normal text-text-muted">起 / 台</span></p>

    <table class="mt-6 w-full text-sm">
      <caption class="sr-only">技术参数</caption>
      <tbody class="divide-y divide-border">
        <tr><th scope="row" class="py-2 text-left font-normal text-text-muted">过流材质</th><td class="py-2">F46 / 碳化硅</td></tr>
        <tr><th scope="row" class="py-2 text-left font-normal text-text-muted">适用温度</th><td class="py-2 tabular-nums">-20 ~ 120 ℃</td></tr>
      </tbody>
    </table>

    <div class="mt-6 flex flex-wrap gap-3">
      <a href="/rfq?sku=IHF50" class="rounded-lg bg-accent px-5 py-3 text-sm text-white hover:bg-accent/90">获取报价</a>
      <button type="button" class="rounded-lg border border-border px-5 py-3 text-sm hover:bg-surface-muted">下载图纸</button>
    </div>
  </div>
</div>
```

## 5. 定价页

三档并排，中间那档抬高层级但不改字号。

```html
<div class="grid gap-6 md:grid-cols-3">
  <article class="flex flex-col gap-4 rounded-xl border border-border p-6">
    <h2 class="text-lg font-semibold">基础版</h2>
    <p class="text-3xl font-semibold tabular-nums">¥ 0 <span class="text-sm font-normal text-text-muted">/ 月</span></p>
    <ul class="flex-1 space-y-2 text-sm text-text-muted">
      <li>单站点</li>
      <li>社区支持</li>
    </ul>
    <a href="/signup" class="rounded-lg border border-border px-4 py-2 text-center text-sm hover:bg-surface-muted">开始</a>
  </article>

  <article class="relative flex flex-col gap-4 rounded-xl border-2 border-accent p-6 shadow-lg">
    <p class="absolute -top-3 left-6 rounded-full bg-accent px-2 py-1 text-xs text-white">推荐</p>
    <h2 class="text-lg font-semibold">专业版</h2>
    <p class="text-3xl font-semibold tabular-nums">¥ 199 <span class="text-sm font-normal text-text-muted">/ 月</span></p>
    <ul class="flex-1 space-y-2 text-sm">
      <li>10 站点</li><li>优先支持</li>
    </ul>
    <a href="/signup?plan=pro" class="rounded-lg bg-accent px-4 py-2 text-center text-sm text-white hover:bg-accent/90">开始</a>
  </article>

  <article class="flex flex-col gap-4 rounded-xl border border-border p-6">
    <h2 class="text-lg font-semibold">企业版</h2>
    <p class="text-3xl font-semibold tabular-nums">面议</p>
    <ul class="flex-1 space-y-2 text-sm text-text-muted"><li>私有部署</li><li>SLA</li></ul>
    <a href="/contact" class="rounded-lg border border-border px-4 py-2 text-center text-sm hover:bg-surface-muted">联系</a>
  </article>
</div>
```

推荐档靠 `border-2` + `shadow-lg` + 角标区分，不改字号、不改圆角档位。

## 6. 登录页

单卡片居中，错误提示与输入用 `aria-describedby` 关联。

```html
<main class="grid min-h-screen place-items-center bg-surface-muted px-4">
  <form class="w-full max-w-sm rounded-xl border border-border bg-surface p-6 shadow-sm" novalidate>
    <h1 class="text-xl font-semibold">登录</h1>
    <p class="mt-1 text-sm text-text-muted">使用工作邮箱继续</p>

    <label for="email" class="mt-6 block text-sm">邮箱</label>
    <input id="email" name="email" type="email" required aria-describedby="email-err"
           class="mt-1 h-10 w-full rounded-md border border-border px-3 focus-visible:ring-2 focus-visible:ring-focus">
    <p id="email-err" class="mt-1 hidden text-xs text-red-600" role="alert">邮箱格式不正确</p>

    <button type="submit" class="mt-6 h-10 w-full rounded-md bg-accent text-sm text-white hover:bg-accent/90 disabled:opacity-50">登录</button>
  </form>
</main>
```

`novalidate` 后由 `formValidator` 接管；错误文案切换只改 `hidden`，不动态拼接 class。

## 7. FAQ 与 GEO 答案段

每个问题先给一句结论，再展开；`details` 原生可展开，不需要 `accordion`。

```html
<section class="mx-auto max-w-3xl">
  <h2 class="text-balance text-2xl font-semibold">常见问题</h2>

  <div class="mt-6 divide-y divide-border">
    <details class="group py-4" open>
      <summary class="flex cursor-pointer items-center justify-between gap-4 text-base font-medium">
        耐腐蚀泵能输送含固介质吗
        <i class="ph ph-caret-down transition-transform duration-200 group-open:rotate-180" aria-hidden="true"></i>
      </summary>
      <div class="mt-3 text-sm leading-relaxed text-text-muted">
        <p data-geo="answer">可以，含固量 ≤5% 用闭式叶轮，超过 5% 换开式叶轮或渣浆泵。</p>
        <p class="mt-2">补充说明……</p>
      </div>
    </details>
  </div>
</section>
```

FAQ 区同时输出 `FAQPage` JSON-LD，见 [SEO-GEO.md](./SEO-GEO.md)。

## 8. 仪表盘

KPI 一行、图表一块、活动流一列。数字统一 `tabular-nums`。

```html
<div class="space-y-6">
  <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
    <div class="rounded-xl border border-border p-4">
      <p class="text-sm text-text-muted">本月询单</p>
      <p class="mt-1 text-2xl font-semibold tabular-nums">238</p>
    </div>
    <div class="rounded-xl border border-border p-4">
      <p class="text-sm text-text-muted">转化率</p>
      <p class="mt-1 text-2xl font-semibold tabular-nums">18.4%</p>
    </div>
  </div>

  <div class="grid gap-6 xl:grid-cols-3">
    <div class="rounded-xl border border-border p-4 xl:col-span-2">
      <h2 class="text-sm font-medium">近 30 天询单趋势</h2>
      <div id="trend" class="mt-3 h-64" role="img" aria-label="近 30 天询单趋势折线图"></div>
    </div>
    <div class="rounded-xl border border-border p-4">
      <h2 class="text-sm font-medium">最近动态</h2>
      <ul class="mt-3 space-y-3 text-sm">
        <li class="flex items-start gap-2"><span class="mt-1 size-2 rounded-full bg-accent" aria-hidden="true"></span>新询单 IHF50</li>
      </ul>
    </div>
  </div>
</div>
```

图表容器给固定高度和 `role="img"`，不要把关键数据只画在 canvas 里，同时给表格或文本摘要。

## 9. 后台编辑表单

字段分组、必填标记、底部固定操作条。操作条靠 `sticky` 而不是 `fixed` 定位，避免遮挡内容。

```html
<form class="pb-24">
  <fieldset class="rounded-xl border border-border p-6">
    <legend class="px-2 text-sm font-medium">基本信息</legend>
    <div class="grid gap-4 md:grid-cols-2">
      <label class="flex flex-col gap-1 text-sm">
        <span>标题 <span class="text-red-600">*</span></span>
        <input name="title" required class="h-10 rounded-md border border-border px-3 focus-visible:ring-2 focus-visible:ring-focus">
      </label>
      <label class="flex flex-col gap-1 text-sm">
        <span>栏目</span>
        <select name="category" class="h-10 rounded-md border border-border px-3"><option>产品</option></select>
      </label>
    </div>
  </fieldset>

  <div class="sticky bottom-0 mt-6 -mx-4 border-t border-border bg-surface/95 px-4 py-3 backdrop-blur md:-mx-6 md:px-6">
    <div class="flex justify-end gap-3">
      <button type="button" class="rounded-md border border-border px-4 py-2 text-sm">取消</button>
      <button type="submit" class="rounded-md bg-accent px-4 py-2 text-sm text-white hover:bg-accent/90">保存</button>
    </div>
  </div>
</form>
```

## 10. 移动端底部导航

四项以内用底部 tab bar，超过四项改抽屉。安全区必须处理。

```html
<nav aria-label="主导航" class="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 pb-safe backdrop-blur md:hidden">
  <ul class="grid grid-cols-4">
    <li>
      <a href="/" aria-current="page" class="flex flex-col items-center gap-1 py-2 text-xs text-accent">
        <i class="ph ph-house text-xl" aria-hidden="true"></i>首页
      </a>
    </li>
    <li>
      <a href="/products" class="flex flex-col items-center gap-1 py-2 text-xs text-text-muted">
        <i class="ph ph-cube text-xl" aria-hidden="true"></i>产品
      </a>
    </li>
  </ul>
</nav>

<main class="pb-safe-16 md:pb-0">…</main>
```

当前项只改 `aria-current` 与颜色，不改字号、不加粗体，四项才能对齐。
