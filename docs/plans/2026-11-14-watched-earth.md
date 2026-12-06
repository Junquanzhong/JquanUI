# Watched Earth Scene Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a text-free, responsive 3D Earth scene with a starfield, day/night terminator, direct-manipulation controls, and a dense near-Earth point shell using JquanUI Core for page styling.

**Architecture:** A standalone static page loads the repository's current JquanUI Core and a locally vendored, version-pinned Three.js ES module. A scene module owns WebGL rendering, Earth/cloud/atmosphere materials, generated stars, a depth-tested near-Earth point shell, pointer drag, wheel zoom, reduced-motion behavior, and cleanup. Three.js example planet textures are vendored locally; no package dependency or Core API is added.

**Tech Stack:** HTML, JquanUI Core 4.72.0, Three.js 0.180.0, native WebGL2, Node.js checks, Chromium DevTools Protocol.

---

### Task 1: Build the standalone globe scene

**Files:**
- Create: `projects/watched-earth/index.html`
- Create: `projects/watched-earth/js/earth-scene.js`
- Create: `projects/watched-earth/README.md`
- Create: `projects/watched-earth/jquan.config.cjs`

**Steps:**
1. Create an edge-to-edge semantic page loading `../../dist/core/JquanUI@Core.js`; use JquanUI utilities for stage sizing, overflow, and backdrop only.
2. Import the locally vendored pinned Three.js module and use the locally vendored official planet textures for Earth, night lights, and clouds; render day/night in a shader with a smooth terminator and restrained grayscale night surface.
3. Add a thin atmospheric rim, sparse deep-space star layers, and a dense spherical shell of near-Earth points visible over the near side and occluded by the globe on the far side; leave visible UI text, satellite models, and orbital lines out.
4. Add responsive renderer sizing, bounded device pixel ratio, pointer drag, gentle orbital motion, reduced-motion support, texture/WebGL failure handling, and listener/RAF cleanup on pagehide.
5. Document serving, local assets, scene behavior, interaction, and limitations.

### Task 2: Add regression coverage and keep the project skill current

**Files:**
- Create: `projects/watched-earth/scripts/check-watched-earth.cjs`
- Create: `projects/watched-earth/scripts/verify-browser.cjs`
- Modify: `skills/jquanui/SKILL.md`
- Modify: `projects/watched-earth/GATES.md`

**Steps:**
1. Add a structural/syntax check for the page, scene, README, current Core include, no visible-copy surface, star-ring/day-night implementation, and project skill reference.
2. Add a Chromium DevTools Protocol check at 1280px and 390px: wait for Three.js and textures, assert non-empty WebGL canvas pixels, assert no page exceptions or horizontal overflow, and save screenshots under the project's `verification/` directory.
3. Add a short JquanUI skill entry documenting the demo's folder, stack, rendering boundary, CDN dependencies, and regression commands.
4. Run structural, JquanUI doctor, browser, and `npm run check:docs` checks; record only observed results in `GATES.md`.

**Verification commands:**
- `node projects/watched-earth/scripts/check-watched-earth.cjs`
- `node dist/cli/jquan-extract.cjs --doctor --input .\projects\watched-earth --config .\projects\watched-earth\jquan.config.cjs --json`
- `node projects/watched-earth/scripts/verify-browser.cjs`
- `npm run check:docs`
