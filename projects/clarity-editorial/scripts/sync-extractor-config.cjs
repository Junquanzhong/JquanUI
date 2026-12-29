// 从浏览器运行时配置（design-system/tokens/clarity-jquan.config.js）生成提取器用的 jquan.config.cjs，
// 避免两份 shortcut 表长期漂移（历史上漏同步过一次，doctor 的 unresolvedClassCount 随之升高）。
const fs = require('fs');
const path = require('path');

const rootDir = path.join(__dirname, '..');
const browserConfig = path.join(rootDir, 'design-system', 'tokens', 'clarity-jquan.config.js');
const target = path.join(rootDir, 'jquan.config.cjs');

global.window = {};
delete require.cache[require.resolve(browserConfig)];
require(browserConfig);
const cfg = global.window.JQUAN_CONFIG;
if (!cfg || !cfg.shortcuts) {
  console.error('JQUAN_CONFIG 未挂载，检查 clarity-jquan.config.js 是否写 window.JQUAN_CONFIG');
  process.exit(1);
}

const quote = (value) => `'${String(value).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
const colors = (cfg.theme && cfg.theme.extend && cfg.theme.extend.colors) || {};
const shadow = (cfg.theme && cfg.theme.extend && cfg.theme.extend.boxShadow) || {};
const radius = (cfg.theme && cfg.theme.extend && cfg.theme.extend.borderRadius) || {};

const colorLines = Object.keys(colors).map((key) => `        ${quote(key)}: ${quote(colors[key])}`).join(',\n');
const shadowLines = Object.keys(shadow).map((key) => `        ${quote(key)}: ${quote(shadow[key])}`).join(',\n');
const radiusLines = Object.keys(radius).map((key) => `        ${quote(key)}: ${quote(radius[key])}`).join(',\n');
const shortcutLines = Object.keys(cfg.shortcuts).map((key) => `    ${quote(key)}: ${quote(cfg.shortcuts[key])}`).join(',\n');

const output = `// 由 scripts/sync-extractor-config.cjs 生成，请勿手改；
// 源头是 design-system/tokens/clarity-jquan.config.js（浏览器运行时配置）。
module.exports = {
  content: [
    './pages/**/*.html',
    './design-system/**/*.js',
    './scripts/**/*.js'
  ],
  // light / jquan-ready 是引擎与主题在 <html> 上写的运行时标记，不是工具类
  blocklist: ['ph', /^ph-/, 'light', 'jquan-ready'],
  theme: {
    extend: {
      colors: {
${colorLines}
      },
      boxShadow: {
${shadowLines}
      },
      borderRadius: {
${radiusLines}
      },
      fontFamily: {
        sans: ['Avenir Next', 'Segoe UI', 'Microsoft YaHei UI', 'sans-serif']
      }
    }
  },
  shortcuts: {
${shortcutLines}
  }
};
`;

fs.writeFileSync(target, output);
console.log(`jquan.config.cjs regenerated: ${Object.keys(cfg.shortcuts).length} shortcuts, ${Object.keys(colors).length} colors`);
