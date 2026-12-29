#!/usr/bin/env node
/**
 * Guanlan Console i18n gate.
 *
 * 页面文案走 scripts/guanlan-preferences.js 里的 textMap（英文 key + 中文 key 两种写法，
 * 值为 { 'zh-CN', 'en-US' }）。这个脚本静态扫描 pages/*.html，检查两件事：
 *   1) 中文态：正文/属性里的英文串是否有对应词典（否则界面会残留英文）；
 *   2) 英文态：中文串是否有对应词典（否则切到英文会残留中文）。
 * 人名、地名、编号、日期、文件名这类数据不算缺口，由 allowlist 与模式排除。
 *
 * 用法：node scripts/check-guanlan-i18n.cjs [--json]
 * 退出码：0 = 通过；1 = 存在未翻译的界面文案。
 */
const fs = require('node:fs');
const path = require('node:path');

const projectRoot = path.resolve(__dirname, '..');
const pagesDir = path.join(projectRoot, 'pages');
const prefsFile = path.join(projectRoot, 'scripts', 'guanlan-preferences.js');

const ALLOW = new Set([
  'Mina', 'Mina Chen', 'Alex Wu', 'Sam Rivera', 'Admin', 'and',
  'Guanlan Console', 'Guanlan Operations', 'guanlan-content.csv · 248 rows · Today, 08:20',
  'United States', 'China', 'India', 'France', 'Spain',
  'Toronto', 'Memphis', 'Manaus', 'Sao Paulo', 'Shanghai · Active now', 'Shanghai · 2 hours ago',
  'Windows · Edge', 'iPhone · Safari', 'CSV', 'JSON', 'TXT', '6.8 GB / 10 GB',
  'Legacy product notes', 'guanlan-prod', 'Visa ···· 4242', 'Jia Liu', 'Shanghai', 'Singapore', 'macOS', 'Chrome', 'Okta', 'growth', 'logistics', 'packaging',
  '简体中文', '日本語', '观澜台', '观澜台 Guanlan Console',
  // 客户与询盘数据：真实业务数据不翻译
  'Mika Tanaka', 'Daniel Okafor', 'Elena Rossi', 'Priya Nair',
  'Northwind Trading', 'Lagos Freight', 'Kochi Systems', 'Studio Rossi',
  'Japan', 'Nigeria', 'Italy', 'India', '#sales-asia',
  'Need a quote for 40 seats in Q1, plus onboarding.',
  'Warranty claim for the 2.4.0 rollout, two units affected.',
  'Can we get the API docs in Italian?',
  'Interested in the partner program, please send terms.',
  'Hello, we plan to roll out your platform to 40 seats in Q1. Could you send pricing plus onboarding scope? We are also interested in the APAC data region.',
  '40 seats in Q1, APAC region',
  // 模板名、路径与文件名：结构数据不翻译
  'list-report', 'list-product', 'list-news',
  'templates/', 'partials/', 'templates/list.html',
  'hero', 'editing', 'Guanlan ML v2',
]);

// 数据型文案：编号、日期、计数、URL、邮箱、版本号、内容标题
const DATA_PATTERNS = [
  /^[\w.+-]+@[\w.-]+$/,                  // 邮箱
  /^https?:\/\//,                        // URL
  /^[\w-]+-\d{3,}$/,                     // CNT-2038 / PRD-1082
  /^v?\d+(\.\d+)+$/,                     // v2.4.0
  /^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{1,2}(,\s*\d{4})?$/, // Sep 15, 2026
  /^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{1,2},\s*\d{1,2}:\d{2}$/, // Sep 16, 14:18
  /^\d{1,2}\s*(min|minutes?|hours?|days?)\s+ago$/,
  /^(Today|Yesterday)(,\s*\d{1,2}:\d{2})?$/,
  /^\d+\s+(sections?|items?|records?|rows?|days?|fields?|articles?|submissions?|sub)$/,
  /^of\s+\d+\s+(items?|inquiries?|results?)$/,
  /^v\d+$/,
  /^\d+\s+min\s+read$/,
  /^avg\s+\d+\s+min\s+first\s+reply$/,
  /^\d+(\.\d+)?\s*[A-Z]{2}\s*\/\s*\d+(\.\d+)?\s*[A-Z]{2}$/,
  /^[\d.,%+\s]+$/,
  /^[\d.,]+\s*[KMB]$/,                   // 53.43M
  /^([A-Z][\w&'’-]*\s+){2,}[A-Z][\w&'’-]*$/, // The New Operating Model 这类内容标题/专有名词
  /^\d+(\.\d+)?\s*(KB|MB|GB|TB|ms)$/,      // 128 MB / 4.2 GB / 42 ms
  /^p95\s+\d+\s*ms$/,                    // p95 164 ms
  /^(ms|s|k)$/,                          // 单位
  /^\d{1,2}:\d{2}$/,                     // 09:12
  /^gl_(live|test)_[•*a-z0-9]+$/,        // 掩码密钥
  /^[a-z]+(\.[a-z]+)+$/,                // content.published 事件名
  /^\/[\w/.-]+$/,                       // /hooks/crm
  /^[A-Z]{2}$/,                          // 头像首字母
  /^[\d,]+\s+of\s+[\d,]+$/,             // 128,430 of 200,000
  /^[\d.]+\s+of\s+[\d.]+\s*(KB|MB|GB)$/, // 6.8 of 10 GB
  /^[a-z0-9-]+(\.[a-z0-9-]+)+$/,         // guanlan.okta.com
  /^[\d.,]+\s*\/\s*[\d.,]+(\s*[A-Z]{2})?$/,  // 128,430 / 200,000
  /^\/\s*[\d.,]+(\s*[A-Z]{2})?$/,        // / 12
];

const isData = (text) => ALLOW.has(text) || DATA_PATTERNS.some((re) => re.test(text));
const isCovered = (text, known) => known.has(text) || isData(text);

function readDictionary() {
  const source = fs.readFileSync(prefsFile, 'utf8');
  const known = new Set();
  const entry = /(['"])((?:\\.|(?!\1)[^\\])+)\1:\s*\{\s*(['"]?)zh-CN\3?\s*:\s*'((?:\\.|[^'\\])*)'\s*,\s*(['"]?)en-US\5?\s*:\s*'((?:\\.|[^'\\])*)'/g;
  for (const match of source.matchAll(entry)) {
    known.add(match[2].trim());
    known.add(match[4].trim());
    known.add(match[6].trim());
  }

  // phrasePairs 里成对的中英文短语同样参与替换，需要算作已覆盖。
  const phraseBlock = source.match(/var phrasePairs = \[([\s\S]*?)\n\s*\];/);
  if (phraseBlock) {
    for (const pair of phraseBlock[1].matchAll(/'([^']*)'\s*,\s*'([^']*)'/g)) {
      known.add(pair[1].trim());
      known.add(pair[2].trim());
    }
  }
  return known;
}

function collectGaps() {
  const known = readDictionary();
  const pages = fs.readdirSync(pagesDir).filter((name) => name.endsWith('.html')).sort();
  const zhGaps = new Map();
  const enGaps = new Map();

  const record = (bag, text, page) => {
    const entry = bag.get(text) || { pages: new Set() };
    entry.pages.add(page);
    bag.set(text, entry);
  };

  for (const page of pages) {
    const html = fs
      .readFileSync(path.join(pagesDir, page), 'utf8')
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<pre[\s\S]*?<\/pre>/gi, ' ')
      .replace(/<code[\s\S]*?<\/code>/gi, ' ')
      .replace(/<!--[\s\S]*?-->/g, ' ');

    const candidates = [];
    for (const match of html.matchAll(/>([^<>]+)</g)) candidates.push(match[1]);
    for (const match of html.matchAll(/\b(?:placeholder|title|aria-label|alt)="([^"]*)"/g)) candidates.push(match[1]);

    for (const raw of candidates) {
      const text = raw.replace(/\s+/g, ' ').trim();
      if (text.length < 2) continue;
      // " · " 连接的组合文案逐段校验：每段要么在词典里，要么是数据。
      const segments = text.split('·').map((part) => part.trim()).filter(Boolean);
      if (known.has(text) || isData(text) || segments.every((part) => isCovered(part, known))) continue;
      const hasLatin = /[A-Za-z]{2,}/.test(text);
      const hasCJK = /[\u4e00-\u9fa5]/.test(text);
      if (hasLatin && !hasCJK) record(zhGaps, text, page);
      if (hasCJK) record(enGaps, text, page);
    }
  }
  return { pages: pages.length, zhGaps, enGaps };
}

const { pages, zhGaps, enGaps } = collectGaps();
const total = zhGaps.size + enGaps.size;

if (process.argv.includes('--json')) {
  console.log(JSON.stringify({
    ok: total === 0,
    pageCount: pages,
    zhGaps: [...zhGaps].map(([text, info]) => ({ text, pages: [...info.pages] })),
    enGaps: [...enGaps].map(([text, info]) => ({ text, pages: [...info.pages] })),
  }, null, 2));
} else {
  console.log(`guanlan i18n: ${pages} pages, ${total === 0 ? 'all copy localized' : `${total} untranslated`}`);
  for (const [label, bag] of [['中文态残留英文', zhGaps], ['英文态残留中文', enGaps]]) {
    if (!bag.size) continue;
    console.log(`\n${label}:`);
    for (const [text, info] of bag) console.log(`  - ${text}  [${[...info.pages].join(', ')}]`);
  }
}

process.exit(total === 0 ? 0 : 1);
