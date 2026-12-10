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

## Account 2 (declared 7 Dec 2026; I will confirm the split with account 1 before editing)
Proposed split of Rest of Dhaka: account 1 = central + metro corridor. Account 2 = Mirpur, Mohammadpur, Dhanmondi, old Dhaka.
| T3b | Audit + optimise the 6 new models (see asset register). T3 still open for mykolaiv / house_aparment_russia / motsho_bhaban | 2 | models/ (new names only), asset register | ongoing: audit done |
| T8 | Licence decision on building_buildify_nyc | Shahriar | | done: he said use all models, credit to him |
| T3c | Optimise 6 new models | 2 | models/dhaka-{hirise,apt3d,cityapt,nyc,block2564}-v1.glb | done (6 of 6; P-44K as baked facade box) |
| T4 | Model loader (bldglb.js) | 2 | bldglb.js, index.html (1 script tag), sw.js | done on branch, tested headless |
| T9 | Pilot block: Dhanmondi Rd 2 / Satmasjid Rd (29 GLB buildings) | 2 | bldglb.js | done on branch; driving/Android/fps untested |
Not touching game1.js or any file account 1 listed. I will reuse account 1's tools/optimise-building.mjs.
## DECLARATION 2026-12-07 (account 2, approved by Shahriar: "do it by your own, account 1 will do its task")
Account 2 writes the model loader + pilot block. T4 (loader) is now owned by ACCOUNT 2. Account 1: please do not write another loader; use `bldglb.js` once pushed. Account 1 keeps its own tasks (T2 street.glb, T5 pilot near Manik Mia + metro, T6 roads).
Files I will create/touch: NEW `bldglb.js` (loader + placement table), add script tag in `index.html` + `sw.js` F list/cache bump. NOT touching `game1.js` unless I announce it here first.
Pilot area: Dhanmondi / Mohammadpur side (coordinates in placement report).
## Note from account 2 (7 Dec 2026, after rebase)
T4 turned out duplicated: account 1 pushed `dhaka-bldg.js` while I wrote `bldglb.js`. Both kept on their branches, zones disjoint, globals separate (BPGLB vs BPGLB2). Decision on one shared approach needed from Shahriar/accounts before full rollout. I will not touch dhaka-bldg.js or game1.js.

| T10 | Inner streets Dhanmondi/Mohammadpur/Mirpur (dhaka-roads-a2.js, genstreets_a2.py) | 2 | dhaka-roads-a2.js, index.html tag, sw.js | done on branch, headless-tested |
| T11 | Extend GLB buildings to Mohammadpur + Mirpur with metro/station/landmark keep-out | 2 | bldglb.js | done on branch, headless-tested |
| T12 | Android + frame-rate test of both loaders and 45 km of new streets | anyone with a phone | | open, nobody can do it in the sandbox |
| T13 | 10 new designs optimised and added to bldglb.js (toweroff, toweroff2, cplx0-6, towerres) | 2 | models/, bldglb.js, sw.js | done on branch; 9 more designs from Shahriar are for the other account |
| T14 | The last 9 designs optimised and added to bldglb.js | 2 | models/, bldglb.js, sw.js | done on branch |
| S1 | Schools: inspect 4 models, plan, place 44 in Dhaka | 1 session (Shahriar approved) | schools.js, models/school-* | done (headless test), Android not tested |
| T7 | Gulshan/Banani plan | 2 (on Shahriar's instruction; account 3 had not started) | bldglb.js, dhaka-roads-a2.js | done on branch for the southern fringe only (road data ends at z -4450); offline-verified, not run in game |
| T15 | Map extension north for the real Gulshan/Banani | open | | needs OSM road data (sandbox cannot reach it) or Shahriar's decision to generate synthetic streets |
| T15 | Real Gulshan/Banani area north of the road data | 2 | dhaka-roads-a2.js, bldglb.js | done with generated streets (Shahriar decided), offline-verified only |
