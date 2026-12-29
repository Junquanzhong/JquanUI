# Gates: Watched Earth scene

OWNS: projects/watched-earth/**, skills/jquanui/SKILL.md, docs/plans/2026-11-14-watched-earth.md

Scope: deliver a JquanUI Core Earth scene with no satellite models or orbit lines, direct-manipulation drag and wheel zoom, a dense depth-tested 3D star-point shell, graceful WebGL fallback, synced documentation, and desktop/mobile browser verification.

- [x] G1: page, scene, documentation, and skill references are structurally complete
  CHECK: node projects/watched-earth/scripts/check-watched-earth.cjs
  EXPECT: watched-earth structure verification passed
  EVIDENCE: Passed on 2026-11-14; satellite renderer calls are removed, JquanUI zoom controls are added, docs and skill are synced, and context-loss handling is in place.

- [x] G2: all static JquanUI utility classes resolve cleanly
  CHECK: node dist/cli/jquan-extract.cjs --doctor --input .\projects\watched-earth --config .\projects\watched-earth\jquan.config.cjs --json
  EXPECT: "ok": true
  EVIDENCE: Passed on 2026-11-14; 32 classes, 0 warnings, 0 unresolved classes, 0 failed rules, and 0 conflicts.

- [x] G3: desktop/mobile WebGL scene, two-axis drag, wheel zoom, and context-loss fallback work without runtime errors
  CHECK: node projects/watched-earth/scripts/verify-browser.cjs
  EXPECT: watched-earth browser verification passed
  EVIDENCE: Passed on 2026-11-14 in Edge at 1280x900 and 390x844; verified 16,896 point particles on a 3D shell parented to the globe rotation group, near-side points over the globe and far-side depth occlusion, constant brightness with local/directional motion, two-axis drag, wheel zoom, WebGL fallbacks, no visible copy, no overflow, and no console errors.

- [x] G4: root developer documentation coverage remains valid
  CHECK: npm run check:docs
  EXPECT: documentation check ok
  EVIDENCE: Passed on 2026-11-14; 14 public APIs covered.
