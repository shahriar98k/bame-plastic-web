# PLACEMENT REPORT (account 1)
## Pilot zone P1 (branch feature/dhaka-account-1, commit 3dac866, NOT on main)
Rect x -3350..-2900, z -3620..-2830 (west of metro, between two 14 m roads). Outside all 4 BPEXC rects (code also refuses inside them).
Mechanism: dhaka-bldg.js, hook in buildChunk (4 lines in game1.js). A model replaces the box only if the lot fits the model's proportions (0.62-1.5x; 9-floor along-road axis 0.5-1.5x). Lot collision box is unchanged.
Models: p9 (max 7/chunk), t22 (max 2), soviet (max 1). Max 14 per chunk. Scale to lot, height scale 0.72-1.3, 5 tints.
Result in headless test: 27 placed in 7 chunks. Nearest placement centre to a metro pillar: 116 m (548 pillars checked).
Cost in same camera view (aerial): draw calls 451 -> 499, triangles 358k -> 432k (software GL count, not phone fps).
Switch off: ?nobldg=1.
Not tested: Android, phone fps, real play, traffic/pedestrians near new buildings, 9-floor facade direction (fix applied, not visually confirmed).
Known gap: the area between the two roads is empty ground (map data has no inner roads; infill stops 210 m from a road).

## Update: central zones + inner streets (account 1)
ZONES now: A [-4100,-2780,-4500,-2760], B [-3900,-1900,-2760,-250], C [-1900,-150,-1900,900], D [-1900,1000,-300,1400] (my guess of the central/metro-corridor area; Gulshan/Banani excluded).
Inner streets: 425 polylines, about 194 km, 9 m and 12 m wide (every 3rd line), spacing 120 x 105 m, only in empty blocks (50 m from any road, 60 m from metro, 60 m from landmark rects). Added to road data D.x (3538 roads in the test, was about 3113).
Per chunk: max 9 models (4 nine-floor, 2 T-22, 1 soviet in ~35% of chunks), max ~28k model triangles; models only in chunks within 1 chunk of the player, farther chunks keep boxes and are rebuilt when the player gets near.
Headless test at the pilot block: 55 models in 9 chunks, 219k model triangles, metro pillar distance min 115 m, no page errors. Aerial view: 551 draw calls, 651k triangles (software GL counts). That is heavier than before; phone speed unknown. If slow: lower CAP/max in dhaka-bldg.js or widen street spacing in genstreets.py.
Not tested: Android/phone fps, real driving on the new streets, traffic jams at junctions, pedestrians on new streets, collision against model buildings while driving.

## Account 2 pilot: Dhanmondi Rd 2 / Satmasjid Rd corridor (7 Dec 2026)
- Code: NEW `bldglb.js` (loaded after `ped2.js`). **No edit to game1.js.** Off switch: `?glb=0`. Dhaka map only. Global is `window.BPGLB2` (account 1's loader owns `window.BPGLB`; I renamed mine after finding both wrote the same name). Cache bumped to bp-v97 after rebasing on account 1's bp-v96.
- Zone (game metres, x0,x1,z0,z1): -3780,-3200,-1160,-560. Away from the metro (nearest station Shahbag is ~1.9 km east) and all four protected landmarks.
- How it works: reads the game's own road list `D.x` (roads 7 to 16 m wide), walks along them every 22-36 m on both sides, and puts a GLB building 5.65-8.65 m back from the road edge, with its long side parallel to the road. Every corner is checked with `CARVE.near` so nothing sits on a road, and buildings are checked against each other. Seeded random, so the layout is the same every run.
- Models and caps: hirise 7, p44k 12, apt3d 5, cityapt 2, nyc 1 (about 28 total). Mix is weighted toward mid-rise flats, as Dhanmondi is.
- Performance guard: full model within 220 m, a plain coloured box from 220 to 570 m, hidden beyond (fog ends at 560 m). Worst case triangles if everything were close: ~260k. NOT measured on a phone.
- Existing systems used, not replaced: `BPEXC` (stops the game's procedural houses growing inside our footprints), `BPMED` and `BPMEDX` (chained, so the metro's own median collision still works).
- Tested (headless Chromium, software GL): game starts with no errors; 29 buildings placed; `hit()` returns true at all 29 building centres and false in open ground near them; renders from 4 viewpoints look right. NOT tested: driving into a building, traffic or pedestrians near them, Android, frame rate, the live site.
- Known: the area had no procedural houses to begin with, so the corridor is sparse between buildings. Roads here are only 2 named roads in the data (no small streets). Adding side streets is account 1's road task.
- Coexists with account 1's `dhaka-bldg.js`: zones do not overlap (theirs x -3350..-2900, z -3620..-2830; mine z -1160..-560). Both loaders start with no page errors. Two loaders now exist; they work differently (theirs: game1.js hook inside buildChunk, merged meshes, per plot. Mine: no game1.js edit, road-walk placement, per-building meshes with distance LOD). Suggest we pick one approach before the full rollout.
- Observation for account 1: in my headless test their `BPGLB.stats` stayed at placed 0 / chunks 0 after teleporting into their zone, with my loader off as well, so it is not caused by mine. I could not confirm their zone renders.

## Account 2, 8 Dec 2026: Dhanmondi, Mohammadpur, Mirpur (`bldglb.js` v2 + `dhaka-roads-a2.js`)
- **Streets** (`dhaka-roads-a2.js`, made by `docs-dhaka/tools/genstreets_a2.py`, a port of account 1's generator with the same rules): +109 polylines, about 45 km. Dhanmondi +1.6 km (finer grid, because account 1's streets already fill it), Mohammadpur 10.3 km, Mirpur 33.5 km. It adds to `window.BPROADS` before game1.js reads it, so the game treats them as roads (traffic, footpaths, lots, trees, collision). Off with `?noroads=1`. **These are a generated grid, not the real street plan. The sandbox cannot reach OpenStreetMap, so real Dhanmondi/Mohammadpur/Mirpur streets could not be downloaded.** If real OSM data is supplied later, replace the file.
- **Buildings**: 3 zones, 103 GLB buildings (Dhanmondi 27, Mohammadpur 32, Mirpur 44 requested caps; all caps reached). Different mix per zone (Mirpur and Mohammadpur lean on P-44K slabs and mid-rise; Dhanmondi has the only NYC block).
- **Keep-out** (tested in the running game): corners at least 26 m from the metro line, 60 m from any station, 25 m outside protected-site rectangles (`BPEXC` as it was before we add ours). Measured in the test: nearest building centre 30 m from the metro line, 165 m from a station, none inside the Sher-e-Bangla stadium site.
- **Tested** (headless Chromium, software GL): no page errors; `hit()` true at all 103 centres; 3 renders (streets + buildings + metro viaduct visible clear of them). **Not tested**: driving into buildings, traffic/pedestrian behaviour on the new streets, Android, frame rate, live site.
- **Known**: far buildings (220-570 m) are plain coloured boxes. Dhanmondi's new streets are a modest addition. Mirpur 33 km of new streets is a lot of road for traffic/footpath generation; frame cost unmeasured.

## ARCHITECTURE DECISION (account 2 proposal, for Shahriar and account 1)
Keep both loaders, with separate jobs, instead of picking one:
1. `dhaka-bldg.js` (account 1) = the dense fabric: replaces the game's own plot boxes inside zones, merged per chunk, cheap. Best for many small and mid buildings.
2. `bldglb.js` (account 2) = hero buildings along roads: heavier, per-building meshes with distance LOD, needs no game1.js edit. Best for towers and slabs.
Rules so they never fight: different globals (`BPGLB` vs `BPGLB2`), disjoint zones (account 1 centre/west of metro, account 2 Dhanmondi/Mohammadpur/Mirpur, account 3 Gulshan/Banani), both respect `BPEXC`, `?nobldg=1` and `?glb=0` switch each off. Revisit after an Android frame-rate test.

## Account 2, 8 Dec 2026 (later): 15 designs in the loader
`bldglb.js` now has 15 designs (the 5 first ones + these 10). Caps per zone keep the heavy ones rare (cplx6 only 1, in Mirpur; nyc 1). Test run in the game: 137 buildings (Dhanmondi 36, Mohammadpur 43, Mirpur 58) with 14 of 15 designs in use (re-run after merging account 1 and rebuilding, same result), no page errors, `hit()` true at all 137, none in the stadium site, nearest building 33 m from the metro line and 81 m from a station. NOT tested: frame rate on any device. The extra designs raise worst-case triangles; if a phone is slow, lower the zone caps in `ZONES` first.

## Account 2, 8 Dec 2026 (last batch): 24 designs in the loader
`bldglb.js` now has 24 designs (15 + these 9). Zone limits raised (Dhanmondi 44, Mohammadpur 58, Mirpur 76). Heavy designs are capped (mapt 1 per zone, cplx6 1, nyc 1). See test results below for what was actually run.

## Schools (2026-12-08)
- 44 schools from `schools.js`. Full table: `../SCHOOL_PLACEMENT_REPORT.md`. Console: `BPSCH.list()`.
- 34 areas got one school; 8 big areas (Mirpur 10, Uttara south and central, Jatrabari, Dhanmondi side, Demra, Khilgaon, Banasree) got a second one. Motijheel and Paltan only fit a small school (scale 0.42).
- Each plot is reserved in `OCC`, keeps clear of mosques, the metro and protected rectangles, and was checked for buildings around it.
- Names are generic (area + school). They are not real school names.
- **Test status of the final 24-design build (8 Dec 2026):** the last in-game run (15 designs, 137 buildings, no errors, collisions true at all 137, keep-out distances OK) was done BEFORE the last 9 designs and before merging account 1's schools/pedestrians. After that, the sandbox's headless browser crashed on game start, also with `?glb=0` (my loader off) and on my previous known-good commit, so it looks like the sandbox, not the code. What was checked for the final build: all 24 models render correctly in a contact sheet; static check that every design file exists, every cap names a defined design, and every file is in the sw.js cache list; `node --check` passes. **Please run the game once (any browser) before merging: open Dhanmondi, Mohammadpur and Mirpur, and add `?glb=0` to compare.** Total weight of my 24 models: 21.5 MB.

## Account 2, 9 Dec 2026: Banani and Gulshan (account 3's area; done on Shahriar's instruction, account 3 had not started and had no branch)
- **Important limit:** the game's road data ends near z = -4450 on the east side. Real Gulshan and Banani lie further north (about z -5200 to -6700), outside the map. So only their **southern fringe** (Gulshan-Tejgaon link road side and the Banani edge, as far as roads exist) is covered. Two zones: `banani` x -900..0, `gulshan` x 0..1300, both z -4650..-3700. Account 1's zones A-D do not overlap. If the map is ever extended north, these zones and streets should move with it.
- **Streets:** `dhaka-roads-a2.js` regenerated with the two new zones: Banani 12.4 km, Gulshan 15 km (generated grid, not real plans; spacing wider than Mohammadpur/Mirpur for larger upscale plots). Total file now 175 polylines.
- **Villa estate** (`block2564`, the marchuk 25-64 model): house, garden and glasshouse on a plot, scaled .30-.38 (about 64 x 84 m to 81 x 106 m), lifted 0.1 m so the plot does not flicker against the ground, re-centred. Cap 3 in Gulshan, 1 in Banani. Collision covers the whole plot.
- **Mix**: upscale. No P-44K slabs, abandoned shells or construction sites in these two zones; towers (hirise, highrise, b124, towerres, cplx0/2/4), mid-rise blocks and the estates. Zone limits: Banani 34, Gulshan 44.
- Loader now also rejects any placement where a street crosses the middle of a big footprint (before it only checked corners and edge midpoints).
- **Verified offline** (my real `bldglb.js` run in Node against the game's real road, metro and station data, with an approximation of the game's road-clearance function): 253 buildings in the five zones (Dhanmondi 44, Mohammadpur 58, Mirpur 76, Banani 33, Gulshan 42), 4 villa estates, none on a road, nearest building 37 m from the metro line and 99 m from a station. **Not verified**: anything visual or in the running game. The sandbox's headless browser crashed on game start (also with my loader off and on earlier good commits), so I could not render these two zones. Frame rate on any device is still unknown; this adds more buildings and about 1.5 MB (estate) plus 27 km of streets.
- Account 3: please review and adjust or replace these zones if you have a better plan; nothing here blocks you (own global `BPGLB2`, own zones).

## Account 2, 9 Dec 2026 (later): Banani and Gulshan extended north (Shahriar's decision: generate the streets)
- Zones now run to z = -6800 (banani x -900..0, gulshan x 0..1300), where the real areas are. The game's own road data ends near z -4450, so **everything north of that is generated** (46 km Banani, 59.5 km Gulshan; grid, not real plans; they join the existing fringe roads where they meet). No world boundary exists in game1.js that would block this.
- Offline check (real `bldglb.js` on the game's real road/metro/station data, approximate road-clearance): 317 buildings in the 5 zones (Banani 60, Gulshan 79, Dhanmondi 44, Mohammadpur 58, Mirpur 76), 7 villa estates, none on a road, nearest 29 m from the metro line, 127 m from a station. NOT run in the game (sandbox browser crashes) and no frame-rate test. The streets file is now 213 polylines, 77 KB.
- Replaces the earlier note that only the southern fringe was covered. Still open: replace the generated streets with real OSM data if it ever becomes available.
