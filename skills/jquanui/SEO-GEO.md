# SEO 与 GEO

SEO 决定搜索引擎能否抓取和排序，GEO（生成式引擎优化）决定 AI 摘要会不会引用你。两者共同的前提只有一条：**内容必须存在于初始 HTML 里**。

可用性：`seo` 组件与 `jquan-seo` CLI 自 4.76 起提供。低于 4.76 时手写 `head`，规则不变。

## 元信息

```js
const seo = await JquanUI.import('seo');
seo({
  title: '工业泵解决方案 | ACME',
  description: '面向化工与市政的耐腐蚀泵，支持定制与 48 小时报价。',
  canonical: 'https://acme.com/pumps',
  image: 'https://acme.com/og/pumps.jpg',
  type: 'website',
  locale: 'zh-CN',
  alternate: [{ hreflang: 'en', href: 'https://acme.com/en/pumps' }],
  site: { name: 'ACME', url: 'https://acme.com', logo: '/logo.svg', sameAs: ['https://www.linkedin.com/company/acme'] },
  jsonLd: 'auto'
});
```

行为约束：

1. 幂等 upsert：`title`、`meta[name=description]`、`link[rel=canonical]`、OG/Twitter、`script[type="application/ld+json"][data-jq-seo]` 各只会有一份。
2. SPA 路由切换先删旧标记再写新值，不许累积。验收判据是 `document.querySelectorAll('meta[name=description]').length === 1`。
3. `seo.validate()` 返回缺失字段数组，不抛错，用于自检而不是中断渲染。
4. 动态渲染的页面必须同时给 SSR 或静态 HTML，`seo()` 只负责修正和补全，不负责"让爬虫能看见内容"。

## 结构化数据

用 builder，不手写 JSON-LD：

```js
seo.article({ headline, datePublished, dateModified, author, image, publisher });
seo.product({ name, image, description, sku, brand, offers: { price, priceCurrency, availability } });
seo.faq([{ q, a }]);
seo.breadcrumb([{ name: '首页', href: '/' }, { name: '泵', href: '/pumps' }]);
seo.website({ name, url, potentialAction });
seo.organization({ name, url, logo, sameAs });
```

builder 只接受必填字段加可选扩展，输出 **键顺序固定** 的确定性 JSON，便于快照测试。不要在一个页面塞六七种类型，只放这张页面真实拥有的内容：产品页放 Product，文章页放 Article，FAQ 区放 FAQPage，面包屑放 BreadcrumbList。

## 内容结构

页面骨架见 [RECIPES.md](./RECIPES.md) 的 `article-shell`、`product-shell`、`faq-block`、`breadcrumb`。共同要求：

- 一页一个 `h1`，`h2` / `h3` 按内容分组，不跳级。
- 事实句带 `<cite>` 或 `data-source`，时间用 `<time datetime>`。
- 表格优先于图片承载参数，关键数据不进 canvas、不进图片。
- 面包屑用 `<nav aria-label="面包屑">`，与 `BreadcrumbList` 同源生成，不要手抄两份。

## GEO 规则

生成式引擎抽取内容的方式和传统爬虫不同，按下面五条写：

1. **答案先行**：每个内容块开头 40–60 字给结论，放在 `data-geo="answer"` 的段落里。AI 摘要优先命中这一段。
2. **可引用**：能落到具体数字、标准号、型号、地区的句子才值得写，模糊形容词对抽取无用。
3. **结构可解析**：`h2` / `h3` 尽量用疑问句（"耐腐蚀泵能输送哪些介质"），比"产品优势"更容易被问答式抽取命中。
4. **首屏可读**：核心内容在初始 HTML 中，禁止纯 JS 渲染正文。客户端渲染的正文对 GEO 等于不存在。
5. **给爬虫入口**：`robots.txt` 显式允许主流 AI 爬虫（可配置），`llms.txt` 给站点摘要、主要栏目与许可说明。

## 站点级产物

```bash
jquan-seo sitemap --routes routes.json --out dist/sitemap.xml
jquan-seo robots  --sitemap https://acme.com/sitemap.xml --out dist/robots.txt
jquan-seo llms    --site site.json --routes routes.json --out dist/llms.txt
```

输出必须确定性：无时间戳、无随机序、无当前时间，两次生成字节一致，才能进快照测试。

## 反例

- 每页写死一份 `meta description` 模板，所有页面描述相同。
- 路由切换只 `document.title = ...`，`canonical` 和 OG 一直是首页值。
- 正文由 JS 拉接口再 `innerHTML`，HTML 里只有空壳 `<div id="app">`。
- 一页塞 `Product` + `Article` + `FAQPage` + `HowTo`，结构化数据与可见内容不一致（会被判为作弊）。
- `llms.txt` 里放大段营销话术，没有栏目结构和许可说明。
- 首屏 hero 是一张 200KB 的 PNG 文字图，正文全在图里。

## 验收

- JSON-LD 可被 `JSON.parse`，必填字段齐全，与可见内容一致。
- 连续切 3 个路由后，`title` / `description` / `canonical` 各只有一份且是新值。
- `llms.txt` 两次生成字节一致；`sitemap.xml` 覆盖 routes 全部条目且无重复。
- Lighthouse SEO ≥95；关闭 JS 后正文仍在。
