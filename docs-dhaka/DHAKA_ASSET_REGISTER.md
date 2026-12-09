# ASSET REGISTER (header audit only; not yet rendered; sizes in model units, real scale not checked)
| File | MB | Tris | Size (x,y,z) | Textures | Owner | Notes |
|------|----|------|--------------|----------|-------|-------|
| soviet_residential_building | 10.2 | 58k | 90 x 94 x 193 | 10 | 1 | Z-up in accessors; needs LOD + texture shrink |
| t-22_panel_skyscraper | 1.9 | 12k | 55 x 73 x 147 | 1 | 1 | lightest |
| 9-floor_pannel_building | ? | 2k | 42 x 63 x 68 | 6 | 1 | cheap, good filler |
| mykolaiv_9_floor_panel_blocks | ? | 12.6k | 28 x 53 x 68 | 7 | 2 | |
| house_aparment_russia | ? | 61k | 30 x 17 x 30 | 4 | 2 | low house, heavy; needs decimation |
| motsho_bhaban | 0.6 | 32 | 25 x 30 x 38 | 1 | 2 | box with texture; looks like a landmark building |
| street.glb | 23.3 | 571k | 1678 x 738 x 463 | 26 | 1 | 1.7 km road scene; must be cut into pieces |
| Gulshan_street | 15.8 | 241k | 7445 x 7445 x 1144 | 21 | 3 | uses specular + clearcoat (not needed in r128) |
| procedural_city_6 | 60.1 | 310k | 248 x 112 x 196 | 71 | 3 | transmission ext; 71 textures, very heavy |
Credit for all supplied models: Shahriar Kamal (his instruction, 7 Dec 2026). Add to README when a model is used in the game.

## Optimised by account 1 (7 Dec 2026). Rendered once in headless Chromium (software GL) with the repo's three.min.js r128 + GLTFLoader.js: loads, no errors, looks right. NOT tested in the game, on Android, or for fps.
Script: docs-dhaka/tools/optimise-building.mjs (gltf-transform + meshopt; drops normals so GLTFLoader renders flat-shaded; base-colour texture only, JPEG 512; origin = centre of footprint, y=0 = ground).
| Game file | Tris | KB | Footprint (m) | Height (m) | Notes |
|-----------|------|----|---------------|-----------|-------|
| models/dhaka-p9-v1.glb | 2,034 | 229 | 16.6 x 24.8 | 27 (9 floors) | workhorse, not simplified |
| models/dhaka-t22-v1.glb | 6,695 | 275 | 24.4 x 32.6 | 66 | white tower, good |
| models/dhaka-soviet-v1.glb | 16,060 | 596 | 25.2 x 26.2 | 54 | round tower with balconies; simplifier cannot go lower without wrecking it. Use max 2-3 in view |
Heights are my choice (scale guesses), change if they look wrong in game.
Far LOD plan: no second model file. Beyond ~250 m draw a plain box with the game's own window texture (same as existing buildings).
Lesson: meshopt `simplifySloppy` destroyed these UVs (tested, looked broken). Do not use it on walls.

## Added 7 Dec (late)
| File | Tris | Size | Status |
|------|------|------|--------|
| road__avenue__street.glb | 620 | 1000 x 1500 plane, 3 textures | NOT used. A flat textured road sheet. |
| american_road.glb | 51k | 3212 x 10070 x 370, 9 textures | NOT used. Large scene; US-style road. |
Reason: real roads must be in the game's road data (D.x) so traffic, footpaths and collision work. A model laid on top would not do that. Inner streets are generated as data instead (dhaka-roads.js). These two files can still give road textures or props later; no decision yet.

## Account 2 audit (7 Dec 2026): 6 new models, header audit only, NOT yet rendered or optimised
World extent = after node transforms, in model units (real metres not checked). Credit/licence from the file's own metadata.
| File | MB | Tris | Extent (x,y,z) | Tex | Licence | Notes |
|------|----|------|----------------|-----|---------|-------|
| hi_rise_apartment_building | 1.3 | 3.6k | 5580 x 16135 x 5580 | 1 | CC-BY-4.0, aitortilla01 | already light; tall tower (Y-up). Scale down a lot |
| apartment_building_-_3d_model | 3.9 | 54k | 1128 x 1260 x 1050 | 0 (12 plain mats) | CC-BY-4.0, rohit-manglik | no textures, flat colours; 51 meshes to merge |
| russian_residential_building_p-44k | 9.1 | 120k | 0.2 x 1.0 x 0.7 | 1 | CC-BY-4.0, AquaSixio | tiny units (scale up); heavy, needs decimation |
| city_apartment_building | 19.7 | 40k | 0.1 x 0.1 x 0.1 | 19 | CC-BY-4.0, fredbear1211 | tiny units; uses SpecularGlossiness; 19 textures to shrink |
| 6490b8a8abc0... (marchuk.by "25-64") | 41.0 | 564k | 2245 x 274 x 2697 | 37 | CC-BY-4.0, marchuk.by | 91 meshes; looks like a whole block/complex, not one building. Must be cut up |
| building_buildify_nyc | 37.2 | 207k | 48 x 20 x 27 | 26 | **Sketchfab Standard (NOT redistributable)** | do not ship in the repo without Shahriar's decision |
## Optimised by account 2 (7 Dec 2026). Rendered in headless Chromium (software GL, repo three r128 + GLTFLoader.js), one view each: loads, no errors, looks right. NOT tested in the game, on Android, or for fps. Not loaded by the game yet.
Tools: tools/optimise-building.mjs (added SG=1 switch for spec-gloss models), tools/simplify-direct.mjs (meshopt, no Prune; needed because Prune removed walls of apt3d/nyc).
| Game file | Tris | KB | Footprint (m) | Height (m) | Use / notes |
|-----------|------|----|---------------|-----------|-------------|
| models/dhaka-hirise-v1.glb | 3,627 | 186 | 20.8 x 20.8 | 60 | glass tower with pool podium. Cheap. Good for Mirpur-10/Dhanmondi main roads |
| models/dhaka-apt3d-v1.glb | 24,216 | 358 | 26.8 x 25 | 30 | white 9-10 floor apartment with balconies, flat colours. Closest to Dhaka flats. Heavy: use max ~3 in view, far LOD = box |
| models/dhaka-cityapt-v1.glb | 20,376 | 2,269 | 31.4 x 20.2 | 24 | dark brick, pizza shop at ground. NYC look: use sparingly |
| models/dhaka-nyc-v1.glb | 74,817 | 2,745 | 73.8 x 42 | 30 | red-brick 5-floor block. Very heavy: 1 per area, or skip. Sketchfab Standard licence |
| models/dhaka-block2564-v1.glb | 37,187 | 1,453 | ~214 x 279 | 28 | NOT an apartment block: a villa estate (house, garden, glasshouse). Idea: Gulshan/Banani villa plot (account 3) |
| models/dhaka-p44k-v1.glb | 10 | 735 | 10.2 x 30.4 | 45 | P-44K 17-floor slab. The real model is ~39,000 tiny separate pieces (120k tris); even with hidden faces removed 79k remain, too heavy. So: baked facade box. 4 sides + roof rendered from the real model (orthographic, 4 cm/px) into one 2048 atlas, 10-triangle box. Looks like the original from street distance; flat (no balcony depth) when very close. Tools: tools/facade-bake/. Only for tall slabs; max 3 in view is not needed (cheap) |
Credits (README when used): supplied by Shahriar Kamal; original authors kept as CC-BY-4.0 requires: aitortilla01 (hi-rise), rohit-manglik (apartment 3D), fredbear1211 (city apartment), marchuk.by (25-64), AquaSixio (P-44K). abhayexe (buildify NYC) is Sketchfab Standard: Shahriar chose to use it (7 Dec 2026).
## Added 8 Dec (account 1), 4 more files from Shahriar
| Upload | What it is | Result |
|--------|-----------|--------|
| shilo_3d.glb | small bungalow on a lawn slab (units: metres after node scale) | USED: models/dhaka-bungalow-v1.glb, 4.4k tris, 13.8 x 9.1 x 4.9 m, lawn/fence/foundation removed, front = local +Z turned toward the road, brightness x1.6 (roofs were near black; the boost is NOT yet checked in game) |
| dc13547553434efb91ebae286156d22c.glb | single-storey shop (Russian "Магазин") with lawn ground cover (about 160k of 210k tris) | NOT used. After removing the ground cover it still has about 19k tris that will not simplify, and it is a plain grey box. |
| a14eaafe92e647f19971cc356ad65a31.glb | large villa with garden, driveway, car (45 x 42 m lot) | NOT used. Very dark walls in my render, leftover car/ground bits, too big for road-side lots. Could be a Dhanmondi/Gulshan style villa later with a proper clean-up. |
| men_-_blackshalwarkameez1.glb | shalwar kameez garment only (11.6k tris, T-pose, no body, no texture, no rig) | see docs / next step: needs fitting to the player/NPC rig |
Optimiser now handles spec-gloss materials, ground removal (env DROPY, DROPIDX, GROUND0, SCALE) - see tools/optimise-building.mjs.

## Account 2, 8 Dec 2026: 10 more designs (Shahriar uploaded; 9 more are left for the other account)
Pipeline: optimise-building (SG=1 for spec-gloss) -> join-prims (merge by material, 355-1082 primitives down to 12-23, fewer draw calls) -> simplify-direct (gentle; small parts are never collapsed). Each checked in a headless Chromium render next to the original: shape, textures and window panes kept. Heights set from each model's original size.
| Game file | Tris | KB | Footprint (m) | H (m) | Author / licence | Notes |
|-----------|------|----|---------------|------|------------------|-------|
| dhaka-toweroff-v1.glb | 9.3k | 644 | 47.6 x 47.6 | 27 | zigurat architecture studio, CC-BY-4.0 | low commercial block with terraces (loader scales .65-.8) |
| dhaka-toweroff2-v1.glb | 11.8k | 751 | 38.6 x 26.4 | 38 | zigurat architecture studio, CC-BY-4.0 | grey 12-floor block |
| dhaka-cplx0-v1.glb | 20.2k | 340 | 12.8 x 15.8 | 29 | saeedakbari, CC-BY-4.0 | slim black/white tower. Was 329k tris |
| dhaka-cplx1-v1.glb | 18.4k | 1148 | 62.4 x 36.4 | 40 | saeedakbari, CC-BY-4.0 | wide beige 12-floor block (scaled .6-.75) |
| dhaka-cplx2-v1.glb | 12.9k | 185 | 19.8 x 29.2 | 40 | saeedakbari, CC-BY-4.0 | brick and balcony tower |
| dhaka-cplx3-v1.glb | 18.2k | 936 | 35.6 x 36.4 | 40 | saeedakbari, CC-BY-4.0 | grey/white block with terrace |
| dhaka-cplx4-v1.glb | 6.6k | 124 | 30.6 x 35.8 | 31 | saeedakbari, CC-BY-4.0 | lightest; unchanged |
| dhaka-cplx5-v1.glb | 15.0k | 226 | 42.4 x 44 | 47 | saeedakbari, **Sketchfab Standard** | not redistributable; Shahriar decided to use it |
| dhaka-cplx6-v1.glb | 48.5k | 2230 | 41.6 x 36.6 | 51 | saeedakbari, CC-BY-4.0 | heaviest (cannot be reduced: tiny parts). Cap 1, Mirpur only |
| dhaka-towerres-v1.glb | 25.6k | 2139 | 29.6 x 33.4 | 28 | saeedakbari, CC-BY-4.0 | black/white residential tower |
Total new weight in the cache list: about 6 MB (all dhaka models together: about 15 MB). Not measured on a phone.
Credits: supplied by Shahriar Kamal; original authors kept (see README).

## Account 2, 8 Dec 2026 (later): the last 9 designs from Shahriar
Same pipeline (optimise, join-prims, gentle simplify). `mtower` and `mapt` came with a big ground slab that made the building look tiny; removed with account 1's `DROPY` option (mtower 0.5, mapt 0.3). Each checked in a headless Chromium contact-sheet render.
| Game file | Tris | KB | Footprint (m) | H (m) | Notes |
|-----------|------|----|---------------|------|-------|
| dhaka-sanat-v1.glb | 14.3k | ~1000 | 23.6 x 36 | 14 | low 2-floor institutional block with pitched roof (hospital/school look) |
| dhaka-aptshop-v1.glb | 14.3k | | 51.2 x 22.8 | 14 | brick 9-floor-look slab, shop podium (loader scales .9-1.1; model is a long strip) |
| dhaka-abandon-v1.glb | 6.8k | | 40 x 39 | 10 | unfinished concrete shell: Dhaka has many; low weight |
| dhaka-constr-v1.glb | 1.6k | | 30.8 x 21.2 | 18 | construction site with brick stacks. Very cheap |
| dhaka-toffice-v1.glb | 21.9k | | 38.4 x 32.6 | 36 | grey/blue office-apartment block |
| dhaka-mtower-v1.glb | 31.9k | | 28.7 x 22.4 | 33 | white/beige 10-floor block, slab removed |
| dhaka-mapt-v1.glb | 61.2k | | 13.9 x 16.5 | 19 | small apartment house, very dense geometry (267k originally, cannot go lower). Cap 1 per zone |
| dhaka-highrise-v1.glb | 32.2k | | 22.4 x 23.6 | 70 | dark-red tower |
| dhaka-b124-v1.glb | 9.2k | | 30.5 x 27.3 | 62 | brick 20-floor tower |
Authors (file metadata, all CC-BY-4.0): swjeta (sanat, aptshop), Randonavt (abandon, b124), 00amza (constr), saeedakbari (mtower, toffice), zigurat architecture studio (mapt), trystyrobot (highrise). Credit: supplied by Shahriar Kamal; original authors in README. Total new cache weight about 8.5 MB (all Dhaka models together about 24 MB: heavy for mobile data, not measured).
