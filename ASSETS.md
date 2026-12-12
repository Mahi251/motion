# Assets and licenses

| Asset | Source and terms | Treatment |
| --- | --- | --- |
| Apex Concept | Car Concept by Eric Chadwick, © 2024 Darmstadt Graphics Group GmbH, based on Unity Fan’s model. [Khronos source](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept) · [CC BY 4.0 and trademark exclusions](https://github.com/KhronosGroup/glTF-Sample-Assets/blob/main/Models/CarConcept/LICENSE.md). | Removed the supplied marks, regrouped named panels, brakes, wheels and interior, reused source pivots, changed finishes, added cast drivetrain and suspension detail, and sampled the seat surfaces for stitch geometry. |
| Studio Small 08 and Kloppenheim 06 Pure Sky | Sergej Majboroda, Greg Zaal and Jarod Guest. [Studio](https://polyhaven.com/a/studio_small_08) · [Sky](https://polyhaven.com/a/kloppenheim_06_puresky) · [CC0](https://polyhaven.com/license). | 1K Radiance HDRIs for scene-specific reflection and ambient fill. |
| Concrete Floor Worn 001 and Wood Cabinet Worn Long | Dimitrios Savva and Rico Cilliers. [Concrete](https://polyhaven.com/a/concrete_floor_worn_001) · [Wood](https://polyhaven.com/a/wood_cabinet_worn_long) · [CC0](https://polyhaven.com/license). | 1K diffuse, normal and roughness maps with meter-scaled UVs. |
| Fabric Pattern 07 and Stone Tiles 02 | Rob Tuytel and Charlotte Baglioni. [Fabric](https://polyhaven.com/a/fabric_pattern_07) · [Stone](https://polyhaven.com/a/stone_tiles_02) · [CC0](https://polyhaven.com/license). | Fabric weave normal and stone diffuse/normal maps. Fabric colors are authored in the app. |
| Mid Century Lounge Chair and Potted Plant 01 | Kuutti Siitonen and Rico Cilliers. [Chair](https://polyhaven.com/a/mid_century_lounge_chair) · [Plant](https://polyhaven.com/a/potted_plant_01) · [CC0](https://polyhaven.com/license). | Blender-packaged GLBs with 1K maps and reduced dense geometry. |
| Draco | [Google Draco](https://github.com/google/draco/blob/main/LICENSE), Apache 2.0. | Local browser decoder files from Three.js. |
| Scroll core, type and icons | The supplied scroll core, Archivo and Inter under OFL 1.1, and Lucide under ISC with MIT portions. | License notices and Phase 3 attribution ship under public/licenses. |

The asset search included [Spectral GT RS](https://github.com/JaronKBragg7337/spectral-gt-rs). Car Concept provided an established, browser-oriented asset with labeled door, glass and mechanical hierarchy plus a detailed interior. The new engine and transmission are illustrative. The house remains project-authored, with licensed props and textured procedural details.

## Rebuild

Download the Khronos GLB from its source directory. With Blender 4.5.3 LTS, run:

```sh
blender --background --factory-startup --python-exit-code 1 --python scripts/prepare_vehicle.py -- CarConcept.glb public/assets/phase3/apex.glb --khronos-concept
```

For a Poly Haven source glTF with its referenced textures, omit the Khronos flag. The chair was prepared with `--decimate .27` and the repeatedly placed plant with `--decimate .047`. The script caps textures at 1024 px, applies modifiers and writes Draco-compressed geometry. The Khronos source measures 11,778,688 bytes and the grouped derivative is 2,766,352 bytes. Source and derivative assets retain separate attribution where appropriate.

The model proportions and pathways support visual storytelling. Component placement and dimensions are unsuitable for engineering or construction. Camera routes use authored clearance and selective vision cutaways.
