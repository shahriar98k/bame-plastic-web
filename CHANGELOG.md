# CHANGELOG

## Kaptai transformation, pilot (branch feature/kaptai-account-1, local only)
- Added kcity_cfg.js (before game1.js) and kcity.js (after GLTFLoader.js). They put new GLB buildings in Brick Field.
- game1.js: one hook in the road-side house loop (claim a slot) and one line so claimed buildings keep a height under 5 for shops.
- index.html: two script tags. sw.js: new files in the cache list, cache bumped.
- models/: kc-office, kc-house, kc-garage, kc-gas, kc-school (v1).
- Docs: KAPTAI_ASSET_REGISTER, PLACEMENT_REPORT, TASK_REGISTER, CITY_MASTERPLAN, PROJECT_CONTEXT.
- Rollback: delete the two script tags in index.html. Or set ZONES to [] in kcity_cfg.js. Old boxes come back.
