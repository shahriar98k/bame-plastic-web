# ASSET REGISTER (header audit only; not yet rendered; sizes in model units, real scale not checked)
| File | MB | Tris | Size (x,y,z) | Textures | Owner | Notes |
|------|----|------|--------------|----------|-------|-------|
| soviet_residential_building | 10.2 | 58k | 90 x 94 x 193 | 10 | 1 | Z-up in accessors; needs LOD + texture shrink |
| t-22_panel_skyscraper | 1.9 | 12k | 55 x 73 x 147 | 1 | 1 | lightest |
| 9-floor_pannel_building | ? | 2k | 42 x 63 x 68 | 6 | 1 | cheap, good filler |
| mykolaiv_9_floor_panel_blocks | ? | 12.6k | 28 x 53 x 68 | 7 | 2 | |
| house_aparment_russia | ? | 61k | 30 x 17 x 30 | 4 | 2 | low house, heavy; needs decimation |
| motsho_bhaban | 0.6 | 32 | 25 x 30 x 38 | 1 | 2 | box with texture; looks like a landmark building |
| street.glb | 23.3 | 571k | 1678 x 738 x 463 | 26 | 1 | 1.7 km road scene; must be cut into pieces |
| Gulshan_street | 15.8 | 241k | 7445 x 7445 x 1144 | 21 | 3 | uses specular + clearcoat (not needed in r128) |
| procedural_city_6 | 60.1 | 310k | 248 x 112 x 196 | 71 | 3 | transmission ext; 71 textures, very heavy |
Credit for all supplied models: Shahriar Kamal (his instruction, 7 Dec 2026). Add to README when a model is used in the game.

## Optimised by account 1 (7 Dec 2026). Rendered once in headless Chromium (software GL) with the repo's three.min.js r128 + GLTFLoader.js: loads, no errors, looks right. NOT tested in the game, on Android, or for fps.
Script: docs-dhaka/tools/optimise-building.mjs (gltf-transform + meshopt; drops normals so GLTFLoader renders flat-shaded; base-colour texture only, JPEG 512; origin = centre of footprint, y=0 = ground).
| Game file | Tris | KB | Footprint (m) | Height (m) | Notes |
|-----------|------|----|---------------|-----------|-------|
| models/dhaka-p9-v1.glb | 2,034 | 229 | 16.6 x 24.8 | 27 (9 floors) | workhorse, not simplified |
| models/dhaka-t22-v1.glb | 6,695 | 275 | 24.4 x 32.6 | 66 | white tower, good |
| models/dhaka-soviet-v1.glb | 16,060 | 596 | 25.2 x 26.2 | 54 | round tower with balconies; simplifier cannot go lower without wrecking it. Use max 2-3 in view |
Heights are my choice (scale guesses), change if they look wrong in game.
Far LOD plan: no second model file. Beyond ~250 m draw a plain box with the game's own window texture (same as existing buildings).
Lesson: meshopt `simplifySloppy` destroyed these UVs (tested, looked broken). Do not use it on walls.
