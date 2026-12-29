/* =========================================================
   motion.js — 滚动视差 / 3D 倾斜 / 双面翻转
   - [data-parallax="24"]  纵向视差，数值为最大位移像素
   - [data-tilt="7"]       3D 倾斜，数值为最大角度
   - [data-flip]           双面翻转，桌面悬停翻、触屏点击翻
   ========================================================= */

(function () {
  "use strict";

  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  /* ---------- 视差 ---------- */

  var parallaxItems = [];

  function collectParallax() {
    parallaxItems = Array.prototype.slice.call(document.querySelectorAll("[data-parallax]")).map(function (el) {
      return { el: el, max: parseFloat(el.getAttribute("data-parallax")) || 20 };
    });
    schedule();
  }

  var ticking = false;

  function applyParallax() {
    ticking = false;

    var vh = window.innerHeight || 1;

    parallaxItems.forEach(function (item) {
      var rect = item.el.getBoundingClientRect();

      if (rect.bottom < -240 || rect.top > vh + 240) return;

      var progress = (rect.top + rect.height / 2 - vh / 2) / vh;
      var offset = clamp(progress, -1, 1) * item.max;

      item.el.style.setProperty("--py", offset.toFixed(2) + "px");
    });
  }

  function schedule() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(applyParallax);
  }

  /* ---------- 3D 倾斜 ---------- */

  function bindTilt(el) {
    if (el.dataset.tiltBound === "1") return;
    el.dataset.tiltBound = "1";

    var max = parseFloat(el.getAttribute("data-tilt")) || 6;

    el.addEventListener("pointermove", function (event) {
      var rect = el.getBoundingClientRect();
      var px = clamp((event.clientX - rect.left) / rect.width, 0, 1);
      var py = clamp((event.clientY - rect.top) / rect.height, 0, 1);

      el.classList.add("is-tilting");
      el.style.setProperty("--ry", ((px - 0.5) * 2 * max).toFixed(2) + "deg");
      el.style.setProperty("--rx", ((0.5 - py) * 2 * max * 0.7).toFixed(2) + "deg");
      el.style.setProperty("--tz", "10px");
      el.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
      el.style.setProperty("--my", (py * 100).toFixed(1) + "%");
    });

    el.addEventListener("pointerleave", function () {
      el.classList.remove("is-tilting");
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
      el.style.setProperty("--tz", "0px");
      el.style.setProperty("--mx", "50%");
      el.style.setProperty("--my", "50%");
    });
  }

  /* ---------- 双面翻转 ---------- */

  function bindFlip(el) {
    if (el.dataset.flipBound === "1") return;
    el.dataset.flipBound = "1";

    if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "0");
    el.setAttribute("role", "button");
    el.setAttribute("aria-pressed", "false");

    if (el.getAttribute("data-flip-label")) {
      el.setAttribute("aria-label", el.getAttribute("data-flip-label"));
    }

    function toggle() {
      var on = el.getAttribute("data-flipped") === "on";
      el.setAttribute("data-flipped", on ? "off" : "on");
      el.setAttribute("aria-pressed", on ? "false" : "true");
    }

    el.addEventListener("click", toggle);
    el.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggle();
      }
    });
  }

  /* ---------- 初始化 ---------- */

  function init() {
    if (!calm) {
      collectParallax();
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", schedule);

      if (fine) {
        document.querySelectorAll("[data-tilt]").forEach(bindTilt);
      }
    }

    document.querySelectorAll("[data-flip]").forEach(bindFlip);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.PDMotion = { refresh: schedule };
})();
