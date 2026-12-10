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

## Account 2 handover (9 Dec 2026)
**What exists on `feature/dhaka-account-2`** (all pushed, not merged to main, game1.js untouched by account 2):
- `bldglb.js`: loader + placement. Reads the game's roads (`D.x`), places 25 GLB designs along them in 5 zones (Dhanmondi, Mohammadpur, Mirpur, Banani, Gulshan). Zones, per-zone caps and weights are in the `ZONES` table at the top; designs (size, height, scale range, far-box colour) in `M`. Off: `?glb=0`. Global `BPGLB2`.
- `dhaka-roads-a2.js`: 175 generated street polylines for those zones, appended to `BPROADS` before game1.js reads it. Off: `?noroads=1`. Regenerate with `tools/genstreets_a2.py` (edit `ZONES`).
- `models/dhaka-*-v1.glb`: 24 designs + the villa estate (about 21 MB for mine, ~24 MB all Dhaka). Credits in README. Pipeline in `tools/`: optimise-building (SG=1 for spec-gloss, DROPY to remove ground slabs) -> join-prims -> simplify-direct; `tools/facade-bake/` for models that cannot be simplified (P-44K).
**How to add a design:** run the pipeline, render it once, add a line to `M`, add its file to `sw.js`, add it to a zone's `cap`, credit it in README.
**How to add a zone:** add a row to `ZONES` in both `bldglb.js` and `genstreets_a2.py`, re-run the generator, keep it away from account 1's zones (A-D, west of metro) and from the metro and landmark rectangles (the loader checks both).
**Open / unknown:** (1) no frame-rate test on Android and no in-game run of the final build (sandbox browser crashed; checked offline instead). (2) Banani and Gulshan north of z -4450 are generated streets, not real data. (3) Two loaders exist (account 1's `dhaka-bldg.js` plots, account 2's `bldglb.js` hero buildings); the proposed split is in DHAKA_PLACEMENT_REPORT.md. (4) The generated streets are a grid, not real plans.
**Gotchas learned:** pkill -f with a word that is in your own command kills your shell; the sandbox container can crash and lose uncommitted work, so commit and push early; models made of hundreds of tiny primitives must be joined by material before simplifying or the simplifier deletes small parts such as window panes.
