# CHANGELOG
- 2026-12-07 account 1: added docs-dhaka/ (context, task register, asset register, master plan draft, placement report). No game code changed.
- 2026-12-07 account 1: confirmed landmark rectangles (Sangsad, Baitul Mukarram by anchor); credit for supplied models = Shahriar Kamal.
- 2026-12-07 mosques (branch feature/mosques, NOT pushed): new `mosques.js` (+ script tag in index.html, sw.js bp-v95), 16 GLB files in models/. 36 Dhaka mosques + Hatirjheel Islamic Center park + 5 Kaptai mosques + Kaptai Jetighat mosque replaced. `game1.js` not changed. See MOSQUE_PLACEMENT_REPORT.md.
- 2026-12-08 mosques: Dhaka mosques moved onto main roads (12 m+) and increased to 176 (+ Hatirjheel Islamic Center). Only `mosques.js` data changed. See MOSQUE_PLACEMENT_REPORT.md.
- 2026-12-07 account 1: optimised soviet, t-22, 9-floor models -> models/dhaka-*-v1.glb (not yet used by the game, so sw.js not bumped).
- 2026-12-07 account 1: pilot zone P1 with model buildings (dhaka-bldg.js, buildChunk hook, sw bp-v96, README credit). Branch only.
- 2026-12-07 account 1: inner streets (dhaka-roads.js, hook in game1.js line 9), central zones A-D, per-chunk budgets, metro pillar keep-out, far-chunk upgrade timer, HOWTO doc.
- 2026-12-08 account 1: 4 new uploads handled. Bungalow (shilo_3d) added to dhaka-bldg.js as 'bg'. Shop and villa not used (reasons in asset register). Shalwar kameez garment stored in tools/clothing/raw with HANDOFF_shalwar_garment.md; not added to outfits (needs split + shared atlas rebuild).
- 2026-12-08 account 1: shalwar kameez tried through the outfit pipeline (append_outfits.py), not shipped (looks like a polo); outfit data unchanged. Findings in HANDOFF_shalwar_garment.md.
