# MOTION

MOTION is a scroll-driven 3D study of construction and interiors. **Automotive** separates and reassembles Apex Concept before entering its cockpit. **Architecture** assembles Frame House, enters the living floor and follows the stairs to the upper rooms.

```sh
npm ci
npm run dev
```

Open http://localhost:5173. Use a wheel, trackpad, touchscreen or the keyboard. The settings button offers three sensitivity ranges and three graphics modes. Use the numbered chapter links to move directly to a scene beat.

Click a component or use **Inspect** and the object picker. The frozen scene isolates the selected object in place. Drag the preview to orbit and use the mouse wheel, pinch or the zoom buttons. Escape or **Resume experience** returns to your original position.

```sh
npm test
npx playwright install chromium
npm run test:e2e
npm run capture
npm run record
```

The capture and recording commands use a running local server. MOTION_URL sets another origin and MOTION_CHROMIUM selects an optional local Chromium executable. Pass `-- automotive` or `-- architecture` to record one study. See [evidence and measurements](TESTING.md), [asset credits](ASSETS.md), and [remaining work](PROGRESS.md). The previous dual experience is preserved on archive/dual-experience.
