# Testing

Use `npm test` and `npm run test:e2e`. The Playwright configuration uses Chromium and local SwiftShader. Manual captures and recordings use a hardware-capable local Chromium installation.

The regression suite verifies the supplied core, authored tracks, continuous camera tangents, frame-rate-independent damping, sensitivity ranges, independent tab positions, object focus and return, complete part picker coverage, and fallback without WebGL. Camera checks cover selected threshold and interior segments. Mobile browser testing uses touch emulation.

Run `npm run capture` to regenerate desktop and emulated phone screenshots and an animation callback sample during scrolling. Run `npm run record` for full forward and reverse routes and outside inspection in each study. These tools use a running local server.
