# GTA-style gameplay upgrade (9-10 Dec 2026)

New files (hooks only): `gta.js`, `gta-combat.js`, `gta-map.js`. All chain `window.BPBUSTCAM` (never replace it).

## Controls
| Key | Action |
|---|---|
| B (hold) | Look behind (vehicle and on foot). Camera returns when released |
| V | First person / third person |
| M | GPS map. Tap a road to set a destination. Esc or X closes |
| F | Enter / exit vehicle (now all player vehicles) |
| J or left click | Punch (on foot) |
| K or right click | Kick (on foot) |
| Phone | Buttons: map, eye (first person), back arrow (look behind), fist, foot |

M no longer toggles music by keyboard (the music button still works).

## What changed in each stage
1. **On foot is not a vehicle.** Walking into a pedestrian, a prop, a police car or a traffic car no longer counts as a vehicle crash. One-line gates on `BPCHAR.mode` in `game1.js` (ped hit), `ped2.js` (player entry in vehicle list), `extras.js` (prop hit), `wanted.js` (`contact`). `gta.js` wraps `npcContact`.
2. **Cameras.** Look-behind and first person (eye height on foot, seat position in a vehicle, head hidden, small walk bob).
3. **Enter/exit.** `char.js` now accepts bus, rickshaw, cycle, mountain bike, CNG, boat, truck (`ENTK`, `cls`).
4. **Combat.** Punch and kick with hit checks. Pedestrians stagger, get knocked down, or fall unconscious. After that each one flees, phones the police, or fights back (angry/brave types only). Fighters stop after 14 s or when you leave. Small pooled blood effect (24 quads, 6 ground marks). Player has health and wakes up in 4 s with a fine.
   Crime only reaches the wanted system after a witness (another pedestrian within 24 m) or a phoning victim.
5. **Police.** Existing `wanted.js` is used. Spawn distance was checked (about 130 m).
6. **GPS.** A* on the road list (`RD`, `JN`). Roads only, so never through buildings or water. Destination snaps to the nearest road. Turn banner, 3D yellow route line, auto-reroute after 2 s off route.

## Tested (headless Chromium, software GL) / not tested
Tested: all three scripts in Dhaka and Kaptai without console errors; stage 1 against the old code (old code gave a pedestrian crime, new code gives none); rear and first-person camera direction; exit and enter for 8 vehicle kinds; punch, kick, knockdown, flee, witness to 1 star; GPS route on roads, reroute, both maps; police appear at about 130 m for a foot player.
Not tested: Android, phone speed, touch buttons by finger, boat enter/exit, rider look on bus/rickshaw/cycle, first-person in a moving vehicle, long fights.

## Not done (from the master prompt)
- Entering traffic / street vehicles (carjack) and occupied-vehicle handling.
- New driver hand and posture animation (existing IK in `char.js` is unchanged).
- True PUBG-style strafing in first person (movement still follows the third-person rules).
- Police investigating last-known position, search/evade, new arrest flow, traffic yielding to sirens. The old `wanted.js` behaviour stays.
- Pause on map open (game keeps running).
