# CHANGELOG

## Kaptai transformation, pilot (branch feature/kaptai-account-1, local only)
- Added kcity_cfg.js (before game1.js) and kcity.js (after GLTFLoader.js). They put new GLB buildings in Brick Field.
- game1.js: one hook in the road-side house loop (claim a slot) and one line so claimed buildings keep a height under 5 for shops.
- index.html: two script tags. sw.js: new files in the cache list, cache bumped.
- models/: kc-office, kc-house, kc-garage, kc-gas, kc-school (v1).
- Docs: KAPTAI_ASSET_REGISTER, PLACEMENT_REPORT, TASK_REGISTER, CITY_MASTERPLAN, PROJECT_CONTEXT.
- Batch 2: 4 new models (village houses b0-b5, villa, stilt house, old Indian house). House mix by slot size (kcity_cfg.js MIX). Villa placed on open ground with its own collision box. Old house limited to 3 copies.
- Protected: কেন্দ্রীয় মসজিদ, কাপ্তাই প্রজেক্ট (927,1296), 90 m.
- sw.js cache bp-v94.
- Expansion: zones Bangla Colony, Fulbagan, Project area added (config ZONES with mixes). Rural homes use the same designs with different colours (12 tints, size and height changes).
- kcity.js now draws all copies of a design together (InstancedMesh): 24 draw calls for 541 buildings.
- game1.js: Hotel Al Rayhan now 4 floors (HH 14.4, 4 rows of windows). Kamal Boarding unchanged (3 floors).
- Models added: kc-flats, kc-frame (prepared, not placed). Project home and rich home not used.
- sw.js cache bp-v95.
- Zones added: Notun Bazar, Shilpo Elaka, Log Gate. Free sites: frame x2, flats x1, villa. 915 buildings in total.
- game1.js: second hook so map-data buildings inside zones are replaced (collision kept).
- kcity.js: instances grouped in 150 m chunks, culled by distance. Project home and rich home rebuilt as 6k-tri vertex-coloured shells and used in small numbers.
- sw.js bp-v96.
- Hotels: Kamal Boarding (KB.glb) and Hotel Al Rayhan (Al_rayhan.glb) replace the hand-built boxes (boxes hidden, collision kept, signs re-made). game1.js: 2 hook lines.
- Modern residential block placed in the Project area (C-Block) as a free landmark.
- sw.js bp-v101.
- Rollback: delete the two script tags in index.html. Or set ZONES to [] in kcity_cfg.js. Old boxes come back.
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
