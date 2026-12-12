# Testing

Use `npm test` for showroom state and graphics tier tests and `npm run test:e2e` for Chromium against the production build. Install the matching Chromium using `npx playwright install chromium`.

Verification covers deferred 3D loading, audio opt-in, changing the rendered finish, headlights, environments, camera angles, orbit and reset, graphics tier selection, PNG download, mobile layout, and the non-WebGL poster.

The capture runner uses a separate browser session to write the desktop and mobile screenshots and browser timings. Published measurements are updated with the captured artifacts.
