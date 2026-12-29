'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const project = path.resolve(__dirname, '..');
const root = path.resolve(project, '../..');
const read = relative => fs.readFileSync(path.join(project, relative), 'utf8');
const html = read('index.html');
const scene = read('js/earth-scene.js');
const readme = read('README.md');
const skill = fs.readFileSync(path.join(root, 'skills/jquanui/SKILL.md'), 'utf8');

assert.match(html, /https:\/\/unpkg\.com\/jquanui@4\.75\.0\/dist\/core\/JquanUI@Core\.min\.js/);
assert.match(html, /window\.JquanUI\|\|document\.write\('<script src="\.\.\/\.\.\/dist\/core\/JquanUI@Core\.min\.js">/);
assert.match(html, /<main\b[^>]*aria-label=/);
assert.match(html, /class="[^"]*fixed inset-0 h-screen w-screen/);
assert.match(html, /<h1 class="sr-only">/);
assert.doesNotMatch(html, /<style\b|\sstyle=/i);
assert.doesNotMatch(html, /<(?:p|nav|a)\b/i, 'the experience has no promotional copy or navigation');
assert.doesNotMatch(html, /earth-zoom|data-zoom-change/);
assert.match(html, /type="module" src="\.\/js\/earth-scene\.js"/);

assert.match(scene, /vendor\/three\/package\/build\/three\.module\.min\.js/);
assert.match(scene, /earth_lights_2048\.png/);
assert.match(scene, /earth_clouds_1024\.png/);
assert.match(scene, /smoothstep\(-0\.11, 0\.15, sun\)/);
assert.match(scene, /vec3\(luminance \* 0\.62\)/);
assert.match(scene, /cityGlow/);
assert.match(scene, /function makeStars/);
assert.doesNotMatch(scene, /makeSatelliteField|const satellites = \[/);
assert.match(scene, /canvas\.getContext\('webgl2'/);
assert.match(scene, /webglcontextlost/);
assert.doesNotMatch(scene, /forceContextLoss\(\)/);
assert.match(scene, /camera\.position\.z = baseCameraDistance \/ zoomFactor/);
assert.match(scene, /function setZoom/);
assert.match(scene, /addEventListener\('wheel', wheelZoom/);
assert.match(scene, /event\.clientY - dragOriginY/);
assert.match(scene, /makeNearEarthStarHalo\(THREE, 16896, 1187\)/);
assert.match(scene, /nearEarthStarHalo\.name = 'near-earth-star-halo'/);
assert.match(scene, /earthRoot\.add\(nearEarthStarHalo\)/);
assert.match(scene, /dataset\.starHaloFollowsGlobe = String\(nearEarthStarHalo\.parent === earthRoot\)/);
assert.match(scene, /attribute vec3 aMotion/);
assert.match(scene, /attribute vec3 aFlow/);
assert.doesNotMatch(scene, /vTwinkle|sin\(uTime \* 0\.72/);
assert.doesNotMatch(scene, /uOcclusionRadius|vVisibility/);
assert.match(scene, /enableFallbackInteraction\(\)/);
assert.match(scene, /const stars = makeStars\(THREE, 9200, 90210\)/);
assert.match(scene, /const dustBand = makeStars\(THREE, 5600, 1947, true\)/);
assert.match(scene, /new THREE\.CylinderGeometry\(radius, radius, direction\.length\(\), segments\)/);
assert.match(scene, /vec3 nightSurface = vec3\(luminance \* 0\.62\)/);
assert.match(scene, /dataset\.satellites = '0'/);
assert.match(scene, /prefers-reduced-motion: reduce/);
assert.match(scene, /pagehide/);
assert.match(scene, /setPixelRatio\(Math\.min\(window\.devicePixelRatio \|\| 1, 1\.5\)\)/);
assert.match(scene, /function drawFallback/);
assert.match(scene, /recordPixelProbe/);

for (const asset of [
  'vendor/three/package/build/three.module.min.js',
  'vendor/three/package/build/three.core.min.js',
  'vendor/three/package/LICENSE',
  'vendor/textures/earth_atmos_2048.jpg',
  'vendor/textures/earth_lights_2048.png',
  'vendor/textures/earth_clouds_1024.png'
]) assert(fs.statSync(path.join(project, asset)).size > 100, `${asset} is missing or unexpectedly small`);

assert.match(readme, /bundled locally/);
assert.match(readme, /Three\.js `0\.180\.0`/);
assert.match(readme, /satellites and orbital tracks are removed/);
assert.match(readme, /Drag in any direction to rotate the globe; use the mouse wheel or trackpad to zoom/);
assert.match(skill, /### Watched Earth 3D 场景/);
assert.match(skill, /projects\/watched-earth\/README\.md/);

for (const relative of ['js/earth-scene.js', 'scripts/check-watched-earth.cjs', 'scripts/verify-browser.cjs']) {
  const result = spawnSync(process.execPath, ['--check', path.join(project, relative)], { encoding: 'utf8' });
  assert.equal(result.status, 0, `${relative} syntax check failed: ${result.stderr || result.stdout}`);
}

console.log('watched-earth structure verification passed');
