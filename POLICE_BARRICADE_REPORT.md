# POLICE_BARRICADE_REPORT

## What changed
The old roadblock was only police cars + a spike strip (procedural); there was **no old barricade model to remove**. The two supplied barricade GLBs are new and are added in front of the cars; cars, spikes, interception and pursuit logic are unchanged.

## Deployment (wanted.js `roadblock()`)
- Roadblocks now can start at **1 star** (before: 3 stars). At 1-2 stars only 40% of the alternate spawn slots; 1 car at 1 star, 2 at 2 stars, 2 at 3, 3 at 4, 3 at 5 (as before for 3+).
- Barricade line 4.4 m in front of the cars on the player's side (fallbacks 5.8, 3.4, 7.2 m if blocked), across the road with a 3.8 m opening on a random side. Segments alternate panel (2.3 m) and spike (3.2 m), up to 6, start type random. Skipped where `blocked(x,z)` (building/sidewalk).
- Solid: each barricade adds an `XBB` collider (`bar:1`), removed when the roadblock is cleared.
- Toast now names the thana.
- Plus two stored barricades (1 panel, 1 spike) inside every station gate (decor, no collider).

## Thana name
`BPPOL.barricade()` calls `thanaAt(x,z)` and puts the name on both faces (panel barricade: on the black panel; spike barricade: notice board), English + Bengali, e.g. "Kalabagan Thana / কলাবাগান থানা". `BPPOL.barricadeSet()` moves a barricade and relabels; a 1 s timer also relabels any barricade whose position changed. Wanted level never changes the name.

## Positions
Roadblock barricades are created at runtime on the road chosen by the wanted system, so there are no fixed coordinates. Stored barricades are at gate-local (-6.2, WD-3.2) panel and (6.4, WD-3.4) spike for every station (see POLICE_STATION_PLACEMENT_REPORT.md).

## Tested (headless Chromium, software GL, ~1 fps, desktop only)
| Map | Stars | Roadblock | Barricades | Name shown |
|---|---|---|---|---|
| Dhaka | 1,2,3,4,5 | yes | 2,1,2,0*,2 new (spike+panel mix) | Kalabagan Thana (spot used) |
| Kaptai | 1,2,3,4,5 | yes | 2 each (one run 0, see known issues) | Kaptai Thana |
(*counts in the Dhaka run were cumulative, the run did not clear between levels.)
Also tested: barricade moved from Motijheel to Mirpur changes its name to Mirpur Model; collider added and removed on dispose.

## Known issues / not tested
- Occasionally a roadblock on an awkward road spawns with cars/spikes but no barricades (all segments `blocked`). Seen once on Kaptai before adding the fallback offsets.
- Not tested: a driven car physically stopping at a barricade, police AI routing around them, pedestrians.
- Police vehicles are not tied to stations (only `BPPOL.nearestStation()` exists).
