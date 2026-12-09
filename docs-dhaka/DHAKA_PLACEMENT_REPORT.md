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


## Schools (2026-12-08)
- 44 schools from `schools.js`. Full table: `../SCHOOL_PLACEMENT_REPORT.md`. Console: `BPSCH.list()`.
- 34 areas got one school; 8 big areas (Mirpur 10, Uttara south and central, Jatrabari, Dhanmondi side, Demra, Khilgaon, Banasree) got a second one. Motijheel and Paltan only fit a small school (scale 0.42).
- Each plot is reserved in `OCC`, keeps clear of mosques, the metro and protected rectangles, and was checked for buildings around it.
- Names are generic (area + school). They are not real school names.
