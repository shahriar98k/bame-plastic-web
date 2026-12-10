# CHANGELOG
- 2026-12-07 account 1: added docs-dhaka/ (context, task register, asset register, master plan draft, placement report). No game code changed.
- 2026-12-07 account 1: confirmed landmark rectangles (Sangsad, Baitul Mukarram by anchor); credit for supplied models = Shahriar Kamal.
- 2026-12-07 mosques (branch feature/mosques, NOT pushed): new `mosques.js` (+ script tag in index.html, sw.js bp-v95), 16 GLB files in models/. 36 Dhaka mosques + Hatirjheel Islamic Center park + 5 Kaptai mosques + Kaptai Jetighat mosque replaced. `game1.js` not changed. See MOSQUE_PLACEMENT_REPORT.md.
- 2026-12-08 mosques: Dhaka mosques moved onto main roads (12 m+) and increased to 176 (+ Hatirjheel Islamic Center). Only `mosques.js` data changed. See MOSQUE_PLACEMENT_REPORT.md.
- 2026-12-07 account 1: optimised soviet, t-22, 9-floor models -> models/dhaka-*-v1.glb (not yet used by the game, so sw.js not bumped).
- 2026-12-07 account 1: pilot zone P1 with model buildings (dhaka-bldg.js, buildChunk hook, sw bp-v96, README credit). Branch only.
- 2026-12-07 account 1: inner streets (dhaka-roads.js, hook in game1.js line 9), central zones A-D, per-chunk budgets, metro pillar keep-out, far-chunk upgrade timer, HOWTO doc.

- 2026-12-07 account 2: audited 6 new models (asset register), declared tasks T3b/T8. No game code changed. Local commit only.
- 2026-12-07 account 2: optimised 5 of 6 new models to models/dhaka-*-v1.glb (rendered once, not in game); P-44K blocked; tools updated (SG switch, simplify-direct). Local commit only.
- 2026-12-07 account 2: P-44K done as baked-facade box (10 tris, models/dhaka-p44k-v1.glb) + tools/facade-bake. Shahriar approved push of feature branches and the master plan draft.
- 2026-12-07 account 2: bldglb.js loader + Dhanmondi pilot (29 GLB buildings), no game1.js edit, ?glb=0 to disable, sw bp-v95. Headless-tested only.
- 2026-12-07 account 2: rebased on account 1 (bp-v96), renamed my global to BPGLB2 (clash with dhaka-bldg.js), sw bp-v97.
- 2026-12-08 account 2: dhaka-roads-a2.js (+109 street polylines), bldglb.js v2 (3 zones, 103 buildings, metro/station/landmark keep-out, spacing 7 m), sw bp-v101, README credits.
- 2026-12-08 account 1: 4 new uploads handled. Bungalow (shilo_3d) added to dhaka-bldg.js as 'bg'. Shop and villa not used (reasons in asset register). Shalwar kameez garment stored in tools/clothing/raw with HANDOFF_shalwar_garment.md; not added to outfits (needs split + shared atlas rebuild).
- 2026-12-08 account 2: +10 building designs (join-prims + gentle simplify tools), 15 designs in bldglb.js, sw bp-v103. Container crash lost local work once; rebuilt from sources, all work now pushed.\n- 2026-12-08 account 2: last 9 designs added (24 total in bldglb.js), zone limits raised, sw bp-v104.
- 2026-12-08 account 1: shalwar kameez tried through the outfit pipeline (append_outfits.py), not shipped (looks like a polo); outfit data unchanged. Findings in HANDOFF_shalwar_garment.md.
- 2026-12-08 account 1: 3 shalwar-kameez pedestrians (ped-pk1/pk2/pksit, rigged on the game's 20-bone layout) added to ped2.js DEFS, both maps; sw bp-v102+. Tested headless: spawn in Dhaka and Kaptai, man 1 posed OK. Not tested: walk animation in real play, phone speed, men 2 and 3 posed.
- 2026-12-09 account 2: Banani + Gulshan zones, villa estate (block2564), streets regenerated (175 polylines), interior clearance check, sw bp-v106.
