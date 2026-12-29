(function () {
  function lum(c) {
    var m = c.match(/[\d.]+/g);
    if (!m || m.length < 3) return null;
    var r = +m[0] / 255, g = +m[1] / 255, b = +m[2] / 255;
    function f(v) { return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  }
  function bgOf(el) {
    var e = el;
    while (e && e !== document.documentElement) {
      var c = getComputedStyle(e).backgroundColor;
      var m = c.match(/[\d.]+/g);
      if (m && (m.length < 4 || +m[3] > 0.55)) return c;
      e = e.parentElement;
    }
    return getComputedStyle(document.body).backgroundColor;
  }
  var out = [], seen = {};
  var all = document.querySelectorAll('body *');
  for (var i = 0; i < all.length; i++) {
    var el = all[i];
    var t = '';
    for (var k = 0; k < el.childNodes.length; k++) {
      var n = el.childNodes[k];
      if (n.nodeType === 3 && n.nodeValue.trim()) t += n.nodeValue.trim();
    }
    if (!t || t.length < 2) continue;
    var cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') continue;
    // 父级 display:none 时自身 computed display 仍是 block，只看自身会误判成"可见低对比"；
    // 没有 client rect 才是真的没渲染（select 组件隐藏的原生控件、收起态的选项列表都靠这条排掉）。
    if (!el.getClientRects().length) continue;
    // <option> 由系统弹层绘制，不按 CSS 前景/背景组合，算出来必然不准，跳过。
    if (el.closest('select')) continue;
    var l1 = lum(cs.color), l2 = lum(bgOf(el));
    if (l1 === null || l2 === null) continue;
    var ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    if (ratio < 3) {
      var key = t.slice(0, 20);
      if (seen[key]) continue;
      seen[key] = 1;
      out.push(t.slice(0, 22) + ' @' + ratio.toFixed(2) + ' [' + String(el.className || '').slice(0, 56) + ']');
    }
  }
  return out.length + ' low :: ' + out.slice(0, 16).join(' || ');
})()
