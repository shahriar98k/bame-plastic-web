# PROJECT_CONTEXT (Kaptai transformation)

- Game: plain JS, Three.js r128, Android WebView. Kaptai mode = `window.KMODE`. Map data is OpenStreetMap in kaptai.js.
- Ordinary buildings: 2,547 in Kaptai mode. 83 from map data. The rest are generated in game1.js (kRowCands, near line 1217) along roads. Each has a collision box (XBB / BB) and a D.b entry (minimap, shops).
- Pilot idea: a slot is "claimed" by KCITY.claim() (kcity_cfg.js). game1 keeps the collision box and skips the box mesh. kcity.js puts the GLB there, facing the nearest road.
- To use another area: add it to ZONES in kcity_cfg.js.
- Protected: Kaptai Dhaba (and jetty area, 120 m around (3,18) excluded in code). Boro Mosjid = কেন্দ্রীয় মসজিদ, কাপ্তাই প্রজেক্ট at (927,1296): excluded, 90 m. (Shahriar confirmed.)
- Rules: never push, merge or deploy without Shahriar. Never work on main. Test before saying it works.
- Test tip: headless Chromium is slow. Page load can take 60+ s. Set BPS.set('bp_map','k') then reload. Wait for models to load before screenshots.
- Asset author for all supplied models: Shahriar Kamal (he said so). 8 new files in batch 2: account 1 has 4, accounts 2 and 3 have 2 each.
- Free-ground big buildings: KCITY.FREE in kcity_cfg.js (site is searched at load; collision box added to XBB/BB).
- Kamal Boarding (3 floors) and Hotel Al Rayhan (4 floors) stand in front of Kaptai Dhaba on the Dhaba road (game1.js lines ~210-247, box buildings with painted signs). They are inside the 120 m protected zone, so the pilot never touches them.
- Shahriar: rural Kaptai houses are almost all the same design, so reuse designs with colour changes. Areas he named: Kaptai Project area (C-Block, Bangla Colony, Fulbagan, Brickfield). He does not want other accounts on the Kaptai work.
- Heavy models: keep counts low (oldhouse 2, stilt 8). Check Android before adding more.
- C-Block = the Project area around the Central Mosque (Shahriar confirmed). Shahriar said push of the branch is allowed (not main; no merge, no deploy).
- Chunks are shown only near the camera: K.R in kcity.js. A test that teleports the camera must call KCITY.cull() before drawing.
# বামে প্লাস্টিক - PROJECT_CONTEXT
Last updated 7 Dec 2026 (clothing session). Read CHANGELOG.md first for the newest changes. Verify against the code; do not trust this file blindly.

## Stack
Browser car game. Plain JS, Three.js r128 (three.min.js, GLTFLoader.js), Android WebView wrapper (repo shahriar98k/bame-plastic-android), Supabase leaderboard (config.js).
Live site = `main` of shahriar98k/bame-plastic-web via GitHub Pages. Service worker `sw.js`: bump cache name `C`, list new files in `F`.
Core: game1.js (player `bus`, state `S`, `step`, `render`, `setPlayer`). Extra scripts load after it and wrap functions.
Per-frame hook: `window.BPBUSTCAM(dt)` (chain it, never replace).

## Systems (file -> role)
cars3..28.js, carsec.js (drivable cars; new car = next free carsN.js, never edit carsec.js) | bikes1..9.js, bikesec.js, bikest.js, streetbikes.js |
tcars.js trucks.js cngglb.js (traffic) | rksec.js (rickshaws) | boatsec.js boats1.js (Kaptai) | ped2.js (pedestrians, shared rigs `PED.RIG`) |
char.js (playable human, `window.BPCHAR`; 'man' and 'monk') | wanted.js damage.js kaptai.js mobile.js
**outfit.js (new)**: clothes for men, see below.

## Clothing system (outfit.js + models/outfits/ + tools/clothing/)
- Who: player 'man', and ped2 rigs `polo`,`polo2`,`shirt` (list `ELIG`). NOT dressed: women, saree, panjabi, shalwar, monk, couple (their own clothes are right for them).
- Data: models/outfits/outfits.json (manifest, reference skeleton, per-bone measures), outfits.bin (geometry), atlas.webp (2048) / atlas-lo.webp (1024, used when LOWMEM).
- Garment = shell with the reference man's own mesh topology + stored cloth offset + skin weights. At runtime `fitShell` maps each shell vertex to the target body with per-bone frames (same recipe as tools/clothing/common.py), copies skin weights from the nearest body vertex, merges top+pants+2 shoes into one SkinnedMesh (one extra draw call), hides body faces under the clothes, paints the ped's old baked clothes skin-coloured (underlay).
- Hooks (3 one-liners): ped2.js `attach()` -> `BPOUT.ready(T)` before cloneRig and `BPOUT.dress(w,T,c,m0)` after `w.body=`; char.js `loadChar()` -> `BPOUT.dressPlayer(g.scene,id)`; index.html loads outfit.js before ped2.js.
- **Player path (v2)**: `dressPlayerExact` in outfit.js uses models/outfits/player.json + player/<id>.bin/.webp (garment vertex = player body vertex id + offset, body's own skin and normals). Tops/trousers = 2 extra meshes with their own textures, shoes = 1 mesh with the atlas. Old retarget path (`attachTo`) is the fallback. Build: `python3 tools/clothing/player.py [ids]` then `player.py export`.
- Outfits: random from the manifest (any garments added to the manifest are used automatically), tags decide combos (dress shoes only with 'smart' tops), history avoids repeats, pool per body (`poolMax`), player's outfit kept in localStorage `bpOutfit`.
- Switches: `?outfit=0` or localStorage `bpNoOutfit=1` turns it off. `BPOUT.cfg.brands=false` hides garments with real brand logos (tee_tommy: Tommy Hilfiger; shoe_adidas_*: Adidas).
- Debug: `BPOUT.stats`, `BPOUT.player`, `BPOUT.items()`, `BPOUT._state()`.

## Known limits (clothing)
- Garments are tight-fit shells: loose hems/flares/hoods are not kept (hoodies show no hood).
- Hems, collars and sleeve ends are slightly ragged; trousers (esp. pants_green) have small gaps on the inner thigh; some skin pokes through at the player's chest.
- Not tested: Android, phone frame rate, memory on low-end phones, bikes/cars/enter-exit with the clothes, traffic. Fit time per new outfit measured only on a software-GL desktop sandbox (about 200-400 ms).
- Garments dropped or skipped: shirt_vest, red-check hanger shirt (poor result), 2_men_batik (duplicate), male_metahuman_outfit__1_ (duplicate), pb135_shoe_hi, mens_black_dress_shoes (broken mesh).
- Sandbox facts: Playwright + Chromium software GL; page screenshots of the live game time out, use `R.domElement.toDataURL()` after stopping requestAnimationFrame.
- Hotels: KCITY.hotel() in kcity_cfg.js is called from game1.js for 'kamal' and 'rayhan'. kcity.js hides the old box group children and adds the GLB plus a sign. Scale and collision per hotel are in HOTEL (kcity_cfg.js).


## Schools (added 2026-12-08)
- `schools.js` places 3 Kaptai + 44 Dhaka schools at runtime (same pattern as `mosques.js`): lazy-loaded models `models/school-*-v1.glb` with LOD, courtyard mesh, colliders in `XBB`, plot reserved in `OCC`.
- Positions and names: `SCHOOL_PLACEMENT_REPORT.md`. Console: `BPSCH.list()`. Models: 4 designs (pdb, art, campus, amer).
- Dhaka school names are generic (area + school), not real names.
- Global name KST is taken by the game; our street module uses window.KSTREET. KROADS.fix(D) runs before the road mesh (game1.js). Debug: localStorage bp_nokst=1 turns kstreet off.
- Trees: never on roads (edge distance > 4.2 m), Kaptai only. Shahriar wants a lot of trees (greenery). Old ball-on-stick trees and palms are off.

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
## GTA-style gameplay (added 2026-12-10)
- `gta.js` (on-foot is not a vehicle, B/V cameras), `gta-combat.js` (punch/kick, ped reactions, blood), `gta-map.js` (M map + GPS). See `docs-gta/GTA_GAMEPLAY.md`. M key = map (music button only).


## Police infrastructure (police.js) — added
- `police.js` (after schools.js in index.html): Dhaka 39 thana compounds (`ST_D`), Kaptai 1 (`ST_K`), jurisdiction table `JUR` (50 DMP thanas), barricade factory. Global `BPPOL`: `thanaAt(x,z)`, `barricade(kind,x,z,theta,solid)`, `barricadeSet`, `barricadeDispose`, `list()`, `stationOf(id)`, `nearestStation`, `ready()`.
- Stations are added once a road exists in front of the gate (Dhaka roads load in packs; retry every 2 s). Models load lazily by distance; furniture is one merged mesh per station.
- `wanted.js roadblock()`: barricades in front of cars, roadblock from 1 star. Details in POLICE_BARRICADE_REPORT.md. game1.js untouched.
- Data/limits: see POLICE_JURISDICTION_REPORT.md (approximate, Voronoi), POLICE_STATION_PLACEMENT_REPORT.md.
- Debug: `BPPOL.dbg.log`, `BPPOL.ld` (GLB load state), `BPPOL.inst`, `BPPOL.bars`.
- Station vehicles: `BPPOL.dispatch(px,pz,kind)` (called from `wanted.js spawn()` for kinds a/b) and parked pickups per station (`BPW.mkUnit` is exported for this). Details in POLICE_BARRICADE_REPORT.md.
