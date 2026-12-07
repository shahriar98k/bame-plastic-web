# TASK REGISTER
Status: proposed / assigned / ongoing / done / blocked.

## Area split (from Shahriar)
- Gulshan + Banani: account 3 (procedural_city_6, Gulshan_street)
- Rest of Dhaka: account 1 + account 2
  - Geography split proposal: account 1 = central + metro corridor (Sangsad, Manik Mia, Farmgate, Motijheel side). Account 2 = old Dhaka + north/south residential (Mirpur, Mohammadpur, Dhanmondi side). To confirm in this file.

| ID | Task | Owner | Files | Status |
|----|------|-------|-------|--------|
| T1 | Audit code + map + docs skeleton | 1 | docs-dhaka/* | done (docs), landmark rect check ongoing |
| T2 | Inspect + optimise assets: soviet, t-22, 9-floor, street.glb | 1 | models/, tools | proposed |
| T3 | Inspect + optimise assets: mykolaiv, house_aparment_russia, motsho_bhaban | 2 | models/ | proposed |
| T4 | Hook model buildings into chunk generator behind a switch (shared core change) | 1 first, then 2 | game1.js or new bldglb.js | proposed |
| T5 | Pilot block near Manik Mia Avenue + metro | 1 | | proposed |
| T6 | Road redesign using street.glb pieces | 1 (design), 2 review | | proposed |
| T7 | Gulshan/Banani plan | 3 | | proposed |
Rule: put hooks in a NEW file (not game1.js) where possible, same pattern as char.js / ped2.js. If game1.js must change, announce it here first.
