# SCHOOL_PLACEMENT_REPORT

All values come from the `SITES` table in `schools.js` (the same numbers the game uses). Y is ground level (flat map). Rot° is the Y rotation; the gate faces the road.

- Kaptai: 3 schools. Dhaka: 44 schools (36 areas + 8 second schools in big areas).
- Code: `schools.js` (no change to `game1.js`). Models: `models/school-*-v1.glb` (+ `-lod.glb`). Browser console: `BPSCH.list()`.
- Each school has a courtyard, boundary wall, gate, name board in Bengali, flag pole, trees, lamps, colliders and a plot reservation (no procedural buildings inside).

## Kaptai

| ID | In-game name | Area | Model file | X | Y | Z | Rot° | Scale | Status | Notes |
|---|---|---|---|---|---|---|---|---|---|---|
| KSC-01 | পিডিবি হাই স্কুল, কাপ্তাই | Kaptai Project | school-pdb-v1.glb | 971 | 0 | 1428 | 153 | 1 | placed | driveway 23 m to the road; Faces the Central Mosque, about 130 m south of it (the ground right in front is built up) |
| KSC-02 | কাপ্তাই হাই স্কুল | Kaptai (near school ground) | school-campus-v1.glb | -780 | 0 | -591 | 20 | 0.85 | placed | driveway 28 m to the road; On the free lot north of the school-ground label; replaces nothing (label markers kept) |
| KSC-03 | শিশু নিকেতন বাংলা ও ইংলিশ মিডিয়াম স্কুল, কাপ্তাই | Kaptai (Army Camp area) | school-art-v1.glb | 58 | 0 | 654 | 231 | 1 | placed | driveway 2 m to the road; At the map label; 74 m from Chowdhurichora Govt Primary School, own gate and road |

## Dhaka

| ID | In-game name | Area | Model file | X | Y | Z | Rot° | Scale | Status | Notes |
|---|---|---|---|---|---|---|---|---|---|---|
| DSC-01 | শাহবাগ উচ্চ বিদ্যালয় | Shahbag | school-art-v1.glb | -1509 | 0 | -803 | 87 | 0.65 | placed | Sign name is generic (area + school), not a real school name |
| DSC-02 | বিশ্ববিদ্যালয় এলাকা উচ্চ বিদ্যালয় | Dhaka University | school-campus-v1.glb | -1498 | 0 | 40 | 134 | 0.55 | placed | Sign name is generic (area + school), not a real school name |
| DSC-03 | মতিঝিল উচ্চ বিদ্যালয় | Motijheel | school-art-v1.glb | 952 | 0 | 510 | 328 | 0.42 | placed | Sign name is generic (area + school), not a real school name |
| DSC-04 | কাকরাইল উচ্চ বিদ্যালয় | Kakrail | school-art-v1.glb | 92 | 0 | -988 | 56 | 0.65 | placed | Sign name is generic (area + school), not a real school name |
| DSC-05 | কারওয়ান বাজার উচ্চ বিদ্যালয় | Karwan Bazar | school-art-v1.glb | -1796 | 0 | -2137 | 290 | 0.65 | placed | Sign name is generic (area + school), not a real school name |
| DSC-06 | মগবাজার উচ্চ বিদ্যালয় | Moghbazar-Mouchak | school-pdb-v1.glb | 249 | 0 | -1443 | 321 | 0.85 | placed | Sign name is generic (area + school), not a real school name |
| DSC-07 | ফার্মগেট উচ্চ বিদ্যালয় | Farmgate | school-art-v1.glb | -2409 | 0 | -2968 | 3 | 0.65 | placed | Sign name is generic (area + school), not a real school name |
| DSC-08 | বিজয় সরণি উচ্চ বিদ্যালয় | Bijoy Sarani | school-pdb-v1.glb | -2827 | 0 | -3630 | 5 | 0.85 | placed | Sign name is generic (area + school), not a real school name |
| DSC-09 | আগারগাঁও উচ্চ বিদ্যালয় | Agargaon | school-art-v1.glb | -3047 | 0 | -5021 | 286 | 0.65 | placed | Sign name is generic (area + school), not a real school name |
| DSC-10 | সাতমসজিদ রোড উচ্চ বিদ্যালয় | Satmasjid Road (Mohammadpur) | school-art-v1.glb | -4216 | 0 | -1821 | 122 | 1 | placed | Sign name is generic (area + school), not a real school name |
| DSC-11 | মালিবাগ উচ্চ বিদ্যালয় | Outer Circular Road (Malibagh) | school-campus-v1.glb | 565 | 0 | -743 | 331 | 0.55 | placed | Sign name is generic (area + school), not a real school name |
| DSC-12 | খিলগাঁও উচ্চ বিদ্যালয় | Khilgaon | school-art-v1.glb | 1676 | 0 | -1282 | 274 | 0.8 | placed | Sign name is generic (area + school), not a real school name |
| DSC-13 | বনশ্রী উচ্চ বিদ্যালয় | Banasree | school-art-v1.glb | 4570 | 0 | -2024 | 350 | 0.65 | placed | Sign name is generic (area + school), not a real school name |
| DSC-14 | বাসাবো উচ্চ বিদ্যালয় | Basabo | school-pdb-v1.glb | 2700 | 0 | -3672 | 33 | 1 | placed | Sign name is generic (area + school), not a real school name |
| DSC-15 | যাত্রাবাড়ী উচ্চ বিদ্যালয় | Jatrabari | school-art-v1.glb | 1873 | 0 | 2198 | 307 | 0.65 | placed | Sign name is generic (area + school), not a real school name |
| DSC-16 | দয়াগঞ্জ উচ্চ বিদ্যালয় | Doyagonj | school-pdb-v1.glb | 1584 | 0 | 2444 | 36 | 1 | placed | Sign name is generic (area + school), not a real school name |
| DSC-17 | বংশাল উচ্চ বিদ্যালয় | Bangshal (Old Dhaka) | school-art-v1.glb | -328 | 0 | 1640 | 5 | 0.65 | placed | Sign name is generic (area + school), not a real school name |
| DSC-18 | আর্মানিটোলা উচ্চ বিদ্যালয় | Armanitola (Old Dhaka) | school-art-v1.glb | -818 | 0 | 2113 | 78 | 1 | placed | Sign name is generic (area + school), not a real school name |
| DSC-19 | মিটফোর্ড উচ্চ বিদ্যালয় | Mitford | school-campus-v1.glb | -1101 | 0 | 2071 | 263 | 0.55 | placed | Sign name is generic (area + school), not a real school name |
| DSC-20 | আজিমপুর উচ্চ বিদ্যালয় | Azimpur | school-pdb-v1.glb | -2661 | 0 | 910 | 360 | 1 | placed | Sign name is generic (area + school), not a real school name |
| DSC-21 | ধানমন্ডি উচ্চ বিদ্যালয় | Mirpur Road (Dhanmondi side) | school-art-v1.glb | -4304 | 0 | -3006 | 183 | 1 | placed | Sign name is generic (area + school), not a real school name |
| DSC-22 | বছিলা উচ্চ বিদ্যালয় | Bosila | school-pdb-v1.glb | -5731 | 0 | -2001 | 251 | 1 | placed | Sign name is generic (area + school), not a real school name |
| DSC-23 | শেওড়াপাড়া উচ্চ বিদ্যালয় | Shewrapara | school-art-v1.glb | -3520 | 0 | -6442 | 292 | 0.65 | placed | Sign name is generic (area + school), not a real school name |
| DSC-24 | কাজীপাড়া উচ্চ বিদ্যালয় | Kazipara | school-art-v1.glb | -3870 | 0 | -7324 | 291 | 0.65 | placed | Sign name is generic (area + school), not a real school name |
| DSC-25 | মিরপুর ১০ উচ্চ বিদ্যালয় | Mirpur 10 | school-campus-v1.glb | -4346 | 0 | -8380 | 104 | 0.55 | placed | Sign name is generic (area + school), not a real school name |
| DSC-26 | মিরপুর ১১ উচ্চ বিদ্যালয় | Mirpur 11 | school-art-v1.glb | -4562 | 0 | -9546 | 284 | 0.8 | placed | Sign name is generic (area + school), not a real school name |
| DSC-27 | রূপনগর উচ্চ বিদ্যালয় | Rupnagar (Mirpur) | school-art-v1.glb | -5534 | 0 | -9640 | 72 | 1 | placed | Sign name is generic (area + school), not a real school name |
| DSC-28 | পল্লবী উচ্চ বিদ্যালয় | Pallabi | school-art-v1.glb | -4680 | 0 | -10393 | 271 | 0.8 | placed | Sign name is generic (area + school), not a real school name |
| DSC-29 | কালশী উচ্চ বিদ্যালয় | Kalshi | school-campus-v1.glb | -3337 | 0 | -10355 | 274 | 0.8 | placed | Sign name is generic (area + school), not a real school name |
| DSC-30 | উত্তরা দক্ষিণ উচ্চ বিদ্যালয় | Uttara South | school-art-v1.glb | -4780 | 0 | -12548 | 271 | 1 | placed | Sign name is generic (area + school), not a real school name |
| DSC-31 | উত্তরা মধ্য উচ্চ বিদ্যালয় | Uttara Central | school-campus-v1.glb | -4539 | 0 | -14149 | 172 | 0.8 | placed | Sign name is generic (area + school), not a real school name |
| DSC-32 | উত্তরা উত্তর উচ্চ বিদ্যালয় | Uttara North | school-campus-v1.glb | -4344 | 0 | -15116 | 261 | 0.55 | placed | Sign name is generic (area + school), not a real school name |
| DSC-33 | ডেমরা উচ্চ বিদ্যালয় | Demra Road | school-amer-v1.glb | 4177 | 0 | 2224 | 200 | 0.5 | placed | Sign name is generic (area + school), not a real school name; Campus with sports field |
| DSC-34 | তেজগাঁও উচ্চ বিদ্যালয় | Sher-e-Bangla Nagar side (Tejgaon Link) | school-pdb-v1.glb | -2091 | 0 | -3570 | 4 | 1 | placed | Sign name is generic (area + school), not a real school name |
| DSC-35 | পল্টন উচ্চ বিদ্যালয় | Paltan | school-art-v1.glb | -270 | 0 | -138 | 354 | 0.42 | placed | Sign name is generic (area + school), not a real school name |
| DSC-36 | গেন্ডারিয়া উচ্চ বিদ্যালয় | Gendaria | school-pdb-v1.glb | 392 | 0 | 1876 | 7 | 1 | placed | Sign name is generic (area + school), not a real school name |
| DSC-37 | মিরপুর ১০ আদর্শ বিদ্যালয় | Mirpur 10 | school-pdb-v1.glb | -4592 | 0 | -8565 | 180 | 1 | placed | Sign name is generic (area + school), not a real school name |
| DSC-38 | উত্তরা দক্ষিণ আদর্শ বিদ্যালয় | Uttara South | school-pdb-v1.glb | -4458 | 0 | -12646 | 352 | 1 | placed | Sign name is generic (area + school), not a real school name |
| DSC-39 | উত্তরা মধ্য আদর্শ বিদ্যালয় | Uttara Central | school-pdb-v1.glb | -4929 | 0 | -14274 | 352 | 1 | placed | Sign name is generic (area + school), not a real school name |
| DSC-40 | যাত্রাবাড়ী আদর্শ বিদ্যালয় | Jatrabari | school-art-v1.glb | 1929 | 0 | 1872 | 256 | 0.65 | placed | Sign name is generic (area + school), not a real school name |
| DSC-41 | ধানমন্ডি আদর্শ বিদ্যালয় | Mirpur Road (Dhanmondi side) | school-pdb-v1.glb | -4156 | 0 | -3434 | 197 | 1 | placed | Sign name is generic (area + school), not a real school name |
| DSC-42 | ডেমরা আদর্শ বিদ্যালয় | Demra Road | school-campus-v1.glb | 3838 | 0 | 2343 | 200 | 0.8 | placed | Sign name is generic (area + school), not a real school name |
| DSC-43 | খিলগাঁও আদর্শ বিদ্যালয় | Khilgaon | school-art-v1.glb | 1234 | 0 | -1225 | 28 | 1 | placed | Sign name is generic (area + school), not a real school name |
| DSC-44 | বনশ্রী আদর্শ বিদ্যালয় | Banasree | school-pdb-v1.glb | 4217 | 0 | -2221 | 135 | 1 | placed | Sign name is generic (area + school), not a real school name |

## Models

| Key | File | Author | Licence | Size at scale 1 |
|---|---|---|---|---|
| pdb | PDB high_school.glb | SINNIK | CC BY 4.0 | 47 x 34.5 m |
| art | art_school.glb | vladikzhel | CC BY 4.0 | 36 x 26 m |
| campus | school_building.glb (school_building_1.glb is identical) | swjeta | CC BY 4.0 | 58 x 49 m |
| amer | american_high_school.glb | novusod | CC BY 4.0 | 120 x 87 m |

All four were reduced (about 9k to 16k triangles, 1024 px textures, plus a low-detail file) and turned so the front faces +Z.

## Not covered

- Dhaka has no school in areas where no free land was found. See the Dhaka notes in `docs-dhaka/DHAKA_PLACEMENT_REPORT.md`.
- The Dhaka school names are generic (area name + উচ্চ বিদ্যালয় / আদর্শ বিদ্যালয়). They do not claim a real school exists there.
- Tested in headless Chromium (software GL) only. Android and phone speed are not tested.
