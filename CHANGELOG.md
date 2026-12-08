# CHANGELOG (newest first)

## 8 Dec 2026 - Schools (schools.js)  [one session]
**Added**: `schools.js` (+ script tag, sw.js bp-v100), `models/school-*` (4 designs, each with a low-detail file). 3 Kaptai schools (PDB High School, Kaptai High School, Shishu Niketon) + 44 Dhaka schools. Docs: SCHOOL_PLACEMENT_REPORT.md, docs-kaptai/*, docs-dhaka/*.
**Not changed**: `game1.js`, roads, metro, mosques, protected landmarks.
**Tested**: headless Chromium (software GL) only. Android and phone speed not tested.
## 7 Dec 2026 - Clothes for the men (outfit.js)  [one session, pushed to main]
**Added**
- `outfit.js`: runtime fitter + random outfit picker (tops, trousers, shoes) for the player and the western-clothes peds (`polo`, `polo2`, `shirt`).
- `models/outfits/`: outfits.json, outfits.bin (24 items: 13 tops, 3 trousers, 8 shoes), atlas.webp (2048), atlas-lo.webp (1024).
- `tools/clothing/`: the Python build tools (kept this time), outfit_test.html, shot.py, game_test.py, README.md.
- `PROJECT_CONTEXT.md`, this file; README credit line for the clothing.
**Changed (one-liners)**: ped2.js `attach()` (2 calls), char.js `loadChar()` (1 call), index.html (script tag), sw.js (cache bp-v96 + new files).
**Not changed**: women, saree, panjabi, shalwar, monk, couple stay as they were. Nothing else touched.
**Tests actually done** (headless Chromium, software GL, desktop sandbox only)
- Fitted 4 bodies (player + 3 peds) with 8 outfits: visually checked, clothes cover the body and follow a bent pose (arms down, leg raised, arm bent).
- Game start (login via JS): BPOUT state ready, 29-31 bodies dressed, 0 page errors, player got an outfit.
**Not tested**: Android/WebView, phone frame rate or memory, touch, the live github.io site, bikes/cars/enter-exit with clothes, other chats' new features after my pull.
**Known issues**: ragged hems/collars/sleeve ends, small thigh gaps, a few skin patches on the player's chest, no hoods, tight-fit look. Brand logos (Tommy Hilfiger, Adidas) present, switch `BPOUT.cfg.brands=false`.
**Dropped garments**: shirt_vest, red-check hanger shirt, 2_men_batik (duplicate), male_metahuman_outfit__1_ (duplicate), pb135_shoe_hi, mens_black_dress_shoes.
**Next**: smoother hems (cut line cleanup), fill thigh gaps, test on a real phone (frame rate, LOWMEM), add more trousers/jackets/jeans (only 3 trousers now), maybe a hood piece for hoodies.
**Handover**: to add garments see tools/clothing/README.md. First `git fetch`; other chats edit ped2.js/char.js.
