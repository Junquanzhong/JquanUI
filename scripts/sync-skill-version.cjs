'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

function syncSkill(root, write = false) {
  const dir = path.join(root, 'skills/jquanui');
  const copies = fs.readdirSync(dir).filter(name => /^skill.*\.md$/i.test(name));
  assert.deepEqual(copies, ['SKILL.md'], 'Keep one active SKILL.md in skills/jquanui');
  const file = path.join(dir, 'SKILL.md');
  const content = fs.readFileSync(file, 'utf8');
  const { version } = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert(typeof version === 'string' && /^\d+\.\d+\.\d+(?:[-+][\w.+-]+)?$/.test(version), 'Invalid package version');
  const newline = content.includes('\r\n') ? '\r\n' : '\n';
  const lines = content.split(newline);
  const begin = '<!-- jquanui-version:start -->';
  const end = '<!-- jquanui-version:end -->';
  const from = lines.indexOf(begin);
  const to = lines.indexOf(end);
  assert(from >= 0 && to > from && from === lines.lastIndexOf(begin) && to === lines.lastIndexOf(end), 'Expected one generated version block in SKILL.md');
  lines.splice(from + 1, to - from - 1, 'JquanUI: ' + version);
  const next = lines.join(newline);
  if (write && next !== content) fs.writeFileSync(file, next);
  else assert.equal(content, next, 'Skill version is stale. Run npm run build:skill');
  return version;
}
module.exports = syncSkill;

if (require.main === module) {
  try {
    const args = process.argv.slice(2);
    assert(args.length === 0 || (args.length === 1 && args[0] === '--write'), 'Usage: node scripts/sync-skill-version.cjs [--write]');
    const version = syncSkill(path.resolve(__dirname, '..'), args.length === 1);
    console.log('[JquanUI] skill version ok (' + version + ')');
  } catch (error) {
    console.error('[JquanUI] ' + error.message);
    process.exitCode = 2;
  }
}
