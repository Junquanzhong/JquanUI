/**
 * Enterprise portal — page-specific behaviour on top of js/site.js.
 * The FAQ is a native <details> list, so keyboard and screen-reader
 * behaviour stays intact; this script only enforces "one answer open".
 */
(function () {
  'use strict';

  var items = Array.prototype.slice.call(document.querySelectorAll('.ep-faq details'));

  items.forEach(function (item) {
    item.addEventListener('toggle', function () {
      if (!item.open) return;
      items.forEach(function (other) {
        if (other !== item) other.open = false;
      });
    });
  });
})();
