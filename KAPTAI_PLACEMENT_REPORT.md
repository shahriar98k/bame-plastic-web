# KAPTAI_PLACEMENT_REPORT

Branch: `feature/kaptai-account-1` (local only, not pushed). Units are metres. Ground is flat (y = 0).
Road slots keep their old collision box (special buildings get a bigger box). The villa gets its own box (about 45% x 40% of the model).
Kinds: house = kc-house; oldhouse; stilt; v0-v5 = village houses (kc-village node b0-b5); school/gas/garage/office; villa.

| # | asset | x | z | yaw° | scale | size m (w x h x d) | area | status |
|---|---|---|---|---|---|---|---|---|
| 1 | school | 2125.6 | 1653.6 | 170 | 0.73 | 9.6x4x5.9 | Brick Field | road slot; pilot, local only |
| 2 | office | 2199.2 | 1672.5 | 158 | 8.67 | 10.8x17.3x17.3 | Brick Field | road slot; pilot, local only |
| 3 | gas | 2237.8 | 1691.8 | 155 | 0.8 | 9x3x4.3 | Brick Field | road slot; pilot, local only |
| 4 | garage | 2241.1 | 1657.7 | -26 | 0.81 | 10.1x3.9x5.1 | Brick Field | road slot; pilot, local only |
| 5 | villa | 2186.2 | 1731.7 | 158 | 0.75 | 38.4x7.6x31.7 | Brick Field | open ground, own collision box; pilot, local only |
| 6 | house | 2131.4 | 1623 | -10 | 1.32 | 6.6x7.5x6.8 | Brick Field | road slot; pilot, local only |
| 7 | house | 2135.9 | 1655.2 | 170 | 1.27 | 6.3x6.8x6.5 | Brick Field | road slot; pilot, local only |
| 8 | v1 | 2142.4 | 1625.6 | -10 | 0.91 | 7.1x4.8x8 | Brick Field | road slot; pilot, local only |
| 9 | oldhouse | 2147.3 | 1659.1 | 170 | 1.25 | 9.1x5.3x9.2 | Brick Field | road slot; pilot, local only |
| 10 | stilt | 2154.7 | 1626.9 | -10 | 1.11 | 7.9x6.9x10 | Brick Field | road slot; pilot, local only |
| 11 | v3 | 2160 | 1660.1 | 164 | 0.76 | 10.7x4.4x5.9 | Brick Field | road slot; pilot, local only |
| 12 | v4 | 2167.7 | 1629.3 | -16 | 0.88 | 6.8x5.1x12.3 | Brick Field | road slot; pilot, local only |
| 13 | house | 2169.5 | 1661.6 | 164 | 1.35 | 6.8x6.8x7 | Brick Field | road slot; pilot, local only |
| 14 | house | 2176.7 | 1632.7 | -16 | 1.43 | 7.2x7x7.4 | Brick Field | road slot; pilot, local only |
| 15 | stilt | 2178.3 | 1666 | 164 | 1.06 | 7.6x6.6x9.6 | Brick Field | road slot; pilot, local only |
| 16 | oldhouse | 2187.1 | 1635.5 | -16 | 1.24 | 9x5.3x9.1 | Brick Field | road slot; pilot, local only |
| 17 | house | 2198.5 | 1640.2 | -22 | 1.24 | 6.2x6.3x6.4 | Brick Field | road slot; pilot, local only |
| 18 | house | 2207.7 | 1643.7 | -22 | 1.27 | 6.3x7.2x6.5 | Brick Field | road slot; pilot, local only |
| 19 | stilt | 2219.1 | 1647 | -22 | 1.03 | 7.4x6.4x9.3 | Brick Field | road slot; pilot, local only |
| 20 | v0 | 2219.4 | 1680.7 | 154 | 0.82 | 7.4x4.3x6.8 | Brick Field | road slot; pilot, local only |
| 21 | v0 | 2231.1 | 1653 | -26 | 1 | 9x5.2x8.2 | Brick Field | road slot; pilot, local only |
| 22 | house | 2247.7 | 1697.4 | 161 | 1.24 | 6.2x6x6.4 | Brick Field | road slot; pilot, local only |
| 23 | v5 | 2257.8 | 1701.1 | 161 | 0.7 | 9.9x4.1x5.4 | Brick Field | road slot; pilot, local only |
| 24 | house | 2259.3 | 1668.4 | -19 | 1.38 | 6.9x6.7x7.1 | Brick Field | road slot; pilot, local only |
| 25 | oldhouse | 2269.1 | 1709.7 | 123 | 1.25 | 9.1x5.3x9.2 | Brick Field | road slot; pilot, local only |
| 26 | house | 2269.3 | 1672.1 | -19 | 1.4 | 7x7.8x7.2 | Brick Field | road slot; pilot, local only |
| 27 | v1 | 2280.9 | 1678.8 | -35 | 0.9 | 7x4.7x7.9 | Brick Field | road slot; pilot, local only |
| 28 | stilt | 2294.9 | 1688.7 | -57 | 1.03 | 7.4x6.5x9.3 | Brick Field | road slot; pilot, local only |
| 29 | v4 | 2304.1 | 1705.3 | -78 | 0.71 | 5.4x4.1x9.9 | Brick Field | road slot; pilot, local only |
| 30 | house | 2304.7 | 1726.2 | -107 | 1.27 | 6.3x6x6.5 | Brick Field | road slot; pilot, local only |

To print this table from the running game: `KCITY.report()` in the browser console. Models load a little after the page; the office and old house are the biggest.
