# Testing

## Verification

| Check | Result |
| --- | --- |
| Production build | TypeScript and Vite succeeded. Vite reports the separate 753 kB Three.js chunk, about 193 kB gzip. The opening defers this chunk. |
| Vitest | 4 of 4 passed. Coverage includes finish selection, camera reset revisions, independent state changes and graphics resolution tiers. |
| Playwright | 4 of 4 passed in Chromium in 44.2 seconds. Coverage includes deferred loading and audio opt-in, changes to the live scene and PNG export, 390 px and 320 px responsive widths, and the no-WebGL path. |
| Hardware browser check | Moving scroll inside the showroom, toggling the headlights, and switching to Night changed the rendered canvas. The check reported no page errors. |
| GLB validation | Zero validation errors. The validator reported runtime-generated tangent-space warnings and a notice that its Meshopt extension coverage is incomplete. Chromium decoded and rendered the optimized GLB. |
| Dependency audit | npm audit reported zero vulnerabilities after locking the transitive asset CLI dependency to a patched version. |

Run `npm test` for unit tests and `npm run test:e2e` for Chromium against the production build. Install the matching Chromium with `npx playwright install chromium`. The browser test configuration uses SwiftShader for consistent WebGL coverage on systems with different GPUs.

## Captures

- Opening and monochrome studio on desktop ([opening](artifacts/desktop-opening.png), [live showroom](artifacts/desktop-showroom.png)).
- Arctic Silver at Dusk and its 1292 × 630 PNG download ([configuration](artifacts/desktop-customized.png), [download](artifacts/showroom-photo.png)).
- Opening and stacked showroom on a 390 px mobile viewport ([opening](artifacts/mobile-opening.png), [live showroom](artifacts/mobile-showroom.png)).

Screenshots were inspected for visual balance, controls, model marks and export framing. The browser photo test checks PNG dimensions against the expanded viewport.

## Performance

Windows 11 Home build 26300, Node 26.14.0, npm 11.21.3, and Blender 4.5.3 LTS. The host detected Intel Graphics and an NVIDIA GeForce RTX 5050 Laptop GPU with 8,151 MiB reported VRAM. Headless Chrome 159 selected Intel ANGLE Direct3D 11 for these captures. The desktop values are medians of three fresh browser contexts. The mobile column is one browser-emulated sample using the same hardware.

| Metric | Desktop 1440 × 800 | Emulated mobile 390 × 844, device DPR 2 |
| --- | ---: | ---: |
| First contentful paint | 104 ms | 96 ms |
| Opening resource bodies, excluding HTML | 498,912 B | 420,218 B |
| Showroom ready after entry click | 1,501 ms | 1,514 ms |
| Animation callback interval, 95th percentile | 5.7 ms | 5.7 ms |
| Default rendered canvas | 969 × 475 | 507 × 495 |

Desktop first contentful paint ranged from 88 to 784 ms. The showroom measurement includes the section transition and initial model and studio asset load. These are unthrottled localhost timings. The frame interval represents a 90-callback requestAnimationFrame sample, with no GPU timer queries. Physical phone performance and cross-browser GPU performance remain unmeasured. See [the raw measurements](artifacts/performance.json).

The vehicle asset went from 11,778,688 to 2,242,408 bytes, an 81% reduction. The browser did not request the GLB during opening in any sampled viewport. To recapture the measurements, build, start the preview on port 4173, and run `npm run capture`.
