#!/usr/bin/env node
/**
 * 观澜台 · 导航一致性闸门
 *
 * 检查每个带侧栏的页面：
 *   1. 侧栏（去掉高亮类后）全站只有一种版本，防止逐页复制产生漂移
 *   2. 恰好一个 gl-nav-active，且只有一个 gl-flyout-menu-active
 *   3. 二级高亮项位于被点亮的那一组里
 *   4. 面包屑第一段（组名）与点亮的一级导航一致
 *   5. 侧栏内所有 href 指向存在的页面文件
 *
 * 用法：node scripts/check-guanlan-nav.cjs [--json]
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const DIR = path.join(ROOT, 'pages');
const json = process.argv.includes('--json');

const GROUP_TITLE = { 'home.html': 'Workspace', 'list.html': 'Content', 'form.html': 'Content studio', 'settings.html': 'Administration', 'sources.html': 'Platform', 'members.html': 'People' };

const files = fs.readdirSync(DIR).filter(f => f.endsWith('.html')).sort();
const set = new Set(files);

const problems = [];
const hashes = {};
let pages = 0;
const crumbs = [];

for (const f of files) {
  const html = fs.readFileSync(path.join(DIR, f), 'utf8');
  const s = html.indexOf('<aside class="gl-sidebar">');
  const e = html.indexOf('</aside>');
  if (s < 0 || e < s) continue;
  pages++;
  const aside = html.slice(s, e + 8);

  const navActive = (aside.match(/class="gl-nav-icon gl-nav-active"/g) || []).length;
  const flyActive = (aside.match(/gl-flyout-menu-active/g) || []).length;
  if (navActive !== 1) problems.push(f + ' 一级高亮数量 = ' + navActive);
  if (flyActive !== 1) problems.push(f + ' 二级高亮数量 = ' + flyActive);

  const group = /<a class="gl-nav-icon(?: gl-nav-active)?" href="([^"]+)"/.exec(aside);
  const activeGroup = /<a class="gl-nav-icon gl-nav-active" href="([^"]+)"/.exec(aside);
  if (activeGroup) {
    const key = activeGroup[1];
    const blockStart = aside.indexOf(activeGroup[0]);
    const nextGroup = aside.indexOf('class="gl-nav-group"', blockStart + 1);
    const block = aside.slice(blockStart, nextGroup > 0 ? nextGroup : aside.length);
    if (!block.includes('gl-flyout-menu-active')) problems.push(f + ' 二级高亮不在点亮的组（' + key + '）里');
    const activeItem = /gl-flyout-menu-link gl-flyout-menu-active" role="menuitem" href="([^"]+)"/.exec(block);
    if (activeItem) {
      const target = activeItem[1].split('#')[0].split('?')[0];
      if (target !== f) problems.push(f + ' 二级高亮指向 ' + activeItem[1] + '，与本页不符');
    }

    const want = GROUP_TITLE[key];
    const k = /<p class="gl-kicker[^"]*">([^<]*?)\s*\/\s*([^<]*?)<\/p>/.exec(html);
    if (k && want && k[1].trim() !== want && !/,/.test(k[1])) {
      problems.push(f + ' 面包屑首段「' + k[1].trim() + '」应为「' + want + '」');
    }
    if (k) crumbs.push(f + ': ' + k[1].trim() + ' / ' + k[2].trim());
  } else {
    problems.push(f + ' 未点亮任何一级导航');
  }

  for (const m of aside.matchAll(/href="([^"#?]+\.html)/g)) {
    if (!set.has(m[1])) problems.push(f + ' 侧栏死链 ' + m[1]);
  }

  const norm = aside
    .replace(/ gl-nav-active/g, '')
    .replace(/ gl-flyout-menu-active/g, '')
    .replace(/ aria-current="(?:true|page)"/g, '')
    .replace(/^[ \t]+/gm, '');
  const h = crypto.createHash('md5').update(norm).digest('hex').slice(0, 8);
  (hashes[h] = hashes[h] || []).push(f);
}

const versions = Object.keys(hashes);
if (versions.length > 1) {
  versions.forEach(h => problems.push('侧栏版本 ' + h + '：' + hashes[h].length + ' 页 → ' + hashes[h].join(', ')));
}

if (json) {
  console.log(JSON.stringify({ ok: problems.length === 0, pages, sidebarVersions: versions.length, problems }, null, 2));
} else {
  console.log('侧栏页面 ' + pages + ' 个，侧栏版本 ' + versions.length + ' 种');
  if (problems.length === 0) console.log('导航一致性：通过');
  else problems.forEach(p => console.log('  ✗ ' + p));
}
process.exit(problems.length === 0 ? 0 : 1);
