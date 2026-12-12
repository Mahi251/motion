# Architecture

## Timeline and motion

The supplied core under src/timeline owns reversible transforms, stages, chapter selection and frozen inspection state. The Phase 3 camera sampler uses bounded Hermite interpolation with shared waypoint tangents. Both camera vectors interpolate within each axis interval. The authored car and house tracks continue to use the core contracts.

The fixed native scroll source maps its exact physical offset to normalized progress. Travel is 15,600, 26,000 or 39,000 pixels. On tab or sensitivity change the physical offset is reconstructed from the saved normalized value. No wheel interception is needed for story input. A presentation playhead uses an exponential time step and converges exactly to the canonical endpoint. Reduced motion uses direct sampling.

## Scene and inspection

One demand-driven R3F canvas owns both experiences. Only the active model is mounted. Named TrackPart groups receive transforms from the sampled timeline. A local Draco decoder and a processed GLB provide the automotive groups. Residence details use meter-scale UVs, two optimized GLB props and individually authored cutaway tags.

Inspection makes the native scroller inert, holds its exact offset and retains the displayed frame. A preset computes the selected group’s visible bounds after masking walls or unrelated assemblies. The same canvas draws the object and a bounding outline through a transparent interactive region in the native dialog. The camera interpolates to the preset and back. Camera orbit, zoom and visibility override do not modify authored transforms. Temporary cutaways remain in effect during the return flight, then the original visibility and sampled timeline return together.

## Rendering and verification

Economy uses direct rendering at DPR 1. Studio renders a vignette and tone conversion at up to DPR 1.3. High enables GTAO, multisampling and up to DPR 1.75. Adaptive mode can choose Economy after a sustained slow sample while moving. GPU effects render only on invalidated frames. Camera clearance is authored and checked at selected entry, turn and stair segments. The scene has no general collision solver.
