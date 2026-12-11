# POLICE_STATION_ASSET_REGISTER

Source files were uploaded by the owner. Inspected in a headless three.js r128 viewer (4 sides each). Optimised copies are in `models/` (glTF-Transform + meshoptimizer; textures resized to 1024 JPEG). Originals are not in the repo.

| Role | Original | Game file | Size (orig, model units) | Tris orig -> game | Front | Scale used | Status |
|---|---|---|---|---|---|---|---|
| Station A: long brick block, blue roof | `police_station.glb` | `models/police-station-a-v1.glb` | 55 x 14.3 x 20.5 | 400 -> 400 | +Z (door canopy) | 0.5 (27.5 x 7.2 x 10.2 m) | Dhaka suburbs (Mirpur, Pallabi, Uttara, Gulshan...) |
| Station B: narrow colonial facade | `police_station_3d_building.glb` | `models/police-station-b-v1.glb` | 3.7 x 3.5 x 2.7 | 528 -> 528 | +Z (arch entrance) | 3.8 (14 x 13 x 10 m) | Old city/centre (Motijheel, Kotwali, Sutrapur...). Sides/back are plain untextured brick. |
| Station C: compact modern station with parking pad | `a_modern_indian_police_station_design.glb` | `models/police-station-c-v1.glb` | 2.0 x 0.95 x 1.9 | 60977 -> 12195 | +Z (forecourt, cars, POLICE sign) | 9 (18 x 8.6 x 17 m) | **Kaptai Thana** + several Dhaka thanas. Model carries its own small sign texture. |
| Barricade, spiked wooden | `barricade.glb` | `models/police-barricade-spike-v1.glb` | 0.42 x 0.49 x 1 (long axis Z) | 19587 -> ~4700 | symmetric | 3.2 (3.2 m long x 1.6 m high) | Texture baked to vertex colours (UV seams blocked decimation). No sign area: a notice board on two posts stands in front. |
| Barricade, metal frame + panel | `police_barricade.glb` | `models/police-barricade-panel-v1.glb` | 1.9 x 1.05 x 0.51 | 40928 -> 4092 | both faces | 1.2 (2.3 m wide) | Sign surface = black panel (x +-0.81, y -0.07..0.31 model units, z -0.03/+0.04); thana name plane on both faces. Frame recoloured to dark grey (metalness is ignored by the Lambert material). |

All five are integrated and loaded once each (shared geometry; clones share meshes/materials). Station models load lazily within ~760-900 m of the player.
