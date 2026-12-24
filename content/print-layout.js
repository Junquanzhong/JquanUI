import { initCodeHighlighter } from '../js/code-block.mjs';

const pageClasses = { a4:'print-a4', wide:'print-a4-landscape', letter:'print-letter' };
const sample = paper => `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8">
<link rel="stylesheet" href="./dist/print.css">
<title>交付清单</title></head><body>
<main class="print-document ${pageClasses[paper]}">
  <p class="no-print">屏幕提示：用 Ctrl / ⌘ + P 打开打印预览。</p>
  <p class="print-only">项目归档 · 纸质副本</p>
  <h1 class="print-keep-next">交付清单</h1>
  <table class="print-report">
    <thead><tr><th>交付项</th><th>状态</th></tr></thead>
    <tbody><tr><td>中文排版</td><td>已校对</td></tr>
    <tr><td>字体切片</td><td>已验收</td></tr></tbody>
  </table>
  <section class="print-new-page"><h2>签收页</h2>
    <p class="print-keep">签收人：____________　日期：____________</p>
  </section>
</main></body></html>`;

export default class PrintLayout {
    static render() {
        return `<article class="mx-auto grid max-w-4xl gap-6 pb-12">
          <header><p class="text-sm font-bold text-primary">核心能力 / 打印与分页</p>
          <h1 class="mt-2 text-3xl font-bold">让同一份文档适合屏幕和纸张</h1>
          <p class="mt-3 leading-7 text-slate-600">简单隐藏用 Core 的 print:hidden。纸型、表头和文档排版按需引入 dist/print.css，或在构建入口 import 'jquanui/print.css'。预设无需 JS，也不会给其他页面设默认纸型。</p></header>
          <section class="rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <div class="flex flex-wrap items-center gap-3">
              <label>纸型 <select class="rounded-lg border bg-white p-2" id="print-paper">
                <option value="a4">A4 纵向</option><option value="wide">A4 横向</option><option value="letter">Letter 纵向</option>
              </select></label>
              <button type="button" class="rounded-lg bg-primary px-4 py-2 text-white" id="print-show">打印示例</button>
              <output id="print-label" class="text-sm text-slate-600" aria-live="polite"></output>
            </div>
            <iframe id="print-frame" class="mt-4 h-64 w-full rounded-xl border bg-white" title="交付清单屏幕视图"></iframe>
            <p class="mt-3 text-sm text-slate-600">这里是屏幕视图。打印示例仅打开该清单的系统打印对话框，检查第二页签收区后可取消。纸张、页眉和背景色最终以打印机和浏览器设置为准。</p>
          </section>
          <section><h2 class="mb-3 text-xl font-bold">复制当前示例</h2><div id="print-source"></div></section>
          <section class="grid gap-3 leading-7">
            <h2 class="text-xl font-bold">按职责选择</h2>
            <p><b>纸型</b>　print-a4（上下 16mm、左右 14mm）、print-a4-landscape（12mm）、print-letter（0.65in）。页面根节点只选一种。使用命名 @page，浏览器不支持时回退至系统纸型。</p>
            <p><b>语义预设</b>　print-only 仅纸上显示，no-print 排除；print-document 调整行距和分页，print-report 重复表头。print-new-page、print-keep、print-keep-next 分别另起一页、避免拆块、与下段同页。超长块仍可能被拆分。</p>
            <p><b>链接</b>　print-links 追加 HTTP(S) 链接地址，仅用于可以公开打印的链接。</p>
            <p><b>原子类</b>　Core 支持 print:break-before-page、print:break-inside-avoid-page、print:break-after-avoid、print:orphans-3、print:widows-3、print:print-color-adjust-exact。奇偶面用 break-before-recto / verso。孤行数支持 1–4 或 [5]。</p>
            <h2 class="text-xl font-bold">自定义纸型</h2>
            <pre><code class="language-css bg-transparent">@page receipt { size: 80mm 160mm; margin: 4mm; }
@page receipt:first { margin-top: 8mm; }</code></pre>
            <pre><code class="language-html bg-transparent">&lt;main class="page-name-[receipt] print:shadow-none"&gt;收据&lt;/main&gt;</code></pre>
            <p>纸张描述符放在样式表顶层，不能写成元素属性。局部打印也可按需导入 print 组件，用 pageStyle 传入可信 CSS。独立 iframe 需要自己的样式表；仅复制 DOM 不会带上运行时 CSSOM 规则。纯 CSS 没有句柄，移除类或样式表即可退出。</p>
          </section></article>`;
    }
    static mount(container) {
        const paper=container.querySelector('#print-paper'), frame=container.querySelector('#print-frame');
        const button=container.querySelector('#print-show'), source=container.querySelector('#print-source');
        const update=()=>{
            const html=sample(paper.value);
            button.disabled=true;
            frame.onload=()=>{button.disabled=false;};
            frame.srcdoc=html;
            container.querySelector('#print-label').textContent=pageClasses[paper.value];
            const pre=document.createElement('pre'), code=document.createElement('code');
            code.className='language-html bg-transparent';
            code.textContent=html;
            pre.append(code); source.replaceChildren(pre);
            initCodeHighlighter({showLineNumbers:true,langLabel:true});
        };
        paper.onchange=update;
        button.onclick=()=>frame.contentWindow.print();
        update();
    }
    static async onSearch(keyword) {
        return ['@page','print-only','no-print','print-a4','print-report','print-document','print:','orphans','widows']
            .filter(x=>x.includes(keyword.toLowerCase())).map(title=>({title,desc:'打印与分页',actionValue:'print-layout'}));
    }
}
