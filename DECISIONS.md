# Decisions

| Decision | Rationale |
| --- | --- |
| First Light editorial art plus Car Concept showroom | The editorial frame sets the visual direction while the licensed, replaceable source supports live material experiments. Vehicle continuity is a future asset-production task. |
| Vite 7 and React 19 | Vite 7.3.8, React 19.3.1, and Fiber 9.8.2 meet their declared requirements. Drei 10.7.9 and Rapier 2.2.0 accept Fiber 9 and Three 0.187.0. Vitest 4.1.12 accepts Vite 7. Exact versions and npm resolution are recorded in the lockfile. |
| Local WebGL renderer and GLSL | A single R3F renderer supports Safari-class WebGL2 without requiring WebGPU. A simple GLSL contact shadow keeps the stage grounded without rendering a second full scene. |
| Meshopt plus WebP | Retain named nodes and reduce transfer. Blender normalizes assets and glTF Transform produces the runtime bundle. |
| Rapier as a future module | The compatible version is pinned for the simulation roadmap. Phase 2 has no physical vehicle world, vehicle dynamics data, or claims of engineering fidelity. |
| User-initiated sound | A short Web Audio cue establishes tone while the site opens in silence. |
| Asset CLI dependency | The lockfile overrides Caporal's glob to 14.0.9. The model rebuild, validation and npm audit were rerun with that tree. |
