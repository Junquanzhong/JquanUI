/* ============================================================================
   Tide 潮 · 站点壳：顶栏状态 / 购物车 / 加购 / 深度计 / 商品筛选
   数据只落 localStorage，纯前端演示，不产生真实订单。
   ========================================================================== */
(function () {
  'use strict';

  var KEY = 'ti-cart-v1';
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ——————————————————————————— 购物车 ——————————————————————————— */

  var Cart = {
    read: function () {
      try {
        var raw = localStorage.getItem(KEY);
        var list = raw ? JSON.parse(raw) : [];
        return Array.isArray(list) ? list : [];
      } catch (e) { return []; }
    },
    write: function (list) {
      try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
      Cart.paint();
      document.dispatchEvent(new CustomEvent('ti:cart'));
    },
    count: function () {
      return Cart.read().reduce(function (n, it) { return n + (it.qty || 0); }, 0);
    },
    total: function () {
      return Cart.read().reduce(function (n, it) { return n + (it.price || 0) * (it.qty || 0); }, 0);
    },
    add: function (item, qty) {
      qty = qty || 1;
      var list = Cart.read();
      var key = item.id + '|' + (item.spec || '');
      var hit = null;
      for (var i = 0; i < list.length; i++) {
        if (list[i].key === key) { hit = list[i]; break; }
      }
      if (hit) hit.qty += qty;
      else list.push({
        key: key,
        id: item.id,
        name: item.name,
        spec: item.spec || '',
        price: item.price,
        qty: qty
      });
      Cart.write(list);
    },
    setQty: function (key, qty) {
      var list = Cart.read();
      for (var i = 0; i < list.length; i++) {
        if (list[i].key === key) {
          list[i].qty = Math.max(0, qty);
          if (list[i].qty === 0) list.splice(i, 1);
          break;
        }
      }
      Cart.write(list);
    },
    remove: function (key) {
      Cart.write(Cart.read().filter(function (it) { return it.key !== key; }));
    },
    clear: function () { Cart.write([]); },
    paint: function () {
      var n = Cart.count();
      $$('[data-cart-count]').forEach(function (el) {
        el.textContent = n > 99 ? '99+' : String(n);
        el.setAttribute('data-show', n > 0 ? 'true' : 'false');
      });
      $$('[data-cart-total]').forEach(function (el) {
        el.textContent = Cart.total().toFixed(2);
      });
      var empty = n === 0;
      $$('[data-cart-empty]').forEach(function (el) { el.hidden = !empty; });
      $$('[data-cart-filled]').forEach(function (el) { el.hidden = empty; });
    }
  };

  window.TiCart = Cart;

  /* ——————————————————————————— 轻提示 ——————————————————————————— */

  var toastTimer = null;
  function toast(msg) {
    var box = $('.ti-toast');
    if (!box) {
      box = document.createElement('div');
      box.className = 'ti-toast';
      box.setAttribute('role', 'status');
      box.setAttribute('aria-live', 'polite');
      document.body.appendChild(box);
    }
    box.textContent = msg;
    box.setAttribute('data-show', 'true');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { box.setAttribute('data-show', 'false'); }, 2200);
  }
  window.TiToast = toast;

  /* ——————————————————————————— 顶栏 ——————————————————————————— */

  function initHeader() {
    var header = $('.ti-header');
    if (!header) return;

    var overHero = !!$('.ti-sea-stage');
    var lastY = window.scrollY || 0;

    function sync() {
      var y = window.scrollY || window.pageYOffset || 0;
      header.setAttribute('data-stuck', y > 8 ? 'true' : 'false');
      if (overHero) {
        var stage = $('.ti-sea-stage');
        var limit = stage ? stage.getBoundingClientRect().bottom : 0;
        header.setAttribute('data-over-hero', limit > 64 ? 'true' : 'false');
      }
      // 向下滚动收起顶栏，向上滚动立即露出
      if (y > 420 && y > lastY + 4) header.setAttribute('data-hidden', 'true');
      else if (y < lastY - 4 || y < 200) header.setAttribute('data-hidden', 'false');
      lastY = y;
    }
    sync();
    window.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
  }

  /* ——————————————————————————— 加购 ——————————————————————————— */

  /* 从一个购买区块（详情页）收集当前规格、单价与数量；
     规格切换时 initSpec 已把选中值同步到 [data-add-cart] 上 */
  function collectPurchase(scope) {
    var btn = $('[data-add-cart]', scope);
    if (!btn) return null;
    var price = parseFloat(btn.getAttribute('data-price') || '0');
    var qtyEl = $('[data-qty]', scope) || $('.ti-stepper-val', scope);
    var qty = qtyEl ? parseInt(qtyEl.textContent, 10) : 1;
    qty = isNaN(qty) || qty < 1 ? 1 : qty;
    return {
      item: {
        id: btn.getAttribute('data-id') || 'sku',
        name: btn.getAttribute('data-name') || '商品',
        spec: btn.getAttribute('data-spec') || '',
        price: isNaN(price) ? 0 : price
      },
      qty: qty
    };
  }

  function initAdd() {
    $$('[data-add-cart]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var scope = btn.closest('[data-buy]') || document;
        var data = collectPurchase(scope);
        if (!data) return;
        Cart.add(data.item, data.qty);

        btn.setAttribute('data-added', 'true');
        setTimeout(function () { btn.removeAttribute('data-added'); }, 1200);
        toast('已加入购物车 · ' + data.item.name);
      });
    });
  }

  /* 立即购买：先按当前规格/数量写入购物车，再由 <a> 默认跳转去结算页 */
  function initBuyNow() {
    $$('[data-buy-now]').forEach(function (link) {
      link.addEventListener('click', function () {
        var scope = link.closest('[data-buy]') || document;
        var data = collectPurchase(scope);
        if (data) Cart.add(data.item, data.qty);
      });
    });
  }

  /* ——————————————————————————— 数量步进 ——————————————————————————— */

  function initStepper() {
    $$('.ti-stepper').forEach(function (box) {
      var val = $('.ti-stepper-val', box);
      var minus = $('[data-step="-1"]', box);
      var plus = $('[data-step="1"]', box);
      if (!val) return;
      function set(n) {
        n = Math.max(1, Math.min(99, n));
        val.textContent = String(n);
        if (minus) minus.disabled = n <= 1;
        box.dispatchEvent(new CustomEvent('ti:qty', { detail: { qty: n }, bubbles: true }));
      }
      if (minus) minus.addEventListener('click', function () { set(parseInt(val.textContent, 10) - 1); });
      if (plus) plus.addEventListener('click', function () { set(parseInt(val.textContent, 10) + 1); });
      set(parseInt(val.textContent, 10) || 1);
    });
  }

  /* ——————————————————————————— 深度计 ——————————————————————————— */

  function initDepth() {
    var meter = $('.ti-depth');
    var fill = $('.ti-depth-fill');
    var read = $('.ti-depth-read');
    if (!meter) return;
    var panels = $$('.ti-dive-panel');
    var rail = $('.ti-dive-rail');
    var dots = $$('.ti-rail-dot');

    function sync() {
      var y = window.scrollY || 0;
      var vh = window.innerHeight || 800;
      var active = null;
      var progress = 0;

      for (var i = 0; i < panels.length; i++) {
        var r = panels[i].getBoundingClientRect();
        if (r.top < vh * 0.5 && r.bottom > vh * 0.5) {
          active = panels[i];
          progress = Math.min(1, Math.max(0, (vh * 0.5 - r.top) / r.height));
          break;
        }
      }

      if (!active) {
        meter.setAttribute('data-show', 'false');
        if (rail) rail.setAttribute('data-show', 'false');
        return;
      }
      meter.setAttribute('data-show', 'true');
      var index = panels.indexOf(active) + 1;
      if (rail) {
        rail.setAttribute('data-show', 'true');
        for (var d = 0; d < dots.length; d++) {
          dots[d].setAttribute('data-active', String(Number(dots[d].getAttribute('data-rail')) === index));
        }
      }
      var depthStr = active.getAttribute('data-depth') || '−0';
      var nextStr = active.getAttribute('data-depth-next') || '';
      if (fill) fill.style.height = Math.round(progress * 100) + '%';
      if (read) read.textContent = depthStr + (nextStr ? ' / ' + nextStr : '');
    }

    sync();
    window.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
  }

  /* ——————————————————————————— 商品筛选 ——————————————————————————— */

  function initFilter() {
    var tabs = $$('.ti-tab[data-filter]');
    if (!tabs.length) return;
    var cards = $$('[data-cat]');
    var countEl = $('[data-result-count]');
    var validCats = tabs.map(function (t) { return t.getAttribute('data-filter'); });

    function apply(cat) {
      if (validCats.indexOf(cat) === -1) cat = 'all';
      tabs.forEach(function (t) {
        t.setAttribute('aria-selected', String(t.getAttribute('data-filter') === cat));
      });
      var shown = 0;
      cards.forEach(function (card) {
        var hit = cat === 'all' || card.getAttribute('data-cat') === cat;
        card.hidden = !hit;
        if (hit) shown++;
      });
      if (countEl) countEl.textContent = String(shown);
    }

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () { apply(tab.getAttribute('data-filter')); });
    });

    /* 页脚/首页分类链接可带 products.html?cat=fresh 直接落到对应 tab */
    var initial = 'all';
    try {
      var cat = new URLSearchParams(window.location.search).get('cat');
      if (cat && validCats.indexOf(cat) !== -1) initial = cat;
    } catch (e) {}
    apply(initial);
  }

  /* ——————————————————————————— 规格选择 ——————————————————————————— */

  function initSpec() {
    var groups = $$('.ti-spec-list');
    groups.forEach(function (group) {
      var specs = $$('.ti-spec', group);
      var buy = group.closest('[data-buy]') || document;
      specs.forEach(function (spec) {
        spec.addEventListener('click', function () {
          specs.forEach(function (s) { s.setAttribute('aria-checked', 'false'); });
          spec.setAttribute('aria-checked', 'true');
          var add = $('[data-add-cart]', buy);
          if (add && spec.getAttribute('data-spec')) {
            add.setAttribute('data-spec', spec.getAttribute('data-spec'));
            add.setAttribute('data-price', spec.getAttribute('data-price') || add.getAttribute('data-price'));
          }
          var priceBox = $('[data-pdp-price]', buy);
          if (priceBox && spec.getAttribute('data-price')) {
            priceBox.textContent = spec.getAttribute('data-price');
          }
        });
      });
    });
  }

  /* ——————————————————————————— 商品图库 ——————————————————————————— */

  function initGallery() {
    $$('.ti-pdp').forEach(function (pdp) {
      var mainImg = $('.ti-pdp-media > img', pdp);
      var thumbs = $$('.ti-pdp-thumb', pdp);
      if (!mainImg || thumbs.length < 2) return;

      thumbs.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var img = $('img', btn);
          if (!img) return;

          thumbs.forEach(function (t) {
            t.setAttribute('aria-current', t === btn ? 'true' : 'false');
          });

          var src = img.getAttribute('src');
          if (src && mainImg.getAttribute('src') !== src) {
            mainImg.src = src;
            mainImg.alt = img.alt || mainImg.alt || '';
            /* 重启淡入动画 */
            mainImg.classList.remove('is-swap');
            void mainImg.offsetWidth;
            mainImg.classList.add('is-swap');
          }
        });
      });
    });
  }

  /* ——————————————————————————— 支付方式（radio 卡片，支持方向键） ——————————————————————————— */

  function initPay() {
    var groups = [];
    $$('.ti-pay-opt').forEach(function (opt) {
      var g = opt.parentNode;
      if (g && groups.indexOf(g) === -1) groups.push(g);
    });

    groups.forEach(function (group) {
      var opts = $$('.ti-pay-opt', group);
      if (!opts.length) return;

      function choose(index) {
        opts.forEach(function (o, i) {
          o.setAttribute('aria-checked', i === index ? 'true' : 'false');
        });
      }
      function focusAt(index) {
        var next = (index + opts.length) % opts.length;
        opts[next].focus();
        choose(next);
      }

      opts.forEach(function (opt, i) {
        opt.addEventListener('click', function () { choose(i); });
        opt.addEventListener('keydown', function (e) {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            choose(i);
          } else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
            e.preventDefault();
            focusAt(i + 1);
          } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
            e.preventDefault();
            focusAt(i - 1);
          }
        });
      });
    });
  }

  /* ——————————————————————————— 首屏橱窗 3D 倾斜 ——————————————————————————— */

  function initHeroTilt() {
    var stage = $('[data-hero-tilt]');
    var tilt = $('.ti-hero-tilt', stage || document);
    if (!stage || !tilt) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    var MAX = 5;                 // 最大翻转角度
    var tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;

    function render() {
      cx += (tx - cx) * 0.12;
      cy += (ty - cy) * 0.12;
      tilt.style.transform =
        'rotateY(' + (cx * MAX).toFixed(2) + 'deg) rotateX(' + (-cy * MAX).toFixed(2) + 'deg)';
      stage.style.setProperty('--mx', ((tx + 0.5) * 100).toFixed(1) + '%');
      stage.style.setProperty('--my', ((ty + 0.5) * 100).toFixed(1) + '%');

      if (Math.abs(tx - cx) > 0.002 || Math.abs(ty - cy) > 0.002) {
        raf = requestAnimationFrame(render);
      } else {
        /* 收敛后吸附到目标角度（离开时目标本身就是 0，自然回正） */
        cx = tx; cy = ty;
        tilt.style.transform =
          'rotateY(' + (cx * MAX).toFixed(2) + 'deg) rotateX(' + (-cy * MAX).toFixed(2) + 'deg)';
        raf = 0;
      }
    }
    function kick() { if (!raf) raf = requestAnimationFrame(render); }

    stage.addEventListener('pointermove', function (e) {
      var r = stage.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - 0.5;
      ty = (e.clientY - r.top) / r.height - 0.5;
      kick();
    }, { passive: true });

    stage.addEventListener('pointerleave', function () {
      tx = 0; ty = 0;
      kick();
    });
  }

  /* ——————————————————————————— 购物车页面渲染 ——————————————————————————— */

  var IMG = {
    salmon: 'p-salmon.jpg',
    croaker: 'p-yellow-croaker.jpg',
    pomfret: 'p-pomfret.jpg',
    shrimp: 'p-shrimp.jpg',
    scallop: 'p-scallop.jpg',
    crab: 'p-crab.jpg',
    squid: 'p-squid.jpg',
    gift: 'p-giftbox.jpg'
  };

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function renderCart() {
    var box = $('[data-cart-list]');
    if (!box) return;
    var list = Cart.read();
    if (!list.length) { box.innerHTML = ''; return; }

    box.innerHTML = list.map(function (it) {
      var img = IMG[it.id] || 'p-salmon.jpg';
      var sub = (it.price * it.qty).toFixed(2);
      return '<div class="ti-cart-row" data-key="' + esc(it.key) + '">' +
        '<div class="ti-cart-thumb"><img src="../assets/img/' + img + '" alt="' + esc(it.name) + '" loading="lazy" width="1200" height="900"></div>' +
        '<div>' +
          '<a class="ti-cart-name" href="./product.html?sku=' + esc(it.id) + '">' + esc(it.name) + '</a>' +
          '<span class="ti-cart-meta">' + esc(it.spec) + ' · 单价 ¥' + it.price.toFixed(2) + '</span>' +
          '<div class="ti-stepper" aria-label="数量">' +
            '<button type="button" data-dec aria-label="减少"' + (it.qty <= 1 ? ' disabled' : '') + '>−</button>' +
            '<span class="ti-stepper-val">' + it.qty + '</span>' +
            '<button type="button" data-inc aria-label="增加">+</button>' +
          '</div>' +
        '</div>' +
        '<div class="ti-cart-right">' +
          '<span class="ti-cart-price">¥' + sub + '</span>' +
          '<button class="ti-cart-del" type="button" data-del>移除</button>' +
        '</div>' +
      '</div>';
    }).join('');
  }

  function initCartPage() {
    var box = $('[data-cart-list]');
    if (!box) return;

    box.addEventListener('click', function (e) {
      var row = e.target.closest('.ti-cart-row');
      if (!row) return;
      var key = row.getAttribute('data-key');
      var item = Cart.read().filter(function (it) { return it.key === key; })[0];
      if (!item) return;

      if (e.target.closest('[data-del]')) {
        row.setAttribute('data-removing', 'true');
        setTimeout(function () { Cart.remove(key); }, 260);
        toast('已从购物车移除');
        return;
      }
      if (e.target.closest('[data-inc]')) { Cart.setQty(key, item.qty + 1); return; }
      if (e.target.closest('[data-dec]')) { Cart.setQty(key, item.qty - 1); return; }
    });

    document.addEventListener('ti:cart', renderCart);
    renderCart();
  }

  /* ——————————————————————————— 演示表单 ——————————————————————————— */

  function initDemoForm() {
    $$('form[data-demo]').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        toast((form.getAttribute('data-demo') || '提交') + ' · 演示站点不会真的发送');
      });
    });
  }

  /* ——————————————————————————— 做法卡片 → 展开步骤 ——————————————————————————— */

  function initRecipeJump() {
    document.addEventListener('click', function (e) {
      var link = e.target.closest && e.target.closest('a[data-recipe-jump]');
      if (!link) return;
      var idx = link.getAttribute('data-recipe-jump');
      var target = idx ? document.getElementById('recipe-' + idx) : null;
      if (!target) return;
      e.preventDefault();
      target.open = true;
      var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    });
  }

  /* ——————————————————————————— 演示占位入口 ——————————————————————————— */

  function initDemoAction() {
    document.addEventListener('click', function (e) {
      var el = e.target.closest && e.target.closest('[data-demo-tip]');
      if (!el) return;
      e.preventDefault();
      var label = el.getAttribute('data-demo-tip') || '该功能';
      toast('「' + label + '」为演示占位，正式版可接入对应服务');
    });
  }

  /* ——————————————————————————— 移动端菜单 ——————————————————————————— */

  function initMenu() {
    var burger = $('.ti-burger');
    var menu = $('.ti-menu');
    if (!burger || !menu) return;

    function setOpen(open) {
      menu.setAttribute('data-open', open ? 'true' : 'false');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? '收起菜单' : '打开菜单');
      var icon = burger.querySelector('i');
      if (icon) icon.className = open ? 'ph ph-x' : 'ph ph-list';
    }

    burger.addEventListener('click', function () {
      setOpen(menu.getAttribute('data-open') !== 'true');
    });

    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });

    document.addEventListener('click', function (e) {
      if (menu.getAttribute('data-open') !== 'true') return;
      if (e.target.closest('.ti-menu') || e.target.closest('.ti-burger')) return;
      setOpen(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setOpen(false);
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 860) setOpen(false);
    });
  }

  /* ——————————————————————————— 入场 ——————————————————————————— */

  function initReveal() {
    var items = $$('.ti-reveal');
    if (!items.length) return;
    if (!('IntersectionObserver' in window) ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      items.forEach(function (el) { el.setAttribute('data-in', 'true'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var idx = parseInt(el.getAttribute('data-delay') || '0', 10);
        setTimeout(function () { el.setAttribute('data-in', 'true'); }, idx * 70);
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ——————————————————————————— 启动 ——————————————————————————— */

  function boot() {
    initHeader();
    initAdd();
    initBuyNow();
    initStepper();
    initDepth();
    initFilter();
    initSpec();
    initGallery();
    initPay();
    initHeroTilt();
    initCartPage();
    initDemoForm();
    initRecipeJump();
    initDemoAction();
    initMenu();
    initReveal();
    Cart.paint();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
