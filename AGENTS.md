# MOTION repository guide

MOTION is a full-screen 3D storytelling platform for two independent scroll tracks. The earlier automotive showroom lives on archive/automotive-showroom at 4fdaf86.

- Use the supplied timeline core for state transitions, chapter selection, part sampling, camera sampling and inspection. Derive the entire pose from scroll progress.
- Keep mesh part IDs unique and consistent with their scene manifests. Review geometry pivots, assembly boundaries and camera clearance each time an authored path changes.
- Use a single canvas and native scroll input. Preserve both exact offsets, modal focus and frozen state. Exercise reverse navigation, fast jumps, wheel, keyboard and touch in browser tests.
- Keep asset sources, license terms and placeholder limits in [ASSETS.md](ASSETS.md). Use illustrative descriptions for procedural models and camera paths.
- Update [PROGRESS.md](PROGRESS.md), [TESTING.md](TESTING.md), and [DECISIONS.md](DECISIONS.md) with their relevant results and decisions. Keep downloaded tooling in .motion-tools and preserve meaningful Git checkpoints.
