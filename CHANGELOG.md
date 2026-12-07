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
- Rollback: delete the two script tags in index.html. Or set ZONES to [] in kcity_cfg.js. Old boxes come back.
