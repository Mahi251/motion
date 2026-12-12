# Architecture

## Timeline and motion

The supplied core under src/timeline owns reversible transforms, stages, chapter selection and frozen inspection state. The Phase 3 camera sampler uses bounded Hermite interpolation with shared waypoint tangents. Both camera vectors interpolate within each axis interval. The authored car and house tracks continue to use the core contracts.

The fixed native scroll source maps its exact physical offset to normalized progress. Travel is the 26,000-pixel standard track scaled by a user-adjustable distance multiple from 0.2 to 3 in 0.05 steps (5,200 to 78,000 pixels), stored in localStorage. On a tab or distance change the physical offset is reconstructed from the saved normalized value. While only the distance changes, that normalized value is held exactly and is not re-derived from the rounded pixel offset, so repeated adjustment cannot drift the story position. The next real scroll makes the physical offset canonical again. No wheel interception is needed for story input. A presentation playhead uses an exponential time step and converges exactly to the canonical endpoint. Reduced motion uses direct sampling.

## Scene and inspection

One demand-driven R3F canvas owns both experiences. Only the active model is mounted. `World` is memoized and the model subtree is created once per study, so scroll events never re-render the 3D tree. All motion is applied in the frame loop. A newly mounted study stays hidden while `compileAsync` builds its programs against an offscreen target matching the composer and its textures upload. The canvas reports `data-scene` only after the study is visible. While input is quiet, the inactive study’s models, maps and HDRI prefetch one at a time. Residence maps decode through `createImageBitmap`. Named TrackPart groups receive transforms from the sampled timeline. A local Draco decoder and a processed GLB provide the automotive groups. Residence details use meter-scale UVs, two optimized GLB props and individually authored cutaway tags.

Inspection makes the native scroller inert, holds its exact offset and retains the displayed frame. A preset computes the selected group’s visible bounds after masking walls or unrelated assemblies. The same canvas draws the object and a bounding outline through a transparent interactive region in the native dialog. The camera interpolates to the preset and back. Camera orbit, zoom and visibility override do not modify authored transforms. Temporary cutaways remain in effect during the return flight, then the original visibility and sampled timeline return together.

## Rendering and verification

Economy uses direct rendering at DPR 1. Studio renders a vignette and tone conversion at up to DPR 1.3. High enables GTAO, multisampling and up to DPR 1.75. Adaptive mode chooses Economy only after two consecutive slow 0.85 s windows of motion and ignores single stalls over 200 ms. GPU effects render only on invalidated frames. The shadow map redraws only on frames where a part pose or cutaway visibility changed. Camera clearance is authored and checked at the house entry and stair openings. For the cockpit, it is checked against a measured free-space envelope stored in the car manifest. The scene has no general collision solver.
