'use strict';

const fs = require('fs');
const vm = require('vm');

const source = fs.readFileSync('dist/components/favicon.js', 'utf8');
const assert = (condition, message) => { if (!condition) throw new Error(message); };

function createDocument() {
  const links = [];
  const head = {
    appendChild(node) { node.isConnected = true; links.push(node); return node; },
    querySelector(selector) { return selector.includes('icon') ? links.find(node => node.isConnected !== false) || null : null; }
  };
  return {
    head,
    querySelector: selector => head.querySelector(selector),
    seedIcon(href) {
      const link = this.createElement('link');
      link.setAttribute('rel', 'icon');
      link.setAttribute('href', href);
      head.appendChild(link);
      return link;
    },
    createElement() {
      const attributes = new Map();
      return {
        isConnected: false,
        attributes: [],
        setAttribute(name, value) { attributes.set(name, String(value)); this.attributes = Array.from(attributes, ([key, item]) => ({ name: key, value: item })); },
        getAttribute(name) { return attributes.get(name) || null; },
        removeAttribute(name) { attributes.delete(name); this.attributes = Array.from(attributes, ([key, item]) => ({ name: key, value: item })); },
        remove() { this.isConnected = false; },
      };
    }
  };
}

const document = createDocument();
document.seedIcon('/brand.ico');
const window = {
  document,
  JquanUIComponents: {},
  clearInterval,
  setInterval,
  matchMedia() { return { matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }; }
};
window.window = window;
vm.runInNewContext(source, window);
const api = window.JquanUIComponents.faviconApi;
assert(api && typeof api.set === 'function' && typeof api.badge === 'function', 'favicon API missing');

const base = { svg: '<svg xmlns="http://www.w3.org/2000/svg"><rect width="32" height="32" fill="#2563eb"/></svg>' };
api.set(base);
const link = document.head.querySelector('link[rel~="icon"]');
assert(link && link.getAttribute('type') === 'image/svg+xml', 'SVG favicon was not installed');
api.badge(1200);
assert(link.getAttribute('href').includes('999%2B') || link.getAttribute('href').includes('999%252B'), 'badge boundary was not normalized');
api.status('success');
assert(link.getAttribute('href').startsWith('data:image/svg+xml'), 'status favicon was not rendered');
api.clear();
assert(link.getAttribute('href').includes('%3Csvg') || link.getAttribute('href').includes('%3Csvg'), 'clear did not restore base icon');
const other = api.create();
other.status('error');
other.destroy();
assert(link.isConnected !== false && link.getAttribute('href') === '/brand.ico', 'destroy did not restore original favicon');
api.set(base);
api.restore();
assert(link.isConnected !== false && link.getAttribute('href') === '/brand.ico', 'restore did not preserve original favicon');
let unsafeRejected = false;
try { api.set({ svg: '<svg><script>alert(1)</script></svg>' }); } catch (error) { unsafeRejected = error?.name === 'TypeError'; }
assert(unsafeRejected, 'unsafe SVG source was not rejected');
console.log('[JquanUI] favicon check ok');

const motion = Object.assign(new EventTarget(), {
  matches: true,
  update(matches) {
    if (matches === this.matches) return;
    this.matches = matches;
    this.dispatchEvent(new Event('change'));
  }
});
const timers = new Set();
window.matchMedia = () => motion;
window.setInterval = fn => { timers.add(fn); return fn; };
window.clearInterval = fn => timers.delete(fn);
const first = api.create();
first.status('loading');
const initial = {
  staticIcon: link.getAttribute('href').startsWith('data:image/svg+xml'),
  noTimer: timers.size === 0
};
assert(initial.staticIcon && initial.noTimer, 'Reduced motion must keep a static loading icon without a timer');
motion.update(false);
assert(timers.size === 1, 'Disabling reduced motion should start one timer');
motion.update(true);
assert(timers.size === 0, 'Enabling reduced motion should clear the timer');
motion.update(false);
assert(timers.size === 1, 'Disabling reduced motion should restart one timer');
const second = api.create();
second.status('success');
const success = link.getAttribute('href');
assert(timers.size === 0, 'Changing icon owner must stop the old timer');
motion.update(true);
motion.update(false);
assert(timers.size === 0 && link.getAttribute('href') === success, 'Old owner must stay silent');
first.destroy();
assert(link.getAttribute('href') === success, 'Destroying a retired owner must preserve the current icon');
second.status('loading', { animate: false });
motion.update(true);
motion.update(false);
assert(timers.size === 0, 'Explicit static loading must stay static');
second.status('loading');
second.clear();
motion.update(true);
motion.update(false);
assert(timers.size === 0 && link.getAttribute('href') === '/brand.ico', 'clear must end animation and restore the icon');
second.status('loading');
second.destroy();
motion.update(true);
motion.update(false);
assert(timers.size === 0 && link.getAttribute('href') === '/brand.ico', 'destroy must end animation and restore the icon');
console.log('[JquanUI] favicon motion ok (initial preference, live changes, ownership, static option, clear, destroy)');
