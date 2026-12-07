# MOSQUE_PLACEMENT_REPORT

Added by the mosque integration. Positions are read from the running game (`BPMOS.inst`), not typed by hand.

## Summary

- Dhaka: 36 new mosques + 1 Islamic Center park (Hatirjheel). Kaptai: 5 new mosques + 1 replacement.
- Dhaka mix: 22 small, 11 medium, 3 landmark. All sit beside a real road, face it, and keep 60 m or more from Baitul Mukarram, Sangsad and both stadiums.
- Code: `mosques.js` (no change to `game1.js`). Models: `models/mosque-*-v1.glb` (+ `-lod.glb`). Cache: `sw.js` bp-v95.
- Debug in browser console: `BPMOS.list()`, `BPMOS.goto('DHK-01')`, `BPMOS.dbg`.

## Protected (not touched)

- বড় মসজিদ, Kaptai (927, 1296): unchanged.
- বায়তুল মোকারম, Dhaka (anchor 225, 332): unchanged. No new mosque inside its exclusion rectangle.

## Removed / replaced

- Kaptai জেটিঘাট mosque (old model at -18, 48, 32 parts + its collider): removed. Test shows 1 group and 1 collider removed. Replaced by KAP-00 below, same spot, same sign text.

## Placements

Y is ground level (flat map). Rotation is the Y rotation in degrees; the front gate faces the road. Scale is the model scale factor.

| ID | Map | Area | Model file | X | Y | Z | Rot° | Scale | Category | Notes |
|---|---|---|---|---|---|---|---|---|---|---|
| DHK-01 | Dhaka | Shahbag | mosque-golden-v1.glb | -1505 | 0.00 | -858 | 87 | 0.95 | ছোট |  |
| DHK-02 | Dhaka | Dhaka University | mosque-lattice-v1.glb | -1414 | 0.00 | 134 | 132 | 1 | মাঝারি |  |
| DHK-03 | Dhaka | Motijheel | mosque-green4-v1.glb | 1228 | 0.00 | 399 | 355 | 1.25 | ল্যান্ডমার্ক | Licence confirmed by owner |
| DHK-04 | Dhaka | Kakrail | mosque-takia-v1.glb | 136 | 0.00 | -947 | 237 | 0.6 | ছোট | Tok Takia scan, self-lit (unlit original) |
| DHK-05 | Dhaka | Karwan Bazar | mosque-orange-v1.glb | -1770 | 0.00 | -2079 | 290 | 1.2 | মাঝারি |  |
| DHK-06 | Dhaka | Moghbazar-Mouchak | mosque-lattice-v1.glb | 188 | 0.00 | -1404 | 142 | 0.62 | ছোট |  |
| DHK-07 | Dhaka | Farmgate | mosque-orange-v1.glb | -2395 | 0.00 | -2899 | 228 | 0.85 | ছোট |  |
| DHK-08 | Dhaka | Bijoy Sarani | mosque-bismillah-v1.glb | -2829 | 0.00 | -3736 | 98 | 0.45 | ছোট | Small scale only (original has floating minaret caps) |
| DHK-09 | Dhaka | Agargaon | mosque-cami-v1.glb | -3139 | 0.00 | -5058 | 106 | 0.7 | মাঝারি |  |
| DHK-10 | Dhaka | Satmasjid Road (Mohammadpur) | mosque-cami-v1.glb | -4227 | 0.00 | -1813 | 122 | 1 | ল্যান্ডমার্ক |  |
| DHK-11 | Dhaka | Outer Circular Road (Malibagh) | mosque-golden-v1.glb | 883 | 0.00 | -733 | 62 | 0.85 | ছোট |  |
| DHK-12 | Dhaka | Khilgaon | mosque-takia-v1.glb | 1580 | 0.00 | -1257 | 110 | 0.6 | ছোট | Tok Takia scan, self-lit (unlit original) |
| DHK-13 | Dhaka | Banasree | mosque-orange-v1.glb | 4554 | 0.00 | -2029 | 350 | 0.8 | ছোট |  |
| DHK-14 | Dhaka | Basabo | mosque-lattice-v1.glb | 2728 | 0.00 | -3680 | 27 | 0.6 | ছোট |  |
| DHK-15 | Dhaka | Jatrabari | mosque-green4-v1.glb | 1897 | 0.00 | 2213 | 324 | 0.8 | মাঝারি | Licence confirmed by owner |
| DHK-16 | Dhaka | Doyagonj | mosque-bismillah-v1.glb | 1628 | 0.00 | 2423 | 27 | 0.42 | ছোট | Small scale only (original has floating minaret caps) |
| DHK-17 | Dhaka | Bangshal (Old Dhaka) | mosque-golden-v1.glb | -327 | 0.00 | 1681 | 185 | 0.8 | ছোট |  |
| DHK-18 | Dhaka | Armanitola (Old Dhaka) | mosque-lattice-v1.glb | -771 | 0.00 | 2137 | 265 | 0.95 | মাঝারি |  |
| DHK-19 | Dhaka | Mitford | mosque-cartoon-v1.glb | -1077 | 0.00 | 2141 | 317 | 0.85 | ছোট |  |
| DHK-20 | Dhaka | Azimpur | mosque-orange-v1.glb | -2668 | 0.00 | 919 | 360 | 0.78 | ছোট |  |
| DHK-21 | Dhaka | Mirpur Road (Dhanmondi side) | mosque-cartoon-v1.glb | -4298 | 0.00 | -3065 | 3 | 1.55 | মাঝারি |  |
| DHK-22 | Dhaka | Bosila | mosque-lattice-v1.glb | -5799 | 0.00 | -2030 | 70 | 0.58 | ছোট |  |
| DHK-23 | Dhaka | Shewrapara | mosque-golden-v1.glb | -3538 | 0.00 | -6485 | 292 | 0.9 | ছোট |  |
| DHK-24 | Dhaka | Kazipara | mosque-bismillah-v1.glb | -3897 | 0.00 | -7400 | 291 | 0.5 | ছোট | Small scale only (original has floating minaret caps) |
| DHK-25 | Dhaka | Mirpur 10 | mosque-orange-v1.glb | -4268 | 0.00 | -8393 | 285 | 1.25 | মাঝারি |  |
| DHK-26 | Dhaka | Mirpur 11 | mosque-cartoon-v1.glb | -4644 | 0.00 | -9579 | 106 | 0.95 | ছোট |  |
| DHK-27 | Dhaka | Rupnagar (Mirpur) | mosque-lattice-v1.glb | -5485 | 0.00 | -9640 | 252 | 0.64 | ছোট |  |
| DHK-28 | Dhaka | Pallabi | mosque-golden-v1.glb | -4684 | 0.00 | -10384 | 271 | 0.88 | ছোট |  |
| DHK-29 | Dhaka | Kalshi | mosque-orange-v1.glb | -3421 | 0.00 | -10340 | 96 | 0.82 | ছোট |  |
| DHK-30 | Dhaka | Uttara South | mosque-cartoon-v1.glb | -4869 | 0.00 | -12528 | 91 | 0.92 | ছোট |  |
| DHK-31 | Dhaka | Uttara Central | mosque-green4-v1.glb | -4566 | 0.00 | -14040 | 262 | 1.2 | ল্যান্ডমার্ক | Licence confirmed by owner |
| DHK-32 | Dhaka | Uttara North | mosque-cami-v1.glb | -4343 | 0.00 | -15101 | 261 | 0.68 | মাঝারি |  |
| DHK-33 | Dhaka | Demra Road | mosque-golden-v1.glb | 4163 | 0.00 | 2159 | 20 | 0.82 | ছোট |  |
| DHK-34 | Dhaka | Sher-e-Bangla Nagar side (Tejgaon Link) | mosque-lattice-v1.glb | -2083 | 0.00 | -3502 | 185 | 1 | মাঝারি |  |
| DHK-35 | Dhaka | Paltan | mosque-cartoon-v1.glb | -58 | 0.00 | -288 | 267 | 0.8 | ছোট |  |
| DHK-36 | Dhaka | Gendaria | mosque-bismillah-v1.glb | 414 | 0.00 | 1922 | 187 | 0.44 | ছোট | Small scale only (original has floating minaret caps) |
| DHK-IC | Dhaka | Hatirjheel (Islamic Center park) | mosque-icenter-v1.glb | 300 | 0.06 | -3104 | 180 | 1 | ইসলামিক সেন্টার | Scenic park: lake, promenade, fountain, pavilion, ~110 trees, boats; Bengali board; lake has collision |
| KAP-00 | Kaptai | Jetighat (জেটিঘাট বাইতুস সালাম জামে মসজিদ) | mosque-green4-v1.glb | -18 | 0.00 | 48 | 180 | 0.6 | মাঝারি | Replaces Jetighat mosque; no courtyard wall; Licence confirmed by owner |
| KAP-01 | Kaptai | Bangla Colony (বাংলা কলোনী জামে মসজিদ) | mosque-orange-v1.glb | 1428 | 0.00 | 1469 | 99 | 0.85 | ছোট |  |
| KAP-02 | Kaptai | Brick Field (ব্রিকফিল্ড মসজিদ) | mosque-cartoon-v1.glb | 2100 | 0.00 | 1636 | 87 | 0.95 | ছোট |  |
| KAP-03 | Kaptai | Notun Bazar (নতুন বাজার জামে মসজিদ) | mosque-lattice-v1.glb | -899 | 0.00 | -416 | 334 | 0.72 | মাঝারি | Sign board "বসুন্ধরা আবাসিক এলাকা" stands close to the wall |
| KAP-04 | Kaptai | Fulbagan (ফুলবাগান জামে মসজিদ) | mosque-golden-v1.glb | 1255 | 0.00 | 1094 | 52 | 0.95 | ছোট |  |
| KAP-05 | Kaptai | Shilpo Elaka (শিল্প এলাকা জামে মসজিদ) | mosque-bismillah-v1.glb | -521 | 0.00 | -1008 | 56 | 0.45 | ছোট | Small scale only (original has floating minaret caps) |

Each plot also has a merged courtyard mesh (paving, boundary wall, gate gap, trees, lamps, Bengali name board). Wall and body colliders are added to `XBB`. Each plot is reserved in `OCC` so procedural buildings keep out.

## Tested (headless Chromium, software GL)

- Dhaka: all 36 + Islamic Center screenshotted from front, side, back and top. Ground contact, wall, gate and road side look right. No console errors.
- Kaptai: all 6 screenshotted; Jetighat removal confirmed.
- The game refreshes detail (LOD) every 300 ms. A screenshot taken before that shows the low-detail model.

## NOT tested

- Android phone, real frame rate, memory on phones, the live github.io site.
- Driving through every gate by hand; collision feel.
- Interaction with other accounts' chunk-building hooks (`docs-dhaka`). Reservations are in `OCC` and `BPEXC`.
- Software GL test showed ~2000 draw calls near Notun Bazar (Kaptai baseline, not measured without mosques).

## Open decisions for Shahriar

1. `mosque.glb` (assetfactory) is Sketchfab Standard licence. Used as KAP-00 and 3 Dhaka landmarks. Public repo redistribution may break its terms. Keep or replace?
2. Tok Takia (Maritime Asia Heritage Survey) is CC BY-NC-ND. Used at DHK-04 and DHK-12 with the owner's permission.
3. Masjid Jami model has broken geometry. Not used. `masjid_mosque` was supplied twice (identical). The casa and predio files are not mosques. Not used.
4. Only 8 mosque designs + 1 Islamic Center exist, so designs repeat. Scale and category vary them.
