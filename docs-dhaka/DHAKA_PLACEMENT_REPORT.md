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
