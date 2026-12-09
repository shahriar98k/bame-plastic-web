# Black shalwar kameez garment (for whoever owns outfit.js / tools/clothing)
File: `tools/clothing/raw/men_-_blackshalwarkameez1.glb` (from Shahriar, Sketchfab "Men - BlackShalwarKameez1"; credit Shahriar Kamal, original author/licence to confirm).
What it is (measured, account 1, 8 Dec 2026): ONE mesh, 6,877 verts / 11.6k tris, one plain black material, NO texture, no skin/rig. T-pose (arms out to x +-0.7 m), height 0.04 to 1.62 m (ankle to shoulder), body width about 0.45 m. So it is kameez (long shirt) and shalwar (loose trousers) in one piece.
Not added to outfits.json/atlas by account 1, on purpose:
- `build_outfits.py export` rewrites the shared atlas from ALL cached garments (/tmp/outfit_cache). Only the chat that still has those raw files/cache can export without wiping the other outfits. Paths in build_outfits.py (OUT, DBG) also point to /home/claude/bame-plastic-web.
- The pipeline has only `type` top | pants | shoe. This garment must be split by height into a `top` (kameez, shoulder to about knee) and `pants` (shalwar, knee to ankle) before running it; the pipeline's `only`/`drop` options select by material/mesh, not by height, so a small split step is needed (cut the mesh at the kameez hem, keep both parts).
- Plain black, no texture: give each part `tint=[...]` so it can be white / cream / grey / black (real Dhaka colours) instead of black only.
Suggested entries after splitting: `dict(id='kameez_black', file='<top part>', type='top', tags=['smart','casual'], tint=['#111111','#f2efe6','#8a8f98','#2f3b52'])`, `dict(id='shalwar_black', file='<pants part>', type='pants', tags=['any'], tint=[...])`.

## Result of trying it (account 1, 8 Dec 2026)
- Split done: `tools/clothing/raw/kameez_black.glb` (9.7k tris, y 0.5-1.62, torso + sleeves, hem at y 0.5) and `shalwar_black.glb` (1.9k tris, only the lower legs y 0.04-0.6; the upper legs are hidden under the kameez in the original).
- `tools/clothing/append_outfits.py` (new): builds these two with the existing pipeline and APPENDS them to outfits.json/outfits.bin without rebuilding the other 24 items; solid colour via one white atlas texel + tints. It works (needs `pip install pyfqmr fast-simplification xatlas`; paths expect /home/claude/bame-plastic-web).
- Tested with outfit_test.html (needs a copy of the page in the repo root, because outfit.js loads `models/outfits/` relative to the page): tints work (white / cream / blue shown), the shalwar fits as plain trousers.
- NOT shipped: the shell pipeline only follows the body (spine/chest/arms for tops), so the long loose kameez became a body-hugging short-sleeve shirt with skin showing at chest and arms (clip 23% on the player). It does not look like a shalwar kameez.
- Also `outfit.js` picks top and pants at random, so a kameez could meet jeans; a `set:'desi'` pairing rule would be needed in `randomOutfit` (kameez only with shalwar).
- Real fix = a new garment kind in outfit.js: keep the garment's own mesh, scale it to the body and skin it to the skeleton with weights copied from the nearest body vertices (hem and sleeves then move with the legs and arms). That is a bigger change to outfit.js; ask before doing it.
