# Testing

Run `npm test` for the supplied core tests and authored timeline regressions. Run `npm run test:e2e` for the Chromium suite. The browser test configuration uses SwiftShader so WebGL2 can be tested on machines with different GPUs.

| Check | Result |
| --- | --- |
| Production build | Passed TypeScript and Vite. Vite reports JavaScript chunks above 500 kB before gzip. |
| Vitest | 13 of 13 passed. This includes all nine supplied tests and four tests of the authored tracks. |
| Playwright | 4 of 4 passed in Chromium. The desktop and phone-sized cases reached both study endpoints and reversed from them. |
| Browser inspection | Verified actual geometry hits on the car bodywork and house glazing. Inspected exterior, assembly, door, staircase and interior screenshots. |
| npm audit | Zero reported vulnerabilities. |

The end-to-end suite checks progress in the real canvas, reverse navigation, independent tab offsets, clicking a 3D mesh, frozen programmatic and native scroll during inspection, responsive resizing, focus restore, keyboard navigation, touch input, and the no-WebGL fallback. The authored track tests also sample the entrance clearance, stair opening and door-to-cockpit route.

The recordings use a local Chromium session at 1280 × 800. The recording harness moves the same native scroll element used in the app. It opens a popup, attempts a wheel input, verifies that the offset remains frozen, resumes, and reverses the full route. The app itself contains no playback loop. Both files were decoded and inspected in Chromium. [Automotive, 42 seconds](artifacts/automotive-walkthrough.webm) · [Architecture, 47 seconds](artifacts/architecture-walkthrough.webm)

Phone widths and touch input were verified through Chromium emulation. Physical phones, Safari and Firefox remain unverified.
