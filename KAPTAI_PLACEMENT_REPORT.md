# KAPTAI_PLACEMENT_REPORT

Branch: `feature/kaptai-account-1` (local only, not pushed). Coordinates are game units (metres). Ground is flat, y = 0.
The collision box of each slot is kept. Special buildings use a bigger box.

| # | asset | x | z | yaw° | scale | size m (w x h x d) | area | status |
|---|---|---|---|---|---|---|---|---|
| 1 | school | 2125.6 | 1653.6 | 170 | 0.73 | 9.6x4x5.9 | Brick Field | pilot, local only |
| 2 | office | 2199.2 | 1672.5 | 158 | 8.67 | 10.8x17.3x17.3 | Brick Field | pilot, local only |
| 3 | gas | 2237.8 | 1691.8 | 155 | 0.8 | 9x3x4.3 | Brick Field | pilot, local only |
| 4 | garage | 2241.1 | 1657.7 | -26 | 0.81 | 10.1x3.9x5.1 | Brick Field | pilot, local only |
| 5 | house | 2135.9 | 1655.2 | 170 | 1.27 | 6.3x6.8x6.5 | Brick Field | pilot, local only |
| 6 | house | 2147.3 | 1659.1 | 170 | 1.3 | 6.5x6.3x6.7 | Brick Field | pilot, local only |
| 7 | house | 2160 | 1660.1 | 164 | 1.32 | 6.6x7.3x6.8 | Brick Field | pilot, local only |
| 8 | house | 2169.5 | 1661.6 | 164 | 1.35 | 6.8x6.8x7 | Brick Field | pilot, local only |
| 9 | house | 2178.3 | 1666 | 164 | 1.38 | 6.9x7.8x7.1 | Brick Field | pilot, local only |
| 10 | house | 2219.4 | 1680.7 | 154 | 1.43 | 7.2x6.7x7.4 | Brick Field | pilot, local only |
| 11 | house | 2247.7 | 1697.4 | 161 | 1.24 | 6.2x6x6.4 | Brick Field | pilot, local only |
| 12 | house | 2257.8 | 1701.1 | 161 | 1.27 | 6.3x7x6.5 | Brick Field | pilot, local only |
| 13 | house | 2269.1 | 1709.7 | 123 | 1.3 | 6.5x6.5x6.7 | Brick Field | pilot, local only |
| 14 | house | 2131.4 | 1623 | -10 | 1.32 | 6.6x7.5x6.8 | Brick Field | pilot, local only |
| 15 | house | 2142.4 | 1625.6 | -10 | 1.35 | 6.8x7x7 | Brick Field | pilot, local only |
| 16 | house | 2154.7 | 1626.9 | -10 | 1.38 | 6.9x6.5x7.1 | Brick Field | pilot, local only |
| 17 | house | 2167.7 | 1629.3 | -16 | 1.4 | 7x7.5x7.2 | Brick Field | pilot, local only |
| 18 | house | 2176.7 | 1632.7 | -16 | 1.43 | 7.2x7x7.4 | Brick Field | pilot, local only |
| 19 | house | 2187.1 | 1635.5 | -16 | 1.46 | 7.3x8.1x7.5 | Brick Field | pilot, local only |
| 20 | house | 2198.5 | 1640.2 | -22 | 1.24 | 6.2x6.3x6.4 | Brick Field | pilot, local only |
| 21 | house | 2207.7 | 1643.7 | -22 | 1.27 | 6.3x7.2x6.5 | Brick Field | pilot, local only |
| 22 | house | 2219.1 | 1647 | -22 | 1.3 | 6.5x6.7x6.7 | Brick Field | pilot, local only |
| 23 | house | 2231.1 | 1653 | -26 | 1.32 | 6.6x6.2x6.8 | Brick Field | pilot, local only |
| 24 | house | 2259.3 | 1668.4 | -19 | 1.38 | 6.9x6.7x7.1 | Brick Field | pilot, local only |
| 25 | house | 2269.3 | 1672.1 | -19 | 1.4 | 7x7.8x7.2 | Brick Field | pilot, local only |
| 26 | house | 2280.9 | 1678.8 | -35 | 1.43 | 7.2x7.2x7.4 | Brick Field | pilot, local only |
| 27 | house | 2294.9 | 1688.7 | -57 | 1.46 | 7.3x8.3x7.5 | Brick Field | pilot, local only |
| 28 | house | 2304.1 | 1705.3 | -78 | 1.24 | 6.2x6.5x6.4 | Brick Field | pilot, local only |
| 29 | house | 2304.7 | 1726.2 | -107 | 1.27 | 6.3x6x6.5 | Brick Field | pilot, local only |

House slots use `kc-house-v1` with a tint, a mirror and a small height change (see `kcity.js`).
To print this table from the running game, type `KCITY.report()` in the console.
