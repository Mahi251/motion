# Testing

Use `npm test` and `npm run test:e2e`. The Playwright configuration uses Chromium and local SwiftShader (set `PLAYWRIGHT_BROWSERS_PATH=.motion-tools/browsers` to use the cached headless shell). Manual captures and recordings use a hardware-capable local Chromium through `MOTION_CHROMIUM`.

The regression suite verifies the supplied core, authored tracks, continuous camera tangents, frame-rate-independent damping, the scroll distance range, exact progress retention across repeated distance changes and its persistence across reloads, independent tab positions, object focus and return, complete part picker coverage, fallback without WebGL, and shadow redraws that happen only when assemblies move. Camera checks cover the house door and stair openings and the measured cockpit clearance envelope. Mobile browser testing uses touch emulation.

Run `npm run capture` to regenerate desktop and emulated phone screenshots, frame pacing, load timing, transferred bytes and an asset size inventory in artifacts/phase-3/performance.json. Run `npm run record` for full forward and reverse routes and outside inspection in each study. These tools use a running local server (`MOTION_URL`).

## Phase 3 results — 12 December 2026

Unit tests: 17 passed. Playwright: 7 passed in SwiftShader Chromium, including desktop, phone and no-WebGL runs. Production build passes `tsc -b`.

Measured on the production build in Chromium 159 on an Intel integrated GPU (ANGLE D3D11), scrolling for 2.45 s between 15 % and 57 %:

| Sample | Tier | Callbacks/s | p50 | p95 | p99 | Max | > 33 ms |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Desktop automotive 1440 × 900 | Studio | 83.5 | 11.1 | 16.7 | 16.8 | 22.3 | 0 |
| Desktop architecture | Studio | 125.9 | 5.7 | 11.2 | 16.7 | 16.8 | 0 |
| Phone automotive 390 × 844 at DPR 2 | Studio | 154.8 | 5.6 | 11.2 | 16.7 | 16.8 | 0 |
| Phone architecture | Studio | 178.4 | 5.6 | 5.7 | 6.0 | 11.2 | 0 |

The interrupted Codex run measured 2.6 callbacks/s (p95 1,882.7 ms) for desktop architecture and fell back to Economy for the phone. High quality (GTAO, 2048 px shadows) runs at about 33–35 fps on the same integrated GPU.

Loading: first automotive frame after 2.1 s on desktop and 1.0 s in the phone run, having transferred 3.2 MB. After the idle prefetch, switching to Architecture settles in 0.9 s and transfers 2.7 KB more. Long tasks: at most 232 ms during the first load and about 430 ms on the first Architecture mount, down from 1,326 ms and 1,587 ms.

All 64 inspections were captured from outside and inside both studies: 17 house parts at 0 % and 96 %, and 15 car parts at 0 % and 100 %. Each framed the selected geometry and restored the exact camera, visible parts and scroll offset on close. Bedroom, bathroom, study, lounge, kitchen and dining open from the exterior with cutaways.

The cockpit route was probed against every visible triangle with the driver’s door open. It keeps at least 0.47 m to the door and 0.23 m to the cage, with a 0.13 m minimum to the central seat’s headrest. Recordings: artifacts/phase-3/automotive-walkthrough.webm (59.4 s) and architecture-walkthrough.webm (59.1 s), 1280 × 800.

## Deployment build

`VITE_BASE=/motion/` reproduces the GitHub Pages project path. That build, served at http://127.0.0.1:4180/motion/, passed all 7 Playwright tests and `node scripts/verify-site.mjs` on desktop and phone viewports, with no failed requests, HTTP errors or page errors. Run the same script against the live URL after each deployment.

## Live site — 12 December 2026

https://mahi251.github.io/motion/ deployed from `master` by the Pages workflow (build, unit tests and deploy all green). `scripts/verify-site.mjs` passed on desktop (1440 × 900) and phone (390 × 844) with 15 asset requests each, no failed requests, HTTP errors or page errors. The car reached its exact end frame, the house loaded, the upper bedroom inspected from outside restored the camera exactly, and the upper rooms were reached. All 7 Playwright tests also passed against the live URL (`MOTION_TEST_URL`). First frame took 9.4 s on a cold CDN cache in SwiftShader and 3.6 s once cached. Captures are in artifacts/deployment/.
