/*
 * 观澜台 · 台账交互（零文案）
 *  1) 点列头排序：table[data-gl-sortable]，asc → desc → 还原原始顺序，同步 aria-sort，键盘 Enter/Space 也认。
 *  2) 真分页：容器 [data-gl-pager][data-page-size="6"]，接管 Previous / Next，
 *     页码文案用页面里预渲染的两套 span（[data-gl-page-label="1|2"]）切换，不拼字符串——拼了就绕不过 i18n。
 * 两者都不新增界面文案，所以不需要词条；JS 里才用到的原子类（opacity-0 / opacity-40 / cursor-not-allowed / …）
 * 由页面末尾的 hidden 预置行声明，否则原子引擎按页面扫描类名时不会为它们生成 CSS。
 */
(function () {
  var DATE = /^\d{1,2}\/\d{1,2}(\/\d{2,4})?$/;

  function cellText(td) {
    var v = td.getAttribute('data-sort');
    return (v !== null ? v : (td.textContent || '')).replace(/\s+/g, ' ').trim();
  }

  function toNumber(s) {
    var n = s.replace(/[^0-9.\-]/g, '');
    if (n === '' || n === '-' || isNaN(Number(n))) return null;
    return Number(n);
  }

  function sortKey(s) {
    s = s.trim();
    if (DATE.test(s)) {
      var p = s.split('/');
      var y = p[2] ? Number(p[2]) : 0;
      return y * 10000 + Number(p[0]) * 100 + Number(p[1]);
    }
    var n = toNumber(s);
    return n === null ? s.toLowerCase() : n;
  }

  function compare(a, b) {
    if (typeof a === 'number' && typeof b === 'number') return a - b;
    return String(a).localeCompare(String(b), 'zh-Hans-CN', { numeric: true });
  }

  function isSortableColumn(table, index) {
    var rows = table.tBodies[0] ? table.tBodies[0].rows : [];
    if (!rows.length) return false;
    for (var i = 0; i < rows.length; i++) {
      var td = rows[i].cells[index];
      if (!td) return false;
      // 嵌套结构 / 按钮 / 徽标：不参与排序，避免"按头像缩写排"这种荒唐结果
      if (td.children.length > 0) return false;
    }
    return true;
  }

  function mark(th, state) {
    if (state) th.setAttribute('aria-sort', state);
    else th.removeAttribute('aria-sort');
    var icon = th.querySelector('[data-gl-sort-mark]');
    if (!icon) {
      icon = document.createElement('i');
      icon.setAttribute('data-gl-sort-mark', '');
      icon.className = 'ml-1 text-xs ph ph-caret-up';
      th.appendChild(icon);
    }
    if (state === 'descending') icon.className = 'ml-1 text-xs ph ph-caret-down';
    else if (state === 'ascending') icon.className = 'ml-1 text-xs ph ph-caret-up';
    else icon.className = 'ml-1 text-xs ph ph-caret-up opacity-0';
  }

  function setupSort(table) {
    var body = table.tBodies[0];
    if (!body || body.rows.length < 2) return;
    var heads = table.tHead ? Array.prototype.slice.call(table.tHead.rows[0].cells) : [];
    var original = Array.prototype.slice.call(body.rows);
    var current = { index: -1, dir: 0 };

    heads.forEach(function (th, index) {
      if (!isSortableColumn(table, index)) return;
      th.classList.add('cursor-pointer', 'select-none');
      th.setAttribute('tabindex', '0');
      mark(th, '');

      function trigger() {
        var rows = Array.prototype.slice.call(body.rows);
        if (current.index !== index) current.dir = 0;
        current.index = index;
        current.dir = current.dir === 1 ? -1 : current.dir === -1 ? 0 : 1;
        heads.forEach(function (h) { if (h !== th) mark(h, ''); });
        var sorted;
        if (current.dir === 0) {
          sorted = original.slice();
          mark(th, '');
        } else {
          sorted = rows.slice().sort(function (a, b) {
            var av = sortKey(cellText(a.cells[index]));
            var bv = sortKey(cellText(b.cells[index]));
            return compare(av, bv) * current.dir;
          });
          mark(th, current.dir === 1 ? 'ascending' : 'descending');
        }
        sorted.forEach(function (tr) { body.appendChild(tr); });
        // 排序改变了行序，分页要回到第 1 页，否则"第 2 页"里会出现已经排到前面的行
        table.dispatchEvent(new CustomEvent('gl:sorted', { bubbles: true }));
      }

      th.addEventListener('click', trigger);
      th.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); trigger(); }
      });
    });
  }

  function setupPager(box) {
    var size = parseInt(box.getAttribute('data-page-size'), 10) || 8;
    var scope = box.parentElement || document;
    var table = scope.querySelector('table[data-gl-sortable]') || scope.querySelector('table');
    var body = table ? table.tBodies[0] : null;
    if (!body) return;

    var prev = box.querySelector('[data-gl-page-prev]');
    var next = box.querySelector('[data-gl-page-next]');
    var labels = Array.prototype.slice.call(box.querySelectorAll('[data-gl-page-label]'));
    var page = 1;
    var pages = 1;

    function render() {
      var rows = Array.prototype.slice.call(body.rows);
      pages = Math.max(1, Math.ceil(rows.length / size));
      if (page > pages) page = pages;
      rows.forEach(function (tr, idx) {
        var visible = idx >= (page - 1) * size && idx < page * size;
        if (visible) tr.classList.remove('hidden');
        else tr.classList.add('hidden');
      });
      labels.forEach(function (el) {
        if (el.getAttribute('data-gl-page-label') === String(page)) el.classList.remove('hidden');
        else el.classList.add('hidden');
      });
      [[prev, page <= 1], [next, page >= pages]].forEach(function (pair) {
        var btn = pair[0];
        if (!btn) return;
        btn.disabled = pair[1];
        if (pair[1]) { btn.classList.add('opacity-40', 'cursor-not-allowed'); }
        else { btn.classList.remove('opacity-40', 'cursor-not-allowed'); }
      });
    }

    if (prev) prev.addEventListener('click', function () { if (page > 1) { page -= 1; render(); } });
    if (next) next.addEventListener('click', function () { if (page < pages) { page += 1; render(); } });
    if (table.addEventListener) table.addEventListener('gl:sorted', function () { page = 1; render(); });
    render();
  }

  function init() {
    var tables = document.querySelectorAll('table[data-gl-sortable]');
    for (var i = 0; i < tables.length; i++) setupSort(tables[i]);
    var pagers = document.querySelectorAll('[data-gl-pager]');
    for (var j = 0; j < pagers.length; j++) setupPager(pagers[j]);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
