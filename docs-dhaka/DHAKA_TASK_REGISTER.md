# TASK REGISTER
Status: proposed / assigned / ongoing / done / blocked.

## Area split (from Shahriar)
- Gulshan + Banani: account 3 (procedural_city_6, Gulshan_street)
- Rest of Dhaka: account 1 + account 2
  - Geography split proposal: account 1 = central + metro corridor (Sangsad, Manik Mia, Farmgate, Motijheel side). Account 2 = old Dhaka + north/south residential (Mirpur, Mohammadpur, Dhanmondi side). To confirm in this file.

| ID | Task | Owner | Files | Status |
|----|------|-------|-------|--------|
| T1 | Audit code + map + docs skeleton | 1 | docs-dhaka/* | done (docs), landmark rect check ongoing |
| T2 | Optimise soviet, t-22, 9-floor | 1 | models/dhaka-*-v1.glb | done (street.glb not started) |
| T3 | Inspect + optimise assets: mykolaiv, house_aparment_russia, motsho_bhaban | 2 | models/ | proposed |
| T4 | Hook model buildings into chunk generator behind a switch | 1 | dhaka-bldg.js + 4 lines game1.js buildChunk | done on branch; accounts 2/3 can reuse BPGLB: add models to SPEC and zones to ZONES |
| T5 | Pilot zone P1 west of metro | 1 | | ongoing (tested headless only) |
| T6 | Road redesign using street.glb pieces | 1 (design), 2 review | | proposed |
| T7 | Gulshan/Banani plan | 3 | | proposed |
Rule: put hooks in a NEW file (not game1.js) where possible, same pattern as char.js / ped2.js. If game1.js must change, announce it here first.
| S1 | Schools: inspect 4 models, plan, place 44 in Dhaka | 1 session (Shahriar approved) | schools.js, models/school-* | done (headless test), Android not tested |
