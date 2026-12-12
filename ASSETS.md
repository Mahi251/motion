# Assets and licenses

| Asset | Source and terms | Treatment |
| --- | --- | --- |
| Car Concept | Eric Chadwick, © 2024 Darmstadt Graphics Group GmbH. [Source and credits](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept), [asset-specific terms](https://github.com/KhronosGroup/glTF-Sample-Assets/blob/main/Models/CarConcept/LICENSE.md), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Khronos marks are subject to separate trademark terms. | Temporary stand-in. Replaced the plates, tire sidewalls and shared decal references with neutral materials, removed the steering emblem, and toned down the red interior. Named the paint and headlight slots in Blender. Optimized geometry and textures. Attribution appears under the live renderer. |
| Studio Small 03 | Greg Zaal, [Poly Haven](https://polyhaven.com/a/studio_small_03), [CC0](https://polyhaven.com/license). | 1K Radiance HDRI for Studio and Night. |
| Industrial Sunset 02 (Pure Sky) | Sergej Majboroda and Jarod Guest, [Poly Haven](https://polyhaven.com/a/industrial_sunset_02_puresky), [CC0](https://polyhaven.com/license). | 1K Radiance HDRI for Dusk. |
| Concrete Floor Worn 001 | Dimitrios Savva and Rico Cilliers, [Poly Haven](https://polyhaven.com/a/concrete_floor_worn_001), [CC0](https://polyhaven.com/license). | 1K diffuse and roughness maps. |
| First Light and Wheel Study | Project-directed image generation, December 2026. | Fictional editorial concept. Optimized WebP, 1672 × 941 opening and 1200 px-wide wheel study. |
| Archivo and Inter | [Archivo](https://github.com/Omnibus-Type/Archivo), [Inter](https://github.com/rsms/inter). SIL Open Font License 1.1. | Self-hosted through Fontsource. Text licenses ship in public/licenses. |
| Lucide | [Lucide license](https://lucide.dev/license), ISC with upstream MIT portions. | Functional interface icons via the React package. |

## Model sourcing

Car Concept provides separate body and lamp materials, a cockpit, clearcoat and transmission in a source GLB. Its 11.8 MB source and designated marks required preparation. The live silhouette differs from the editorial concept. The [Quaternius Sports Car](https://poly.pizza/m/1mkmFkAz5v) was evaluated as a license and scale candidate. Its CC0 release would suit a lighter proxy, with a more stylized silhouette and less shading detail.

## Repeat the asset build

Download the [original GLB](https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/CarConcept/glTF-Binary/CarConcept.glb) to .motion-tools/CarConcept.glb. The evaluated source SHA-256 is C272098089D78C5CD9FD9F24FF50EE8ACF8D932C55F2D55FC10ADB6C8998966B. A Blender 4.5.3 LTS portable Windows build was used here. The command uses Blender on PATH or the executable specified by MOTION_BLENDER.

```sh
npm run assets:build -- .motion-tools/CarConcept.glb public/assets/car-concept.glb --khronos-concept
```

The Blender Python script exports a Y-up GLB. glTF Transform applies Meshopt compression and WebP textures up to 1024 px, then validates the output. The intermediate files are temporary and the destination updates only after successful command exits. For another vehicle, omit the Khronos flag and provide material names and orientation in its vehicle definition.
