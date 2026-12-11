# POLICE_JURISDICTION_REPORT

## Kaptai
Whole Kaptai map = Kaptai Thana (`BPPOL.thanaAt()` returns it for every point).

## Dhaka — method
1. The list of Dhaka Metropolitan Police thanas (50) comes from: https://en.wikipedia.org/wiki/Dhaka_Metropolitan_Police , https://dmp.gov.bd/units/ , https://police.portal.gov.bd , https://en.wikipedia.com/wiki/Hatirjheel_Thana .
2. **Latitude/longitude of each thana is approximate and was written from memory, not looked up per thana or taken from Google Maps/OSM** (no map service was reachable). Treat them as approximate.
3. The game map is not a metric projection of Dhaka. An affine fit + local (inverse-distance) correction was made from ~25 anchor points (metro stations and the game's own area labels, whose real lat/lon was also from memory); RMS error ~470 m, some anchors (Banasree, Basabo, Moghbazar, Malibagh, Satmasjid, Uttara South, Dhanmondi/Mirpur Rd) were dropped as inconsistent with the real layout.
4. Each thana got a centre in game coordinates (`JUR`). **Jurisdiction = nearest thana centre (Voronoi).** This is an approximation, NOT the official boundary.
5. A thana gets a building only if a free lot with a road frontage exists within 600 m of its centre.

## Represented (building + name) — 39
Adabor, Badda, Banani, Bangshal, Bhashantek, Chackbazar, Darus Salam, Dhanmondi, Gandaria, Gulshan, Hatirjheel, Hazaribagh, Jatrabari, Kalabagan, Kamrangirchar, Khilgaon, Kotwali, Lalbagh, Mirpur Model, Mohammadpur, Motijheel, Mugda, New Market, Pallabi, Paltan Model, Ramna Model, Rampura, Rupnagar, Sabujbag, Shah Ali, Shahbag, Shahjahanpur, Sher-e-Bangla Nagar, Sutrapur, Tejgaon, Tejgaon Industrial Area, Uttara East, Uttara West, Wari

## In the jurisdiction table but without a building (11)
Used only for naming areas on barricades. No free lot within 600 m: Airport, Dakshin Khan, Khilkhet, Uttar Khan, Vatara. Lot found only >600 m away (rejected): Cantonment, Kafrul. Centre outside the dense map: Demra, Kadamtali, Shyampur, Turag.

## Table (`JUR`, game coordinates)

| Thana | Bengali | lat (approx.) | lon (approx.) | centre x | centre z | building |
|---|---|---|---|---|---|---|
| Adabor | আদাবর | 23.7733 | 90.3578 | -5007 | -4723 | yes |
| Airport | বিমানবন্দর | 23.847 | 90.4 | -2703 | -12086 | no |
| Badda | বাড্ডা | 23.7805 | 90.426 | 505 | -4857 | yes |
| Banani | বনানী | 23.7937 | 90.4066 | -1238 | -6484 | yes |
| Bangshal | বংশাল | 23.7199 | 90.4101 | -246 | 1525 | yes |
| Bhashantek | ভাসানটেক | 23.801 | 90.401 | -1757 | -7339 | yes |
| Cantonment | ক্যান্টনমেন্ট | 23.8029 | 90.4037 | -1568 | -7511 | no |
| Chackbazar | চকবাজার | 23.7176 | 90.3951 | -1394 | 1571 | yes |
| Dakshin Khan | দক্ষিণখান | 23.865 | 90.43 | -581 | -13680 | no |
| Darus Salam | দারুস সালাম | 23.7798 | 90.3611 | -4750 | -5433 | yes |
| Demra | ডেমরা | 23.7155 | 90.48 | 5773 | 2402 | no |
| Dhanmondi | ধানমন্ডি | 23.7461 | 90.3742 | -3406 | -1669 | yes |
| Gandaria | গেণ্ডারিয়া | 23.706 | 90.416 | 438 | 2326 | yes |
| Gulshan | গুলশান | 23.7925 | 90.4138 | -651 | -6276 | yes |
| Hatirjheel | হাতিরঝিল | 23.757 | 90.413 | -200 | -2474 | yes |
| Hazaribagh | হাজারীবাগ | 23.727 | 90.364 | -4030 | 332 | yes |
| Jatrabari | যাত্রাবাড়ী | 23.71 | 90.435 | 1885 | 2217 | yes |
| Kadamtali | কদমতলী | 23.7 | 90.45 | 3444 | 3678 | no |
| Kafrul | কাফরুল | 23.794 | 90.383 | -3077 | -6808 | no |
| Kalabagan | কলাবাগান | 23.749 | 90.383 | -2686 | -1949 | yes |
| Kamrangirchar | কামরাঙ্গীরচর | 23.717 | 90.377 | -2881 | 1551 | yes |
| Khilgaon | খিলগাঁও | 23.75 | 90.433 | 1915 | -1231 | yes |
| Khilkhet | খিলক্ষেত | 23.829 | 90.42 | -650 | -10078 | no |
| Kotwali | কোতোয়ালী | 23.709 | 90.407 | -444 | 2417 | yes |
| Lalbagh | লালবাগ | 23.72 | 90.388 | -2022 | 1340 | yes |
| Mirpur Model | মিরপুর মডেল | 23.807 | 90.364 | -4717 | -8437 | yes |
| Mohammadpur | মোহাম্মদপুর | 23.758 | 90.359 | -5005 | -2883 | yes |
| Motijheel | মতিঝিল | 23.734 | 90.417 | 649 | 236 | yes |
| Mugda | মুগদা | 23.737 | 90.432 | 1672 | -130 | yes |
| New Market | নিউমার্কেট | 23.735 | 90.386 | -2299 | -331 | yes |
| Pallabi | পল্লবী | 23.824 | 90.364 | -4822 | -10115 | yes |
| Paltan Model | পল্টন মডেল | 23.734 | 90.411 | -208 | -112 | yes |
| Ramna Model | রমনা মডেল | 23.74 | 90.401 | -960 | -893 | yes |
| Rampura | রামপুরা | 23.762 | 90.425 | 800 | -2813 | yes |
| Rupnagar | রূপনগর | 23.813 | 90.355 | -5525 | -9075 | yes |
| Sabujbag | সবুজবাগ | 23.737 | 90.438 | 2129 | -112 | yes |
| Shah Ali | শাহ আলী | 23.807 | 90.355 | -5483 | -8457 | yes |
| Shahbag | শাহবাগ | 23.739 | 90.394 | -1596 | -847 | yes |
| Shahjahanpur | শাহজাহানপুর | 23.726 | 90.422 | 892 | 914 | yes |
| Sher-e-Bangla Nagar | শেরেবাংলা নগর | 23.774 | 90.38 | -3100 | -4592 | yes |
| Shyampur | শ্যামপুর | 23.698 | 90.43 | 1748 | 3610 | no |
| Sutrapur | সূত্রাপুর | 23.711 | 90.413 | 96 | 1937 | yes |
| Tejgaon | তেজগাঁও | 23.764 | 90.398 | -1694 | -3417 | yes |
| Tejgaon Industrial Area | তেজগাঁও শিল্পাঞ্চল | 23.764 | 90.404 | -1149 | -3344 | yes |
| Turag | তুরাগ | 23.89 | 90.375 | -5667 | -16708 | no |
| Uttar Khan | উত্তরখান | 23.88 | 90.44 | 12 | -15160 | no |
| Uttara East | উত্তরা পূর্ব | 23.869 | 90.4 | -3493 | -14226 | yes |
| Uttara West | উত্তরা পশ্চিম | 23.865 | 90.378 | -5265 | -13987 | yes |
| Vatara | ভাটারা | 23.795 | 90.435 | 1044 | -6324 | no |
| Wari | ওয়ারী | 23.717 | 90.419 | 569 | 1641 | yes |

API: `BPPOL.thanaAt(x,z)` -> `{id,en,bn}`; `BPPOL.JUR`; used by the barricade system. Wanted level never affects the thana.
