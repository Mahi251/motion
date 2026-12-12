# Architecture

## Runtime

- App owns the editorial chapters, browser navigation, media preferences, viewer activation, and configuration controls. GSAP and ScrollTrigger drive the opening and scroll progress. Lenis handles smooth section navigation with a native behavior path for reduced motion.
- The WebGL module loads near the viewer after the poster. React Three Fiber provides the render loop and Drei provides glTF and HDRI loading and camera controls. WebGL failure exposes the poster and a clear status.
- Zustand stores selected paint, camera, lights, environment, quality, and photography state. Scroll progress is read each frame outside React state. Camera presets reclaim framing after an orbit gesture.
- Vehicle definitions identify a GLB, its heading, material slots, and lamp positions in showroom coordinates. A normalized clone centers the vehicle on the floor and gives the scene its own mutable paint and light materials. Other meshes and textures remain shared through the loader cache.
- Studio lighting, the concrete floor, and the GLSL contact shadow belong to the scene. Auto quality caps pixel density and lowers it after sustained slow frames. Offscreen canvases pause frame rendering. Capture renders the current camera to the existing canvas and encodes a PNG.
- Web Audio synthesizes the opt-in arrival cue. No audio files or recording permissions are needed.

## Asset contract

The default car is Y-up. A profile rotates its nose toward +Z and lists adjustable material names. The stage scales the longest horizontal extent to 4.6 display units. Lamp positions in the profile use the same centered and grounded coordinate system. Preserve the hierarchy for future mechanical views.

## Future module seams

| Area | Integration point |
| --- | --- |
| Cockpit, exploded, X-ray, blueprint | A new mode takes camera control and maps stable node IDs to presentation state. Preserve factory transforms for reversible poses. |
| Airflow, weather, time of day | Add material and environment controllers and a separate overlay. Describe streamline inputs and units before showing engineering labels. |
| Driving and telemetry | Load a Rapier world only on entry to a drive mode. Define fixed-step inputs and display units independently from rendering. Keep physical dimensions independent of showroom normalization. |
| Engine audio | Adapt vehicle inputs to Web Audio parameters. Keep the audio graph isolated from the render loop. |
| Tracking, XR | Add camera/input adapters after deliberate activation. Test device compatibility and permission denial. |
| Assistant | Use a separate UI entry point and bounded, sourced vehicle data. |
