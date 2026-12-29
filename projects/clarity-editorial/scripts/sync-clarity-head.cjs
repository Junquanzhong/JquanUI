// 统一 8 个手写页的 head 脚本链：
// 1) overlayManager.js 必须排在 popover.js / select.js 之前（两者声明 requires: jquanui-overlay-manager，
//    缺依赖时 use() 抛错被吞，组件静默不挂载，页面只剩原生控件）。
// 2) inline 的 JquanUI.use(...) 挪到 DOMContentLoaded，并逐个 try/catch，单个组件失败不拖垮其余。
const fs = require('fs');
const path = require('path');

const pagesDir = path.join(__dirname, '..', 'pages');
const files = fs.readdirSync(pagesDir).filter((f) => f.endsWith('.html'));

const OVERLAY = '<script src="../../../dist/components/overlayManager.js"></script>';
const USE_BLOCK = /<script>\s*JquanUI\.use\([\s\S]*?<\/script>/;

let touched = 0;
for (const file of files) {
  const full = path.join(pagesDir, file);
  let html = fs.readFileSync(full, 'utf8');
  const before = html;

  // 1) 确保 overlayManager.js 存在且位于 popover.js 之前
  if (!html.includes('components/overlayManager.js')) {
    html = html.replace(/(<script src="\.\.\/\.\.\/\.\.\/dist\/components\/popover\.js)/, `${OVERLAY}$1`);
  } else {
    html = html.replace(OVERLAY, '');
    html = html.replace(/(<script src="\.\.\/\.\.\/\.\.\/dist\/components\/popover\.js)/, `${OVERLAY}$1`);
  }

  // 2) 重写 use 块
  const m = html.match(USE_BLOCK);
  if (m) {
    const names = [...m[0].matchAll(/JquanUI\.use\(\s*JquanUIComponents\.([A-Za-z0-9_]+)\s*\)/g)].map((x) => x[1]);
    const PRIORITY = ['overlayManager', 'popover'];
    const ordered = [...new Set(names)].sort((a, b) => {
      const rank = (n) => (PRIORITY.includes(n) ? PRIORITY.indexOf(n) : PRIORITY.length);
      return rank(a) - rank(b);
    });
    const use = ordered.map((n) => `try{JquanUI.use(JquanUIComponents.${n});}catch(e){console.warn('${n}',e);}`).join('');
    html = html.replace(USE_BLOCK, `<script>document.addEventListener('DOMContentLoaded',function(){${use}});</script>`);
  }

  if (html !== before) {
    fs.writeFileSync(full, html);
    touched += 1;
    console.log('synced', file);
  }
}
console.log(`head synced on ${touched} page(s)`);
