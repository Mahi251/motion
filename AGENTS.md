# MOTION repository guide

MOTION is an experimental, manufacturer-independent automotive experience. See [VISION.md](VISION.md), [REQUIREMENTS.md](REQUIREMENTS.md), and [ARCHITECTURE.md](ARCHITECTURE.md) for scope and boundaries.

- Use the lockfile and verify dependency peer ranges before upgrades. Run the build, Vitest, and Playwright for experience changes.
- Keep vehicle-specific details in the vehicle profile and asset preparation stage. Preserve camera, paint, headlight, and capture behavior through the normal UI.
- Keep the site independent of remote asset delivery and record the source, terms, attribution, and modifications of any replacement asset in [ASSETS.md](ASSETS.md).
- Honor reduced motion, preserve keyboard access, and keep the poster usable when WebGL or asset loading fails. Inspect actual desktop and mobile screenshots after visual changes.
- Label simulated or inferred data and record its assumptions. Use validated inputs before presenting real engineering quantities.
- Update [PROGRESS.md](PROGRESS.md), [TESTING.md](TESTING.md), and [DECISIONS.md](DECISIONS.md) when relevant. Commit meaningful milestones. Keep downloaded toolchains and asset intermediates in the ignored .motion-tools directory.
