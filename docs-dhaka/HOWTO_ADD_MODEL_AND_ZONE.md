# How to add a model or an area (for accounts 2 and 3)
Everything is in `dhaka-bldg.js` (buildings) and `dhaka-roads.js` (inner streets). Read `PROJECT_CONTEXT.md` first.

## Add an area (zone)
In `dhaka-bldg.js`, add a rectangle to `ZONES`: `[x0,x1,z0,z1]` in game metres (same numbers as `BPEXC`). Models are placed on road-side lots inside it. Never add a rectangle that covers a protected landmark: the code already refuses placement inside `BPEXC`, and keeps 18 m + half the lot away from metro pillars.
Gulshan/Banani (account 3): add your rectangle here, or change the 4 existing ones if they overlap you.

## Add a model
1. Optimise it: `node docs-dhaka/tools/optimise-building.mjs <input.glb> <out.glb> <height_m> <triangle_ratio> <texture_px>` (see the script header; env `ROOF=0.06 ERR=0.02` for tall towers). Aim for under ~7k triangles. Origin = centre of the footprint, y=0 = ground.
2. Put it in `models/dhaka-<name>-v1.glb`. Credit in `README.md`. Add the file to `F` in `sw.js` and bump `C`.
3. Add one line to `SPEC` in `dhaka-bldg.js`: `{k:'short',f:'models/dhaka-<name>-v1.glb',w:3,max:3}`
   - `w` = how often it is picked, `max` = most per 300 m chunk, `gate:.35` = only in about 35% of chunks.
   - The windowed side of the model should be local X; if it is local Z, use `rots:[0]`.
   - The model only replaces a box if the lot fits its size (0.62x to 1.5x). Otherwise the old box stays.
4. Test: start the game, teleport inside the zone (`S.x=..;S.z=..;lastCk=''`), step `chunkTick()`, check `BPGLB.stats` and a screenshot.

## Inner streets
`dhaka-roads.js` sets `window.BPROADS` (list of `[width, [x,z,x,z,...], name]`). `game1.js` appends it to `D.x`, so traffic, footpaths, lots, trees and collision treat the streets like any road. They are made by `docs-dhaka/tools/genstreets.py` (grid streets in empty blocks only; keeps away from landmarks, the metro and existing roads; snaps ends to roads; removes dead ends). Edit `ZONES` in that script and re-run to change the area. The generator needs `ep.json` and `dist.npy` (made from the map data in game1.js; see `PROJECT_CONTEXT.md`).

## Switches
- `?nobldg=1` = no model buildings. `?noroads=1` = no inner streets.
- Rule: never edit these files without writing it in `DHAKA_TASK_REGISTER.md` first.

## Not done / warnings
- Not tested on Android or a phone. Software-rendering counts only.
- A chunk built before the player was near keeps boxes until the player comes within 1 chunk; `BPGLB.far` + a timer rebuilds it.
