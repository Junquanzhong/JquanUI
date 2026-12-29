/* =========================================================
   cursor.js — 自定义光标 + 磁吸
   仅在「精细指针 + 允许动效」下启用，触屏与低动效偏好自动跳过。
   对外暴露 window.PDCursor.refresh()，供动态插入内容后重新扫描。
   ========================================================= */

(function () {
  "use strict";

  var fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  var root = document.documentElement;

  if (!fine.matches || calm.matches) return;

  var ring = document.createElement("div");
  var dot = document.createElement("div");
  ring.className = "pd-cursor";
  ring.setAttribute("aria-hidden", "true");
  dot.className = "pd-cursor-dot";
  dot.setAttribute("aria-hidden", "true");

  var host = null;

  /* 光标节点默认挂在 body。原生 dialog 用 showModal() 打开时会进入 top layer，
     top layer 永远画在所有 z-index 之上——4000 也压不过它，于是光标整个被遮罩盖住
     （配合 html 上的 cursor:none，看起来就是"鼠标消失了"）。
     解法：dialog 进 top layer 时把光标节点搬进 dialog 内部，关闭时搬回 body。 */
  function reparent(el) {
    var next = el || document.body;
    if (!next || next === host) return;
    host = next;
    next.appendChild(ring);
    next.appendChild(dot);
  }

  function mount() {
    reparent(document.body);
  }

  if (document.body) mount();
  else document.addEventListener("DOMContentLoaded", mount);

  /* ---------- 跟随 ---------- */

  var target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  var ringPos = { x: target.x, y: target.y };
  var started = false;
  var raf = 0;

  function loop() {
    ringPos.x += (target.x - ringPos.x) * 0.18;
    ringPos.y += (target.y - ringPos.y) * 0.18;

    ring.style.transform = "translate3d(" + ringPos.x.toFixed(2) + "px," + ringPos.y.toFixed(2) + "px,0)";
    dot.style.transform = "translate3d(" + target.x.toFixed(2) + "px," + target.y.toFixed(2) + "px,0)";

    raf = window.requestAnimationFrame(loop);
  }

  function onMove(event) {
    target.x = event.clientX;
    target.y = event.clientY;

    if (!started) {
      started = true;
      ringPos.x = target.x;
      ringPos.y = target.y;
      root.classList.add("pd-cursor-ready");
      raf = window.requestAnimationFrame(loop);
    }
  }

  window.addEventListener("pointermove", onMove, { passive: true });

  /* ---------- 状态 ---------- */

  var HOT = "a, button, [role='button'], summary, label, .in-chip, [data-tilt], [data-flip], [data-open-contact], [data-copy-email], [data-copy-link]";
  var TEXT = "input, textarea, select, [contenteditable='true']";

  function mark(event) {
    var el = event.target;
    if (!el || el.nodeType !== 1) return;

    var isText = !!el.closest(TEXT);
    var isHot = !!el.closest(HOT);

    root.classList.toggle("pd-cursor-text", isText);
    root.classList.toggle("pd-cursor-hover", !isText && isHot);
  }

  window.addEventListener("pointerover", mark, { passive: true });
  window.addEventListener("pointerdown", function () {
    root.classList.add("pd-cursor-down");
  });
  window.addEventListener("pointerup", function () {
    root.classList.remove("pd-cursor-down");
  });

  document.addEventListener("mouseleave", function () {
    root.classList.add("pd-cursor-off");
  });
  document.addEventListener("mouseenter", function () {
    root.classList.remove("pd-cursor-off");
  });
  window.addEventListener("blur", function () {
    root.classList.add("pd-cursor-off");
  });
  window.addEventListener("focus", function () {
    root.classList.remove("pd-cursor-off");
  });

  /* ---------- top layer 同步 ---------- */

  function isModal(el) {
    try {
      return el.matches(":modal");
    } catch (error) {
      return false;
    }
  }

  function syncLayer(event) {
    var el = event.target;
    if (!el || el.tagName !== "DIALOG") return;

    if (el.open && isModal(el)) reparent(el);
    else if (host === el) reparent(document.body);
  }

  /* toggle / close 都不冒泡，用捕获阶段接 */
  document.addEventListener("toggle", syncLayer, true);
  document.addEventListener("close", syncLayer, true);

  /* ---------- 磁吸 ---------- */

  var PULL = 10;

  function bindMagnet(el) {
    if (el.dataset.magnetBound === "1") return;
    el.dataset.magnetBound = "1";

    el.addEventListener("pointermove", function (event) {
      var rect = el.getBoundingClientRect();
      var dx = (event.clientX - rect.left - rect.width / 2) / (rect.width / 2);
      var dy = (event.clientY - rect.top - rect.height / 2) / (rect.height / 2);

      el.classList.add("is-magnet");
      el.style.setProperty("--mag-x", (dx * PULL).toFixed(2) + "px");
      el.style.setProperty("--mag-y", (dy * PULL * 0.6).toFixed(2) + "px");
    });

    el.addEventListener("pointerleave", function () {
      el.classList.remove("is-magnet");
      el.style.removeProperty("--mag-x");
      el.style.removeProperty("--mag-y");
    });
  }

  function refresh() {
    document.querySelectorAll("[data-magnetic]").forEach(bindMagnet);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", refresh);
  } else {
    refresh();
  }

  window.PDCursor = { refresh: refresh, follow: reparent };
})();
