# PC graphics audit (account 1, 9 Dec 2026)
Goal from Shahriar: make this a proper PC game with decent to better-than-decent graphics. Mobile is no longer the focus.
Repo state audited: `main` at the time of writing (about 150 model files, 188 MB of models, 54 MB music). Renderer is Three.js r128, one big `game1.js`.

## What limits PC quality today (all found in code)
| Area | Today | Where | PC change |
|------|-------|-------|-----------|
| Pixel ratio | capped at 1.75 | game1.js `setPixelRatio(Math.min(devicePixelRatio||1,1.75))` | up to 2 (high), 1.25x supersample (ultra) |
| Sun shadow | one directional light, 2048 map, covers only 190 m (+-95 m), PCFSoft | game1.js `shadow.mapSize.set(2048,2048)` | 4096 / 8192, 260-300 m; no cascades yet |
| Fog + draw distance | fog 150-560 m, camera far 900 m | game1.js `new THREE.Fog(0xcfe0ee,150,560)` | fog 260-1000 m (high), far 1500 |
| Loaded city | 5 x 5 chunks of 300 m (radius 2) | game1.js `chunkTick` | radius 3 (high) / 4 (ultra) via `window.BPCHKR` |
| Pedestrians | visible only to 118 m, full detail to 34 m | ped2.js `HIDE2`, `LOD1_2` | scaled by `BPQ.ped` (1.5x / 2x) |
| Model buildings (mine) | max 9 per chunk, only within 1 chunk of the player | dhaka-bldg.js | scaled by `BPQ.mdl`, near radius follows chunk radius |
| Anisotropic filtering | 2 to 8 on some textures | game1.js | max (16) on every scene texture |
| Auto quality guard | cuts shadows/resolution below 36 fps | game1.js `qual()` | threshold 24 (high) / 18 (ultra) |
| Tone mapping | none | renderer | not changed yet (see below) |
| Post effects | none (no bloom, SSAO, AA beyond MSAA) | - | roadmap |

## Biggest hidden problem: colour pipeline
The renderer uses Three's default Linear output (no sRGB encoding, no tone mapping). The old canvas textures were tuned for that. GLB models loaded with GLTFLoader get their colour maps marked sRGB, so the shader darkens them and the output is not re-encoded. Result: imported models (my Dhaka buildings, the bungalow roofs, cars) look darker and flatter than authored. Earlier chats and I worked around it with brightness multipliers (for example `bright:1.6` on the bungalow).
Proper fix (needs a look-test, changes the whole game look): `renderer.outputEncoding = sRGBEncoding`, mark every canvas texture sRGB, convert hard-coded colours, retune light intensities, then add ACES tone mapping. Not done yet because it changes everything at once; it should be tried as an opt-in tier first and compared on screenshots.

## What is done in this pass (new file `pcgfx.js` + 4 tiny hooks)
- Tiers: low (phone look), med (the old default), high, ultra. `?q=high` in the URL, or F10 cycles tiers and reloads; saved in localStorage `bp_q`. Advanced overrides: `?q=high&mdl=1&ped=1&chk=2&far=1200&sh=4096&dpr=1.5`.
- Default tier: touch device = med. Desktop with a strong GPU (NVIDIA / Radeon RX / Apple M / Intel Arc) = high. Unknown or integrated GPU = med (no change from before). Software renderer = low.
- Safety: if the WebGL context is lost on high or ultra, the game saves med and reloads.
- Hooks: game1.js chunk radius (`window.BPCHKR`), quality guard threshold, ped2.js distances (`BPQ.ped`), dhaka-bldg.js model counts (`BPQ.mdl`).

## Tested / not tested
- Tested (headless Chromium, software GL): med and med + radius 3 load, build chunks and render without errors. High tier loaded 49 to 58 chunks.
- NOT verified: high and ultra rendering on a real GPU. In my sandbox the browser process crashed on high (software GL runs out of memory with 1.2 M triangles and big shadow maps); I could not tell a sandbox limit from a real bug. No frame rates measured anywhere. First thing to do on a real PC: open `?q=high` and `?q=ultra` and report fps and any glitch.

## Roadmap (ordered by visual gain per risk)
1. Real-GPU check of the tiers above (Shahriar's PC). Fix whatever shows.
2. Colour pipeline experiment: sRGB output + ACES tone mapping as tier `ultra` only; compare screenshots; if better, roll to high.
3. Cascaded sun shadows (2 cascades: 0-60 m sharp, 60-300 m soft) instead of one map.
4. Post-processing: SSAO or a cheap contact-shadow pass, bloom on lights, FXAA/SMAA on top of MSAA.
5. Reflections: road wet look at night/rain, an environment map for car paint (cars are 3-5 MB GLBs, most have only baseColor).
6. City density: lift the 28k-triangle per-chunk model budget, add `street.glb` pieces as real props, more model variety (Dhanmondi villa, shops).
7. Textures: building window atlas is canvas-generated at low resolution; generate at 1024+ on PC and add normal/roughness for the new GLB buildings.
8. Draw-call work: merge static props per chunk, instance street lamps/trees (at radius 3 the street view is about 1,800 draw calls).

## Effects pass (9 Dec 2026): `pcgfx-fx.js` + `lib/post-r128.js`
All are switches in `BPQ.fx`. Ultra turns every one on; High turns on env + wet; `?srgb=1&csm=1&post=1&ao=1&env=1&wet=1` (0 = off) force them on any tier. If a patched shader fails to compile the game switches srgb/csm off by itself.
| Switch | What it does | Headless test result (software GL, 800x450) |
|--------|--------------|---------------------------------------------|
| srgb | Gamma-correct colours: converts the game's colours to linear in the shader (material colour, vertex colour, canvas textures, fog and light colours), sRGB output + ACES tone mapping (exposure 1.12). Imported GLBs now show their real colours. | Compiles and renders, no errors. Look: deeper contrast, richer sky, darker asphalt, no wash-out. Exposure raised after the first screenshot. |
| csm | Two sun shadow cascades (near +-62 m, far +-320 m, 4096 maps each) blended in the shadow shader (second shadow-casting light, patched `getShadowMask` and `lights_fragment_begin`). | Compiles and renders, no errors. The difference was subtle in the test view; sharper near shadows need a real-GPU look. |
| post | Bloom (UnrealBloomPass) in a multisampled half-float target, own ACES + sRGB final pass. | Runs, no errors. Bloom is subtle in daylight (little exceeds the threshold); it will show on night lights. |
| ao | SSAO pass (three's SSAOPass, re-renders normals, so it adds a second scene pass) on top of post. | Runs, no errors. Effect faint in the test view. Skinned characters are not skinned in the normal pass (known three r128 limit), so AO around people can look odd. |
| env | Redrawn sky + skyline + street reflection cube (day and night versions, refreshed on day/night change); car paint materials get stronger reflections and lower roughness. | Env drawn without errors. Car paint NOT checked visually (no car in my test view). |
| wet | Asphalt meshes get a reflective standard material that blends from dry to wet: rain = fully wet, night = partly, day = slight. | Road shows a sky sheen. Dry-weather amount was too strong at first and has been lowered. |
Not done / honest limits: no real-GPU test, no frame rates, no night or rain screenshots (so bloom and wet at their strongest are unseen), no new city props or models in this pass (city detail only scales up through the Ultra model/pedestrian multipliers).
