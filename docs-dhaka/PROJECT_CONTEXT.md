# PROJECT CONTEXT - Dhaka city transformation
Game: bame-plastic-web (plain JS, Three.js r128, Android WebView). Do not upgrade Three.js.
Owner: Shahriar (does not code). He allows pushing to this one repo when work is tested and ready.
Accounts: 1, 2, 3 (equal). Work on `feature/dhaka-account-N`. Merge to `main` only when tested. Fetch/rebase first. Bump `C` in `sw.js` and add new files to `F` on every push that changes game files.
Docs live in `docs-dhaka/`. Read all of them before you start. Update them in the same commit as your work.

## How the map works (found in audit, game1.js, commit 31e21e3)
- Roads: OpenStreetMap data (`D.r` main, `D.x` extra) in local metres. Not models.
- Buildings: footprints `D.b`, built into chunks around the player (~line 411+, 1610+). `CARVE` trims walls to the footpath. Infill fills empty plots (~1209, ~1647).
- Metro: real route `D.m`, snapped by `snapMetro` (~454), pillars `PIL`, collision in `hit(x,z)` (~526). Roads under it are widened to >=22 m (~355).
- Protected landmark sites: `window.BPEXC` rectangles (line 12), x0,x1,z0,z1. Landmark models are drawn in `landmarks.js` (Sangsad anchor (-2420,-3340); Baitul Mukarram anchor (225,332)):
  - [-2745,-2230,-3590,-3095] = Sangsad (confirmed by anchor)
  - [150,300,275,378] = Baitul Mukarram (confirmed by anchor)
  - [180,440,372,580] = Bangabandhu National Stadium (by position and comment, anchor not read)
  - [-4170,-3855,-8600,-8340] = Sher-e-Bangla Stadium (by position and comment, anchor not read)
Old data inside is cleared there. Do not place anything inside these.
- Manik Mia Avenue piece under the metro: from about (-2792,-3748) to (-2383,-2935).

## Rules
- Never remove/move/break: Baitul Mukarram, National Stadium, Sher-e-Bangla Stadium, Sangsad, metro line and stations.
- Do not claim anything works unless tested. Say what was NOT tested (Android, phone fps, live site).
- New in-game text in Bengali. Credit every model in README (author, link, licence).
- Keep the old generator as a fallback switch until the new look is tested.

## Mosques (added 2026-12-07, branch feature/mosques)
- `mosques.js` places mosques at runtime. Each plot is reserved in `OCC` (no procedural buildings) and colliders go in `XBB`.
- Hatirjheel park (centre 300,-3200, radius ~205 m) is reserved in `BPEXC` and `OCC`. Do not build there.
- Positions and rules: `MOSQUE_PLACEMENT_REPORT.md`. Console: `BPMOS.list()`.
