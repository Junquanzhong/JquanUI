/* ============================================================================
   Tide 潮 · 页面构建：公共头尾 + 各页正文 → pages/*.html
   用法：node scripts/build-pages.cjs
   index.html 为手写保留，不在此生成。
   ========================================================================== */
'use strict';

const fs = require('fs');
const path = require('path');

const V = '20261230-u15';
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'pages');

const NAV = [
  { slug: 'products', label: '商城' },
  { slug: 'trace', label: '批次溯源' },
  { slug: 'about', label: '船队与港口' },
  { slug: 'recipe', label: '做法' },
  { slug: 'cold-chain', label: '冷链说明' }
];

function head(p) {
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${p.title}</title>
<meta name="description" content="${p.desc}">
<meta name="theme-color" content="#03121d">
<link rel="stylesheet" href="../../../assets/phosphor/regular/style.css">
<link rel="stylesheet" href="../../../assets/phosphor/fill/style.css">
<link rel="stylesheet" href="../design-system/tokens/tide-theme.css?v=${V}">
<script src="../design-system/tokens/tide.config.js?v=${V}"></script>
<script src="https://unpkg.com/jquanui@4.75.0/dist/core/JquanUI@Core.min.js"></script>
<script>window.JquanUI||document.write('<script src="../../../dist/core/JquanUI@Core.min.js"><\\/script>');</script>
<script src="../scripts/ti-shell.js?v=${V}" defer></script>
<script src="../scripts/ti-sea.js?v=${V}" defer></script>
</head>
<body class="ti-app${p.bodyClass ? ' ' + p.bodyClass : ''}">`;
}

function header(slug) {
  const links = NAV.map(function (n) {
    const cur = n.slug === slug ? ' aria-current="page"' : '';
    return `        <a href="./${n.slug}.html"${cur}>${n.label}</a>`;
  }).join('\n');

  return `<header class="ti-header" data-stuck="true">
  <div class="ti-wrap">
    <nav class="ti-nav" aria-label="主导航">
      <a class="ti-logo" href="./index.html">
        <svg class="ti-logo-mark" viewBox="0 0 32 32" aria-hidden="true">
          <path d="M2 19c4.6 0 5.4-4 9-4s4.4 4 9 4 4.6-4 10-4" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" opacity=".95"/>
          <path d="M2 25c4.6 0 5.4-3 9-3s4.4 3 9 3 4.6-3 10-3" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" opacity=".55"/>
          <path d="M9 10.5c2.6-3.2 6.4-4.8 10.6-4.2 2.6.3 4.8 1.5 6.4 3.2-1.9.7-3.4 1.9-4.4 3.4-2.3 3.5-6.4 5-10.2 3.4-1.4-.6-2.4-1.6-3-3 .3-.9.5-1.9.6-2.8Z" fill="currentColor" opacity=".92"/>
        </svg>
        潮 Tide
      </a>
      <div class="ti-menu" id="ti-menu">
${links}
      </div>
      <button class="ti-burger" type="button" aria-label="打开菜单" aria-expanded="false" aria-controls="ti-menu">
        <i class="ph ph-list"></i>
      </button>
      <div class="ti-tools">
        <a class="ti-cart-btn" href="./cart.html" aria-label="购物车">
          <i class="ph ph-shopping-cart"></i>
          <span class="ti-cart-badge" data-cart-count data-show="false">0</span>
        </a>
        <a class="ti-cart-btn" href="./account.html" aria-label="用户中心">
          <i class="ph ph-user-circle"></i>
        </a>
        <a class="ti-btn ti-btn-ghost ti-btn-sm" href="./orders.html">订单查询</a>
      </div>
    </nav>
  </div>
</header>`;
}

function footer() {
  return `<footer class="ti-footer">
  <div class="ti-wrap">
    <div class="ti-footer-grid">
      <div>
        <a class="ti-footer-logo" href="./index.html">
          <svg class="ti-logo-mark" viewBox="0 0 32 32" aria-hidden="true">
            <path d="M2 19c4.6 0 5.4-4 9-4s4.4 4 9 4 4.6-4 10-4" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" opacity=".95"/>
            <path d="M2 25c4.6 0 5.4-3 9-3s4.4 3 9 3 4.6-3 10-3" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" opacity=".55"/>
            <path d="M9 10.5c2.6-3.2 6.4-4.8 10.6-4.2 2.6.3 4.8 1.5 6.4 3.2-1.9.7-3.4 1.9-4.4 3.4-2.3 3.5-6.4 5-10.2 3.4-1.4-.6-2.4-1.6-3-3 .3-.9.5-1.9.6-2.8Z" fill="currentColor" opacity=".92"/>
          </svg>
          潮 Tide
        </a>
        <p class="ti-footer-blurb">深海生鲜，船冻直采。舟山、宁波两个分拣中心，长三角次日达。</p>
      </div>
      <div>
        <h4>商城</h4>
        <a href="./products.html">全部商品</a>
        <a href="./products.html?cat=fresh">冰鲜</a>
        <a href="./products.html?cat=frozen">冷冻</a>
        <a href="./product.html?sku=gift">礼盒</a>
      </div>
      <div>
        <h4>服务</h4>
        <a href="./trace.html">批次溯源</a>
        <a href="./cold-chain.html">冷链与配送</a>
        <a href="./recipe.html">做法与菜谱</a>
        <a href="./orders.html">订单查询</a>
        <a href="./account.html">用户中心</a>
      </div>
      <div>
        <h4>关于</h4>
        <a href="./about.html">船队与港口</a>
        <a href="./contact.html">联系我们</a>
        <a href="./legal.html">条款与隐私</a>
      </div>
    </div>
    <div class="ti-footer-bottom">
      <span>© 2026 潮 Tide 深海生鲜 · 演示站点，不产生真实交易</span>
      <span>JquanUI 4.75 · 水下焦散 WebGL2</span>
    </div>
  </div>
</footer>`;
}

function page(p) {
  return head(p) + '\n\n' + header(p.slug) + '\n\n' + p.body.trim() + '\n\n' + footer() + '\n\n</body>\n</html>\n';
}

const PAGES = [];

/* ————————————————————— 商品卡组件 ————————————————————— */

function card(o) {
  const badge = o.badge ? `<span class="ti-badge ti-badge-${o.badge}">${o.badgeText}</span>` : '';
  const old = o.old ? `<span class="ti-price-old">¥${o.old}</span>` : '';
  const dec = o.dec || '00';
  return `      <article class="ti-card" data-cat="${o.cat}">
        <div class="ti-card-media">
          <img src="../assets/img/${o.img}" alt="${o.alt}" loading="lazy" width="1200" height="900">
          <div class="ti-card-tags">${badge}</div>
        </div>
        <div class="ti-card-body">
          <a class="ti-card-title" href="./product.html?sku=${o.sku}">${o.name}</a>
          <span class="ti-card-sub">${o.sub}</span>
          <div class="ti-card-foot">
            <div class="ti-price"><span class="ti-price-cur">¥</span><span class="ti-price-int">${o.price}</span><span class="ti-price-dec">.${dec}</span>${old}</div>
            <button class="ti-add" type="button" aria-label="加入购物车" data-add-cart data-id="${o.sku}" data-name="${o.name}" data-spec="${o.spec}" data-price="${o.price}">+</button>
          </div>
        </div>
      </article>`;
}

const GOODS = [
  { sku: 'salmon', cat: 'fresh', badge: 'fresh', badgeText: '冰鲜', img: 'p-salmon.jpg', alt: '冰鲜三文鱼中段切片', name: '挪威冰鲜三文鱼中段', sub: '300 g / 份 · 空运 48h', price: 168, spec: '300g' },
  { sku: 'croaker', cat: 'fresh', badge: 'fresh', badgeText: '冰鲜', img: 'p-yellow-croaker.jpg', alt: '碎冰上的舟山小黄鱼', name: '舟山野生小黄鱼', sub: '500 g / 约 8 尾 · 东海当日', price: 89, spec: '500g' },
  { sku: 'pomfret', cat: 'fresh', badge: 'fresh', badgeText: '冰鲜', img: 'p-pomfret.jpg', alt: '碎冰上的东海银鲳', name: '东海银鲳', sub: '600 g / 2 尾 · 冰鲜', price: 128, spec: '600g' },
  { sku: 'shrimp', cat: 'frozen', badge: 'frozen', badgeText: '冷冻', img: 'p-shrimp.jpg', alt: '覆霜的北极甜虾', name: '北极甜虾', sub: '1 kg / 袋 · 船冻熟虾', price: 129, spec: '1kg' },
  { sku: 'scallop', cat: 'frozen', badge: 'frozen', badgeText: '冷冻', img: 'p-scallop.jpg', alt: '扇贝壳盘上的扇贝柱', name: '北海道扇贝柱', sub: '500 g / 袋 · 14–16 粒', price: 158, spec: '500g' },
  { sku: 'crab', cat: 'frozen', badge: 'frozen', badgeText: '冷冻', img: 'p-crab.jpg', alt: '深色石板上的雪蟹', name: '船冻雪蟹', sub: '800 g / 只 · 整只', price: 268, spec: '800g' },
  { sku: 'squid', cat: 'frozen', badge: 'frozen', badgeText: '冷冻', img: 'p-squid.jpg', alt: '深色台面上的鱿鱼筒', name: '深海鱿鱼筒', sub: '1 kg / 袋 · 已净膛', price: 69, spec: '1kg' },
  { sku: 'gift', cat: 'gift', badge: 'gift', badgeText: '礼盒', img: 'p-giftbox.jpg', alt: '深蓝礼盒与橙色丝带', name: '深海六品礼盒', sub: '6 品 / 3.2 kg · 送礼首选', price: 499, old: 628, spec: '3.2kg' }
];

/* ————————————————————— 商城列表 ————————————————————— */

PAGES.push({
  slug: 'products',
  title: '商城 · 当季在售 | 潮 Tide 深海生鲜',
  desc: '冰鲜、船冻与礼盒三条线，共 8 个在售 SKU。支持分类筛选、规格选择、购物车与在线支付演示。',
  body: `
<section class="ti-page-head">
  <div class="ti-wrap">
    <nav class="ti-crumb" aria-label="面包屑">
      <a href="./index.html">首页</a>
      <i class="ph ph-caret-right"></i>
      <span>商城</span>
    </nav>
    <span class="ti-eyebrow">今日船期 · 12 月 30 日</span>
    <h1 class="ti-h1 ti-h2-tight">当季在售</h1>
    <p class="ti-lead">冰鲜按船期走，售完即止；船冻全年有货；礼盒按需封装。所有商品都可以回到批次溯源页查船号。</p>
  </div>
</section>

<section class="ti-section-tight">
  <div class="ti-wrap">
    <div class="ti-filter-bar">
      <div class="ti-filter-left">
        <div class="ti-tabs" role="tablist" aria-label="商品分类">
          <button class="ti-tab" type="button" role="tab" aria-selected="true" data-filter="all">全部</button>
          <button class="ti-tab" type="button" role="tab" aria-selected="false" data-filter="fresh">冰鲜</button>
          <button class="ti-tab" type="button" role="tab" aria-selected="false" data-filter="frozen">冷冻</button>
          <button class="ti-tab" type="button" role="tab" aria-selected="false" data-filter="gift">礼盒</button>
        </div>
        <span class="ti-result-count">共 <b data-result-count>8</b> 款</span>
      </div>
      <div class="ti-filter-right">
        <label class="ti-label" for="sort" hidden>排序</label>
        <select class="ti-native-select" id="sort">
          <option>按船期（新到在前）</option>
          <option>价格从低到高</option>
          <option>价格从高到低</option>
          <option>按品类</option>
        </select>
      </div>
    </div>

    <div class="ti-grid-shop">
${GOODS.map(card).join('\n')}
    </div>
  </div>
</section>

<section class="ti-section-tight">
  <div class="ti-wrap">
    <div class="ti-values">
      <div class="ti-value">
        <i class="ph ph-truck"></i>
        <h3>满 199 免冷链运费</h3>
        <p>泡沫箱 + 冰袋 + 温控标签，长三角次日达，其他地区 48 小时内到。</p>
      </div>
      <div class="ti-value">
        <i class="ph ph-thermometer-cold"></i>
        <h3>到货不新鲜，直接退</h3>
        <p>签收时温差超标或包装破损，拍照提交即全额退款，不需要寄回。</p>
      </div>
      <div class="ti-value">
        <i class="ph ph-qr-code"></i>
        <h3>每箱一个批次号</h3>
        <p>箱体侧面印着批次号，输入溯源页就能看到这条船的完整作业记录。</p>
      </div>
    </div>
  </div>
</section>`
});

/* ————————————————————— 商品详情 ————————————————————— */

PAGES.push({
  slug: 'product',
  title: '挪威冰鲜三文鱼中段 | 潮 Tide 深海生鲜',
  desc: '挪威冰鲜三文鱼中段：空运 48 小时到港，冰鲜非冷冻。规格、产地、冷链与批次溯源信息齐全，可直接加购或在线支付。',
  body: `
<section class="ti-section-tight">
  <div class="ti-wrap">
    <nav class="ti-crumb" aria-label="面包屑">
      <a href="./index.html">首页</a>
      <i class="ph ph-caret-right"></i>
      <a href="./products.html">商城</a>
      <i class="ph ph-caret-right"></i>
      <span>挪威冰鲜三文鱼中段</span>
    </nav>

    <div class="ti-pdp" data-buy>
      <div>
        <div class="ti-pdp-media" data-frost="soft" data-dew="fresh">
          <img src="../assets/img/p-salmon.jpg" alt="冰鲜三文鱼中段切片特写" width="1200" height="900" fetchpriority="high">
        </div>
        <div class="ti-pdp-thumbs">
          <button class="ti-pdp-thumb" type="button" aria-current="true" aria-label="主图">
            <img src="../assets/img/p-salmon.jpg" alt="三文鱼主图" loading="lazy" width="1200" height="900">
          </button>
          <button class="ti-pdp-thumb" type="button" aria-label="浅海渔场">
            <img src="../assets/img/dive-shallow.jpg" alt="浅海渔场环境" loading="lazy" width="1200" height="900">
          </button>
          <button class="ti-pdp-thumb" type="button" aria-label="船冻舱">
            <img src="../assets/img/dive-tunnel.jpg" alt="船冻舱环境" loading="lazy" width="1200" height="900">
          </button>
        </div>
      </div>

      <div class="ti-pdp-info">
        <span class="ti-badge ti-badge-fresh">冰鲜 · 空运</span>
        <h1 class="ti-pdp-title">挪威冰鲜三文鱼中段</h1>
        <p class="ti-pdp-sub">中段（loin）脂肪线最均匀，适合生食与低温慢烤。空运到港后 6 小时内分割，全程 0–2 ℃，不进冷冻。</p>

        <div class="ti-pdp-price">
          <div class="ti-price"><span class="ti-price-cur">¥</span><span class="ti-price-int" data-pdp-price>168</span><span class="ti-price-dec">.00</span></div>
          <span class="ti-pdp-unit">/ 300 g 起</span>
        </div>
        <p class="ti-note">当日船期余 12 份，售完即止。</p>

        <div class="ti-spec-list" role="radiogroup" aria-label="规格">
          <button class="ti-spec" type="button" role="radio" aria-checked="true" data-spec="300g" data-price="168">300 g · ¥168</button>
          <button class="ti-spec" type="button" role="radio" aria-checked="false" data-spec="500g" data-price="268">500 g · ¥268</button>
          <button class="ti-spec" type="button" role="radio" aria-checked="false" data-spec="1kg" data-price="498">1 kg · ¥498</button>
        </div>

        <div class="ti-buy-row">
          <div class="ti-stepper" aria-label="数量">
            <button type="button" data-step="-1" aria-label="减少">−</button>
            <span class="ti-stepper-val" data-qty>1</span>
            <button type="button" data-step="1" aria-label="增加">+</button>
          </div>
          <button class="ti-btn ti-btn-sea" type="button" data-add-cart data-id="salmon" data-name="挪威冰鲜三文鱼中段" data-spec="300g" data-price="168">
            <i class="ph ph-shopping-cart-simple"></i>加入购物车
          </button>
          <a class="ti-btn" href="./checkout.html" data-buy-now>立即购买</a>
        </div>
        <p class="ti-buy-hint"><i class="ph ph-seal-check"></i>MSC 认证 · 到货不新鲜全额退 · 满 199 免冷链运费</p>

        <table class="ti-table">
          <tbody>
            <tr><th scope="row">产地</th><td>挪威 · 特罗姆瑟外海</td></tr>
            <tr><th scope="row">船号</th><td>TI-NO-07 「北光号」</td></tr>
            <tr><th scope="row">捕捞日期</th><td>2026-12-26</td></tr>
            <tr><th scope="row">进冻/保鲜</th><td>冰鲜 0–2 ℃（未冷冻）</td></tr>
            <tr><th scope="row">到港</th><td>2026-12-28 · 上海浦东</td></tr>
            <tr><th scope="row">保质期</th><td>到货后冷藏 3 天 / 冷冻 30 天</td></tr>
            <tr><th scope="row">认证</th><td>MSC · HACCP</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</section>

<section class="ti-section-tight">
  <div class="ti-wrap">
    <div class="ti-trace-cta">
      <div class="ti-trace-copy">
        <span class="ti-eyebrow">这一批</span>
        <h2 class="ti-h2 ti-mt-14">这条鱼是哪条船捞的？</h2>
        <p class="ti-lead">这个 SKU 当前批次为 <strong>TI-2026-1226-N7</strong>。到溯源页输入它，能看到船号、海域坐标、出水时间与全程温度曲线。</p>
      </div>
      <div class="ti-trace-form">
        <div class="ti-field">
          <label class="ti-label ti-label-on-dark" for="batch">批次号</label>
          <input class="ti-input ti-input-dark" id="batch" value="TI-2026-1226-N7" readonly>
        </div>
        <a class="ti-btn ti-btn-lg" href="./trace.html">查看这批的完整记录</a>
      </div>
    </div>
  </div>
</section>

<section class="ti-section">
  <div class="ti-wrap">
    <div class="ti-section-head">
      <div>
        <span class="ti-eyebrow">同类</span>
        <h2 class="ti-h2 ti-h2-tight">同船期还有</h2>
      </div>
      <a class="ti-link-more" href="./products.html">全部商品<i class="ph ph-arrow-right"></i></a>
    </div>
    <div class="ti-grid-shop">
${GOODS.filter(function (g) { return g.sku !== 'salmon'; }).slice(0, 4).map(card).join('\n')}
    </div>
  </div>
</section>`
});

/* ————————————————————— 购物车 ————————————————————— */

const STEPS = function (n) {
  const names = ['购物车', '填写信息', '支付', '完成'];
  return `    <div class="ti-steps">
${names.map(function (nm, i) {
    const idx = i + 1;
    const done = idx < n ? ' data-done="true"' : '';
    const cur = idx === n ? ' data-current="true"' : '';
    const sep = i < names.length - 1 ? '\n      <span class="ti-step-sep"></span>' : '';
    return `      <div class="ti-step"${done}${cur}><span class="ti-step-n">${idx}</span><span>${nm}</span></div>${sep}`;
  }).join('\n')}
    </div>`;
};

const SUMMARY = function (cta) {
  return `      <aside class="ti-summary" data-cart-filled hidden>
        <h2 class="ti-summary-title">订单合计</h2>
        <div class="ti-sum-row"><span>商品小计</span><span>¥<b data-cart-total>0.00</b></span></div>
        <div class="ti-sum-row"><span>冷链运费</span><span>¥0.00</span></div>
        <div class="ti-sum-row"><span>满 199 免运费</span><span>已满足</span></div>
        <div class="ti-sum-total"><span>应付</span><span>¥<b data-cart-total>0.00</b></span></div>
        ${cta}
        <p class="ti-note">演示站点：不会产生真实扣款，也不会发货。</p>
      </aside>`;
};

PAGES.push({
  slug: 'cart',
  title: '购物车 | 潮 Tide 深海生鲜',
  desc: '购物车：调整数量、删除商品，查看冷链运费与应付金额，进入结算。演示数据保存在浏览器本地。',
  body: `
<section class="ti-section-tight">
  <div class="ti-wrap">
${STEPS(1)}
    <div class="ti-cart-layout">
      <div>
        <h1 class="ti-h3">购物车</h1>
        <div data-cart-list></div>
        <div class="ti-empty" data-cart-empty>
          <i class="ph ph-shopping-cart"></i>
          <p>购物车还是空的</p>
          <a class="ti-btn" href="./products.html">去看看当季在售</a>
        </div>
        <p class="ti-cart-more" data-cart-filled hidden><a class="ti-link" href="./products.html"><i class="ph ph-arrow-left"></i> 继续选购</a></p>
      </div>
${SUMMARY('        <a class="ti-btn ti-btn-sea ti-btn-block ti-sum-btn" href="./checkout.html">去结算</a>')}
    </div>
  </div>
</section>`
});

/* ————————————————————— 结算 ————————————————————— */

PAGES.push({
  slug: 'checkout',
  title: '填写收货信息 | 潮 Tide 深海生鲜',
  desc: '结算页：收货地址、冷链配送时段、发票信息与支付方式预览，右侧实时显示应付金额。',
  body: `
<section class="ti-section-tight">
  <div class="ti-wrap">
${STEPS(2)}
    <div class="ti-empty" data-cart-empty hidden>
      <i class="ph ph-shopping-cart"></i>
      <p>购物车还是空的，先挑一船当日海货再结算。</p>
      <a class="ti-btn ti-btn-sea" href="./products.html">去商城选购</a>
    </div>
    <div class="ti-pay-grid" data-cart-filled hidden>
      <div>
        <div class="ti-panel">
          <h2 class="ti-panel-title"><i class="ph ph-map-pin"></i>收货信息</h2>
          <div class="ti-form-2">
            <div class="ti-field"><label class="ti-label" for="name">收货人</label><input class="ti-input" id="name" name="name" value="王先生" autocomplete="name"></div>
            <div class="ti-field"><label class="ti-label" for="phone">手机号</label><input class="ti-input" id="phone" name="phone" value="138 0000 0000" autocomplete="tel"></div>
          </div>
          <div class="ti-form-row">
            <div class="ti-field"><label class="ti-label" for="addr">详细地址</label><input class="ti-input" id="addr" name="addr" value="浙江省宁波市鄞州区 望春街道 某某路 88 号 3 幢 1201" autocomplete="street-address"></div>
          </div>
          <div class="ti-form-2">
            <div class="ti-field"><label class="ti-label" for="slot">配送时段</label>
              <select class="ti-native-select" id="slot">
                <option>明天 09:00–12:00（冷链优先）</option>
                <option>明天 14:00–18:00</option>
                <option>后天 09:00–12:00</option>
              </select>
            </div>
            <div class="ti-field"><label class="ti-label" for="note">备注</label><input class="ti-input" id="note" name="note" placeholder="例如：放门口冰柜，勿敲门"></div>
          </div>
        </div>

        <div class="ti-panel">
          <h2 class="ti-panel-title"><i class="ph ph-receipt"></i>发票</h2>
          <div class="ti-form-2">
            <div class="ti-field"><label class="ti-label" for="inv">发票类型</label>
              <select class="ti-native-select" id="inv">
                <option>不需要发票</option>
                <option>电子普通发票（个人）</option>
                <option>电子普通发票（单位）</option>
                <option>增值税专用发票</option>
              </select>
            </div>
            <div class="ti-field"><label class="ti-label" for="invtitle">发票抬头</label><input class="ti-input" id="invtitle" placeholder="需要发票时填写"></div>
          </div>
        </div>

        <div class="ti-panel">
          <h2 class="ti-panel-title"><i class="ph ph-credit-card"></i>支付方式</h2>
          <div class="ti-pay-opt" role="radio" aria-checked="true" tabindex="0">
            <span class="ti-pay-logo"><i class="ph ph-wechat-logo"></i></span>
            <div><p class="ti-pay-name">微信支付</p><p class="ti-pay-desc">扫码或免密支付</p></div>
            <span class="ti-pay-check"><i class="ph ph-check"></i></span>
          </div>
          <div class="ti-pay-opt" role="radio" aria-checked="false" tabindex="0">
            <span class="ti-pay-logo"><i class="ph ph-currency-cny"></i></span>
            <div><p class="ti-pay-name">支付宝</p><p class="ti-pay-desc">跳转支付宝完成付款</p></div>
            <span class="ti-pay-check"><i class="ph ph-check"></i></span>
          </div>
          <div class="ti-pay-opt" role="radio" aria-checked="false" tabindex="0">
            <span class="ti-pay-logo"><i class="ph ph-bank"></i></span>
            <div><p class="ti-pay-name">银行卡</p><p class="ti-pay-desc">储蓄卡 / 信用卡</p></div>
            <span class="ti-pay-check"><i class="ph ph-check"></i></span>
          </div>
        </div>
      </div>

${SUMMARY('        <a class="ti-btn ti-btn-sea ti-btn-block ti-sum-btn" href="./pay.html">去支付</a>')}
    </div>
  </div>
</section>`
});
/* ————————————————————— 支付 ————————————————————— */

PAGES.push({
  slug: 'pay',
  title: '支付 | 潮 Tide 深海生鲜',
  desc: '支付页：选择支付方式并确认付款。演示站点不产生真实扣款。',
  body: `
<section class="ti-section-tight">
  <div class="ti-wrap">
${STEPS(3)}
    <div class="ti-pay-grid">
      <div>
        <div class="ti-panel">
          <h2 class="ti-panel-title"><i class="ph ph-lock-key"></i>选择支付方式</h2>
          <div class="ti-pay-opt" role="radio" aria-checked="true" tabindex="0">
            <span class="ti-pay-logo"><i class="ph ph-wechat-logo"></i></span>
            <div><p class="ti-pay-name">微信支付</p><p class="ti-pay-desc">打开微信扫一扫，或免密直接扣款</p></div>
            <span class="ti-pay-check"><i class="ph ph-check"></i></span>
          </div>
          <div class="ti-pay-opt" role="radio" aria-checked="false" tabindex="0">
            <span class="ti-pay-logo"><i class="ph ph-currency-cny"></i></span>
            <div><p class="ti-pay-name">支付宝</p><p class="ti-pay-desc">支持花呗分期，3 期免手续费</p></div>
            <span class="ti-pay-check"><i class="ph ph-check"></i></span>
          </div>
          <div class="ti-pay-opt" role="radio" aria-checked="false" tabindex="0">
            <span class="ti-pay-logo"><i class="ph ph-bank"></i></span>
            <div><p class="ti-pay-name">银行卡</p><p class="ti-pay-desc">储蓄卡、信用卡均可，支持云闪付</p></div>
            <span class="ti-pay-check"><i class="ph ph-check"></i></span>
          </div>
          <div class="ti-pay-opt" role="radio" aria-checked="false" tabindex="0">
            <span class="ti-pay-logo"><i class="ph ph-hand-coins"></i></span>
            <div><p class="ti-pay-name">货到付款</p><p class="ti-pay-desc">仅限长三角地区，加收 5 元服务费</p></div>
            <span class="ti-pay-check"><i class="ph ph-check"></i></span>
          </div>
        </div>

        <div class="ti-panel">
          <h2 class="ti-panel-title"><i class="ph ph-info"></i>这是演示站点</h2>
          <p class="ti-note">点击下方按钮会直接跳到「订单完成」页，<strong>不会跳转支付平台，也不会产生任何扣款</strong>。所有表单内容只保存在你自己的浏览器里。</p>
          <div class="ti-timeline">
            <li data-done="true"><span class="ti-tl-time">第 1 步</span><p class="ti-tl-title">订单已锁定库存</p><p class="ti-tl-desc">冰鲜按船期锁定，15 分钟内未支付将释放。</p></li>
            <li data-done="true"><span class="ti-tl-time">第 2 步</span><p class="ti-tl-title">冷链车已排班</p><p class="ti-tl-desc">支付成功后进入分拣，按你选的时段配送。</p></li>
            <li><span class="ti-tl-time">第 3 步</span><p class="ti-tl-title">签收时验收温度</p><p class="ti-tl-desc">箱内温度标签变色即拒收，无需寄回。</p></li>
          </div>
        </div>
      </div>

${SUMMARY('        <a class="ti-btn ti-btn-sea ti-btn-block ti-sum-btn" href="./order.html">确认支付</a>\n        <a class="ti-btn ti-btn-ghost ti-btn-block" href="./cart.html">返回购物车</a>')}
    </div>
  </div>
</section>`
});

/* ————————————————————— 订单完成 ————————————————————— */

PAGES.push({
  slug: 'order',
  title: '订单已提交 | 潮 Tide 深海生鲜',
  desc: '订单提交成功：查看订单号、冷链配送时间线与后续操作。',
  body: `
<section class="ti-section-tight">
  <div class="ti-wrap">
${STEPS(4)}
    <div class="ti-success">
      <div class="ti-success-icon"><i class="ph ph-check"></i></div>
      <h1 class="ti-h2">订单已提交</h1>
      <p class="ti-lead">冷链车会在你选择的时段到达。签收时先看箱内温度标签，变色就拒收，我们全额退款。</p>
      <div class="ti-order-no">TI-20261230-8842</div>
      <p class="ti-note">演示订单号 · 不会真实发货</p>
      <div class="ti-actions-center">
        <a class="ti-btn ti-btn-sea" href="./orders.html">查看我的订单</a>
        <a class="ti-btn ti-btn-ghost" href="./products.html">继续选购</a>
      </div>
    </div>

    <div class="ti-pay-grid">
      <div>
        <div class="ti-panel">
          <h2 class="ti-panel-title"><i class="ph ph-truck"></i>配送进度</h2>
          <div class="ti-timeline">
            <li data-done="true"><span class="ti-tl-time">12-30 21:04</span><p class="ti-tl-title">订单已提交</p><p class="ti-tl-desc">库存锁定，等待分拣。</p></li>
            <li><span class="ti-tl-time">12-31 06:30</span><p class="ti-tl-title">分拣与装箱</p><p class="ti-tl-desc">泡沫箱 + 冰袋 + 温度标签，装箱后拍照存证。</p></li>
            <li><span class="ti-tl-time">12-31 08:00</span><p class="ti-tl-title">冷链车发出</p><p class="ti-tl-desc">车厢 -18 ℃，全程温度记录可查。</p></li>
            <li><span class="ti-tl-time">12-31 09:00–12:00</span><p class="ti-tl-title">送达</p><p class="ti-tl-desc">你选择的时段：明天 09:00–12:00。</p></li>
          </div>
        </div>
      </div>
      <aside class="ti-summary">
        <h2 class="ti-summary-title">订单摘要</h2>
        <div class="ti-sum-row"><span>收货人</span><span>王先生</span></div>
        <div class="ti-sum-row"><span>地址</span><span>宁波市鄞州区</span></div>
        <div class="ti-sum-row"><span>配送时段</span><span>明天 09:00–12:00</span></div>
        <div class="ti-sum-row"><span>支付方式</span><span>微信支付</span></div>
        <div class="ti-sum-total"><span>已付</span><span>¥<b data-cart-total>0.00</b></span></div>
        <p class="ti-note">演示站点：以上信息仅用于界面展示。</p>
      </aside>
    </div>
  </div>
</section>`
});

/* ————————————————————— 订单查询 ————————————————————— */

PAGES.push({
  slug: 'orders',
  title: '订单查询 | 潮 Tide 深海生鲜',
  desc: '按订单号或手机号查询订单状态与冷链进度。演示站点提供三条示例订单。',
  body: `
<section class="ti-page-head">
  <div class="ti-wrap">
    <nav class="ti-crumb" aria-label="面包屑">
      <a href="./index.html">首页</a>
      <i class="ph ph-caret-right"></i>
      <span>订单查询</span>
    </nav>
    <span class="ti-eyebrow">我的订单</span>
    <h1 class="ti-h1 ti-h2-tight">查一下到哪了</h1>
    <p class="ti-lead">用订单号或下单手机号查询。冷链订单在途中每 30 分钟回传一次车厢温度。</p>
  </div>
</section>

<section class="ti-section-tight">
  <div class="ti-wrap">
    <div class="ti-panel">
      <form class="ti-form-2" data-demo="查询订单">
        <div class="ti-field"><label class="ti-label" for="orderno">订单号</label><input class="ti-input" id="orderno" placeholder="例如 TI-20261230-8842"></div>
        <div class="ti-field"><label class="ti-label" for="orderphone">手机号</label><input class="ti-input" id="orderphone" placeholder="下单时填写的手机号"></div>
        <div><button class="ti-btn ti-btn-sea" type="submit">查询</button></div>
      </form>
    </div>

    <h2 class="ti-h3 ti-recent">最近的订单</h2>

    <div class="ti-panel">
      <div class="ti-trace-head">
        <div>
          <p class="ti-cart-meta">TI-20261230-8842 · 2026-12-30</p>
          <p class="ti-cart-name">挪威冰鲜三文鱼中段 × 2 · 北极甜虾 × 1</p>
        </div>
        <span class="ti-badge ti-badge-fresh">待发货</span>
      </div>
      <div class="ti-sum-total"><span>合计</span><span>¥465.00</span></div>
    </div>

    <div class="ti-panel">
      <div class="ti-trace-head">
        <div>
          <p class="ti-cart-meta">TI-20261218-C3 · 2026-12-18</p>
          <p class="ti-cart-name">深海六品礼盒 × 1</p>
        </div>
        <span class="ti-badge ti-badge-frozen">已签收</span>
      </div>
      <div class="ti-sum-total"><span>合计</span><span>¥499.00</span></div>
    </div>

    <div class="ti-panel">
      <div class="ti-trace-head">
        <div>
          <p class="ti-cart-meta">TI-20261205-A1 · 2026-12-05</p>
          <p class="ti-cart-name">舟山野生小黄鱼 × 3</p>
        </div>
        <span class="ti-badge ti-badge-gift">已完成</span>
      </div>
      <div class="ti-sum-total"><span>合计</span><span>¥267.00</span></div>
    </div>
  </div>
</section>`
});

/* ————————————————————— 用户中心 ————————————————————— */

PAGES.push({
  slug: 'account',
  title: '用户中心 | 潮 Tide 深海生鲜',
  desc: '我的订单、冷链状态、优惠券与常用功能：收货地址、发票、批次溯源与专属回购清单。',
  body: `
<section class="ti-page-head">
  <div class="ti-wrap">
    <nav class="ti-crumb" aria-label="面包屑">
      <a href="./index.html">首页</a>
      <i class="ph ph-caret-right"></i>
      <span>用户中心</span>
    </nav>
    <span class="ti-eyebrow">ACCOUNT</span>
    <h1 class="ti-h1 ti-h2-tight">我的账户</h1>
    <p class="ti-lead">订单、冷链、优惠券和常买的那一口，都放在这里。</p>
  </div>
</section>

<section class="ti-section-tight">
  <div class="ti-wrap">

    <div class="ti-panel ti-acc-hero">
      <div class="ti-acc-id">
        <div class="ti-acc-avatar" aria-hidden="true">王</div>
        <div class="ti-acc-meta">
          <div class="ti-acc-name-row">
            <span class="ti-acc-name">王先生</span>
            <span class="ti-badge ti-badge-gift">金锚会员</span>
          </div>
          <p class="ti-acc-phone">138****8000 · 浙江宁波鄞州</p>
          <div class="ti-acc-perks">
            <span class="ti-badge ti-badge-dark">满 199 免冷链运费</span>
            <span class="ti-badge ti-badge-dark">专属客服 8:00–21:00</span>
            <span class="ti-badge ti-badge-dark">生日月双倍积分</span>
          </div>
        </div>
      </div>
      <div class="ti-acc-stats">
        <div class="ti-acc-stat"><span class="ti-acc-num">2,480</span><span class="ti-acc-label">积分</span></div>
        <div class="ti-acc-stat"><span class="ti-acc-num">3</span><span class="ti-acc-label">优惠券</span></div>
        <div class="ti-acc-stat"><span class="ti-acc-num">¥0</span><span class="ti-acc-label">余额</span></div>
        <div class="ti-acc-stat"><span class="ti-acc-num">12</span><span class="ti-acc-label">收藏</span></div>
      </div>
    </div>

    <div class="ti-acc-head">
      <h2 class="ti-h3">我的订单</h2>
      <a class="ti-btn ti-btn-ghost ti-btn-sm" href="./orders.html">全部订单</a>
    </div>
    <div class="ti-acc-quick">
${[
    { ic: 'currency-cny', t: '待付款' },
    { ic: 'receipt', t: '待发货', n: 1 },
    { ic: 'truck', t: '待收货' },
    { ic: 'seal-check', t: '已完成' },
    { ic: 'chat-circle-dots', t: '退款 / 售后' }
  ].map(function (o) {
    const dot = o.n ? `<span class="ti-acc-dot">${o.n}</span>` : '';
    return `      <a class="ti-acc-q" href="./orders.html">
        <span class="ti-acc-q-ic"><i class="ph ph-${o.ic}"></i>${dot}</span>
        <span class="ti-acc-q-tx">${o.t}</span>
      </a>`;
  }).join('\n')}
    </div>

    <div class="ti-acc-head">
      <h2 class="ti-h3">最近订单</h2>
      <a class="ti-btn ti-btn-ghost ti-btn-sm" href="./orders.html">查看全部</a>
    </div>
    <div class="ti-panel">
      <div class="ti-trace-head">
        <div>
          <p class="ti-cart-meta">TI-20261230-8842 · 2026-12-30</p>
          <p class="ti-cart-name">挪威冰鲜三文鱼中段 × 2 · 北极甜虾 × 1</p>
        </div>
        <span class="ti-badge ti-badge-fresh">待发货</span>
      </div>
      <div class="ti-sum-total"><span>合计</span><span>¥465.00</span></div>
    </div>
    <div class="ti-panel">
      <div class="ti-trace-head">
        <div>
          <p class="ti-cart-meta">TI-20261218-C3 · 2026-12-18</p>
          <p class="ti-cart-name">深海六品礼盒 × 1</p>
        </div>
        <span class="ti-badge ti-badge-frozen">已签收</span>
      </div>
      <div class="ti-sum-total"><span>合计</span><span>¥499.00</span></div>
    </div>

    <div class="ti-acc-head">
      <h2 class="ti-h3">常用功能</h2>
    </div>
    <div class="ti-acc-grid">
${[
    { ic: 'map-pin', t: '收货地址', tip: '收货地址' },
    { ic: 'hand-coins', t: '优惠券', tip: '优惠券' },
    { ic: 'receipt', t: '发票管理', tip: '发票管理' },
    { ic: 'credit-card', t: '支付方式', tip: '支付方式' },
    { ic: 'qr-code', t: '批次溯源', href: 'trace.html' },
    { ic: 'truck', t: '冷链进度', href: 'cold-chain.html' },
    { ic: 'chat-circle-dots', t: '联系客服', href: 'contact.html' },
    { ic: 'bank', t: '企业采购', href: 'contact.html' }
  ].map(function (o) {
    const inner = `<i class="ph ph-${o.ic}"></i><span>${o.t}</span>`;
    return o.href
      ? `      <a class="ti-acc-app" href="./${o.href}">${inner}</a>`
      : `      <button class="ti-acc-app" type="button" data-demo-tip="${o.t}">${inner}</button>`;
  }).join('\n')}
    </div>

    <div class="ti-acc-head">
      <h2 class="ti-h3">常买回购</h2>
      <a class="ti-btn ti-btn-ghost ti-btn-sm" href="./products.html">去商城逛逛</a>
    </div>
    <div class="ti-grid-shop">
${[0, 3, 1, 7].map(function (i) { return card(GOODS[i]); }).join('\n')}
    </div>

  </div>
</section>`
});

/* ————————————————————— 批次溯源 ————————————————————— */

PAGES.push({
  slug: 'trace',
  bodyClass: 'ti-dark-top',
  title: '批次溯源 | 潮 Tide 深海生鲜',
  desc: '输入箱体侧面的批次号，查看船号、海域坐标、捕捞与进冻时间、冷链温度曲线。',
  body: `
<section class="ti-page-head-dark">
  <div class="ti-wrap">
    <nav class="ti-crumb" aria-label="面包屑">
      <a href="./index.html">首页</a>
      <i class="ph ph-caret-right"></i>
      <span>批次溯源</span>
    </nav>
    <span class="ti-eyebrow">BATCH TRACE</span>
    <h1 class="ti-h1 ti-h2-tight">一箱一码，码上有船号</h1>
    <p class="ti-lead">每箱侧面印着一个批次号。输入它，看到的是我们后台看到的同一份记录——不加工、不美化。</p>
  </div>
</section>

<section class="ti-section-tight">
  <div class="ti-wrap">
    <div class="ti-panel">
      <form class="ti-form-2" data-demo="查询批次">
        <div class="ti-field"><label class="ti-label" for="bno">批次号</label><input class="ti-input" id="bno" value="TI-2026-1218-C3"></div>
        <div><button class="ti-btn ti-btn-sea" type="submit"><i class="ph ph-magnifying-glass"></i>查询</button></div>
      </form>
      <p class="ti-note">示例批次：TI-2026-1218-C3 · TI-2026-1226-N7 · TI-2026-1205-A1</p>
    </div>

    <div class="ti-trace-panel ti-mt-14">
      <div class="ti-trace-head">
        <div>
          <span class="ti-eyebrow">批次 TI-2026-1218-C3</span>
          <h2 class="ti-h3 ti-h2-tight">「北光号」· 第六次作业</h2>
          <p class="ti-note">深海六品礼盒 · 3.2 kg · 2026-12-18 出货</p>
        </div>
        <span class="ti-badge ti-badge-fresh"><i class="ph ph-seal-check"></i>链路完整</span>
      </div>

      <div class="ti-trace-grid">
        <div class="ti-trace-cell"><div class="ti-trace-k">船号</div><div class="ti-trace-v">TI-NO-07</div></div>
        <div class="ti-trace-cell"><div class="ti-trace-k">海域</div><div class="ti-trace-v">62.4°N 5.1°E</div></div>
        <div class="ti-trace-cell"><div class="ti-trace-k">捕捞日期</div><div class="ti-trace-v">2026-12-15</div></div>
        <div class="ti-trace-cell"><div class="ti-trace-k">出水 → 进冻</div><div class="ti-trace-v">86 分钟</div></div>
        <div class="ti-trace-cell"><div class="ti-trace-k">船冻温度</div><div class="ti-trace-v">−45.2 ℃</div></div>
        <div class="ti-trace-cell"><div class="ti-trace-k">靠港</div><div class="ti-trace-v">2026-12-17 舟山</div></div>
        <div class="ti-trace-cell"><div class="ti-trace-k">检验</div><div class="ti-trace-v">HACCP 通过</div></div>
        <div class="ti-trace-cell"><div class="ti-trace-k">去向</div><div class="ti-trace-v">宁波分拣中心</div></div>
      </div>

      <div class="ti-chart">
        <svg viewBox="0 0 600 140" preserveAspectRatio="none" role="img" aria-label="该批次从出水到签收的温度曲线，最低 -45.2 摄氏度">
          <line class="ti-chart-base" x1="0" y1="22" x2="600" y2="22"></line>
          <polygon class="ti-chart-fill" points="0,118 42,112 84,104 126,64 168,30 210,22 252,20 294,22 336,21 378,22 420,21 462,22 504,21 546,22 600,21 600,140 0,140"></polygon>
          <polyline points="0,118 42,112 84,104 126,64 168,30 210,22 252,20 294,22 336,21 378,22 420,21 462,22 504,21 546,22 600,21"></polyline>
        </svg>
        <div class="ti-chart-legend">
          <span>出水 06:40</span>
          <span>进冻 08:06</span>
          <span>靠港 12-17</span>
          <span>签收 12-19</span>
        </div>
      </div>

      <div class="ti-timeline ti-mt-16">
        <li data-done="true"><span class="ti-tl-time">12-15 06:40</span><p class="ti-tl-title">拖网出水</p><p class="ti-tl-desc">作业深度 −412 m，单次拖网，未重复翻搅海底。</p></li>
        <li data-done="true"><span class="ti-tl-time">12-15 08:06</span><p class="ti-tl-title">进入船冻舱</p><p class="ti-tl-desc">中心温度降至 −45.2 ℃，保持 4 小时后转冷藏舱。</p></li>
        <li data-done="true"><span class="ti-tl-time">12-17 09:20</span><p class="ti-tl-title">靠港与检验</p><p class="ti-tl-desc">舟山码头，HACCP 抽检合格，转冷链车。</p></li>
        <li data-done="true"><span class="ti-tl-time">12-19 10:35</span><p class="ti-tl-title">签收</p><p class="ti-tl-desc">箱内温度 −17.8 ℃，温度标签未变色。</p></li>
      </div>
    </div>

    <div class="ti-mt-16">
      <details class="ti-acc"><summary>批次号印在哪里？</summary><p>箱体侧面标签下方的一行小字，格式为 TI-年份-日期-船次，例如 TI-2026-1218-C3。礼盒的批次号印在盒盖内侧。</p></details>
      <details class="ti-acc"><summary>查不到批次号怎么办</summary><p>可能是录入时漏扫。把你的订单号发给我们，后台可以按订单反查批次，一般 10 分钟内回复。</p></details>
      <details class="ti-acc"><summary>温度曲线为什么会有小抖动</summary><p>开关舱门、装卸货时会短暂升温 1–2 ℃，属正常。连续 30 分钟超过 −12 ℃ 才会触发预警，那种批次不会出库。</p></details>
    </div>
  </div>
</section>`
});

/* ————————————————————— 船队与港口 ————————————————————— */

PAGES.push({
  slug: 'about',
  title: '船队与港口 | 潮 Tide 深海生鲜',
  desc: '12 艘自有渔船、两个分拣中心。了解潮 Tide 的作业方式、港口与冷链节点。',
  body: `
<section class="ti-page-head">
  <div class="ti-wrap">
    <nav class="ti-crumb" aria-label="面包屑">
      <a href="./index.html">首页</a>
      <i class="ph ph-caret-right"></i>
      <span>船队与港口</span>
    </nav>
    <span class="ti-eyebrow">ABOUT</span>
    <h1 class="ti-h1 ti-h2-tight">船是我们的，冷库也是</h1>
    <p class="ti-lead">不做贸易商，只做捕捞与冷链。中间那两道批发环节省掉的钱，一部分变成价格，一部分变成船上那台急冻机。</p>
  </div>
</section>

<section class="ti-section-tight">
  <div class="ti-wrap">
    <div class="ti-pdp">
      <div class="ti-pdp-media" data-frost="soft" data-dew="glass">
        <img src="../assets/img/dive-tunnel.jpg" alt="船载急冻舱内部，金属壁面覆霜" loading="lazy" width="1200" height="900">
      </div>
      <div>
        <span class="ti-eyebrow">作业方式</span>
        <h2 class="ti-h2 ti-h2-tight">出水 90 分钟内进冻</h2>
        <p class="ti-lead">船上配 4 台 −45℃ 急冻机。鱼出水后先分级、再称重、再进舱，全程不超过 90 分钟。回到港口只做分装，不再冷冻。</p>
        <div class="ti-values ti-mt-16">
          <div class="ti-value"><i class="ph ph-boat"></i><h3>12 艘</h3><p>自有渔船，其中 3 艘具备深海拖网能力。</p></div>
          <div class="ti-value"><i class="ph ph-warehouse"></i><h3>2 个</h3><p>舟山、宁波分拣中心，合计 4,200 吨冷库。</p></div>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="ti-section-tight">
  <div class="ti-wrap">
    <h2 class="ti-h3">港口与节点</h2>
    <table class="ti-table">
      <thead><tr><th scope="col">节点</th><th scope="col">位置</th><th scope="col">温度</th><th scope="col">停留</th></tr></thead>
      <tbody>
        <tr><th scope="row">舟山码头</th><td>浙江舟山 · 沈家门</td><td>−18 ℃ 冷库</td><td>6–10 小时</td></tr>
        <tr><th scope="row">宁波分拣中心</th><td>浙江宁波 · 鄞州</td><td>−18 ℃ / 0–4 ℃</td><td>4–8 小时</td></tr>
        <tr><th scope="row">上海中转</th><td>上海 · 浦东</td><td>−18 ℃</td><td>2–4 小时</td></tr>
        <tr><th scope="row">城市冷链车</th><td>长三角</td><td>−18 ℃ 车厢</td><td>按配送时段</td></tr>
      </tbody>
    </table>
  </div>
</section>

<section class="ti-section-tight">
  <div class="ti-wrap">
    <h2 class="ti-h3">我们怎么走到今天</h2>
    <div class="ti-timeline ti-mt-14">
      <li data-done="true"><span class="ti-tl-time">2019</span><p class="ti-tl-title">第一艘船</p><p class="ti-tl-desc">从一艘二手近海船开始，只做小黄鱼与鲳鱼。</p></li>
      <li data-done="true"><span class="ti-tl-time">2021</span><p class="ti-tl-title">上船冻机</p><p class="ti-tl-desc">把岸冻改成船冻，退货率从 11% 降到 2.4%。</p></li>
      <li data-done="true"><span class="ti-tl-time">2023</span><p class="ti-tl-title">宁波分拣中心</p><p class="ti-tl-desc">长三角次日达成为可能，开始做礼盒线。</p></li>
      <li data-done="true"><span class="ti-tl-time">2026</span><p class="ti-tl-title">批次溯源上线</p><p class="ti-tl-desc">每箱一码，扫码可见船号、海域与温度曲线。</p></li>
    </div>
  </div>
</section>

<section class="ti-section-tight">
  <div class="ti-wrap">
    <div class="ti-trace-cta">
      <div class="ti-trace-copy">
        <span class="ti-eyebrow">下一批</span>
        <h2 class="ti-h2 ti-mt-14">想看看船什么时候靠港？</h2>
        <p class="ti-lead">我们每周三更新船期。冰鲜按船期上架，卖完就等下一船。</p>
      </div>
      <div class="ti-trace-form">
        <a class="ti-btn ti-btn-lg" href="./products.html">看本周船期</a>
        <a class="ti-btn ti-btn-ghost ti-btn-lg ti-mt-14" href="./contact.html">联系我们</a>
      </div>
    </div>
  </div>
</section>`
});

/* ————————————————————— 做法 ————————————————————— */

function recipeCard(o, i) {
  return `      <article class="ti-card">
        <div class="ti-card-media">
          <img src="../assets/img/${o.img}" alt="${o.alt}" loading="lazy" width="1200" height="900">
          <div class="ti-card-tags"><span class="ti-badge ti-badge-dark">${o.time}</span></div>
        </div>
        <div class="ti-card-body">
          <span class="ti-card-title">${o.name}</span>
          <span class="ti-card-sub">${o.sub}</span>
          <p class="ti-note">${o.tip}</p>
          <a class="ti-btn ti-btn-ghost ti-mt-14" href="#recipe-${i + 1}" data-recipe-jump="${i + 1}">查看做法步骤</a>
        </div>
      </article>`;
}

PAGES.push({
  slug: 'recipe',
  title: '做法与菜谱 | 潮 Tide 深海生鲜',
  desc: '三种最省事的深海生鲜做法：低温慢烤三文鱼、白灼甜虾、姜葱炒蟹。附火候与时间。',
  body: `
<section class="ti-page-head">
  <div class="ti-wrap">
    <nav class="ti-crumb" aria-label="面包屑">
      <a href="./index.html">首页</a>
      <i class="ph ph-caret-right"></i>
      <span>做法</span>
    </nav>
    <span class="ti-eyebrow">RECIPE</span>
    <h1 class="ti-h1 ti-h2-tight">好食材，做法越短越好</h1>
    <p class="ti-lead">只要火候和时间对，深海鱼不需要腌、不需要去腥。下面三种做法都在 20 分钟内。</p>
  </div>
</section>

<section class="ti-section-tight">
  <div class="ti-wrap">
    <div class="ti-grid-3">
${[
    { img: 'p-salmon.jpg', alt: '三文鱼中段', time: '18 分钟', name: '低温慢烤三文鱼', sub: '烤箱 120 ℃ / 2 人份', tip: '中心温度到 46 ℃ 就出，余温会继续加热。' },
    { img: 'p-shrimp.jpg', alt: '北极甜虾', time: '6 分钟', name: '白灼甜虾', sub: '沸水 90 秒 / 冰镇 3 分钟', tip: '虾本来就是熟的，只是回温。煮久了肉会散。' },
    { img: 'p-crab.jpg', alt: '雪蟹', time: '15 分钟', name: '姜葱炒蟹', sub: '大火 / 2 人份', tip: '蟹先拍碎再下锅，姜葱爆香后 3 分钟内出锅。' }
  ].map((o, i) => recipeCard(o, i)).join('\n')}
    </div>
  </div>
</section>

<section class="ti-section-tight">
  <div class="ti-wrap">
    <h2 class="ti-h3">详细步骤</h2>
    <div class="ti-mt-14">
      <details class="ti-acc" id="recipe-1"><summary>低温慢烤三文鱼 · 18 分钟</summary>
        <p>1. 三文鱼从冷藏取出回温 10 分钟，厨房纸吸干表面水分。
2. 撒盐与黑胡椒，静置 5 分钟，再次吸干析出的水。
3. 烤箱预热 120 ℃，鱼皮朝下放在烘焙纸上，烤 12–14 分钟。
4. 中心温度 46 ℃ 取出，静置 3 分钟。此时切开是半透明橘色，不生也不柴。
5. 出锅前挤半颗柠檬，只此一味。</p>
      </details>
      <details class="ti-acc" id="recipe-2"><summary>白灼甜虾 · 6 分钟</summary>
        <p>1. 甜虾从冷冻室转到冷藏室解冻 4 小时，不要用水冲。
2. 水烧开，加两片姜、一勺料酒，虾下锅 90 秒即捞。
3. 立刻进冰水 3 分钟，让虾肉收紧。
4. 沥干装盘，配芥末酱油或直接蘸盐。</p>
      </details>
      <details class="ti-acc" id="recipe-3"><summary>姜葱炒蟹 · 15 分钟</summary>
        <p>1. 雪蟹解冻后拆开蟹壳，蟹身对半切，蟹钳用刀背拍裂。
2. 热锅冷油，姜片与葱白爆香，下蟹块煎 2 分钟定型。
3. 加一勺料酒、半碗水，盖盖焖 5 分钟。
4. 开盖收汁，下葱绿，淋一点生抽，翻匀出锅。</p>
      </details>
      <details class="ti-acc"><summary>解冻的规矩</summary>
        <p>冷冻品一律走冷藏室慢解冻（4–8 小时），不要室温放、不要热水冲。室温解冻会让外层升温到 10 ℃ 以上，细菌繁殖速度是冷藏的十倍。</p>
      </details>
    </div>
  </div>
</section>`
});

/* ————————————————————— 冷链说明 ————————————————————— */

PAGES.push({
  slug: 'cold-chain',
  title: '冷链与配送 | 潮 Tide 深海生鲜',
  desc: '从 −45℃ 船冻到 −18℃ 冷链车再到你家冰箱：温度节点、配送时效、退换规则与常见问题。',
  body: `
<section class="ti-page-head">
  <div class="ti-wrap">
    <nav class="ti-crumb" aria-label="面包屑">
      <a href="./index.html">首页</a>
      <i class="ph ph-caret-right"></i>
      <span>冷链说明</span>
    </nav>
    <span class="ti-eyebrow">COLD CHAIN</span>
    <h1 class="ti-h1 ti-h2-tight">温度不掉链子，味道才不掉</h1>
    <p class="ti-lead">从船上到你家，一共只有四个温度节点。每个节点都有记录，出问题能查到是哪一段。</p>
  </div>
</section>

<section class="ti-section-tight">
  <div class="ti-wrap">
    <div class="ti-values">
      <div class="ti-value"><i class="ph ph-snowflake"></i><h3>−45 ℃ · 船冻</h3><p>出水 90 分钟内急冻，细胞内冰晶极小，解冻后不出水。</p></div>
      <div class="ti-value"><i class="ph ph-warehouse"></i><h3>−18 ℃ · 冷库</h3><p>靠港后进入 −18 ℃ 冷库，分装作业在 20 分钟内完成。</p></div>
      <div class="ti-value"><i class="ph ph-truck"></i><h3>−18 ℃ · 冷链车</h3><p>车厢独立制冷，每 30 分钟回传温度，超阈值自动告警。</p></div>
      <div class="ti-value"><i class="ph ph-map-pin"></i><h3>−12 ℃ 内 · 到家</h3><p>保温箱加足量冰袋，箱内温度贴未变色即可签收；冰鲜立即冷藏、冷冻尽快入冻。</p></div>
    </div>

    <h2 class="ti-h3 ti-mt-16">时效</h2>
    <table class="ti-table">
      <thead><tr><th scope="col">区域</th><th scope="col">时效</th><th scope="col">运费</th><th scope="col">备注</th></tr></thead>
      <tbody>
        <tr><th scope="row">宁波 / 舟山</th><td>当日或次日达</td><td>¥12，满 199 免</td><td>可自提</td></tr>
        <tr><th scope="row">长三角其他城市</th><td>次日达</td><td>¥18，满 199 免</td><td>冰鲜限次日达区域</td></tr>
        <tr><th scope="row">华东其他</th><td>48 小时</td><td>¥26，满 299 免</td><td>仅冷冻品</td></tr>
        <tr><th scope="row">全国其他</th><td>48–72 小时</td><td>¥38，满 399 免</td><td>仅冷冻品，偏远地区另议</td></tr>
      </tbody>
    </table>
  </div>
</section>

<section class="ti-section-tight">
  <div class="ti-wrap">
    <h2 class="ti-h3">常见问题</h2>
    <div class="ti-mt-14">
      <details class="ti-acc"><summary>收到的冰袋化了，还能吃吗</summary><p>看箱内温度标签。标签没变色（仍是深蓝）说明全程没超过 −12 ℃，可以吃；标签变粉或变白就拍照提交，全额退款，不用寄回。</p></details>
      <details class="ti-acc"><summary>冰鲜为什么只发长三角</summary><p>冰鲜是 0–2 ℃，不是冷冻，超过 36 小时品质就明显下降。与其发出去让你失望，不如只发能保证的区域。</p></details>
      <details class="ti-acc"><summary>可以指定到货时间吗</summary><p>可以，结算时选配送时段（上午 / 下午两档）。临时改时间请在发货前 2 小时联系客服。</p></details>
      <details class="ti-acc"><summary>公司采购能开专票吗</summary><p>可以。结算页选择「增值税专用发票」并填写抬头与税号，财务会在发货后 3 个工作日内开出。</p></details>
      <details class="ti-acc"><summary>礼盒能代写卡片吗</summary><p>能。下单备注里写卡片内容，我们手写放进去，不加费用。</p></details>
      <details class="ti-acc"><summary>退货怎么算</summary><p>生鲜不支持无理由退货，但品质问题（温差超标、破损、变质）一律全额退，且不需要寄回。</p></details>
    </div>
  </div>
</section>`
});

/* ————————————————————— 联系我们 ————————————————————— */

PAGES.push({
  slug: 'contact',
  title: '联系我们 | 潮 Tide 深海生鲜',
  desc: '分拣中心地址、客服电话与留言表单。企业采购与礼盒定制请走商务通道。',
  body: `
<section class="ti-page-head">
  <div class="ti-wrap">
    <nav class="ti-crumb" aria-label="面包屑">
      <a href="./index.html">首页</a>
      <i class="ph ph-caret-right"></i>
      <span>联系我们</span>
    </nav>
    <span class="ti-eyebrow">CONTACT</span>
    <h1 class="ti-h1 ti-h2-tight">找得到人，比什么都重要</h1>
    <p class="ti-lead">客服 8:00–21:00 在线。企业采购、礼盒定制、餐饮供货走商务通道，工作日 2 小时内回复。</p>
  </div>
</section>

<section class="ti-section-tight">
  <div class="ti-wrap">
    <div class="ti-pay-grid">
      <div>
        <div class="ti-panel">
          <h2 class="ti-panel-title"><i class="ph ph-chat-circle-dots"></i>留言</h2>
          <form data-demo="提交留言">
            <div class="ti-form-2">
              <div class="ti-field"><label class="ti-label" for="cname">称呼<em class="ti-req">*</em></label><input class="ti-input" id="cname" name="name" required autocomplete="name" placeholder="怎么称呼你"></div>
              <div class="ti-field"><label class="ti-label" for="cphone">手机号</label><input class="ti-input" id="cphone" name="phone" type="tel" inputmode="tel" autocomplete="tel" pattern="1[3-9][0-9]{9}|0[0-9]{2,3}-?[0-9]{7,8}" title="请输入 11 位手机号或带区号的座机号" placeholder="方便回电（选填）"></div>
            </div>
            <div class="ti-form-row">
              <div class="ti-field"><label class="ti-label" for="ctype">类型</label>
                <select class="ti-native-select" id="ctype">
                  <option>订单问题</option>
                  <option>企业采购 / 餐饮供货</option>
                  <option>礼盒定制</option>
                  <option>批次溯源查询</option>
                  <option>其他</option>
                </select>
              </div>
            </div>
            <div class="ti-form-row">
              <div class="ti-field"><label class="ti-label" for="cmsg">内容<em class="ti-req">*</em></label><textarea class="ti-textarea" id="cmsg" name="message" rows="5" required placeholder="写清楚订单号或批次号，我们能更快处理"></textarea></div>
            </div>
            <button class="ti-btn ti-btn-sea" type="submit">提交</button>
            <p class="ti-note">演示站点：提交只在页面上给一个提示，不会真的发送。</p>
          </form>
        </div>
      </div>

      <aside class="ti-summary">
        <h2 class="ti-summary-title">直接联系</h2>
        <div class="ti-sum-row"><span>客服电话</span><a href="tel:057488880000">0574-8888 0000</a></div>
        <div class="ti-sum-row"><span>商务邮箱</span><a href="mailto:biz@tide.demo">biz@tide.demo</a></div>
        <div class="ti-sum-row"><span>在线时间</span><span>8:00–21:00</span></div>
        <div class="ti-sum-row"><span>分拣中心</span><span>宁波市鄞州区</span></div>
        <div class="ti-sum-row"><span>码头</span><span>舟山沈家门</span></div>
        <p class="ti-note">以上均为演示信息。</p>
      </aside>
    </div>
  </div>
</section>`
});

/* ————————————————————— 条款 ————————————————————— */

PAGES.push({
  slug: 'legal',
  title: '条款与隐私 | 潮 Tide 深海生鲜',
  desc: '演示站点说明、交易条款、退换规则与隐私处理方式。',
  body: `
<section class="ti-page-head">
  <div class="ti-wrap">
    <nav class="ti-crumb" aria-label="面包屑">
      <a href="./index.html">首页</a>
      <i class="ph ph-caret-right"></i>
      <span>条款与隐私</span>
    </nav>
    <h1 class="ti-h1 ti-h2-tight">条款与隐私</h1>
    <p class="ti-lead">这是一份演示站点的条款，不是真实商事主体的合同文本。</p>
  </div>
</section>

<section class="ti-section-tight">
  <div class="ti-wrap">
    <div class="ti-prose">
      <h2>一、关于本站</h2>
      <p>潮 Tide 是用于展示 <strong>JquanUI 4.75</strong> 与水下 WebGL 视觉能力的前端演示站点。站内商品、价格、船期、批次、订单与温度曲线均为虚构示例，<strong>不构成任何要约</strong>。所有"支付"环节均为界面模拟，不会产生真实扣款，也不会发货。</p>

      <h2>二、数据保存在哪</h2>
      <p>购物车内容保存在你浏览器的 <strong>localStorage</strong> 里，键名为 <em>ti-cart-v1</em>。数据不会上传到任何服务器。清除浏览器数据即可删除。</p>
      <ul>
        <li>不收集手机号、地址等表单内容——它们只存在于当前页面，刷新即丢失。</li>
        <li>不使用第三方统计脚本，不设置追踪 Cookie。</li>
        <li>若通过 CDN 加载 JquanUI 引擎，会向该 CDN 发起一次普通静态资源请求。</li>
      </ul>

      <h2>三、退款与售后（示例条款）</h2>
      <p>生鲜商品不支持无理由退货。以下情形全额退款且无需寄回：</p>
      <ul>
        <li>箱内温度标签变色，说明全程温度曾经超标；</li>
        <li>包装破损导致内容物受污染；</li>
        <li>到货时已变质、有异味。</li>
      </ul>
      <p>申请方式：签收后 2 小时内拍照提交，客服核验后原路退回。</p>

      <h2>四、知识产权</h2>
      <p>站内文案、图形与页面结构为该演示项目的一部分。商品图片为演示生成的示意图，不代表真实商品外观。</p>

      <h2>五、免责</h2>
      <p>站内一切营养、保存与烹饪建议仅供参考，不构成医疗或食品安全意见。实际食用请遵循当地法规与包装标注。</p>
    </div>
  </div>
</section>`
});

/* ————————————————————— 404 ————————————————————— */

PAGES.push({
  slug: '404',
  title: '页面不存在 | 潮 Tide 深海生鲜',
  desc: '这个页面不存在，可能已被移走或链接有误。',
  body: `
<section class="ti-section ti-section-404">
  <div class="ti-wrap">
    <div class="ti-empty">
      <i class="ph ph-compass"></i>
      <h1 class="ti-h2">这一网空了</h1>
      <p>你要找的页面不在这个深度。可能链接写错，或者这批货已经下架。</p>
      <a class="ti-btn ti-btn-sea" href="./index.html">回到首页</a>
      <a class="ti-btn ti-btn-ghost" href="./products.html">去看看当季</a>
    </div>
  </div>
</section>`
});

/* ————————————————————— 生成 ————————————————————— */

if (require.main === module) {
  fs.mkdirSync(OUT, { recursive: true });
  PAGES.forEach(function (p) {
    fs.writeFileSync(path.join(OUT, p.slug + '.html'), page(p), 'utf8');
    console.log('wrote pages/' + p.slug + '.html');
  });
  console.log('done · ' + PAGES.length + ' pages');
}
