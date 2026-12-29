// 窄屏卡片化：给台账表格的单元格补上「列名标签」。
// 同一个 table 在 767px 以下由 CSS 变成卡片（见 clarity-theme.css 的 data-ce-card-table 段），
// 不复制第二套 DOM；标签用真实文本节点，这样 i18n 的 textMap 能一起翻译。
// 幂等：表格一旦有 data-ce-card-table 就跳过。
const fs = require('fs');
const path = require('path');

const PAGES = ['content', 'dashboard', 'subscribers', 'taxonomy'];
const PAGES_DIR = path.join(__dirname, '..', 'pages');

const stripTags = (html) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

function enhanceTable(html) {
  const tableMatch = html.match(/<table\b[^>]*>[\s\S]*?<\/table>/);
  if (!tableMatch) return { html, changed: false };

  const table = tableMatch[0];
  if (table.includes('data-ce-card-table')) return { html, changed: false };

  // 1) 列名：取 thead 里每个 th 的文本；只有「图标操作列」（th 里放 sr-only 文本）才当卡片底部工具条
  const headMatch = table.match(/<thead\b[^>]*>[\s\S]*?<\/thead>/);
  if (!headMatch) return { html, changed: false };
  const headCells = [...headMatch[0].matchAll(/<th\b[^>]*>([\s\S]*?)<\/th>/g)].map((m) => ({
    label: stripTags(m[1]),
    isAction: m[1].includes('sr-only')
  }));
  const labels = headCells.map((cell) => cell.label);

  // 2) 逐行补标签：复选框列不加，最后一列（操作）标成 data-ce-card-actions
  let tableOut = table.replace(/<table\b([^>]*)>/, '<table$1 data-ce-card-table>');

  tableOut = tableOut.replace(/<tbody\b[^>]*>[\s\S]*?<\/tbody>/g, (body) =>
    body.replace(/<tr\b[^>]*>[\s\S]*?<\/tr>/g, (row) => {
      let index = -1;
      let primaryDone = false;
      return row.replace(/<td\b([^>]*)>/g, (tag, attrs) => {
        index += 1;
        const label = labels[index] || '';
        const isCheckbox = /type="checkbox"/.test(row.slice(row.indexOf(tag), row.indexOf('</td>', row.indexOf(tag))));
        const isAction = Boolean(headCells[index] && headCells[index].isAction);

        if (isCheckbox) return tag;

        let extra = '';
        if (isAction) extra += ' data-ce-card-actions';
        if (!primaryDone) {
          extra += ' data-ce-card-primary';
          primaryDone = true;
        }

        const labelHtml = isAction || !label ? '' : `<span class="ce-cell-label">${label}</span>`;
        return `<td${attrs}${extra}>${labelHtml}`;
      });
    })
  );

  return { html: html.replace(table, tableOut), changed: true };
}

function run() {
  let changedPages = 0;
  for (const page of PAGES) {
    const file = path.join(PAGES_DIR, page + '.html');
    const source = fs.readFileSync(file, 'utf8');
    const { html, changed } = enhanceTable(source);
    if (!changed) {
      console.log(`${page}: 已是卡片表，跳过`);
      continue;
    }
    fs.writeFileSync(file, html);
    changedPages += 1;
    console.log(`${page}: 已补列名标签`);
  }
  console.log(`card tables: ${changedPages}/${PAGES.length}`);
}

if (require.main === module) run();

module.exports = { enhanceTable, run };
