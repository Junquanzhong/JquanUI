(async () => {
  const check = (ok, label) => { if (!ok) throw Error(label); };
  const load = href => new Promise((resolve,reject) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet'; link.href = href;
    link.onload = () => resolve(link.sheet); link.onerror = () => reject(Error(href));
    document.head.append(link);
  });
  const root = document.getElementById('target');
  root.innerHTML = '<article class="variant-danger [--density:compact]"><span class="bg-variant @style-[--density:compact]:p-2 vertical-cn">中文</span></article>' +
    '<div data-jq-scope><i class="scoped:hidden"></i><div data-jq-scope-end><i class="scoped:hidden"></i></div></div>'+
    '<div class="print-only">纸张</div><div class="no-print">屏幕</div>';
  const cls = ['grid-lanes','corner-notch','scroll-button-left:content-empty','details-content:overflow-hidden',
    'picker-select:appearance-base-select','prose-cn','headline-cn','reading-progress','reveal-on-scroll','playing:block',
    'print:widows-2','stuck-top:shadow-md','@style-[--density:compact]:p-2','variant-danger','bg-variant','vertical-cn','scoped:hidden','[--density:compact]'];
  const result = await JquanUI.compile(cls);
  check(!result.failed?.length && !result.unresolved?.length, 'Compilation '+JSON.stringify(result));
  const el = root.querySelector('span');
  const style = getComputedStyle(el);
  check(style.writingMode === 'vertical-rl', 'vertical-cn');
  check(style.backgroundColor === 'rgb(220, 38, 38)', 'variant-danger '+style.backgroundColor);
  const native = CSS.supports('(color: if(style(--variant: danger): red; else: blue))');
  check(JquanUI.resolve('bg-variant').css.includes('if(style(') === native, 'branch selection');
  if (window.CSSScopeRule) {
    const nodes = root.querySelectorAll('i');
    check(getComputedStyle(nodes[0]).display==='none' && getComputedStyle(nodes[1]).display!=='none','scope boundary');
  }
  if (window.CSSContainerRule && CSS.supports('color: if(style(--x: a): red; else: blue)')) check(style.paddingTop==='8px','style query');
  const print = await load('/dist/print.css');
  check(Array.from(print.cssRules).filter(rule=>rule.type===CSSRule.PAGE_RULE).length===3,'named pages');
  check(getComputedStyle(root.querySelector('.print-only')).display==='none','print-only on screen');
  await load('/css/JquanUIex@3.0.css');
  const sample = 'JquanUI 4.75 中文排版引擎，欢迎使用！';
  const faces = await document.fonts.load('380 16px "MiSans VF"',sample);
  check(faces.length>0 && faces.length<10 && faces.every(face=>face.status==='loaded'),'MiSans subset load');
  const urls = performance.getEntriesByType('resource').filter(e=>e.name.includes('/fonts/ex-vf/mi-'));
  check(urls.length>0 && urls.length<10 && urls.every(e=>e.encodedBodySize<=300000), 'font network requests');
  check((await document.fonts.load('400 16px "MonaSans VF"','JquanUI')).length>0,'Mona subset load');
  const frame = document.createElement('iframe');
  document.body.append(frame);
  try {
    const child = frame.contentWindow;
    const supports = child.CSS.supports.bind(child.CSS);
    child.CSS.supports = (...args) => String(args[0]).includes('if(style(') ? false : supports(...args);
    const script = child.document.createElement('script');
    script.src = document.querySelector('script[src]').src;
    await new Promise((ok, fail) => {
      script.onload=ok; script.onerror=fail; child.document.head.append(script);
    });
    child.document.body.innerHTML = '<div class="variant-danger"><span class="bg-variant">fallback</span></div>';
    await child.JquanUI.compile(['bg-variant','variant-danger']);
    check(!child.JquanUI.resolve('bg-variant').css.includes('if(style('),'forced fallback branch');
    check(child.getComputedStyle(child.document.querySelector('span')).backgroundColor==='rgb(220, 38, 38)','fallback color');
  } finally { frame.remove(); }
  const {default: PrintDoc} = await import('/content/print-layout.js');
  const demo = document.createElement('article');
  demo.innerHTML=PrintDoc.render();
  document.body.append(demo);
  PrintDoc.mount(demo);
  const paper = demo.querySelector('#print-paper');
  paper.value='wide'; paper.dispatchEvent(new Event('change'));
  const sheetFrame = demo.querySelector('#print-frame');
  for (let n=0; n<100 && !sheetFrame.contentDocument?.querySelector('.print-a4-landscape'); n++)
    await new Promise(resolve=>setTimeout(resolve,30));
  check(sheetFrame.contentDocument?.querySelector('.print-a4-landscape'),'print paper switch');
  check(demo.querySelector('#print-source').textContent.includes('print-a4-landscape'),'print sample source');
  demo.remove();
  return true;
})()
