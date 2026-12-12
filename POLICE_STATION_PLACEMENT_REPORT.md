# POLICE_STATION_PLACEMENT_REPORT

Actual implementation coordinates (game units = metres, `police.js`, tables `ST_D`, `ST_K`). Rotation `rotY` = group `rotation.y` (front of the building, local +Z, faces the road). Scale = uniform model scale. Plot sizes: a 42x38 m, b 28x32 m, c 30x30 m. Positions were found by an automatic search for a free lot with a road in front of the gate (no building/collider/metro/reserved-cell/water overlap), starting from the thana's fitted position; "offset" is the distance from that fitted position.

## Kaptai map

| Station | Model | x | z | rotY | scale | offset |
|---|---|---|---|---|---|---|
| Kaptai Thana | c (Indian modern, `police-station-c-v1.glb`) | -51.7 | 52.4 | 3.1416 | 9 | 272 m |

Kaptai's only station. Site: main road in the town-centre area, on grass, road in front of the gate, mosque next to it. The earlier Notun Bazar candidates were rejected (a mosque courtyard in front of the gate, then the reservoir).

## Dhaka map

| # | Station | Model | x | z | rotY | scale | offset from fitted centre (m) |
|---|---|---|---|---|---|---|---|
| 1 | Adabor Thana | a | -4955.1 | -4598 | 0.4089 | 0.5 | 135 |
| 2 | Badda Thana | a | 309.7 | -4405.4 | 0.426 | 0.5 | 492 |
| 3 | Banani Thana | a | -1138.3 | -6460.8 | 1.4207 | 0.5 | 102 |
| 4 | Bangshal Thana | b | -206.2 | 1534.8 | 1.2087 | 3.8 | 41 |
| 5 | Bhashantek Thana | a | -2343.6 | -7303.9 | -0.7168 | 0.5 | 588 |
| 6 | Chackbazar Thana | b | -1314.7 | 1595.4 | 1.2003 | 3.8 | 83 |
| 7 | Darus Salam Thana | a | -4353 | -5287 | 1.4645 | 0.5 | 423 |
| 8 | Dhanmondi Thana | a | -3431 | -1669 | 1.5708 | 0.5 | 25 |
| 9 | Gandaria Thana | b | 452.7 | 2307.2 | 2.6428 | 3.8 | 24 |
| 10 | Gulshan Thana | a | -1060.3 | -6324.8 | -1.7124 | 0.5 | 412 |
| 11 | Hatirjheel Thana | c | -191.9 | -2439 | 0.3669 | 9 | 36 |
| 12 | Hazaribagh Thana | b | -4069.3 | 383.3 | -0.5323 | 3.8 | 65 |
| 13 | Jatrabari Thana | b | 1879.4 | 2150 | -1.8565 | 3.8 | 67 |
| 14 | Kalabagan Thana | c | -2700 | -1963.4 | 0 | 9 | 20 |
| 15 | Kamrangirchar Thana | b | -2724.7 | 1325.9 | 2.5041 | 3.8 | 274 |
| 16 | Khilgaon Thana | c | 1690.9 | -1204.7 | -1.5138 | 9 | 226 |
| 17 | Kotwali Thana | b | -420.7 | 2362 | -3.0874 | 3.8 | 60 |
| 18 | Lalbagh Thana | b | -2088.1 | 1354.1 | -1.0404 | 3.8 | 68 |
| 19 | Mirpur Model Thana | a | -4706.8 | -8557.5 | 2.9645 | 0.5 | 121 |
| 20 | Mohammadpur Thana | a | -4938.6 | -2798.7 | 0.6456 | 0.5 | 107 |
| 21 | Motijheel Thana | b | 1211.4 | 111.5 | -2.9297 | 3.8 | 576 |
| 22 | Mugda Thana | c | 1799.4 | -128.3 | 1.5133 | 9 | 127 |
| 23 | New Market Thana | b | -2289.1 | -321.5 | 3.1416 | 3.8 | 14 |
| 24 | Pallabi Thana | a | -4821.2 | -10127.6 | -3.0893 | 0.5 | 13 |
| 25 | Paltan Model Thana | b | -723.2 | -220.2 | -1.5708 | 3.8 | 526 |
| 26 | Ramna Model Thana | b | -960.3 | -913.8 | 0.3222 | 3.8 | 21 |
| 27 | Rampura Thana | a | 770.5 | -2827.4 | -2.0105 | 0.5 | 33 |
| 28 | Rupnagar Thana | a | -5509 | -9076.8 | -1.4593 | 0.5 | 16 |
| 29 | Sabujbag Thana | c | 1878.6 | -113.2 | -1.6153 | 9 | 250 |
| 30 | Shah Ali Thana | a | -5428.2 | -8464.4 | 1.8398 | 0.5 | 55 |
| 31 | Shahbag Thana | b | -1562 | -846.5 | 3.1416 | 3.8 | 34 |
| 32 | Shahjahanpur Thana | b | 889 | 933.8 | 1.5708 | 3.8 | 20 |
| 33 | Sher-e-Bangla Nagar Thana | c | -3095.5 | -4521.5 | 0.1327 | 9 | 71 |
| 34 | Sutrapur Thana | b | 128.2 | 1938 | -1.6026 | 3.8 | 32 |
| 35 | Tejgaon Thana | c | -1688.1 | -3407.8 | 1.0963 | 9 | 11 |
| 36 | Tejgaon Industrial Area Thana | c | -1148.5 | -3347.5 | -0.138 | 9 | 4 |
| 37 | Uttara East Thana | a | -3611 | -14287.3 | -1.9902 | 0.5 | 133 |
| 38 | Uttara West Thana | a | -5267.2 | -13957.1 | -0.1351 | 0.5 | 30 |
| 39 | Wari Thana | b | 551.4 | 1858.3 | -0.0376 | 3.8 | 218 |

39 Dhaka stations. Offsets up to ~590 m (Bhashantek 588, Motijheel 576, Paltan Model 515, Badda 492): the dense core has almost no free lots. Given the map-fit error (~470 m RMS, see POLICE_JURISDICTION_REPORT.md) these are approximate positions, not surveyed ones.

## Compound
Each station: paved plot, boundary wall (1.9 m) with an 8 m gate gap, blue gate piers with a name beam (English + Bengali), roadside name board, parking bays, entrance path, driveway to the road, flag, lamps, trees, two stored barricades (one panel, one spike) inside the gate, wall + building colliders (`XBB`), reserved infill cells (`OCC`). The supplied GLB is untouched apart from scale/ground alignment.
