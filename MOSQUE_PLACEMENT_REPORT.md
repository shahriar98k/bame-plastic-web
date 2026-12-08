# MOSQUE_PLACEMENT_REPORT

Positions are read from the running game (`BPMOS.inst`), not typed by hand.

## Summary

- Dhaka: 176 mosques (133 small, 37 medium, 6 landmark) + the Hatirjheel Islamic Center park. Kaptai: 5 new mosques + 1 replacement.
- Every Dhaka mosque stands on a **main road (12 m or wider)**, its front edge within about 1.5 m of the sidewalk, gate facing the road. Each spot was checked in the running game for free ground and for buildings around it (empty areas were dropped).
- Keeps 60 m or more from Baitul Mukarram, Sangsad and both stadiums, 250 m from the Hatirjheel park, and clear of the metro line. Mosques are at least 300 m apart (landmarks 480 m).
- Code: `mosques.js` (no change to `game1.js`). Models: `models/mosque-*-v1.glb` (+ `-lod.glb`). Cache: `sw.js`.
- Browser console: `BPMOS.list()`, `BPMOS.goto('DHK-01')`, `BPMOS.dbg`.

## Protected (not touched)

- বড় মসজিদ, Kaptai (927, 1296): unchanged.
- বায়তুল মোকারম, Dhaka (anchor 225, 332): unchanged.

## Removed / replaced

- Kaptai জেটিঘাট mosque (old model at -18, 48 and its collider): removed. Replaced by KAP-00, same spot, same sign text.

## Placements

Y is ground level (flat map). Rot° is the Y rotation; the gate faces the road. DHK-01 to DHK-36 keep their first IDs but were moved onto main roads; DHK-37 onward are new.

| ID | Map | Area | Model file | X | Y | Z | Rot° | Scale | Category | Notes |
|---|---|---|---|---|---|---|---|---|---|---|
| DHK-01 | Dhaka | Shahbag | mosque-golden-v1.glb | -1506 | 0.00 | -848 | 87 | 0.95 | ছোট |  |
| DHK-02 | Dhaka | Dhaka University | mosque-cami-v1.glb | -958 | 0.00 | -260 | 308 | 0.5 | মাঝারি |  |
| DHK-03 | Dhaka | Motijheel | mosque-orange-v1.glb | 1160 | 0.00 | 904 | 270 | 1.05 | মাঝারি |  |
| DHK-04 | Dhaka | Kakrail | mosque-cartoon-v1.glb | 131 | 0.00 | -945 | 237 | 0.95 | ছোট |  |
| DHK-05 | Dhaka | Karwan Bazar | mosque-orange-v1.glb | -1763 | 0.00 | -2052 | 290 | 1.2 | মাঝারি |  |
| DHK-06 | Dhaka | Moghbazar-Mouchak | mosque-cami-v1.glb | 186 | 0.00 | -1409 | 142 | 0.4 | ছোট |  |
| DHK-07 | Dhaka | Farmgate | mosque-orange-v1.glb | -2364 | 0.00 | -2967 | 3 | 0.85 | ছোট |  |
| DHK-08 | Dhaka | Bijoy Sarani | mosque-bismillah-v1.glb | -2827 | 0.00 | -3737 | 98 | 0.45 | ছোট | Small scale (original has floating minaret caps) |
| DHK-09 | Dhaka | Agargaon | mosque-cami-v1.glb | -3065 | 0.00 | -5110 | 286 | 0.7 | মাঝারি |  |
| DHK-10 | Dhaka | Satmasjid Road (Mohammadpur) | mosque-cami-v1.glb | -3410 | 0.00 | -2218 | 118 | 1 | ল্যান্ডমার্ক |  |
| DHK-11 | Dhaka | Outer Circular Road (Malibagh) | mosque-lattice-v1.glb | 888 | 0.00 | -740 | 62 | 0.6 | ছোট |  |
| DHK-12 | Dhaka | Khilgaon | mosque-cartoon-v1.glb | 1673 | 0.00 | -1237 | 274 | 0.9 | ছোট |  |
| DHK-13 | Dhaka | Banasree | mosque-orange-v1.glb | 4562 | 0.00 | -1984 | 170 | 0.8 | ছোট |  |
| DHK-14 | Dhaka | Basabo | mosque-lattice-v1.glb | 2727 | 0.00 | -3306 | 176 | 0.6 | ছোট |  |
| DHK-15 | Dhaka | Jatrabari | mosque-green4-v1.glb | 1925 | 0.00 | 2235 | 324 | 0.8 | মাঝারি |  |
| DHK-16 | Dhaka | Doyagonj | mosque-bismillah-v1.glb | 1689 | 0.00 | 2457 | 203 | 0.45 | ছোট | Small scale (original has floating minaret caps) |
| DHK-17 | Dhaka | Bangshal (Old Dhaka) | mosque-golden-v1.glb | -214 | 0.00 | 1681 | 89 | 0.8 | ছোট |  |
| DHK-18 | Dhaka | Armanitola (Old Dhaka) | mosque-lattice-v1.glb | -671 | 0.00 | 2191 | 222 | 0.95 | মাঝারি |  |
| DHK-19 | Dhaka | Mitford | mosque-cartoon-v1.glb | -1077 | 0.00 | 2418 | 155 | 0.85 | ছোট |  |
| DHK-20 | Dhaka | Azimpur | mosque-bismillah-v1.glb | -3237 | 0.00 | 1364 | 319 | 0.45 | ছোট | Small scale (original has floating minaret caps) |
| DHK-21 | Dhaka | Mirpur Road (Dhanmondi side) | mosque-cartoon-v1.glb | -3999 | 0.00 | -3326 | 119 | 1.55 | মাঝারি |  |
| DHK-22 | Dhaka | Bosila | mosque-lattice-v1.glb | -5353 | 0.00 | -2143 | 284 | 0.58 | ছোট |  |
| DHK-23 | Dhaka | Shewrapara | mosque-green4-v1.glb | -3538 | 0.00 | -6484 | 292 | 0.45 | ছোট |  |
| DHK-24 | Dhaka | Kazipara | mosque-bismillah-v1.glb | -3901 | 0.00 | -7409 | 291 | 0.5 | ছোট | Small scale (original has floating minaret caps) |
| DHK-25 | Dhaka | Mirpur 10 | mosque-cami-v1.glb | -4275 | 0.00 | -8405 | 285 | 0.5 | মাঝারি |  |
| DHK-26 | Dhaka | Mirpur 11 | mosque-cartoon-v1.glb | -4577 | 0.00 | -9589 | 284 | 0.95 | ছোট |  |
| DHK-27 | Dhaka | Rupnagar (Mirpur) | mosque-green4-v1.glb | -4657 | 0.00 | -9948 | 279 | 0.45 | ছোট |  |
| DHK-28 | Dhaka | Pallabi | mosque-golden-v1.glb | -4684 | 0.00 | -10348 | 271 | 0.9 | ছোট |  |
| DHK-29 | Dhaka | Kalshi | mosque-orange-v1.glb | -3422 | 0.00 | -10348 | 93 | 0.82 | ছোট |  |
| DHK-30 | Dhaka | Uttara South | mosque-cartoon-v1.glb | -3536 | 0.00 | -11623 | 330 | 0.92 | ছোট |  |
| DHK-31 | Dhaka | Uttara Central | mosque-green4-v1.glb | -5998 | 0.00 | -14648 | 247 | 0.45 | ছোট |  |
| DHK-32 | Dhaka | Uttara North | mosque-lattice-v1.glb | -5821 | 0.00 | -15118 | 273 | 0.72 | মাঝারি |  |
| DHK-33 | Dhaka | Demra Road | mosque-golden-v1.glb | 4154 | 0.00 | 2164 | 20 | 0.82 | ছোট |  |
| DHK-34 | Dhaka | Sher-e-Bangla Nagar side (Tejgaon Link) | mosque-lattice-v1.glb | -2098 | 0.00 | -3502 | 185 | 1 | মাঝারি |  |
| DHK-35 | Dhaka | Paltan | mosque-cartoon-v1.glb | -90 | 0.00 | 503 | 357 | 0.9 | ছোট |  |
| DHK-36 | Dhaka | Gendaria | mosque-bismillah-v1.glb | 341 | 0.00 | 2090 | 316 | 0.44 | ছোট | Small scale (original has floating minaret caps) |
| DHK-37 | Dhaka | Dhaka main road | mosque-cami-v1.glb | -1129 | 0.00 | -2258 | 36 | 0.4 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-38 | Dhaka | Dhaka main road | mosque-green4-v1.glb | -1256 | 0.00 | -1615 | 18 | 0.45 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-39 | Dhaka | Dhaka main road | mosque-orange-v1.glb | -794 | 0.00 | -1782 | 19 | 0.8 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-40 | Dhaka | Dhaka main road | mosque-lattice-v1.glb | -2895 | 0.00 | -2852 | 183 | 0.72 | মাঝারি | Sign name is a generic mosque name, not a real one |
| DHK-41 | Dhaka | Dhaka main road | mosque-bismillah-v1.glb | 241 | 0.00 | -1822 | 269 | 0.45 | ছোট | Small scale (original has floating minaret caps); Sign name is a generic mosque name, not a real one |
| DHK-42 | Dhaka | Dhaka main road | mosque-golden-v1.glb | -1369 | 0.00 | -3515 | 351 | 0.9 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-43 | Dhaka | Dhaka main road | mosque-cami-v1.glb | -3287 | 0.00 | -3534 | 185 | 0.4 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-44 | Dhaka | Dhaka main road | mosque-golden-v1.glb | -2793 | 0.00 | -1018 | 282 | 1.15 | মাঝারি | Sign name is a generic mosque name, not a real one |
| DHK-45 | Dhaka | Dhaka main road | mosque-lattice-v1.glb | 323 | 0.00 | -2148 | 61 | 0.6 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-46 | Dhaka | Dhaka main road | mosque-green4-v1.glb | -2082 | 0.00 | -734 | 352 | 0.45 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-47 | Dhaka | Dhaka main road | mosque-cartoon-v1.glb | -1134 | 0.00 | -2798 | 261 | 0.9 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-48 | Dhaka | Dhaka main road | mosque-bismillah-v1.glb | -1218 | 0.00 | -4732 | 117 | 0.45 | ছোট | Small scale (original has floating minaret caps); Sign name is a generic mosque name, not a real one |
| DHK-49 | Dhaka | Dhaka main road | mosque-golden-v1.glb | -3606 | 0.00 | -4782 | 17 | 0.9 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-50 | Dhaka | Dhaka main road | mosque-cami-v1.glb | -1685 | 0.00 | -3460 | 181 | 0.5 | মাঝারি | Sign name is a generic mosque name, not a real one |
| DHK-51 | Dhaka | Dhaka main road | mosque-cartoon-v1.glb | 1120 | 0.00 | -3646 | 62 | 0.9 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-52 | Dhaka | Dhaka main road | mosque-orange-v1.glb | 1528 | 0.00 | -3792 | 331 | 0.8 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-53 | Dhaka | Dhaka main road | mosque-lattice-v1.glb | 846 | 0.00 | -3011 | 241 | 0.6 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-54 | Dhaka | Dhaka main road | mosque-green4-v1.glb | -1931 | 0.00 | -2518 | 290 | 0.55 | মাঝারি | Sign name is a generic mosque name, not a real one |
| DHK-55 | Dhaka | Dhaka main road | mosque-green4-v1.glb | -94 | 0.00 | -1711 | 316 | 0.45 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-56 | Dhaka | Dhaka main road | mosque-bismillah-v1.glb | 698 | 0.00 | -999 | 139 | 0.45 | ছোট | Small scale (original has floating minaret caps); Sign name is a generic mosque name, not a real one |
| DHK-57 | Dhaka | Dhaka main road | mosque-cami-v1.glb | -5235 | 0.00 | -1431 | 103 | 0.4 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-58 | Dhaka | Dhaka main road | mosque-lattice-v1.glb | -460 | 0.00 | -1176 | 283 | 0.6 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-59 | Dhaka | Dhaka main road | mosque-cartoon-v1.glb | -4329 | 0.00 | -4377 | 291 | 0.9 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-60 | Dhaka | Dhaka main road | mosque-green4-v1.glb | 786 | 0.00 | 1139 | 351 | 0.55 | মাঝারি | Sign name is a generic mosque name, not a real one |
| DHK-61 | Dhaka | Dhaka main road | mosque-green4-v1.glb | 787 | 0.00 | -1871 | 352 | 0.85 | ল্যান্ডমার্ক | Sign name is a generic mosque name, not a real one |
| DHK-62 | Dhaka | Dhaka main road | mosque-cami-v1.glb | -975 | 0.00 | -4405 | 302 | 0.4 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-63 | Dhaka | Dhaka main road | mosque-lattice-v1.glb | -6024 | 0.00 | -3083 | 137 | 0.6 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-64 | Dhaka | Dhaka main road | mosque-bismillah-v1.glb | -1582 | 0.00 | -3117 | 266 | 0.45 | ছোট | Small scale (original has floating minaret caps); Sign name is a generic mosque name, not a real one |
| DHK-65 | Dhaka | Dhaka main road | mosque-green4-v1.glb | 1816 | 0.00 | -202 | 87 | 0.45 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-66 | Dhaka | Dhaka main road | mosque-cartoon-v1.glb | -2806 | 0.00 | -1852 | 270 | 0.9 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-67 | Dhaka | Dhaka main road | mosque-cami-v1.glb | 3726 | 0.00 | -2851 | 117 | 0.4 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-68 | Dhaka | Dhaka main road | mosque-lattice-v1.glb | -2776 | 0.00 | 2055 | 140 | 0.6 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-69 | Dhaka | Dhaka main road | mosque-bismillah-v1.glb | -3300 | 0.00 | -5887 | 292 | 0.45 | ছোট | Small scale (original has floating minaret caps); Sign name is a generic mosque name, not a real one |
| DHK-70 | Dhaka | Dhaka main road | mosque-cami-v1.glb | 1854 | 0.00 | -646 | 278 | 0.5 | মাঝারি | Sign name is a generic mosque name, not a real one |
| DHK-71 | Dhaka | Dhaka main road | mosque-green4-v1.glb | -1727 | 0.00 | 2360 | 180 | 0.45 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-72 | Dhaka | Dhaka main road | mosque-cartoon-v1.glb | -2152 | 0.00 | -3866 | 261 | 0.9 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-73 | Dhaka | Dhaka main road | mosque-bismillah-v1.glb | 2192 | 0.00 | -3464 | 341 | 0.45 | ছোট | Small scale (original has floating minaret caps); Sign name is a generic mosque name, not a real one |
| DHK-74 | Dhaka | Dhaka main road | mosque-orange-v1.glb | -2090 | 0.00 | -4231 | 260 | 1.05 | মাঝারি | Sign name is a generic mosque name, not a real one |
| DHK-75 | Dhaka | Dhaka main road | mosque-lattice-v1.glb | 1278 | 0.00 | 1901 | 147 | 0.6 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-76 | Dhaka | Dhaka main road | mosque-cartoon-v1.glb | 1706 | 0.00 | 1743 | 6 | 0.9 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-77 | Dhaka | Dhaka main road | mosque-golden-v1.glb | 2484 | 0.00 | 2676 | 273 | 0.9 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-78 | Dhaka | Dhaka main road | mosque-bismillah-v1.glb | -5580 | 0.00 | -5163 | 151 | 0.45 | ছোট | Small scale (original has floating minaret caps); Sign name is a generic mosque name, not a real one |
| DHK-79 | Dhaka | Dhaka main road | mosque-green4-v1.glb | -3734 | 0.00 | -2964 | 299 | 0.45 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-80 | Dhaka | Dhaka main road | mosque-cami-v1.glb | -3105 | 0.00 | 1882 | 309 | 0.5 | মাঝারি | Sign name is a generic mosque name, not a real one |
| DHK-81 | Dhaka | Dhaka main road | mosque-lattice-v1.glb | -5617 | 0.00 | -7407 | 201 | 0.6 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-82 | Dhaka | Dhaka main road | mosque-cartoon-v1.glb | 613 | 0.00 | -2575 | 242 | 0.9 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-83 | Dhaka | Dhaka main road | mosque-takia-v1.glb | -1302 | 0.00 | 3745 | 99 | 0.6 | ছোট | Tok Takia scan, self-lit; Sign name is a generic mosque name, not a real one |
| DHK-84 | Dhaka | Dhaka main road | mosque-green4-v1.glb | 1440 | 0.00 | -4119 | 241 | 0.55 | মাঝারি | Sign name is a generic mosque name, not a real one |
| DHK-85 | Dhaka | Dhaka main road | mosque-cami-v1.glb | -4194 | 0.00 | 813 | 133 | 0.4 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-86 | Dhaka | Dhaka main road | mosque-green4-v1.glb | -266 | 0.00 | 1074 | 177 | 0.85 | ল্যান্ডমার্ক | Sign name is a generic mosque name, not a real one |
| DHK-87 | Dhaka | Dhaka main road | mosque-lattice-v1.glb | -3881 | 0.00 | 3592 | 184 | 0.6 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-88 | Dhaka | Dhaka main road | mosque-cartoon-v1.glb | -2985 | 0.00 | 3604 | 184 | 0.9 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-89 | Dhaka | Dhaka main road | mosque-bismillah-v1.glb | -1036 | 0.00 | -3824 | 81 | 0.45 | ছোট | Small scale (original has floating minaret caps); Sign name is a generic mosque name, not a real one |
| DHK-90 | Dhaka | Dhaka main road | mosque-cami-v1.glb | 436 | 0.00 | 1010 | 265 | 0.5 | মাঝারি | Sign name is a generic mosque name, not a real one |
| DHK-91 | Dhaka | Dhaka main road | mosque-lattice-v1.glb | -2994 | 0.00 | -1468 | 118 | 0.6 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-92 | Dhaka | Dhaka main road | mosque-green4-v1.glb | -7802 | 0.00 | -5720 | 158 | 0.45 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-93 | Dhaka | Dhaka main road | mosque-bismillah-v1.glb | 2175 | 0.00 | 4791 | 132 | 0.45 | ছোট | Small scale (original has floating minaret caps); Sign name is a generic mosque name, not a real one |
| DHK-94 | Dhaka | Dhaka main road | mosque-cami-v1.glb | -1914 | 0.00 | 3437 | 149 | 0.5 | মাঝারি | Sign name is a generic mosque name, not a real one |
| DHK-95 | Dhaka | Dhaka main road | mosque-lattice-v1.glb | -3160 | 0.00 | -5456 | 285 | 0.6 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-96 | Dhaka | Dhaka main road | mosque-cartoon-v1.glb | -1422 | 0.00 | -4420 | 82 | 0.9 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-97 | Dhaka | Dhaka main road | mosque-bismillah-v1.glb | -3164 | 0.00 | -1785 | 118 | 0.45 | ছোট | Small scale (original has floating minaret caps); Sign name is a generic mosque name, not a real one |
| DHK-98 | Dhaka | Dhaka main road | mosque-orange-v1.glb | -6790 | 0.00 | -7315 | 1 | 0.8 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-99 | Dhaka | Dhaka main road | mosque-green4-v1.glb | -4147 | 0.00 | -3868 | 290 | 0.45 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-100 | Dhaka | Dhaka main road | mosque-cami-v1.glb | 3874 | 0.00 | 3160 | 333 | 0.5 | মাঝারি | Sign name is a generic mosque name, not a real one |
| DHK-101 | Dhaka | Dhaka main road | mosque-golden-v1.glb | 3474 | 0.00 | -3279 | 323 | 0.9 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-102 | Dhaka | Dhaka main road | mosque-bismillah-v1.glb | -3254 | 0.00 | -2834 | 183 | 0.45 | ছোট | Small scale (original has floating minaret caps); Sign name is a generic mosque name, not a real one |
| DHK-103 | Dhaka | Dhaka main road | mosque-orange-v1.glb | -6389 | 0.00 | -5592 | 353 | 0.8 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-104 | Dhaka | Dhaka main road | mosque-lattice-v1.glb | -4915 | 0.00 | -286 | 282 | 0.72 | মাঝারি | Sign name is a generic mosque name, not a real one |
| DHK-105 | Dhaka | Dhaka main road | mosque-cami-v1.glb | -5500 | 0.00 | 3658 | 4 | 0.4 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-106 | Dhaka | Dhaka main road | mosque-cartoon-v1.glb | 3313 | 0.00 | 2954 | 152 | 0.9 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-107 | Dhaka | Dhaka main road | mosque-bismillah-v1.glb | -6664 | 0.00 | -4112 | 99 | 0.45 | ছোট | Small scale (original has floating minaret caps); Sign name is a generic mosque name, not a real one |
| DHK-108 | Dhaka | Dhaka main road | mosque-lattice-v1.glb | -8519 | 0.00 | -6096 | 139 | 0.6 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-109 | Dhaka | Dhaka main road | mosque-cami-v1.glb | -7018 | 0.00 | -5632 | 4 | 0.4 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-110 | Dhaka | Dhaka main road | mosque-green4-v1.glb | -769 | 0.00 | -695 | 140 | 0.55 | মাঝারি | Sign name is a generic mosque name, not a real one |
| DHK-111 | Dhaka | Dhaka main road | mosque-green4-v1.glb | 6979 | 0.00 | -952 | 317 | 0.85 | ল্যান্ডমার্ক | Sign name is a generic mosque name, not a real one |
| DHK-112 | Dhaka | Dhaka main road | mosque-green4-v1.glb | -1463 | 0.00 | -3858 | 256 | 0.45 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-113 | Dhaka | Dhaka main road | mosque-cartoon-v1.glb | -2464 | 0.00 | 2118 | 312 | 0.9 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-114 | Dhaka | Dhaka main road | mosque-cami-v1.glb | 1562 | 0.00 | 713 | 273 | 0.5 | মাঝারি | Sign name is a generic mosque name, not a real one |
| DHK-115 | Dhaka | Dhaka main road | mosque-takia-v1.glb | 6334 | 0.00 | 1644 | 8 | 0.6 | ছোট | Tok Takia scan, self-lit; Sign name is a generic mosque name, not a real one |
| DHK-116 | Dhaka | Dhaka main road | mosque-green4-v1.glb | 1337 | 0.00 | 5509 | 123 | 0.45 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-117 | Dhaka | Dhaka main road | mosque-bismillah-v1.glb | -929 | 0.00 | 4974 | 104 | 0.45 | ছোট | Small scale (original has floating minaret caps); Sign name is a generic mosque name, not a real one |
| DHK-118 | Dhaka | Dhaka main road | mosque-lattice-v1.glb | 3091 | 0.00 | 2736 | 334 | 0.6 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-119 | Dhaka | Dhaka main road | mosque-lattice-v1.glb | -1455 | 0.00 | -2063 | 24 | 0.6 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-120 | Dhaka | Dhaka main road | mosque-green4-v1.glb | 1856 | 0.00 | 3238 | 296 | 0.55 | মাঝারি | Sign name is a generic mosque name, not a real one |
| DHK-121 | Dhaka | Dhaka main road | mosque-orange-v1.glb | -3239 | 0.00 | -7755 | 138 | 0.8 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-122 | Dhaka | Dhaka main road | mosque-cartoon-v1.glb | -1284 | 0.00 | -5355 | 81 | 0.9 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-123 | Dhaka | Dhaka main road | mosque-lattice-v1.glb | -7154 | 0.00 | -4765 | 314 | 0.6 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-124 | Dhaka | Dhaka main road | mosque-green4-v1.glb | -1317 | 0.00 | 3271 | 74 | 0.55 | মাঝারি | Sign name is a generic mosque name, not a real one |
| DHK-125 | Dhaka | Dhaka main road | mosque-cami-v1.glb | -2060 | 0.00 | -4682 | 275 | 0.4 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-126 | Dhaka | Dhaka main road | mosque-cartoon-v1.glb | -726 | 0.00 | 5618 | 282 | 0.9 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-127 | Dhaka | Dhaka main road | mosque-lattice-v1.glb | -4242 | 0.00 | -9747 | 186 | 0.6 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-128 | Dhaka | Dhaka main road | mosque-green4-v1.glb | -2363 | 0.00 | 3446 | 215 | 0.45 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-129 | Dhaka | Dhaka main road | mosque-cami-v1.glb | -8837 | 0.00 | 3951 | 194 | 0.4 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-130 | Dhaka | Dhaka main road | mosque-golden-v1.glb | -3695 | 0.00 | -3550 | 5 | 1.15 | মাঝারি | Sign name is a generic mosque name, not a real one |
| DHK-131 | Dhaka | Dhaka main road | mosque-bismillah-v1.glb | 1447 | 0.00 | -1672 | 321 | 0.45 | ছোট | Small scale (original has floating minaret caps); Sign name is a generic mosque name, not a real one |
| DHK-132 | Dhaka | Dhaka main road | mosque-lattice-v1.glb | 7667 | 0.00 | 230 | 112 | 0.6 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-133 | Dhaka | Dhaka main road | mosque-cami-v1.glb | -6710 | 0.00 | -4472 | 293 | 0.4 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-134 | Dhaka | Dhaka main road | mosque-orange-v1.glb | 2135 | 0.00 | 2983 | 150 | 1.05 | মাঝারি | Sign name is a generic mosque name, not a real one |
| DHK-135 | Dhaka | Dhaka main road | mosque-bismillah-v1.glb | 6747 | 0.00 | 1656 | 184 | 0.45 | ছোট | Small scale (original has floating minaret caps); Sign name is a generic mosque name, not a real one |
| DHK-136 | Dhaka | Dhaka main road | mosque-green4-v1.glb | -1050 | 0.00 | -6483 | 262 | 0.85 | ল্যান্ডমার্ক | Sign name is a generic mosque name, not a real one |
| DHK-137 | Dhaka | Dhaka main road | mosque-cami-v1.glb | -7154 | 0.00 | 3805 | 359 | 0.4 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-138 | Dhaka | Dhaka main road | mosque-golden-v1.glb | -7513 | 0.00 | 3796 | 357 | 0.9 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-139 | Dhaka | Dhaka main road | mosque-cartoon-v1.glb | 7318 | 0.00 | 1540 | 8 | 0.9 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-140 | Dhaka | Dhaka main road | mosque-lattice-v1.glb | -7166 | 0.00 | -6749 | 82 | 0.72 | মাঝারি | Sign name is a generic mosque name, not a real one |
| DHK-141 | Dhaka | Dhaka main road | mosque-cami-v1.glb | -6812 | 0.00 | -7739 | 99 | 0.4 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-142 | Dhaka | Dhaka main road | mosque-green4-v1.glb | -2923 | 0.00 | -4310 | 105 | 0.45 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-143 | Dhaka | Dhaka main road | mosque-bismillah-v1.glb | 7554 | 0.00 | -64 | 110 | 0.45 | ছোট | Small scale (original has floating minaret caps); Sign name is a generic mosque name, not a real one |
| DHK-144 | Dhaka | Dhaka main road | mosque-cami-v1.glb | 2571 | 0.00 | 3252 | 285 | 0.5 | মাঝারি | Sign name is a generic mosque name, not a real one |
| DHK-145 | Dhaka | Dhaka main road | mosque-cartoon-v1.glb | 2458 | 0.00 | 4250 | 54 | 0.9 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-146 | Dhaka | Dhaka main road | mosque-lattice-v1.glb | -5048 | 0.00 | 3664 | 184 | 0.6 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-147 | Dhaka | Dhaka main road | mosque-green4-v1.glb | -2959 | 0.00 | -7525 | 147 | 0.45 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-148 | Dhaka | Dhaka main road | mosque-cami-v1.glb | 5106 | 0.00 | 1883 | 198 | 0.4 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-149 | Dhaka | Dhaka main road | mosque-cartoon-v1.glb | -5799 | 0.00 | -6264 | 93 | 0.9 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-150 | Dhaka | Dhaka main road | mosque-lattice-v1.glb | 1866 | 0.00 | 226 | 272 | 0.72 | মাঝারি | Sign name is a generic mosque name, not a real one |
| DHK-151 | Dhaka | Dhaka main road | mosque-bismillah-v1.glb | -6127 | 0.00 | 3728 | 6 | 0.45 | ছোট | Small scale (original has floating minaret caps); Sign name is a generic mosque name, not a real one |
| DHK-152 | Dhaka | Dhaka main road | mosque-cami-v1.glb | -1020 | 0.00 | -7046 | 77 | 0.4 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-153 | Dhaka | Dhaka main road | mosque-cartoon-v1.glb | -1548 | 0.00 | -1150 | 106 | 0.9 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-154 | Dhaka | Dhaka main road | mosque-green4-v1.glb | 842 | 0.00 | 2554 | 111 | 0.55 | মাঝারি | Sign name is a generic mosque name, not a real one |
| DHK-155 | Dhaka | Dhaka main road | mosque-bismillah-v1.glb | 3106 | 0.00 | 2387 | 347 | 0.45 | ছোট | Small scale (original has floating minaret caps); Sign name is a generic mosque name, not a real one |
| DHK-156 | Dhaka | Dhaka main road | mosque-lattice-v1.glb | -7032 | 0.00 | -9946 | 61 | 0.6 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-157 | Dhaka | Dhaka main road | mosque-cami-v1.glb | -1068 | 0.00 | -3196 | 257 | 0.4 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-158 | Dhaka | Dhaka main road | mosque-green4-v1.glb | -530 | 0.00 | 6312 | 42 | 0.45 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-159 | Dhaka | Dhaka main road | mosque-cartoon-v1.glb | -2585 | 0.00 | -82 | 285 | 0.9 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-160 | Dhaka | Dhaka main road | mosque-lattice-v1.glb | -5044 | 0.00 | -5076 | 325 | 0.72 | মাঝারি | Sign name is a generic mosque name, not a real one |
| DHK-161 | Dhaka | Dhaka main road | mosque-green4-v1.glb | -8317 | 0.00 | -13690 | 321 | 0.85 | ল্যান্ডমার্ক | Sign name is a generic mosque name, not a real one |
| DHK-162 | Dhaka | Dhaka main road | mosque-cami-v1.glb | 2750 | 0.00 | 2405 | 185 | 0.4 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-163 | Dhaka | Dhaka main road | mosque-cartoon-v1.glb | 1578 | 0.00 | -4550 | 262 | 0.9 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-164 | Dhaka | Dhaka main road | mosque-orange-v1.glb | -4918 | 0.00 | -7971 | 35 | 1.05 | মাঝারি | Sign name is a generic mosque name, not a real one |
| DHK-165 | Dhaka | Dhaka main road | mosque-bismillah-v1.glb | -2389 | 0.00 | -7269 | 139 | 0.45 | ছোট | Small scale (original has floating minaret caps); Sign name is a generic mosque name, not a real one |
| DHK-166 | Dhaka | Dhaka main road | mosque-bismillah-v1.glb | 836 | 0.00 | 1505 | 115 | 0.45 | ছোট | Small scale (original has floating minaret caps); Sign name is a generic mosque name, not a real one |
| DHK-167 | Dhaka | Dhaka main road | mosque-lattice-v1.glb | -8096 | 0.00 | 3809 | 186 | 0.6 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-168 | Dhaka | Dhaka main road | mosque-green4-v1.glb | 5181 | 0.00 | -1852 | 167 | 0.45 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-169 | Dhaka | Dhaka main road | mosque-cami-v1.glb | -1157 | 0.00 | -5816 | 261 | 0.4 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-170 | Dhaka | Dhaka main road | mosque-orange-v1.glb | 1567 | 0.00 | 2061 | 143 | 1.05 | মাঝারি | Sign name is a generic mosque name, not a real one |
| DHK-171 | Dhaka | Dhaka main road | mosque-cartoon-v1.glb | -7088 | 0.00 | -9202 | 73 | 0.9 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-172 | Dhaka | Dhaka main road | mosque-green4-v1.glb | -7190 | 0.00 | -11289 | 93 | 0.45 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-173 | Dhaka | Dhaka main road | mosque-bismillah-v1.glb | -10315 | 0.00 | -6422 | 167 | 0.45 | ছোট | Small scale (original has floating minaret caps); Sign name is a generic mosque name, not a real one |
| DHK-174 | Dhaka | Dhaka main road | mosque-cami-v1.glb | 1054 | 0.00 | -1039 | 53 | 0.5 | মাঝারি | Sign name is a generic mosque name, not a real one |
| DHK-175 | Dhaka | Dhaka main road | mosque-lattice-v1.glb | -7118 | 0.00 | -8449 | 276 | 0.6 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-176 | Dhaka | Dhaka main road | mosque-golden-v1.glb | -6356 | 0.00 | -6981 | 302 | 0.9 | ছোট | Sign name is a generic mosque name, not a real one |
| DHK-IC | Dhaka | Hatirjheel (Islamic Center park) | mosque-icenter-v1.glb | 300 | 0.06 | -3104 | 180 | 1 | ইসলামিক সেন্টার | Scenic park: lake, promenade, fountain, pavilion, ~110 trees, boats; lake has collision |
| KAP-00 | Kaptai | Jetighat (জেটিঘাট বাইতুস সালাম জামে মসজিদ) | mosque-green4-v1.glb | -18 | 0.00 | 48 | 180 | 0.6 | মাঝারি | Replaces Jetighat mosque; no courtyard wall |
| KAP-01 | Kaptai | Bangla Colony (বাংলা কলোনী জামে মসজিদ) | mosque-orange-v1.glb | 1428 | 0.00 | 1469 | 99 | 0.85 | ছোট |  |
| KAP-02 | Kaptai | Brick Field (ব্রিকফিল্ড মসজিদ) | mosque-cartoon-v1.glb | 2100 | 0.00 | 1636 | 87 | 0.95 | ছোট |  |
| KAP-03 | Kaptai | Notun Bazar (নতুন বাজার জামে মসজিদ) | mosque-lattice-v1.glb | -899 | 0.00 | -416 | 334 | 0.72 | মাঝারি | Sign board "বসুন্ধরা আবাসিক এলাকা" stands close to the wall |
| KAP-04 | Kaptai | Fulbagan (ফুলবাগান জামে মসজিদ) | mosque-golden-v1.glb | 1255 | 0.00 | 1094 | 52 | 0.95 | ছোট |  |
| KAP-05 | Kaptai | Shilpo Elaka (শিল্প এলাকা জামে মসজিদ) | mosque-bismillah-v1.glb | -521 | 0.00 | -1008 | 56 | 0.45 | ছোট | Small scale (original has floating minaret caps) |

Each plot has a merged courtyard mesh (paving, boundary wall, gate gap, trees, lamps, Bengali name board), wall and body colliders in `XBB`, and a reservation in `OCC` so procedural buildings keep out.

## Tested (headless Chromium, software GL)

- First 37 Dhaka sites and all 6 Kaptai sites: screenshots from front, side, back and top. Ground contact, wall, gate and road side look right.
- After the move to main roads: 8 sample sites screenshotted; the game loads with no console errors; 177 Dhaka instances create in one frame (~19 ms in software GL).
- Jetighat removal confirmed (1 group and 1 collider removed).

## NOT tested

- Android, phone frame rate and memory, the live site after this change.
- Screenshots of the other ~140 new sites (placement was checked by code: free ground, road side, building density).
- Driving through gates by hand; other accounts' building hooks (reservations are in `OCC` and `BPEXC`).

## Notes

- Designs repeat (8 models). Scale, category and spacing vary them; neighbours within 900 m avoid the same model where possible.
- A custom new mosque design was not made: it could not match the quality of the supplied models.
- Licences: all models were confirmed by the owner (Shahriar). See README credits.
