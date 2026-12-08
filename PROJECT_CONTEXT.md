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
