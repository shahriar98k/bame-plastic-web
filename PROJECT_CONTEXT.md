# PROJECT_CONTEXT (Kaptai transformation)

- Game: plain JS, Three.js r128, Android WebView. Kaptai mode = `window.KMODE`. Map data is OpenStreetMap in kaptai.js.
- Ordinary buildings: 2,547 in Kaptai mode. 83 from map data. The rest are generated in game1.js (kRowCands, near line 1217) along roads. Each has a collision box (XBB / BB) and a D.b entry (minimap, shops).
- Pilot idea: a slot is "claimed" by KCITY.claim() (kcity_cfg.js). game1 keeps the collision box and skips the box mesh. kcity.js puts the GLB there, facing the nearest road.
- To use another area: add it to ZONES in kcity_cfg.js.
- Protected: Kaptai Dhaba (and jetty area, 120 m around (3,18) excluded in code). Boro Mosjid: building not found yet, so NOT yet excluded. Ask Shahriar.
- Rules: never push, merge or deploy without Shahriar. Never work on main. Test before saying it works.
- Test tip: headless Chromium is slow. Page load can take 60+ s. Set BPS.set('bp_map','k') then reload. Wait for models to load before screenshots.
