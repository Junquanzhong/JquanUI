#!/usr/bin/env node
/**
 * Pulse AI 静态闸门
 * 用法：node scripts/verify-pulse.cjs
 * 校验：head 元信息、样式/脚本引用、禁用项、pl-* 类定义、ph-* 图标存在、内部链接可达。
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PAGES = path.join(ROOT, 'pages');
const REPO = path.resolve(ROOT, '..', '..');
const THEME = path.join(ROOT, 'design-system', 'tokens', 'pulse-theme.css');
const CONFIG = path.join(ROOT, 'design-system', 'tokens', 'pulse.config.js');
const PH_REG = path.join(REPO, 'assets', 'phosphor', 'regular', 'style.css');
const PH_FILL = path.join(REPO, 'assets', 'phosphor', 'fill', 'style.css');

const theme = fs.readFileSync(THEME, 'utf8');
const config = fs.readFileSync(CONFIG, 'utf8');
const phReg = fs.readFileSync(PH_REG, 'utf8');
const phFill = fs.readFileSync(PH_FILL, 'utf8');

const files = fs.readdirSync(PAGES).filter((f) => f.endsWith('.html')).sort();
let errors = [];
let totalBytes = 0;

function fail(file, msg) {
  errors.push(file + ' :: ' + msg);
}

for (const file of files) {
  const full = path.join(PAGES, file);
  const src = fs.readFileSync(full, 'utf8');
  totalBytes += Buffer.byteLength(src, 'utf8');

  // head 必备
  const need = [
    [/<title>[^<]{4,}<\/title>/, '缺 title'],
    [/<meta name="description" content="[^"]{10,}">/, '缺 description'],
    [/<meta name="theme-color" content="#060A12">/, 'theme-color 不对'],
    [/viewport-fit=cover/, '缺 viewport-fit=cover'],
    [/<html lang="zh-CN">/, 'lang 不是 zh-CN'],
  ];
  for (const [re, msg] of need) if (!re.test(src)) fail(file, msg);

  // 禁用项
  if (/<style[\s>]/i.test(src)) fail(file, '出现 <style>');
  if (/\sstyle="/.test(src)) fail(file, '出现内联 style');
  if (/href="#"/.test(src)) fail(file, '出现空链接 href="#"');

  // 引用
  const refs = [
    [/assets\/phosphor\/regular\/style\.css/, '缺 regular 字体'],
    [/assets\/phosphor\/fill\/style\.css/, '缺 fill 字体'],
    [/pulse-theme\.css\?v=\d{8}-[a-z]\d+/, '缺主题样式或未带版本号'],
    [/pulse\.config\.js\?v=\d{8}-[a-z]\d+/, '缺 config 或未带版本号'],
    [/jquanui@4\.75\.0\/dist\/core\/JquanUI@Core\.min\.js/, '缺 JquanUI 4.75 CDN'],
    [/dist\/core\/JquanUI@Core\.min\.js/, '缺本地 core 兜底'],
    [/pl-shell\.js\?v=\d{8}-[a-z]\d+/, '缺 pl-shell 或未带版本号'],
  ];
  for (const [re, msg] of refs) if (!re.test(src)) fail(file, msg);

  // pl-* 类必须在 theme.css 或 config.js 有定义
  const classes = new Set();
  src.replace(/class="([^"]+)"/g, (_, v) => {
    v.split(/\s+/).forEach((c) => {
      if (c.startsWith('pl-')) classes.add(c);
    });
    return '';
  });
  for (const c of classes) {
    const inTheme = theme.includes('.' + c) || theme.includes('.' + c + ':') || new RegExp('\\.' + c + '[\\s,{:]').test(theme);
    const inConfig = config.includes("'" + c + "'");
    if (!inTheme && !inConfig) fail(file, `类 .${c} 无定义`);
  }

  // 图标必须存在
  const icons = new Set();
  src.replace(/class="([^"]*\bph(?:-fill)?\b[^"]*)"/g, (_, v) => {
    const parts = v.split(/\s+/);
    const isFill = parts.includes('ph-fill');
    parts.forEach((p) => {
      if (p.startsWith('ph-') && p !== 'ph-fill' && p !== 'ph') {
        icons.add((isFill ? 'FILL:' : 'REG:') + p);
      }
    });
    return '';
  });
  for (const icon of icons) {
    const [kind, name] = icon.split(':');
    const body = kind === 'FILL' ? phFill : phReg;
    const sel = kind === 'FILL'
      ? new RegExp('\\.ph-fill\\.' + name + ':before')
      : new RegExp('\\.ph\\.' + name + ':before');
    if (!sel.test(body)) fail(file, `图标不存在：${kind === 'FILL' ? 'fill ' : ''}${name}`);
  }

  // 内部链接可达
  const links = new Set();
  src.replace(/href="([^"]+\.html)[^"]*"/g, (_, v) => {
    links.add(v);
    return '';
  });
  for (const l of links) {
    if (l.startsWith('http')) continue;
    const target = path.resolve(PAGES, l);
    if (!fs.existsSync(target)) fail(file, `链接不可达：${l}`);
  }
}

if (errors.length) {
  console.log('✗ 闸门未通过：');
  errors.forEach((e) => console.log('  - ' + e));
  process.exit(1);
} else {
  console.log(`✓ 全部通过 · ${files.length} 页 · ${(totalBytes / 1024).toFixed(1)} KB`);
}
