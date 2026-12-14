# Assets and licenses

| Asset | Source and terms | Treatment |
| --- | --- | --- |
| Apex Concept | Car Concept by Eric Chadwick, © 2024 Darmstadt Graphics Group GmbH, based on Unity Fan’s model. [Khronos source](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept) · [CC BY 4.0 and trademark exclusions](https://github.com/KhronosGroup/glTF-Sample-Assets/blob/main/Models/CarConcept/LICENSE.md). | Removed the supplied marks, regrouped named panels, brakes, wheels and interior, reused source pivots, changed finishes, added cast engine, drivetrain and suspension detail, and sampled the seat surfaces for stitch geometry. The illustrative drivetrain runs from a low clutch housing through a torque tube under the 0.27 m cabin floor to a rear transaxle, so the central driver’s footwell stays clear. |
| Studio Small 08 and Kloppenheim 06 Pure Sky | Sergej Majboroda, Greg Zaal and Jarod Guest. [Studio](https://polyhaven.com/a/studio_small_08) · [Sky](https://polyhaven.com/a/kloppenheim_06_puresky) · [CC0](https://polyhaven.com/license). | 1K Radiance HDRIs for scene-specific reflection and ambient fill. |
| Concrete Floor Worn 001 and Wood Cabinet Worn Long | Dimitrios Savva and Rico Cilliers. [Concrete](https://polyhaven.com/a/concrete_floor_worn_001) · [Wood](https://polyhaven.com/a/wood_cabinet_worn_long) · [CC0](https://polyhaven.com/license). | 1K diffuse, normal and roughness maps with meter-scaled UVs, re-encoded as WebP. |
| Fabric Pattern 07 and Stone Tiles 02 | Rob Tuytel and Charlotte Baglioni. [Fabric](https://polyhaven.com/a/fabric_pattern_07) · [Stone](https://polyhaven.com/a/stone_tiles_02) · [CC0](https://polyhaven.com/license). | Fabric weave normal and stone diffuse/normal maps as WebP. Fabric colors are authored in the app. |
| Mid Century Lounge Chair and Potted Plant 01 | Kuutti Siitonen and Rico Cilliers. [Chair](https://polyhaven.com/a/mid_century_lounge_chair) · [Plant](https://polyhaven.com/a/potted_plant_01) · [CC0](https://polyhaven.com/license). | Blender-packaged GLBs with 1K WebP maps and reduced dense geometry. |
| Ornamental grass | Project-authored procedural geometry in [ResidenceDetails.tsx](../src/scenes/ResidenceDetails.tsx). | Fifteen curved, tapering blades per clump with a base-to-tip color ramp, instanced 72 times in one draw call. |
| Draco | [Google Draco](https://github.com/google/draco/blob/main/LICENSE), Apache 2.0. | Local browser decoder files from Three.js. |
| Scroll core, type, icons and libraries | The supplied scroll core, Archivo and Inter under OFL 1.1, Lucide under ISC with MIT portions, and the bundled npm packages (three.js, React, React Three Fiber, drei, zustand and dependencies, mostly MIT). | License notices ship under public/licenses. [third-party.txt](../public/licenses/third-party.txt) is regenerated with `node scripts/notices.mjs`. |

The asset search included [Spectral GT RS](https://github.com/JaronKBragg7337/spectral-gt-rs). Car Concept provided an established, browser-oriented asset with labeled door, glass and mechanical hierarchy plus a detailed interior. The engine, drivetrain and suspension additions are illustrative. The house remains project-authored, with licensed props and textured procedural details. Images in earlier phases (First Light and Wheel Study) were project-directed generations and remain only in the archived history.

Every shipped asset is CC0, CC BY 4.0 with attribution, OFL, Apache 2.0, ISC or MIT. None restricts public redistribution, provided the credits in public/licenses stay with the site. The Car Concept trademark exclusions are respected by removing the supplied marks and by not using the source names as branding.

## Sizes

| File | Phase 3 at a2ff712 | Now |
| --- | ---: | ---: |
| apex.glb | 2,766,352 | 1,472,420 |
| plant.glb | 1,966,100 | 729,772 |
| chair.glb | 1,929,556 | 323,840 |
| Residence maps (9 files) | 4,120,446 (JPEG) | 1,426,310 (WebP) |
| studio.hdr + sky.hdr | 2,682,026 | 2,682,026 |

The automotive study transfers about 3.2 MB before its first frame. Both studies together transfer about 6.5 MB.

## Rebuild

The tools live in `.motion-tools` (ignored): Blender 4.5.3 LTS portable and glTF-Transform 4 with sharp (`npm install --prefix .motion-tools/gltf-transform @gltf-transform/cli@4`). Download the Khronos GLB from its source directory and the Poly Haven 1K glTF packages for the chair and plant.

```sh
B=.motion-tools/blender-4.5.3-windows-x64/blender.exe
T=.motion-tools/gltf-transform/node_modules/.bin/gltf-transform
$B --background --factory-startup --python-exit-code 1 --python scripts/prepare_vehicle.py -- CarConcept.glb .motion-tools/build/apex.glb --khronos-concept
$B --background --factory-startup --python-exit-code 1 --python scripts/prepare_vehicle.py -- potted_plant_01/source.gltf .motion-tools/build/plant.glb --decimate .047
$B --background --factory-startup --python-exit-code 1 --python scripts/prepare_vehicle.py -- mid_century_lounge_chair/source.gltf .motion-tools/build/chair.glb --decimate .27
for n in apex plant chair; do
  $T webp .motion-tools/build/$n.glb .motion-tools/build/$n-webp.glb --quality 84
  $T draco .motion-tools/build/$n-webp.glb public/assets/phase3/$n.glb --method edgebreaker
done
node scripts/compress-textures.mjs <folder of Poly Haven 1K JPEG maps> public/assets/phase3
```

The Blender script caps textures at 1024 px, applies modifiers and writes Draco geometry. glTF-Transform then re-encodes textures as WebP and restores Draco compression with the same 14/10/12-bit quantization. Blender’s own WebP export was rejected because it cannot save the composited metal/roughness channels and leaves those textures without a source. Normal and roughness maps use WebP quality 90, color maps 84. Source and derivative assets retain separate attribution where appropriate.

## Visible limitations

The model proportions and pathways support visual storytelling. Component placement and dimensions are unsuitable for engineering or construction. The Car Concept cockpit carries original light-grey trim pieces beside the steering column. The front axle bar and upper suspension mounts of the source model sit close to the pedal box, as in the original asset. Rooms are furnished with authored primitives and two scanned props, so soft furnishings read as clean studio shapes rather than photographed fabric. Camera routes use measured clearance envelopes and selective cutaways. There is no general collision solver.
