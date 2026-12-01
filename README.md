# বামে প্লাস্টিক – web version

Every push to `main` updates the live game (GitHub Pages / Vercel) automatically.
Players who already have the page open get an "update" notice within ~5 minutes; the Android app loads this site, so it updates too.

## Turn on the shared leaderboard (one time, free)
1. Create a free project at https://supabase.com (any name, any region).
2. Open **SQL Editor → New query**, paste the whole of `supabase/setup.sql`, press **Run**.
3. Open **Project Settings → API** and copy **Project URL** and the **anon public** key.
4. Put them into `config.js`:
   `window.BP_CFG={SUPABASE_URL:'https://xxxx.supabase.co',SUPABASE_KEY:'eyJ...'};`
5. Commit. Done – daily / weekly / monthly top-20 now covers all players.

The anon key is meant to be public. Players can only call two functions (`submit_score`, `get_top`); they cannot read or edit the table.
Scores are checked for range (0 – 100,000,000) and limited to one submit per 20 s per device, but a determined cheater can still send fake scores.

## Credits
- Car model "mercedes-benz amg c63 dtm mk III" by amogusstrikesback2 (Sketchfab), licence CC BY 4.0 — https://sketchfab.com/3d-models/mercedes-benz-amg-c63-dtm-mk-iii-248bbea6a38e42c88a796582a568b366 (file: models/c63-dtm-v1.glb, used unmodified).
- GLTFLoader.js: three.js r128 examples (MIT).
- Car model "2027 Lamborghini Revuelto SV" by HYPR:IMPS 3D (Sketchfab), licence CC BY 4.0 — https://sketchfab.com/3d-models/2027-lamborghini-revuelto-sv-031cf08c87154c228d1eee6f9d582cca (file: models/revuelto-sv-v1.glb, optimised copy: fewer triangles, smaller textures, wheel pivots added; paint/design unchanged).
- Car model "2014 Mercedes-Benz C 63 AMG DTM" by Ddiaz Design (Sketchfab), licence CC BY-NC-SA 4.0 (non-commercial; this modified copy is shared under the same licence) — https://sketchfab.com/3d-models/2014-mercedes-benz-c-63-amg-dtm-9657f0b80ad34a319d30a8fe085eef4f (file: models/c63-2014-dtm-v1.glb, optimised copy: fewer triangles, wheel pivots, nose to -Z; livery unchanged).
- Car model "2024 LB★Silhouette WORKS Murcielago GT EVO" by Ddiaz Design (Sketchfab), licence CC BY-NC-SA 4.0 (non-commercial; this modified copy is shared under the same licence) — https://sketchfab.com/3d-models/2024-lbsilhouette-works-murcielago-gt-evo-64f859d01c9345429874513cf561ec12 (file: models/murcielago-gt-evo-v1.glb, optimised copy: fewer triangles, smaller textures, wheel pivots; design unchanged).
- Car model "2011 Nissan GT-R GT1 Sumo Power GT 21" by Ddiaz Design (Sketchfab), licence CC BY-NC-SA 4.0 (non-commercial; this modified copy is shared under the same licence) — https://sketchfab.com/3d-models/2011-nissan-gt-r-gt1-sumo-power-gt-21-716989511228413d92d30301da144f24 (file: models/gtr1-v1.glb, reduced for real-time use)
- Car model "2026 Porsche 918 Spyder Asphalt Edition" by Ddiaz Design (Sketchfab), licence CC BY-NC-SA 4.0 (non-commercial; this modified copy is shared under the same licence) — https://sketchfab.com/3d-models/2026-porsche-918-spyder-asphalt-edition-af0c8754a78f48729e3ca5a4adc0c7ae (file: models/porsche-918-asphalt-v1.glb, optimised copy: fewer triangles, smaller textures, wheel pivots; design unchanged).
- Car model "2025 BMW M4 GT3 EVO G82" by Ddiaz Design (Sketchfab), licence CC BY-NC-SA 4.0 (non-commercial; this modified copy is shared under the same licence) — https://sketchfab.com/3d-models/2025-bmw-m4-gt3-evo-g82-113f83dd87064697a5ec2511d280b9d5 (file: models/bmw-m4-gt3-evo-v1.glb, optimised copy: fewer triangles, smaller textures, wheel pivots; design unchanged).
- Car model "2010 Lamborghini Murcielago LP670-4 SuperVeloce" by Ddiaz Design (Sketchfab), licence CC BY 4.0 — https://sketchfab.com/3d-models/2010-lamborghini-murcielago-lp670-4-superveloce-4d95ec9f7cff4763a893ab5d18d84063 (file: models/murcielago-sv-2010-v1.glb, optimised copy: fewer triangles, smaller textures, wheel pivots; design unchanged).
- Car model "Lamborghini AVENTADOR GT Evo" (LB★Silhouette Works) by Ddiaz Design (Sketchfab), licence CC BY-NC-SA 4.0 (non-commercial; this modified copy is shared under the same licence) — https://sketchfab.com/3d-models/2022-lamborghini-aventador-gt-evo-lbsilhouette-e1a732819b644f409fe39887b48d983e (file: models/aventador-gt-evo-2011-v1.glb, optimised copy: fewer triangles, smaller textures, wheel pivots; design unchanged).
- Car model "2015 Lamborghini Huracan LP610-4" by Ddiaz Design (Sketchfab), licence CC BY-NC-SA 4.0 (non-commercial; this modified copy is shared under the same licence) — https://sketchfab.com/3d-models/2015-lamborghini-huracan-lp610-4-6857c07260714cbbbb3b4b1d7087604f (file: models/huracan-lp610-2015-v1.glb, optimised copy: fewer triangles, smaller textures, wheel pivots; design unchanged).
- Car model "2020 Mercedes-Benz AMG GT3" by Ddiaz Design (Sketchfab), licence CC BY-NC-SA 4.0 (non-commercial; this modified copy is shared under the same licence) — https://sketchfab.com/3d-models/2020-mercedes-benz-amg-gt3-758daf8084624e8faefa509e845607bd (file: models/amg-gt3-2020-v1.glb, optimised copy: fewer triangles, smaller textures, wheel pivots; design unchanged).
- Car model "2014 Lamborghini Veneno Roadster" by Ddiaz Design (Sketchfab), licence CC BY 4.0 — https://sketchfab.com/3d-models/2014-lamborghini-veneno-roadster-73aa3eac51fc4b59a51a5cca0eb24b01 (file: models/lamborghini-veneno-v1.glb, optimised copy: fewer triangles, smaller textures, wheel pivots; paint/design unchanged).
- Car model "1982 Porsche 930 911 Turbo 3.3" by Ddiaz Design (Sketchfab), licence CC BY-NC-SA 4.0 (non-commercial; this modified copy is shared under the same licence) — https://sketchfab.com/3d-models/1982-porsche-930-911-turbo-33-4cbde48bef674e15b50a891f0fea04c5 (file: models/porsche-930-turbo-1982-v1.glb, optimised copy: merged meshes, smaller textures, nose to -Z, wheel pivots; livery unchanged).
