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
- Rollback: delete the two script tags in index.html. Or set ZONES to [] in kcity_cfg.js. Old boxes come back.
