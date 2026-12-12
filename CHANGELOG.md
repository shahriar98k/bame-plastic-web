# CHANGELOG

## Police stations, thana jurisdiction, barricades (merged into main on top of the GTA/combat work; cache bp-v118)
- New: police.js, 5 models/police-*.glb, POLICE_*.md reports. Changed: wanted.js (barricades, roadblock from 1 star, thana in toast), index.html (script tag), sw.js (cache bp-v107 + files).
- Dhaka: 39 thana stations; Kaptai: Kaptai Thana only. Jurisdiction = nearest of 50 DMP thana centres (approximate).
- Station vehicles: parked level-1/2 pickups at each station; level-1/2 response units are dispatched from the nearest station gate (90-520 m from the player). Parking bays moved clear of the entrance path.
- Tested: car stops at barricade wall, passes through the opening, police unit blocked by wall / passes the opening, ped collision function, dispatch on both maps.
- Known: thana lat/lon from memory (approximate); no building for Airport, Dakshin Khan, Khilkhet, Uttar Khan, Vatara, Cantonment, Kafrul; a roadblock can have no barricades when its spots are blocked; physical car collision, police AI around barricades, police-vehicle/station link untested; desktop headless only.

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
- Roads (kroads.js + kstreet.js): near-miss road ends joined and given shared junction points (26 joined, 109 snapped); roads 6 m and wider drawn with american_road lines; junction patches; game's own dashed lines off in Kaptai; dam-road guardrails; spillway deck (spill.glb).
- Lamps: 4 designs along streets on both maps (not on roads, not in buildings). Trees: 8 new trees, Kaptai only, about 31,000; old tree systems turned off in Kaptai (game1.js x4, kfill.js, mosques.js, schools.js).
- sw.js bp-v105.
- Rollback: delete the two script tags in index.html. Or set ZONES to [] in kcity_cfg.js. Old boxes come back.
# CHANGELOG (newest first)

## 12 Dec 2026 - Combat: real mocap punches and reactions (gta-combat.js, models/combat-v1.json)
**Added**: CC0 Quaternius clips retargeted to the player (jab, cross, hit chest/head, knockdown). Hand-position hit detection. Manual blend with idle. Docs in `docs-gta/`.
**Not done**: kicks, hooks, uppercut (no clips), fists, NPC clips. **Tested**: headless Chromium only.
## 10 Dec 2026 - GTA-style gameplay (gta.js, gta-combat.js, gta-map.js)  [branch feature/gta]
**Added**: B look-behind, V first person, M GPS map with road routing, punch/kick, pedestrian reactions, blood, witness crimes, enter/exit for all player vehicles. Details: `docs-gta/GTA_GAMEPLAY.md`.
**Small edits in shared files** (announce): `game1.js` (ped-hit line), `ped2.js` (player vehicle entry), `extras.js` (prop hit), `wanted.js` (`contact`), `char.js` (`ENTK`, `cls`, `nearVeh`), `index.html`, `sw.js`.
**Tested**: headless Chromium only. Android and phone speed not tested.
## 8 Dec 2026 - Schools (schools.js)  [one session]
**Added**: `schools.js` (+ script tag, sw.js bp-v100), `models/school-*` (4 designs, each with a low-detail file). 3 Kaptai schools (PDB High School, Kaptai High School, Shishu Niketon) + 44 Dhaka schools. Docs: SCHOOL_PLACEMENT_REPORT.md, docs-kaptai/*, docs-dhaka/*.
**Not changed**: `game1.js`, roads, metro, mosques, protected landmarks.
**Tested**: headless Chromium (software GL) only. Android and phone speed not tested.
## 8 Dec 2026 - Outfits v2 (outfit.js, player fitted to his own mesh)
**Changed**
- Player: tops and trousers are built on HIS mesh (`tools/clothing/player.py`): each garment vertex = one of his 14,138 body vertices + cloth offset, his own skin weights, garment-owned smooth normals, loose Taubin-smoothed cloth. Files: `models/outfits/player.json` + `models/outfits/player/<id>.bin/.webp` (16 garments, ~2 MB, only the chosen top+trousers are fetched, prefetched at boot). Shoes still come from the shared atlas. Falls back to the old retarget path if a file fails.
- Peds: contour-clipped shell edges, trousers covered by region (waist line to hem), capped push-out (~1 cm) so fuller bodies do not poke through, tops hang slightly outside trousers.
- Tools: label-smoothing in the unwrapper, chunked ray queries (memory), `player.py`, `game_test2.py`, `?pose=1` in outfit_test.html.
**Tests actually done** (desktop headless Chromium, software GL): 4 bodies x several outfits rendered and posed (arm bent, leg raised): clothes follow. Live game with the render loop frozen: player rig shows Body + OUTFIT top (player/<id>.webp) + OUTFIT trousers + OUTFIT shoes (atlas); no page errors.
**Not tested**: Android/phone speed and memory, vehicles/enter-exit with clothes, traffic. The sandbox game runs ~1 fps, data files arrived 20-130 s after load there (real timing unknown).
**Known issues**: hems/collars still slightly ragged, a few small chest patches on the player at the neckline, tight-fit shells (no hoods), blurry patterned textures up close, only 3 trousers. Player is about 21k triangles in clothes (body faces under clothes are hidden).
**Next**: real-phone test, polish hems, more trousers/jackets, hood piece.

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

## [driving-poses] 2026-12-10 — ড্রাইভিং পোজ (char.js)
- মূল কারণ: গাড়ি ও CNG-র মডেলে স্টিয়ারিং-হুইল/হ্যান্ডেল মেশ নেই, তাই হাত শূন্যে ভাসত। `ensureCtl()` দিয়ে নিজস্ব হুইল (গাড়ি) ও হ্যান্ডেল (CNG) বসানো; স্টিয়ারিংয়ের সঙ্গে ঘোরে।
- CNG এখন আলাদা `hb` পোজ পায় (হ্যান্ডেলে দুই হাত), গাড়ির হুইল-পোজ নয়।
- গতিশীল: ব্রেক/ত্বরণে ধড়ের ঝোঁক, গতিতে মাথা ঘোরা ও ঝাঁকি, বাইকে মোড়ে শরীর কাত ও গতিতে সামনে ঝোঁকা।
- যাচাই (সফটওয়্যার WebGL, হেডলেস Chromium): ঢাকা ও কাপ্তাই — car/cng-এ স্টিয়ারিং -1/0/+1 এ হাত নিয়ন্ত্রণের ২–৪ সেমির মধ্যে। car, bike, cng ছবিতে দেখা।
- যাচাই হয়নি: ফোন/Android, গতি; ব্রেক/ত্বরণের ঝোঁক চোখে দেখা হয়নি; বাইকের গ্রিপ ক্লোজআপ; bus/rksa/cycle/mtb/boat; ওঠা-নামার অ্যানিমেশন; টাচ-কন্ট্রোলে হুইলের আকার।
- sw.js ক্যাশ bp-v104। কোনো নতুন ফাইল যোগ হয়নি।

### Round 2 — 2026-12-10
- Bike: brake and turn driven by simulated input; torso leans forward on braking (acS -4.35, Spine.x 0.27), counter-roll on turns. Screenshot of braking checked by eye: hands on grips, foot on peg.
- Car: brake numbers only (no image reviewed during motion).
- bus and rksa tried with the car-class pose and REVERTED: bus driver floats with hanging legs; rksa is a pedal rickshaw and got a car seat + wheel. They keep the game's built-in rider. They need dedicated rider configs (bus seat height from floor, rksa saddle + pedalling + handlebar). cycle/mtb/boat not touched.
- Not verified: phone/Android, performance, entry/exit animation, first-person camera, other car models.
