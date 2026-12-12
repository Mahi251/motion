# Testing

Run `npm test` for the supplied core tests and authored timeline regressions. Run `npm run test:e2e` for the Chromium suite. The browser test configuration uses SwiftShader so WebGL2 can be tested on machines with different GPUs.

The end-to-end suite checks progress in the real canvas, reverse navigation, independent tab offsets, clicking a 3D mesh, frozen programmatic and native scroll during inspection, responsive resizing, focus restore, keyboard navigation, touch input, and the no-WebGL fallback. The authored track tests also sample the entrance clearance, stair opening and door-to-cockpit route.

The recordings use a local Chromium session at 1280 × 800. The recording harness moves the same native scroll element used in the app. It opens a popup, attempts a wheel input, verifies that the offset remains frozen, resumes, and reverses the full route. The app itself contains no playback loop.
