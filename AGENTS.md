# MOTION repository guide

MOTION is a full-screen 3D storytelling platform for two independent scroll tracks. Phase 2 is preserved on archive/dual-experience at abd466b. The original showroom remains on archive/automotive-showroom at 4fdaf86.

- Keep the supplied timeline core authoritative for normalized progress, chapter boundaries, component transforms and inspection state. Apply visual filtering to the presentation playhead and leave the physical offset canonical.
- Keep matched mesh IDs, assembly origins and camera clearances in their scene manifests. Preserve the tagged cutaway geometry and restore visibility after inspection. Verify both directions after any mesh or camera change.
- Retain a single canvas and native wheel, touch and keyboard scrolling. Run the production build, Vitest and Playwright. Inspect actual desktop and mobile browser captures.
- Record asset sources, license terms and visible limitations in [docs/ASSETS.md](docs/ASSETS.md). Preserve readable source and a reproducible Blender command when replacing an optimized GLB.
- Update [docs/PROGRESS.md](docs/PROGRESS.md), [docs/TESTING.md](docs/TESTING.md) and [docs/DECISIONS.md](docs/DECISIONS.md) with relevant results. Keep downloaded tooling in .motion-tools and commit meaningful checkpoints.
