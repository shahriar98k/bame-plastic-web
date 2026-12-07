# Clothing tools

Turns raw garment GLBs into the packed data used by `outfit.js`.

Run (Python 3.12, numpy 2, scipy, Pillow, scikit-image, pyfqmr; no Blender):
`python3 build_outfits.py [id ...]`   build (cached in /tmp/outfit_cache, run again to continue; 300 s tool limit per call)
`python3 build_outfits.py export`     write models/outfits/outfits.json, outfits.bin, atlas.webp, atlas-lo.webp

Add a garment: put the GLB path in `U` (build_lib.py), add one `dict(...)` to `G` in build_outfits.py
(`type` top/pants/shoe, `tags`, optional `drop`, `only`, `only_mat`, `tint`, `brand`, `neck_off`, `fixed_scale`), build, export,
add its credit to README.md, add nothing else: outfit.js reads the manifest.

Pipeline: read GLB (gltfio.py) -> drop hangers/stands/twin layers (select) -> colour samples -> auto-orient -> align to the
reference man (ped-punching-v1 with arms lowered, common.py) -> rays from his surface find the cloth offset (shell.py)
-> shell = his own mesh topology -> box-projection unwrap + re-bake texture (build_lib2.py) -> pack atlas.
Shoes are rigid meshes (marching-cubes shell, 600 tris) placed on the foot.
xatlas and pymeshlab do not work in the sandbox (segfault / missing GL), hence the own unwrapper.

Testing: `outfit_test.html` (serve the repo root, open /tools/clothing/outfit_test.html?o=[...]&pose=1), `game_test.py` (headless game load).
