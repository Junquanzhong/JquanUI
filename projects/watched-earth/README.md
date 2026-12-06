# Watched Earth

A single-screen Earth scene built with the repository's JquanUI Core and Three.js. The Earth is the only visual; satellites and orbital tracks are removed. A dense galactic starfield, a thin atmospheric limb, and a grayscale night hemisphere with city lights frame the planet.

## Run

Serve the repository root over HTTP, then open `/projects/watched-earth/`. From the repository root:

```powershell
npx live-server --port=8877 --host=127.0.0.1
```

Three.js `0.180.0` and its Earth textures are bundled locally, so the scene does not need a third-party CDN at runtime. JquanUI Core is loaded from the local repository at `dist/core/JquanUI@Core.js`. If WebGL2 is blocked or its context is lost, the scene switches to a lightweight 2D fallback without asking Three.js to create a second context.

## Scene and interaction

- JquanUI Core owns page sizing and overflow through atomic classes. Three.js owns the WebGL scene; there are no new JquanUI APIs, components, or page CSS files.
- The Three.js minified module, its required core module, and license live under `vendor/three/package/`; the three map textures live under `vendor/textures/`. They are unmodified third-party assets.
- Earth day/night is shaded against a fixed directional sun. The night hemisphere is neutral grayscale with warm city lights; clouds and the thin atmospheric limb use separate translucent layers.
- Stars and the diagonal galactic dust lane are generated locally. A spherical shell of thousands of small points wraps around the Earth and follows its rotation; Three.js depth testing lets near-side points sit over the planet while the far side is naturally occluded, leaving a dense halo at the silhouette from every rotation angle. The distant starfield remains fixed. Stars keep steady brightness: most drift a few pixels locally and a small share follow slow directional paths.
- Drag in any direction to rotate the globe; use the mouse wheel or trackpad to zoom. The Canvas fallback supports the same gestures. `prefers-reduced-motion` freezes autonomous motion.
- The renderer caps device pixel ratio at 1.5, suspends while the page is hidden, and releases listeners, animation frames, and GPU resources on `pagehide` without forcibly losing its context.
- The canvas is the direct-manipulation surface; there are no on-screen controls or visible copy.

## Verification

From the repository root:

```powershell
node projects/watched-earth/scripts/check-watched-earth.cjs
node dist/cli/jquan-extract.cjs --doctor --input .\projects\watched-earth --config .\projects\watched-earth\jquan.config.cjs --json
node projects/watched-earth/scripts/verify-browser.cjs
npm run check:docs
```

The browser check uses installed Edge or Chrome (set `JQUAN_BROWSER` to override), tests 1280px and 390px viewports, verifies both-axis drag and wheel zoom plus WebGL-loss/blocked-context fallbacks, and saves screenshots in `projects/watched-earth/verification/`.
