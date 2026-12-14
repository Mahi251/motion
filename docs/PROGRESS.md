# Progress

## Phase 3 — complete

- Preserved Phase 2 on archive/dual-experience and captured the pre-change stage, cockpit, building and bedroom.
- Extended native travel to 26,000 px (5 × Phase 2) and separated deterministic story progress from the damped presentation playhead.
- Replaced the vehicle placeholder using a Blender-prepared concept model with engine hardware, stitching, suspension and moving assemblies.
- Reworked the residence materials and lighting and furnished the living room, kitchen, dining area, study, bedroom and bathroom. Added window and door detail, landscaped paving and indoor props.
- Added cutaway inspection with per-part views, orbit and zoom, including rooms selected from outside the building.

### Completed after the interrupted Codex session

- **Architecture stutter fixed.** The cause was CPU-side: every native scroll event re-rendered `App`, which re-reconciled the whole R3F tree and re-applied props to several hundred residence meshes. `World` is memoized and the model subtree is created once per study. Desktop architecture went from 2.6 to 125.9 animation callbacks per second (p95 1,882.7 → 11.2 ms).
- **Cockpit approach re-routed.** The camera passed 0.11 m from the open door’s window frame and 0.06 m from the cockpit cage. The new route runs through the middle of the door aperture, dips under the cage rail and rises into the seat. Measured clearance is at least 0.47 m to the door and 0.23 m to the cage, with a 0.13 m minimum at the headrest as the camera settles. The envelope lives in the car manifest and is unit-tested.
- **Drivetrain geometry corrected.** The illustrative gearbox sat in the central driver’s footwell. It is now a low clutch housing, an under-floor torque tube and a rear transaxle with half-shafts.
- **Shadows** redraw only on frames where part poses or cutaway visibility change, never during pure camera travel. Studio previously refreshed at 15 Hz regardless.
- **Foliage.** Cone placeholders became instanced ornamental grass clumps. The plant’s 980 KB PNG leaf map is now a 65 KB WebP.
- **Loading.** All GLB and residence textures are WebP (≈ 4.2 MB saved in models and 2.7 MB in maps). The inactive study prefetches while input is quiet. Shader programs compile in parallel with the model hidden, against the same offscreen target the composer uses, and textures decode off-thread. The longest main-thread task when switching to Architecture fell from 1,587 ms to about 430 ms.
- **Adaptive quality** now needs two consecutive slow windows and ignores isolated stalls, so asset parsing no longer forces Economy.
- **Stair climb** looks up toward the landing instead of into the slab edge.
- **Licensing.** Third-party software notices ship with the site, and the redistribution terms of every asset are recorded.
- **Scroll distance adjustment.** The settings panel replaces the three-step sensitivity menu with a continuous slider (0.2× to 3× of the 26,000 px track) plus Brisk, Standard and Fine presets. Progress is held exactly while rescaling and the choice persists between visits. Added after Phase 3 without changing scenes or camera paths.

## Next priorities

1. Measure on physical mobile devices and verify Safari and Firefox with their native touch and wheel behavior.
2. Replace authored soft furnishings with scanned or sculpted CC0 assets where budgets allow, and add LODs for constrained GPUs.
3. Evaluate KTX2/Basis textures to cut GPU memory and upload time further, and revisit ambient occlusion quality with GPU timer queries.

## Deployment status

Live at https://mahi251.github.io/motion/ from the public repository https://github.com/Mahi251/motion (master plus both archive branches). Every push to `master` tests, builds and deploys through GitHub Actions. The `github-pages` environment initially allowed only `main`, so `master` was added as a deployment branch. The live site passes the verifier and the full Playwright suite on desktop and phone.

Known framing limitation: the final "terrace glazing" shot shows the mullions and railing on desktop, but a portrait phone crops them, leaving mostly sky. It is the authored Phase 3 ending and was left unchanged.

## Repository polish (Dec 2026)

- README rewritten for visitors: live link, walkthrough GIFs cut from the recorded walkthroughs, screenshots, performance table and how to run and test.
- Planning notes moved into `docs/`; AGENTS.md stays at the root.
- New CI workflow runs the typecheck, Vitest, production build and the Playwright suite on every push and pull request.
