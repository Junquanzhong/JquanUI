/* 观澜台 · 文章编辑器交互
 * 1) 工具栏状态与选区实时同步（bold/italic/underline/strike/列表/块类型）
 * 2) 块级插入：图片块、表格、代码块、分割线、链接（保持上次选区，不跳到开头）
 * 3) 块悬浮工具条：上移 / 下移 / 复制 / 删除
 * 4) Markdown 快捷输入：# / ## / > / - / 1. / ``` 后跟空格即转块
 * 5) 实时统计（词数 / 字符）与 Cmd/Ctrl+S 保存
 * 所有状态只读页面既有控件，不引入第二套真相。
 */
(function () {
  var area = document.querySelector('[data-gl-editor-body]');
  if (!area) return;

  var save = document.querySelector('[data-gl-editor-save]');
  var state = document.querySelector('[data-gl-editor-state]');
  var BLOCK_CLASS = {
    p: 'text-md leading-relaxed text-ink',
    h2: 'text-2xl font-black leading-snug text-ink',
    h3: 'text-xl font-black text-ink',
    blockquote: 'border-l-2 border-primary/40 pl-4 text-md leading-relaxed text-muted',
    ul: 'list-disc space-y-2 pl-5 text-md leading-relaxed text-ink',
    ol: 'list-decimal space-y-2 pl-5 text-md leading-relaxed text-ink',
    pre: 'my-6 overflow-x-auto rounded-xl bg-ink/95 px-5 py-4 text-xs leading-relaxed text-white'
  };

  /* ---------- 选区记忆 ---------- */
  var lastRange = null;

  function rangeInArea() {
    var selection = document.getSelection();
    if (!selection || !selection.rangeCount) return null;
    var range = selection.getRangeAt(0);
    return area.contains(range.commonAncestorContainer) ? range : null;
  }

  function restoreRange() {
    if (lastRange && area.contains(lastRange.commonAncestorContainer)) {
      var selection = document.getSelection();
      selection.removeAllRanges();
      selection.addRange(lastRange);
    } else {
      area.focus();
    }
  }

  /* ---------- 统计 ---------- */
  function stats() {
    var raw = area.innerText || '';
    var text = raw.replace(/\s+/g, ' ').trim();
    var words = text ? text.split(' ').length : 0;
    var chars = raw.replace(/\s/g, '').length;
    document.querySelectorAll('[data-gl-editor-words]').forEach(function (node) { node.textContent = String(words); });
    document.querySelectorAll('[data-gl-editor-chars]').forEach(function (node) { node.textContent = String(chars); });
  }

  /* ---------- 工具栏状态同步 ---------- */
  var cmdButtons = Array.prototype.slice.call(document.querySelectorAll('[data-gl-cmd]'));
  var blockButtons = Array.prototype.slice.call(document.querySelectorAll('[data-gl-block]'));

  function mark(btn, on) {
    if (on) btn.setAttribute('data-active', 'true');
    else btn.removeAttribute('data-active');
  }

  function currentBlockTag() {
    var value = '';
    try { value = String(document.queryCommandValue('formatBlock') || ''); } catch (e) { value = ''; }
    return value.toLowerCase().replace(/[<>]/g, '');
  }

  function syncState() {
    var selection = document.getSelection();
    var anchor = selection && selection.anchorNode;
    var inside = anchor && (area === anchor || area.contains(anchor));
    if (!inside) {
      cmdButtons.concat(blockButtons).forEach(function (btn) { mark(btn, false); });
      return;
    }
    lastRange = rangeInArea() || lastRange;
    cmdButtons.forEach(function (btn) {
      var on = false;
      try { on = document.queryCommandState(btn.getAttribute('data-gl-cmd')); } catch (e) { on = false; }
      mark(btn, on);
    });
    var tag = currentBlockTag();
    blockButtons.forEach(function (btn) { mark(btn, btn.getAttribute('data-gl-block') === tag); });
  }

  document.addEventListener('selectionchange', syncState);

  /* ---------- 工具栏按下不夺走选区 ---------- */
  document.querySelectorAll('[data-gl-cmd],[data-gl-block],[data-gl-insert]').forEach(function (btn) {
    btn.addEventListener('mousedown', function (event) { event.preventDefault(); });
  });

  cmdButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      restoreRange();
      document.execCommand(btn.getAttribute('data-gl-cmd'), false, null);
      syncState();
    });
  });

  blockButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      restoreRange();
      var tag = btn.getAttribute('data-gl-block');
      document.execCommand('formatBlock', false, currentBlockTag() === tag ? 'p' : tag);
      syncState();
    });
  });

  /* ---------- 块模板 ---------- */
  var TEMPLATES = {
    divider: '<hr class="my-6 border-line">',
    link: '<a class="font-bold text-primary underline" href="detail.html">Regional growth report</a>',
    image: [
      '<figure class="my-6 overflow-hidden rounded-xl border border-line/70">',
      '<div class="flex h-48 items-center justify-center <div class="flex h-48 items-end gap-3 bg-[linear-gradient(160deg,#EAF7FF,#DDDFFF)] px-8 pb-6"><span class="h-16 w-full max-w-20 rounded-t-md bg-[linear-gradient(180deg,#A9B6FF,#596BE8)]"></span><span class="h-24 w-full max-w-20 rounded-t-md bg-[linear-gradient(180deg,#A9B6FF,#596BE8)]"></span><span class="h-12 w-full max-w-20 rounded-t-md bg-[linear-gradient(180deg,#A9B6FF,#596BE8)]"></span><span class="h-28 w-full max-w-20 rounded-t-md bg-[linear-gradient(180deg,#A9B6FF,#596BE8)]"></span><span class="h-20 w-full max-w-20 rounded-t-md bg-[linear-gradient(180deg,#A9B6FF,#596BE8)]"></span></div>',
      '<figcaption class="border-t border-line/70 px-4 py-3 text-xs text-muted">Figure 1 · Active seats by region, Q3 2026</figcaption>',
      '</figure>'
    ].join(''),
    table: [
      '<div class="my-6 overflow-x-auto rounded-xl border border-line/70">',
      '<table class="w-full min-w-[340px] table-fixed border-collapse text-sm">',
      '<colgroup><col class="w-[38%]"><col><col></colgroup>',
      '<thead><tr class="border-b border-line/70 text-left text-xs font-bold uppercase tracking-[0.08em] text-faint">',
      '<th class="px-4 py-3">Region</th><th class="px-4 py-3">Seats</th><th class="px-4 py-3">Δ YoY</th></tr></thead>',
      '<tbody class="divide-y divide-line/60">',
      '<tr><td class="px-4 py-3 font-bold text-ink">North America</td><td class="px-4 py-3 text-ink">6,420</td><td class="px-4 py-3 text-mint-deep">+18%</td></tr>',
      '<tr><td class="px-4 py-3 font-bold text-ink">APAC</td><td class="px-4 py-3 text-ink">3,180</td><td class="px-4 py-3 text-mint-deep">+46%</td></tr>',
      '</tbody></table></div>'
    ].join(''),
    code: [
      '<pre class="my-6 overflow-x-auto rounded-xl border border-white/10 bg-ink/95 px-5 py-4 text-xs leading-relaxed text-white">',
      '<code>{ "region": "APAC", "seats": 3180, "growth": 0.46 }</code></pre>'
    ].join('')
  };

  function insertBlock(html) {
    if (!html) return;
    restoreRange();
    document.execCommand('insertHTML', false, html);
    document.execCommand('insertParagraph', false, null);
    lastRange = rangeInArea();
    stats();
    syncState();
  }

  document.querySelectorAll('[data-gl-insert]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      insertBlock(TEMPLATES[btn.getAttribute('data-gl-insert')]);
    });
  });

  /* ---------- 块悬浮工具条 ---------- */
  var rail = document.createElement('div');
  rail.className = 'fixed z-30 flex flex-col gap-0.5 rounded-lg border border-white/80 bg-white/95 p-0.5 opacity-0 shadow-[0_16px_40px_rgba(86,_103,_214,0.16)] backdrop-blur-xl transition-opacity duration-150';
  rail.setAttribute('role', 'toolbar');
  rail.setAttribute('aria-label', 'Block actions');
  rail.style.pointerEvents = 'none';

  [
    ['up', 'ph-arrow-up', 'Move block up', 'grid size-7 place-items-center rounded-md text-xs text-muted transition-colors hover:bg-primary/10 hover:text-primary'],
    ['down', 'ph-arrow-down', 'Move block down', 'grid size-7 place-items-center rounded-md text-xs text-muted transition-colors hover:bg-primary/10 hover:text-primary'],
    ['copy', 'ph-copy', 'Duplicate block', 'grid size-7 place-items-center rounded-md text-xs text-muted transition-colors hover:bg-primary/10 hover:text-primary'],
    ['remove', 'ph-trash', 'Delete block', 'grid size-7 place-items-center rounded-md text-xs text-muted transition-colors hover:bg-orange/10 hover:text-orange']
  ].forEach(function (item) {
    var button = document.createElement('button');
    button.type = 'button';
    button.className = item[3];
    button.setAttribute('data-gl-blockact', item[0]);
    button.setAttribute('title', item[2]);
    button.setAttribute('aria-label', item[2]);
    button.innerHTML = '<i class="ph ' + item[1] + '"></i>';
    rail.appendChild(button);
  });
  document.body.appendChild(rail);

  var railBlock = null;
  var hideTimer = 0;

  function topBlock(node) {
    var el = node && node.nodeType === 3 ? node.parentElement : node;
    while (el && el.parentElement && el.parentElement !== area) el = el.parentElement;
    return el && el.parentElement === area ? el : null;
  }

  function placeRail(block) {
    if (!block || window.innerWidth < 768) { hideRail(); return; }
    var rect = block.getBoundingClientRect();
    var left = rect.left - 32;
    if (left < 6) { hideRail(); return; }
    railBlock = block;
    rail.style.left = left + 'px';
    rail.style.top = Math.max(8, Math.round(rect.top) + 2) + 'px';
    rail.style.opacity = '1';
    rail.style.pointerEvents = 'auto';
  }

  function hideRail() {
    railBlock = null;
    rail.style.opacity = '0';
    rail.style.pointerEvents = 'none';
  }

  function scheduleHide() {
    window.clearTimeout(hideTimer);
    hideTimer = window.setTimeout(hideRail, 240);
  }

  function cancelHide() { window.clearTimeout(hideTimer); }

  area.addEventListener('mouseover', function (event) {
    if (rail.contains(event.target)) return;
    cancelHide();
    placeRail(topBlock(event.target));
  });
  area.addEventListener('mouseleave', scheduleHide);
  rail.addEventListener('mouseenter', cancelHide);
  rail.addEventListener('mouseleave', scheduleHide);
  window.addEventListener('scroll', function () { if (railBlock) placeRail(railBlock); }, true);
  window.addEventListener('resize', function () { if (railBlock) placeRail(railBlock); });

  rail.addEventListener('mousedown', function (event) { event.preventDefault(); });

  rail.addEventListener('click', function (event) {
    var button = event.target.closest('[data-gl-blockact]');
    if (!button || !railBlock) return;
    var block = railBlock;
    var action = button.getAttribute('data-gl-blockact');
    if (action === 'up' && block.previousElementSibling) {
      area.insertBefore(block, block.previousElementSibling);
    } else if (action === 'down' && block.nextElementSibling) {
      area.insertBefore(block.nextElementSibling, block);
    } else if (action === 'copy') {
      var clone = block.cloneNode(true);
      area.insertBefore(clone, block.nextElementSibling);
      block = clone;
    } else if (action === 'remove') {
      var next = block.nextElementSibling;
      block.remove();
      block = next;
    }
    lastRange = null;
    stats();
    if (block && area.contains(block)) placeRail(block);
    else hideRail();
  });

  /* ---------- Markdown 快捷输入 ---------- */
  var SHORTCUTS = [
    { test: /^#$/, tag: 'h3' },
    { test: /^##$/, tag: 'h2' },
    { test: /^>$/, tag: 'blockquote' },
    { test: /^-$/, tag: 'ul' },
    { test: /^1\.$/, tag: 'ol' },
    { test: /^```$/, tag: 'pre' }
  ];

  function caretInside(node) {
    var selection = document.getSelection();
    selection.removeAllRanges();
    var range = document.createRange();
    range.selectNodeContents(node);
    range.collapse(true);
    selection.addRange(range);
  }

  function replaceTag(el, tag) {
    var next = document.createElement(tag);
    next.className = BLOCK_CLASS[tag] || BLOCK_CLASS.p;
    el.parentNode.replaceChild(next, el);
    if (tag === 'ul' || tag === 'ol') {
      var li = document.createElement('li');
      li.innerHTML = '<br>';
      next.appendChild(li);
      caretInside(li);
    } else if (tag === 'pre') {
      var code = document.createElement('code');
      code.innerHTML = '<br>';
      next.appendChild(code);
      caretInside(code);
    } else {
      next.innerHTML = '<br>';
      caretInside(next);
    }
  }

  area.addEventListener('keydown', function (event) {
    if (event.key !== ' ' || event.metaKey || event.ctrlKey || event.altKey) return;
    var block = topBlock(document.getSelection().anchorNode);
    if (!block || block.tagName.toLowerCase() !== 'p') return;
    var text = (block.textContent || '').trim();
    for (var i = 0; i < SHORTCUTS.length; i += 1) {
      if (SHORTCUTS[i].test.test(text)) {
        event.preventDefault();
        replaceTag(block, SHORTCUTS[i].tag);
        lastRange = null;
        stats();
        return;
      }
    }
  });

  /* ---------- 保存 ---------- */
  var versionSeq = 15;
  var currentKey = 'v14';
  var savedHtml = '';

  function saveNow() {
    if (!save || save.dataset.busy === '1') return;
    var label = save.querySelector('span');
    if (!label) return;
    save.dataset.busy = '1';
    var origin = label.textContent;
    label.textContent = isZh() ? '保存中…' : 'Saving…';
    save.disabled = true;
    window.setTimeout(function () {
      save.dataset.busy = '0';
      save.disabled = false;
      label.textContent = isZh() ? '已保存' : 'Saved';
      recordVersion();
      if (state) state.innerHTML = '<i class="ph ph-cloud-check"></i>' + (isZh() ? '草稿已保存' : 'Draft saved');
      window.setTimeout(function () { label.textContent = origin; }, 1600);
    }, 620);
  }

  if (save) save.addEventListener('click', saveNow);

  document.addEventListener('keydown', function (event) {
    if ((event.metaKey || event.ctrlKey) && String(event.key).toLowerCase() === 's') {
      event.preventDefault();
      saveNow();
    }
  });

  /* ---------- 版本对比与恢复 ---------- */
  var VERSIONS = {
    v13: {
      label: 'v13 · Yesterday, 18:02',
      labelZh: 'v13 · 昨天 18:02',
      lines: [
        { tag: 'p', zh: "本季度增长来自三处：北美存量扩席、亚太新站点爬坡，以及交付周期整体压缩。数据截至 9 月 30 日。", en: "Three forces carried this quarter: seat expansion in North America, ramp-up of new APAC sites, and a shorter delivery cycle. All numbers are as of September 30." },
        { tag: 'h3', zh: "1 · 北美稳住基本盘", en: "1 · North America holds the base" },
        { tag: 'p', zh: "北美承载 62% 的活跃席位，扩席率 18%，续约率 94%。新签客户平均席位从 12 提升到 15，多来自制造业客户的产线数字化项目。", en: "North America carries 62% of active seats, with 18% expansion and 94% renewal. Average seats per new account moved from 12 to 15, mostly manufacturing clients digitizing their lines." },
        { tag: 'li', zh: "扩席客户 84 家，同比 +27%", en: "84 expanding accounts, +27% year over year" },
        { tag: 'li', zh: "平均交付 21 天，比上季度快 5 天", en: "21-day average delivery, five days faster than last quarter" },
        { tag: 'li', zh: "支持工单一次解决率 91%", en: "91% first-contact resolution on support tickets" },
        { tag: 'h3', zh: "2 · 亚太是增长引擎", en: "2 · APAC is the growth engine" }
      ]
    },
    v1: {
      label: 'v1 · Sep 12, 2026',
      labelZh: 'v1 · 2026-09-12',
      lines: [
        { tag: 'h3', zh: '未命名章节', en: 'Untitled section' },
        { tag: 'p', zh: '在这里写开篇段落。', en: 'Write the opening paragraph here.' }
      ]
    }
  };

  /* v14 = 页面初始正文：保存过一次之后它就变成可对比的历史版本 */
  VERSIONS.v14 = {
    label: 'v14 · Today, 09:41',
    labelZh: 'v14 · 今天 09:41',
    html: area.innerHTML,
    lines: domLines()
  };

  var diffPanel = document.querySelector('[data-gl-diff]');
  var diffLeft = document.querySelector('[data-gl-diff-left]');
  var diffRight = document.querySelector('[data-gl-diff-right]');
  var diffSummary = document.querySelector('[data-gl-diff-summary]');
  var diffVersion = null;

  function isZh() { return document.documentElement.lang === 'zh-CN'; }

  function pick(line) {
    if (line.raw !== undefined) return line.raw;
    return isZh() ? (line.zh || line.en || '') : (line.en || line.zh || '');
  }

  function esc(value) {
    return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function flat(node) {
    return (node.innerText || '').replace(/\s+/g, ' ').trim();
  }

  function domLines() {
    var rows = [];
    Array.prototype.forEach.call(area.children, function (el) {
      var tag = el.tagName.toLowerCase();
      if (tag === 'ul' || tag === 'ol') {
        Array.prototype.forEach.call(el.children, function (li) {
          var item = flat(li);
          if (item) rows.push({ tag: 'li', raw: item });
        });
        return;
      }
      if (tag === 'figure') {
        var cap = el.querySelector('figcaption');
        rows.push({ tag: 'p', raw: flat(cap || el) });
        return;
      }
      if (el.querySelector('table')) {
        rows.push({ tag: 'p', raw: flat(el.querySelector('table')) });
        return;
      }
      if (tag === 'hr') return;
      var text = flat(el);
      if (!text) return; // 空段落不进比对，避免留一条空的高亮行
      rows.push({ tag: tag === 'h2' ? 'h3' : tag, raw: text });
    });
    return rows;
  }

  function diffOps(a, b) {
    var n = a.length;
    var m = b.length;
    var i;
    var j;
    var dp = [];
    for (i = 0; i <= n; i += 1) {
      dp[i] = [];
      for (j = 0; j <= m; j += 1) dp[i][j] = 0;
    }
    for (i = n - 1; i >= 0; i -= 1) {
      for (j = m - 1; j >= 0; j -= 1) {
        dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
    var left = [];
    var right = [];
    var x = 0;
    var y = 0;
    while (x < n && y < m) {
      if (a[x] === b[y]) {
        left.push({ index: x, changed: false });
        right.push({ index: y, changed: false });
        x += 1;
        y += 1;
      } else if (dp[x + 1][y] >= dp[x][y + 1]) {
        left.push({ index: x, changed: true });
        x += 1;
      } else {
        right.push({ index: y, changed: true });
        y += 1;
      }
    }
    while (x < n) { left.push({ index: x, changed: true }); x += 1; }
    while (y < m) { right.push({ index: y, changed: true }); y += 1; }
    // 内容在对方版本里存在的一律不标差异，保证左右判定对称
    var inA = {};
    var inB = {};
    a.forEach(function (line) { inA[line] = true; });
    b.forEach(function (line) { inB[line] = true; });
    left.forEach(function (row) { if (inB[a[row.index]]) row.changed = false; });
    right.forEach(function (row) { if (inA[b[row.index]]) row.changed = false; });
    return { left: left, right: right };
  }

  function renderDiff(host, rows, highlight) {
    if (!host) return;
    host.innerHTML = rows.map(function (row) {
      var line = row.line;
      var cls = 'rounded-md px-3 py-2 text-sm leading-relaxed text-ink';
      if (line.tag === 'h2' || line.tag === 'h3') cls = 'rounded-md px-3 py-2 text-sm font-black leading-relaxed text-ink';
      if (line.tag === 'li') cls = 'rounded-md py-2 pr-3 pl-6 text-sm leading-relaxed text-ink';
      if (row.changed) cls += ' ' + highlight;
      return '<p class="' + cls + '">' + (line.tag === 'li' ? '· ' : '') + esc(pick(line)) + '</p>';
    }).join('');
  }

  /* ---------- 保存即产生版本 ---------- */
  function nextKey() { versionSeq += 1; return 'v' + versionSeq; }

  function ensureRevButton(row, key) {
    if (!row || row.nodeType !== 1 || row.hasAttribute('data-gl-revision-list')) return;
    if (row.querySelector('[data-gl-rev]')) return;
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'gl-action-soft px-3 py-1.5 text-xs';
    button.setAttribute('data-gl-rev', key);
    button.innerHTML = '<i class="ph ph-arrows-left-right"></i><span>' + esc(isZh() ? '对比' : 'Compare') + '</span>';
    row.appendChild(button);
    bindRev(button);
  }

  function recordVersion() {
    var html = area.innerHTML;
    if (html === savedHtml) return; // 内容没变就不堆版本
    savedHtml = html;
    var key = nextKey();
    var zh = isZh();
    VERSIONS[key] = {
      label: key + ' · Just now',
      labelZh: key + ' · 刚刚',
      lang: document.documentElement.lang,
      html: html,
      lines: domLines().map(function (line) { return { tag: line.tag, raw: line.raw }; })
    };
    var prevKey = currentKey;
    currentKey = key;
    var list = document.querySelector('[data-gl-revision-list]');
    if (!list) return;
    var oldChip = list.querySelector('[data-gl-current-chip]');
    if (oldChip) {
      var owner = oldChip.parentElement;
      oldChip.remove();
      ensureRevButton(owner.parentElement === list ? owner : owner.parentElement, prevKey);
    }
    var row = document.createElement('div');
    row.className = 'flex items-center justify-between gap-3 py-3';
    row.innerHTML = '<div class="min-w-0"><p class="text-sm font-bold text-ink">' + esc(zh ? '已保存正文' : 'Body saved') +
      '</p><p class="mt-1 text-xs text-muted">' + esc(zh ? key + ' · 刚刚' : key + ' · Just now') + '</p></div>' +
      '<div class="flex items-center gap-3"><span class="gl-chip bg-primary/10 text-primary" data-gl-current-chip><i class="ph ph-check"></i>' +
      esc(zh ? '当前' : 'Current') + '</span>' +
      '<button type="button" class="gl-action-soft px-3 py-1.5 text-xs" data-gl-rev="' + key + '"><i class="ph ph-arrows-left-right"></i><span>' +
      esc(zh ? '对比' : 'Compare') + '</span></button></div>';
    list.insertBefore(row, list.firstElementChild);
    bindRev(row.querySelector('[data-gl-rev]'));
  }

  function bindRev(button) {
    if (!button) return;
    button.addEventListener('click', function () { openDiff(button.getAttribute('data-gl-rev')); });
  }

  function openDiff(key) {
    var version = VERSIONS[key];
    if (!version || !diffPanel) return;
    diffVersion = key;
    var sameLang = !version.lang || version.lang === document.documentElement.lang;
    var current = domLines();
    var target = version.lines.map(function (line) {
      return { tag: line.tag, zh: line.zh, en: line.en, raw: line.raw };
    });
    var ops = diffOps(current.map(function (line) { return pick(line); }), target.map(function (line) { return pick(line); }));
    renderDiff(diffLeft, ops.left.map(function (row) { return { line: current[row.index], changed: row.changed && sameLang }; }), 'bg-orange/10');
    renderDiff(diffRight, ops.right.map(function (row) { return { line: target[row.index], changed: row.changed && sameLang }; }), 'bg-mint/10');
    var removed = ops.left.filter(function (row) { return row.changed; }).length;
    var added = ops.right.filter(function (row) { return row.changed; }).length;
    if (diffSummary) {
      diffSummary.textContent = sameLang
        ? '−' + removed + ' / +' + added
        : (isZh() ? '语言不同，已关闭差异标注' : 'Different languages · highlights off');
    }
    var leftTitle = document.querySelector('[data-gl-diff-left-title]');
    var rightTitle = document.querySelector('[data-gl-diff-right-title]');
    if (leftTitle) {
      leftTitle.textContent = key === currentKey
        ? (isZh() ? '未保存的改动' : 'Uncommitted edits')
        : currentKey + (isZh() ? ' · 当前' : ' · Current');
    }
    if (rightTitle) rightTitle.textContent = isZh() ? (version.labelZh || version.label) : version.label;
    diffPanel.setAttribute('data-active', 'true');
    if (diffLeft) diffLeft.parentElement.parentElement.scrollTop = 0;
  }

  function closeDiff() {
    if (diffPanel) diffPanel.removeAttribute('data-active');
  }

  function buildBody(lines) {
    var out = [];
    var open = false;
    lines.forEach(function (line) {
      var text = esc(pick(line));
      if (line.tag === 'li') {
        if (!open) { out.push('<ul class="list-disc space-y-2 pl-5 text-md leading-relaxed text-ink">'); open = true; }
        out.push('<li>' + text + '</li>');
        return;
      }
      if (open) { out.push('</ul>'); open = false; }
      out.push('<' + line.tag + ' class="' + (BLOCK_CLASS[line.tag] || BLOCK_CLASS.p) + '">' + text + '</' + line.tag + '>');
    });
    if (open) out.push('</ul>');
    return out.join('');
  }

  function applyVersion(key) {
    var version = VERSIONS[key];
    if (!version) return;
    if (version.html) area.innerHTML = version.html;
    else area.innerHTML = buildBody(version.lines);
    lastRange = null;
    savedHtml = '';
    stats();
    if (state) state.innerHTML = '<i class="ph ph-arrow-u-up-left"></i>' + esc(isZh() ? '已恢复到 ' + key : 'Restored from ' + key);
    var madeKey = nextKey();
    var prevKey = currentKey;
    currentKey = madeKey;
    var list = document.querySelector('[data-gl-revision-list]');
    if (list) {
      var oldChip = list.querySelector('[data-gl-current-chip]');
      if (oldChip) {
        var owner = oldChip.parentElement;
        oldChip.remove();
        ensureRevButton(owner.parentElement === list ? owner : owner.parentElement, prevKey);
      }
      var row = document.createElement('div');
      row.className = 'flex items-center justify-between gap-3 py-3';
      row.innerHTML = '<div class="min-w-0"><p class="text-sm font-bold text-ink">' + esc(isZh() ? '从 ' + key + ' 恢复了正文' : 'Restored body from ' + key) +
        '</p><p class="mt-1 text-xs text-muted">' + esc(isZh() ? madeKey + ' · 刚刚' : madeKey + ' · Just now') + '</p></div>' +
        '<span class="gl-chip bg-primary/10 text-primary" data-gl-current-chip><i class="ph ph-check"></i>' + esc(isZh() ? '当前' : 'Current') + '</span>';
      list.insertBefore(row, list.firstElementChild);
    }
    closeDiff();
  }

  document.querySelectorAll('[data-gl-rev]').forEach(bindRev);

  if (diffPanel) {
    diffPanel.addEventListener('click', function (event) {
      if (event.target === diffPanel) closeDiff();
      if (event.target.closest('[data-gl-diff-close]')) closeDiff();
      if (event.target.closest('[data-gl-diff-apply]') && diffVersion) applyVersion(diffVersion);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && diffPanel.hasAttribute('data-active')) closeDiff();
    });
  }

  area.addEventListener('input', stats);
  stats();
})();
