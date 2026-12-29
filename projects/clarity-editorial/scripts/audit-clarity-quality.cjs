// 快速体检：meta / 图片 alt 与体积 / focus 样式 / 空状态 / 交互可关闭性
const fs = require('fs');
const path = require('path');

const PAGES_DIR = path.join(__dirname, '..', 'pages');
const pages = fs.readdirSync(PAGES_DIR).filter((f) => f.endsWith('.html'));

const stats = {
  noTitle: [],
  noDescription: [],
  noOg: [],
  imgNoAlt: [],
  imgNoLazy: [],
  inlineStyle: [],
  pageStyle: [],
  ariaLabelButtons: 0,
  buttonsNoLabel: [],
  emptyStates: []
};

for (const file of pages) {
  const html = fs.readFileSync(path.join(PAGES_DIR, file), 'utf8');
  if (!/<title>[^<]{4,}<\/title>/.test(html)) stats.noTitle.push(file);
  if (!/<meta\s+name="description"/.test(html)) stats.noDescription.push(file);
  if (!/og:title/.test(html)) stats.noOg.push(file);
  if (/style="[^"]+"/.test(html)) stats.inlineStyle.push(file);
  if (/<style[\s>]/.test(html)) stats.pageStyle.push(file);

  for (const m of html.matchAll(/<img\b[^>]*>/g)) {
    const tag = m[0];
    if (!/\balt=/.test(tag)) stats.imgNoAlt.push(file + ' :: ' + tag.slice(0, 60));
    if (!/loading="lazy"/.test(tag)) stats.imgNoLazy.push(file + ' :: ' + tag.slice(0, 60));
  }
  for (const m of html.matchAll(/<button\b[^>]*>([\s\S]{0,80}?)<\/button>/g)) {
    const tag = m[0];
    const hasIconOnly = /ph-/.test(tag) && m[1].replace(/<[^>]+>/g, '').trim() === '';
    const labelled = /aria-label=/.test(tag) || /<span class="sr-only"/.test(tag);
    if (hasIconOnly && !labelled) stats.buttonsNoLabel.push(file + ' :: ' + tag.replace(/\s+/g, ' ').slice(0, 80));
    if (labelled) stats.ariaLabelButtons += 1;
  }
  if (/data-ce-empty|is-empty|暂无|No results|Nothing here/.test(html)) stats.emptyStates.push(file);
}

console.log('title 缺失: ' + (stats.noTitle.join(', ') || '0'));
console.log('description 缺失: ' + (stats.noDescription.length + ' 页 | ' + stats.noDescription.join(', ')));
console.log('og 标签: ' + (stats.noOg.length === 0 ? '18 页全部都有' : stats.noOg.length + ' 页缺失 | ' + stats.noOg.join(', ')));
console.log('inline style: ' + (stats.inlineStyle.join(', ') || '0'));
console.log('<style> 块: ' + (stats.pageStyle.join(', ') || '0'));
console.log('img 无 alt: ' + (stats.imgNoAlt.length ? stats.imgNoAlt.slice(0, 6).join(' / ') : '0'));
console.log('img 无 lazy: ' + stats.imgNoLazy.length);
console.log('图标按钮缺 aria-label: ' + (stats.buttonsNoLabel.length ? stats.buttonsNoLabel.slice(0, 6).join(' / ') : '0'));
console.log('带 aria-label 的按钮数: ' + stats.ariaLabelButtons);
console.log('空状态提示出现页: ' + (stats.emptyStates.join(', ') || '无'));
