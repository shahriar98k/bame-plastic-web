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

## Collision and AI tests (headless Chromium, software GL; game `step()`/`BPW.tick()` stepped manually; Dhaka straight road 14 m wide near (-1800,-2100))
| Test | Control (no barricade) | With barricades |
|---|---|---|
| Player car (bus, throttle held) vs closed wall of 8 panels at 24 m | drove 200 m, 17.8 m/s | **stopped at 20.3 m, speed 0**, centre never inside a collider |
| Same, wall with a 3.8 m opening, car in the opening lane | 200+ m | **passed through at 17.8 m/s** (208 m) |
| Police unit (kind c, chasing a stationary player 70 m beyond) vs closed wall at 22 m | reached 50 m | **stopped at 17-19.5 m, tried to reverse/steer, never crossed, centre never inside a collider (45 s sim)** |
| Police unit vs wall with 3.8 m opening | - | **steered through the opening** (49 m) |
| Pedestrians | - | `PED.blocked(x,z)` (the function pedestrians use for every step, spawn and path check) is true on the barricade collider and false outside / after dispose. **Pedestrians were not run walking into a barricade; this is the same `hit()` check, not a walking simulation.** |

## Station vehicles (levels 1 and 2)
- Every station with a parking bay shows two parked unit models (level-1 black pickup `a`, level-2 blue pickup `b`), built only within 260 m of the player (removed beyond 340 m), solid (`XBB`, `pk:1`).
- `spawn()` for kind `a` (1 star) and `b` (2 stars) calls `BPPOL.dispatch()`: if a station is 90-520 m from the player, the unit starts 5 m inside that station's gate, facing out, and the parked twin of that kind disappears for 2 minutes; otherwise the old random road spawn is used. Toast: "<thana> থানা থেকে পুলিশ আসছে!".
- Tested: Dhanmondi (Dhaka) unit started 13 m from the station centre (the gate), drove out and reached a player 230 m away in ~15 s of sim time; the parked level-2 pickup was hidden after a level-2 dispatch while level-1 stayed. Kaptai Thana: parked a+b present, unit dispatched from the gate and left the compound (71 m in 10 s).
- Level 3+ units (sedan, patrol, armoured) and the roadblock cars still spawn as before; they are not tied to stations.

## Known issues / not tested
- A roadblock can spawn with cars/spikes but no barricades if every segment is `blocked` (e.g. leftovers of a previous roadblock on the same road). In the final merged-tree test (Dhaka and Kaptai, stars 1-5, cleaning up between levels) every level got barricades with the right thana name; the empty cases seen earlier came from test runs that did not clear the previous roadblock.
- A closed full-width barricade wall is a dead end for police units (they stop and keep retrying). Real roadblocks keep the 3.8 m opening.
- Not tested: pedestrians actually walking into a barricade, traffic (civilian) vehicles at a barricade, driving at an angle/high speed through the opening, mobile.
- Sandbox harness caveat: units are removed when the wanted level decays, so tests pinned `W.stars`.
