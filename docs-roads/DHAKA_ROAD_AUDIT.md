# DHAKA ROAD AUDIT (phase 1, data scan only; no driving test)
- Mapped roads (OSM): 2420, about 1023.7 km.
- Generated inner streets (dhaka-roads.js): 425, about 194 km (9 m and 12 m).
- Widths (m): 7 x62, 8 x248, 9 x1126, 10 x493, 12 x557, 14 x236, 16 x123 (all roads together).
- Road ends touching no other road within about 6 m: 1234 (727 on mapped roads). Many are real
  cul-de-sacs or the map edge. Mass snapping them blind could join roads that should not join, so
  none were changed. First samples (road, width, x, z): (0,10,-7948,12908), (0,10,-3568,17481),
  (1,9,-8644,15153), (2,9,-10026,14464), (3,9,-9451,14699), (5,16,-9618,14942).
- Protected and untouched: Sangsad, Baitul Mukarram, both stadiums, metro line and stations.
- Not done: dead-end review in game, GLB placement, traffic and police route check.
