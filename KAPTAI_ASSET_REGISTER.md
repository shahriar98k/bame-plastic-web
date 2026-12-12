# KAPTAI_ASSET_REGISTER

Author of all supplied assets: **Shahriar Kamal** (game owner), as he stated. Original Sketchfab-style file names are kept below. No separate licence limits are known: ask Shahriar before any public release.

| Supplied file | Size | What it is | Game file(s) made | Use | Condition |
|---|---|---|---|---|---|
| Brick_Field_old_office_building.glb | 11.6 MB | One tall office block (about 12 floors, stepped top), 6.8k tris, 4 parts, 1024px textures | models/kc-office-v1.glb (1.7 MB) | 1 landmark. Pilot: Brick Field | No normals (computed on load). Tall: 17 m after scaling. Better in Shilpo Elaka or Project area |
| Kaptai_3_unique_game-ready_buildings.glb | 17.2 MB | 3 buildings far apart in one file: garage, small gas station, schoolhouse | kc-garage-v1, kc-gas-v1, kc-school-v1 (about 0.9 MB each) | Workshop, fuel stop, school. Real metres (11-13 m wide) | No normals (computed on load). Split and recentred |
| Kaptai_Project_indian_house.glb | 0.7 MB | One 2-storey house with balcony, 437 tris, 1 texture | models/kc-house-v1.glb (156 KB) | Houses. Only one design: vary with tint, mirror, height | No normals (computed on load) |
| Kaptai_low_poly_city_v2.glb | 4.1 MB | Flat 17 x 17 unit diorama (ground and blocks), 21.6k tris, one 2048x1024 texture | none | Not used. Not separate buildings or roads | Kept as reference only |

Prep done: parts split, origin set at the base centre, textures re-saved as JPEG (max 1024px). Originals are untouched in the uploads.

## Batch 2 (account 1 got 4 of 8 files; the other 4 go to accounts 2 and 3, 2 each)

| Supplied file | Size | What it is | Game file(s) made | Use | Condition |
|---|---|---|---|---|---|
| Kaptai_soviet_villiage.glb | 6.3 MB | A whole village layout on a 128 x 81 m plate: about 100 small parts, two ring plazas. Most parts are flat wall panels | models/kc-village-v1.glb (0.5 MB): 6 complete houses b0-b5 (8-14 m wide), original UVs | Colourful house variety | Rest of the village (panels, plazas, ground) NOT used. No normals (computed on load). Roofs are thin planes (double sided) |
| villa_bungalow_lowpoly_mobile.glb | 0.9 MB | Large manor with orange roofs, 51 x 10 x 42 m, 5.6k tris, one 1024x512 texture | models/kc-villa-v1.glb (0.3 MB) | Landmark in open ground, scaled 0.75. Good for Hotel Al Rayhan / Kamal Boarding when their place is known | Good. Includes a garden plate |
| Brick_Field_rusty_roof_wooden_house_3d_model_free.glb | 12.9 MB | Two-storey wooden stilt house, rusty tin roof, 174k tris | models/kc-stilt-v1.glb (0.5 MB, 10k tris, new UV and 1024 texture) | Rural / lakeside homes | Thin rails lost in shrinking. Dark texture |
| Brick_Field_indian_house_old.glb | 5.2 MB | Old single-storey house, tile roof, blue pillars, fence, 35k tris | models/kc-oldhouse-v1.glb (2.7 MB, original geometry) | Old village homes. Max 3 copies (heavy) | A shrunk version baked badly, so original geometry kept |

## Batch 3 (4 files, all by Shahriar Kamal; he said accounts 2 and 3 are not needed)

| Supplied file | Size | What it is | Game file | Status |
|---|---|---|---|---|
| abandoned_construction.glb | 3.1 MB | L-shaped 3-storey concrete shell with a round corner tower, 37.6 x 9.4 x 36.7 m, 6.8k tris, 2048px texture | models/kc-flats-v1.glb (0.5 MB, origin at base) | Placed: 1 in Notun Bazar (free ground) |
| construction_site_building.glb | 1.4 MB | Unfinished concrete frame with brick infill, about 5 levels, 30.5 x 17.8 x 21 m, 1.6k tris | models/kc-frame-v1.glb (0.3 MB) | Placed: 1 in Notun Bazar, 1 in Brick Field (free ground) |
| Kaptai_project_home.glb | 3.7 MB | Hip-roof bungalow, 16.4 x 5.4 x 11.7 m, 82k tris in 4,500 parts | models/kc-projhome-v1.glb (5.9k tris, solid shell, vertex colours) | Used, few copies. Rough: small details and railings lost; colours are per-vertex |
| Kaptai_rich_home.glb | 16.7 MB | 2-storey white house with balcony, 11.6 x 7.6 x 11.6 m, 241k tris in 2,200 parts | models/kc-richhome-v1.glb (5.4k tris, solid shell, vertex colours) | Used, few copies. Rough: no railings or ornaments |

Note: the village houses b0-b5 are thin shells. From some side angles you can see inside. Old Indian house is 35k tris (limited to 2). Stilt house 10k tris (limited to 8).

How the two homes were shrunk: surface points were sampled, filled into a solid voxel shape, smoothed, cut to about 6k triangles, and each vertex took the colour of the outermost original surface. Texture baking gave a garbled collage, so vertex colours are used.

## Batch 4 (3 files, author Shahriar Kamal)

| Supplied file | Size | What it is | Game file | Status |
|---|---|---|---|---|
| Al_rayhan.glb | 1.3 MB | Tall hotel with arched windows and balconies, 22.5 x 27.4 x 31.9 m, 195 parts, 108k tris, flat material colours | models/kc-rayhan-v1.glb (21k tris, vertex colours, 0.5 MB) | USED: replaces the hand-built Hotel Al Rayhan on the Dhaba road. Scaled 0.66 (17.9 m tall) and depth squashed to 0.30 so it fits the old plot and collision. Shows about 6-7 floors, not 4 |
| KB.glb | 36.6 MB | 3-floor Kamal Boarding with shopfronts, balconies, stairs, interiors, 22.6k tris | models/kc-kamal-v1.glb (2 MB, textures 512px JPEG) | USED: replaces the hand-built Kamal Boarding. Scaled 1.02 wide, height x1.33 (9.3 m) |
| modern_residential_city_block__4_buildings.glb | 18 MB | Block of 4 modern apartment buildings with trees and cars, 66 x 21 x 47 m, 219k tris, 180 parts | models/kc-block-v1.glb (30k tris, vertex colours) | USED: 1 free landmark in the Project area (C-Block). A smooth-shell try looked melted, so it is rebuilt from the original parts |

Both hotels keep their Bengali signboards (made in kcity.js with the game's own sign maker) and their old collision size. The old boxes are hidden, not deleted.

## Batch 5: roads, lamps, trees (16 files, author Shahriar Kamal)

| Supplied file | What it is | Game file | Status |
|---|---|---|---|
| dam_road.glb | Road kit on a huge curve (grass, road lines, corrugated metal rail, edge colour). Not a placeable piece | models/tex/dam_Metal_Corrugated_009_basecolor.jpg etc. | Used: guardrail texture along the dam road. Dam road itself = map road 116 |
| spill.glb | Spillway dam with gates, powerhouse, road deck (29 x 13 x 12 m) | models/kc-spill-v1.glb (deck + parapet only, 0.5 MB) | Used: scaled 5.06, deck lies at road level over the spillway; gates and powerhouse are below the flat ground and dropped |
| american_road.glb | Road kit: asphalt with yellow double line and white edges, sidewalk concrete | models/tex/am_RoadLines.jpg, asphalt.jpg, am_Sidewalk01.jpg | Used: textured roads (width 6 m and up), junction patches |
| road_hd.glb | Road marking atlas (crosswalks, arrows, junction boxes) | none yet | Not used yet: crosswalk marks planned |
| lamp_post_game_ready_asset, lamp_post__1_, low_poly_lamp_post, lamp_post (4 files) | 4 street lamps (hanging lantern, double ornate, classic, modern with signs) | models/kc-lamp1..4-v1.glb (scaled to 6 m) | Used: both maps |
| mango_tree, realistic_tree_models_for_games, jungle_tree, pine_tree, tree_gn, tree_animate, low_poly_big_old_tree, maple_tree (8 files) | 8 trees, 5k to 130k tris | models/kc-tree1..8-v1.glb (about 650 tris each, solid shape, vertex colours recoloured to green) | Used: Kaptai only. tree_animate (3 bushes) used as bushes. Autumn orange and dark leaf colours were changed to green on purpose |
