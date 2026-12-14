# MOTION

[![CI](https://github.com/Mahi251/motion/actions/workflows/ci.yml/badge.svg)](https://github.com/Mahi251/motion/actions/workflows/ci.yml)
[![Deploy](https://github.com/Mahi251/motion/actions/workflows/deploy.yml/badge.svg)](https://github.com/Mahi251/motion/actions/workflows/deploy.yml)

A scroll-driven 3D story told in one WebGL canvas. Scroll and a concept car comes apart and goes back together before the camera climbs into the driver's seat. Switch tabs and a two-storey house assembles itself, then the camera walks through the front door and up the stairs.

**[Open the live site →](https://mahi251.github.io/motion/)** Works with a mouse wheel, trackpad, touchscreen or keyboard.

![The Apex Concept car separating into its parts and reassembling as the page scrolls](docs/media/automotive.gif)

| Automotive: the cockpit | Architecture: the upper rooms | On a phone |
| --- | --- | --- |
| ![Inside the cockpit of the Apex Concept](artifacts/deployment/desktop-cockpit.png) | ![The upper floor of Frame House](artifacts/deployment/desktop-upper-rooms.png) | ![The automotive study on a phone-sized screen](artifacts/deployment/phone-automotive.png) |

## What it does

- **Two independent stories.** Automotive (Apex Concept) and Architecture (Frame House) share one canvas and one interface. Each tab remembers its own scroll position, so switching back puts you exactly where you left off.
- **Scrolling forwards and backwards gives the same frames.** Story progress comes from a deterministic timeline. A separate, damped playhead smooths what you see without ever moving the real scroll position.
- **Inspect any part.** Click a component, or use **Inspect** and the object picker. The scene freezes, isolates the part in place (with cutaways, so you can open a bedroom from outside the house), and lets you orbit and zoom. Escape returns you to the exact frame you came from.
- **Adjustable scroll length.** A slider sets how far you scroll for the whole story, from 0.2× (5,200 px) to 3× (78,000 px), with Brisk, Standard and Fine presets. Your place is kept when you change it and the choice is saved.
- **Adaptive graphics.** Adaptive, Economy and High modes. Adaptive drops to Economy only after two slow measurement windows in a row, so one stall while loading doesn't downgrade the whole visit.
- **Accessible by default.** Native scrolling with no scroll hijacking, numbered chapter links, and with `prefers-reduced-motion` the camera follows your scroll directly instead of easing. Chapter controls and object notes still work without WebGL2.

![Frame House assembling floor by floor](docs/media/architecture.gif)

## Built with

React 19 · TypeScript · Vite · three.js with React Three Fiber and drei · Zustand · Vitest · Playwright · GitHub Actions and GitHub Pages

Models are Draco-compressed GLBs and textures are WebP. The car started from Khronos' CC BY 4.0 Car Concept sample and was regrouped and extended in Blender. The house is project-authored geometry with CC0 props. Full credits are in [docs/ASSETS.md](docs/ASSETS.md).

## Performance

Measured in Chromium with a production build ([raw numbers](artifacts/phase-3/performance.json)):

| | Desktop 1440×900 | Phone-sized 487×1055 |
| --- | --- | --- |
| First car frame | 2.1 s | 1.0 s |
| Data before first frame | 3.2 MB | 3.2 MB |
| Switch to Architecture | 0.9 s | 0.9 s |
| Frame time, car (p95) | 16.7 ms | 11.2 ms |
| Frame time, house (p95) | 11.2 ms | 5.7 ms |
| Frames slower than 33 ms | 0 | 0 |

The phone column is a phone-sized viewport on the same laptop GPU (Intel integrated graphics), not a physical phone. Measuring on real mid-range Android and iOS devices is the next step.

What made the difference:

- **Rendering off the React path.** Scroll events used to re-render the whole scene tree. Memoizing the world and building each model once took the house from 2.6 to about 126 animation callbacks per second.
- **Shadows only when something moves.** Shadow maps redraw when parts change pose, not while the camera travels.
- **Lighter assets.** Moving every model and texture to WebP saved about 7 MB, and one plant texture went from 980 KB to 65 KB.
- **Smarter loading.** The other story prefetches while you're idle, shaders compile in parallel behind the scenes, and textures decode off the main thread. The longest freeze when switching stories dropped from 1.6 s to about 0.4 s.
- **Split bundles.** three.js ships as its own chunk (about 200 KB gzipped), next to about 190 KB gzipped of app code.

## Run it locally

Needs Node 22.12 or newer.

```sh
npm ci
npm run dev
```

Then open http://localhost:5173.

## Tests

```sh
npm test                              # 17 Vitest unit tests for the timeline and camera paths
npx playwright install chromium
npm run test:e2e                      # 7 Playwright tests against a production preview
```

The unit tests check that scrolling back returns identical frames, that both stories keep separate positions, that the camera stays clear of the car's door frame and the house's slab cutout, and that camera paths have no jumps. The end-to-end tests play both stories in both directions, inspect real meshes, swipe on a phone viewport, run without WebGL2, check that shadows only redraw when parts move, and check the scroll-length slider.

[CI](.github/workflows/ci.yml) runs the typecheck, unit tests, build and Playwright suite on every push and pull request.

## Deployment

[deploy.yml](.github/workflows/deploy.yml) tests, builds and publishes to GitHub Pages on every push to `master`, in about a minute. The base path comes from `actions/configure-pages`, so the build works at `/motion/`. To reproduce it locally, run `VITE_BASE=/motion/ npm run build`.

To check the live site on desktop and phone viewports:

```sh
node scripts/verify-site.mjs https://mahi251.github.io/motion/
MOTION_TEST_URL=https://mahi251.github.io/motion/ npx playwright test
```

## Project notes

- [Architecture](docs/ARCHITECTURE.md): how the timeline, scenes and inspection fit together
- [Decisions](docs/DECISIONS.md): trade-offs and why they were made
- [Testing](docs/TESTING.md): evidence and measurements
- [Progress](docs/PROGRESS.md): what's done and what's next
- [Assets](docs/ASSETS.md): sources and licences for every model and texture

Earlier versions are kept on the `archive/dual-experience` and `archive/automotive-showroom` branches.
