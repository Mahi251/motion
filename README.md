# MOTION

MOTION is a scroll-driven 3D study of construction and interiors. **Automotive** separates and reassembles Apex Concept before entering its cockpit. **Architecture** assembles Frame House, enters the living floor and follows the stairs to the upper rooms.

**Live site:** https://mahi251.github.io/motion/ · Source: https://github.com/Mahi251/motion

```sh
npm ci
npm run dev
```

Open http://localhost:5173. Use a wheel, trackpad, touchscreen or the keyboard. The settings button has a **Scroll distance** slider that sets how far you scroll to see the whole story: 0.2× (5,200 px) to 3× (78,000 px), with Brisk, Standard and Fine presets. Your place in the story is kept when you change it, and the browser remembers the choice. The same panel offers three graphics modes. Use the numbered chapter links to move directly to a scene beat.

Click a component or use **Inspect** and the object picker. The frozen scene isolates the selected object in place. Drag the preview to orbit and use the mouse wheel, pinch or the zoom buttons. Escape or **Resume experience** returns to your original position.

```sh
npm test
npx playwright install chromium
npm run test:e2e
npm run capture
npm run record
```

The capture and recording commands use a running local server. MOTION_URL sets another origin and MOTION_CHROMIUM selects an optional local Chromium executable. Pass `-- automotive` or `-- architecture` to record one study. See [evidence and measurements](TESTING.md), [asset credits](ASSETS.md), and [remaining work](PROGRESS.md). The previous dual experience is preserved on archive/dual-experience.

## Deployment

[.github/workflows/deploy.yml](.github/workflows/deploy.yml) runs the unit tests and builds and publishes `dist` to GitHub Pages on every push to `master` or `main`. The base path comes from `actions/configure-pages`, so the site works at `/<repository>/`. Locally, `VITE_BASE=/motion/ npm run build` produces the same build (in Git Bash, prefix `MSYS_NO_PATHCONV=1`). The site uses only static hosting and needs no paid service.

The site deploys automatically: push to `master` and the workflow tests, builds and publishes it in about a minute. Follow a run with `gh run watch`, then check the live site:

```sh
PLAYWRIGHT_BROWSERS_PATH=.motion-tools/browsers node scripts/verify-site.mjs https://mahi251.github.io/motion/
MOTION_TEST_URL=https://mahi251.github.io/motion/ npx playwright test
```

Pages uses **Source: GitHub Actions**. The `github-pages` environment allows deployments from `master` and `main`; add any other branch under **Settings → Environments → github-pages** before deploying from it. `scripts/verify-site.mjs` checks the live site on desktop and phone viewports. It fails on any failed request, HTTP error or page error, and checks both experiences and an outside bedroom inspection.
