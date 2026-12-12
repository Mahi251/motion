# MOTION

MOTION turns scroll into a 3D playhead. Open **Automotive** to separate and reassemble Apex Concept, open the driver’s door and enter the cockpit. Open **Architecture** to explore the structure of Frame House, then walk through the living floor and up to the study, bedroom, and terrace.

```sh
npm ci
npm run dev
```

Open http://localhost:5173. Use a wheel, touch swipe, arrow keys, Page Up or Page Down. The numbered chapter buttons jump directly to a chapter. Click a mesh, use its marker, or choose **Inspect** to open object notes. Escape and **Resume experience** return to the same frame.

## Verification and recordings

```sh
npm test
npx playwright install chromium
npm run test:e2e
```

Watch the [Automotive walkthrough](artifacts/automotive-walkthrough.webm) and [Architecture walkthrough](artifacts/architecture-walkthrough.webm). With the development server running, use `npm run record` to regenerate both. Pass `-- automotive` or `-- architecture` to record a single study. MOTION_URL sets an alternate URL. MOTION_CHROMIUM optionally selects a local Chromium executable.

See [TESTING.md](TESTING.md) for evidence, [ASSETS.md](ASSETS.md) for asset records and placeholder limits, and [PROGRESS.md](PROGRESS.md) for remaining work. The prior showroom and its artifacts are on archive/automotive-showroom.
