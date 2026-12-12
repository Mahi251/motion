# MOTION

An independent automotive experience lab. Visitors first see an editorial concept study, then get direct control of a live vehicle and its lighting. The vehicle is the central interface.

## Run locally

Install Node.js 22.12+, 24, or 26 using a release line supported by the package manifest. From the project root:

```sh
npm ci
npm run dev
```

Open http://localhost:5173. Choose **Enter showroom**. Drag the car to orbit or pinch to zoom. The preset camera buttons and reset button provide keyboard-accessible framing. Photo mode saves the current WebGL view as a PNG.

```sh
npm run build
npm run preview
npm test
npx playwright install chromium
npm run test:e2e
```

The packaged GLB, fonts, lighting, floor maps, and images ship locally. Blender is needed only to rebuild vehicle assets. See [ASSETS.md](ASSETS.md) for the command and credit information, [TESTING.md](TESTING.md) for verification and measurements, and [PROGRESS.md](PROGRESS.md) for the roadmap.

To regenerate screenshots and performance measurements, build the production site, start `npm run preview -- --port 4173`, then run `npm run capture`. The capture command writes to [artifacts](artifacts).
