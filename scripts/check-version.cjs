#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const json = file => JSON.parse(read(file));
function assert(condition, message) { if (!condition) throw new Error(message); }

try {
  const pkg = json('package.json'), version = pkg.version;
  assert(typeof version === 'string' && /^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/.test(version), `Invalid package version: ${version}`);
  const equal = (actual, field) => assert(actual === version,
    `${field}: expected package.json ${version}, received ${JSON.stringify(actual)}`);
  const lock = json('package-lock.json');
  equal(lock.version, 'lock.version');
  equal(lock.packages[''].version, 'lock.packages.root');
  equal(read('CHANGELOG.md').match(/^## v?(\d+\.\d+\.\d+(?:[-+][\w.-]+)?)(?=\s|$)/m)?.[1], 'latest changelog version');
  if (process.env.GITHUB_REF_TYPE === 'tag' && /^v\d/.test(process.env.GITHUB_REF_NAME || '')) {
    equal(process.env.GITHUB_REF_NAME.slice(1), 'release tag');
  }
  equal(read('js/docs-shell.js').match(/const VERSION = '([^']+)'/)?.[1], 'docs shell');
  assert(read('js/app.js').includes("ASSET_VERSION = '" + version + "'") ||
    read('js/app.js').includes("ASSET_VERSION = '" + version + "-"), 'docs cache differs from package.json');
  equal(read('skills/jquanui/SKILL.md').match(/^JquanUI: (\S+)/m)?.[1], 'project skill');
  const capture = (source, pattern, field) => {
    const matches = Array.from(source.matchAll(new RegExp(pattern.source, 'g')));
    assert(matches.length === 1, `${field}: expected one version marker, received ${matches.length}`);
    equal(matches[0][1], field);
  };
  const engine = /const\s+ENGINE_VERSION\s*=\s*['"]([^'"]+)['"]/;
  const core = read('dist/core/JquanUI@Core.js');
  capture(core, engine, 'Core ENGINE_VERSION');
  capture(read('dist/full/JquanUI@full.js'), engine, 'Full ENGINE_VERSION');
  // The locked Core build mangles ENGINE_VERSION to the first IIFE constant.
  for (const file of ['dist/core/JquanUI@Core.min.js','dist/full/JquanUI@full.min.js']) {
    capture(read(file), /^\s*!\s*function\s*\([^)]*\)\s*\{\s*const\s+[$\w]+\s*=\s*['"]([^'"]+)['"]/, file);
  }
  capture(read('js/JquanUI@core.min.js'), /^\s*!\s*function\s*\([^)]*\)\s*\{\s*const\s+[$\w]+\s*=\s*['"]([^'"]+)['"]/, 'minified Core version');
  assert(/const\s+ENGINE_LABEL\s*=\s*'Enterprise Plugin Lifecycle'/.test(core), 'Missing descriptive engine label');
  assert(/engineVersion:\s*ENGINE_VERSION/.test(core), 'Missing pure engineVersion');
  assert(/versionLabel:\s*ENGINE_LABEL/.test(core), 'Missing versionLabel');
  capture(read('dist/cli/jquan-migrate.cjs'), /const\s+VERSION\s*=\s*['"]([^'"]+)['"]/, 'migrate VERSION');
  const manifest = json('dist/manifest.json');
  equal(manifest.version, 'manifest.version');
  assert(manifest.name === pkg.name, 'manifest.name differs from package.json');
  const summary = read('dist/release-summary.md');
  const packages = Array.from(summary.matchAll(/^- Package: `([^`]+)`\s*$/gm));
  assert(packages.length === 1 && packages[0][1] === `${pkg.name}@${version}`, 'release-summary Package differs from package.json');
  capture(read('content/intro.js'), /<span\b[^>]*\bdata-jquan-runtime-version\b[^>]*>JquanUI Runtime Engine v([^<\s]+) Active<\/span>/, 'intro runtime label');
  capture(read('README.md'), /\| `JquanUI\.engineVersion` \| string \/ `([^`]+)` \|/, 'README engineVersion');
  for (const page of ['index.html', 'components.html', 'admin-blocks.html', 'ex.html']) {
    capture(read(page), /<script\b[^>]*\bsrc=["'][^"']*dist\/core\/JquanUI@Core\.js\?v=([^"']+)["'][^>]*\bdata-jquan-core-src\b/, `${page} Core URL`);
  }
  assert(read('CHANGELOG.md').includes(`## ${version} - `), `CHANGELOG.md missing section for ${version}`);
  // Historical runtime exports have their own version; never compare them to current Core.
  const archive = './dist/core/JquanUI@Core v4.5.js';
  assert(pkg.exports?.['./core-archive-v4.5']?.browser === archive, 'Missing formal v4.5 archive export');
  assert(fs.existsSync(path.join(root, archive)), 'Missing formal v4.5 runtime archive');
  console.log(`[JquanUI] version check ok (${version}; runtime/manifest/summary/docs aligned; archive independent)`);
} catch (error) {
  console.error(`[JquanUI] version check failed: ${error.message}`);
  process.exitCode = 2;
}
