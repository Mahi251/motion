# Decisions

| Decision | Reason |
| --- | --- |
| archive/dual-experience at abd466b | Preserve the working Phase 2 architecture, visual baseline, and recordings. |
| Native 26,000-pixel standard track | Give scrollable assemblies room to move and retain natural wheel, trackpad and touch input. Change sensitivity without resetting the story. |
| Separate canonical progress and damped view | Keep input exact and reversible while removing abrupt display acceleration. Use monotone camera tangents and a short exponential approach. |
| Licensed Car Concept plus Blender mechanical additions | Keep its sculpted panels, clearcoat, controls and hinge locations and enrich the independently delivered drivetrain and suspension. |
| Rear transaxle and torque tube | The concept seats its driver centrally, so a front gearbox occupied the footwell. An under-floor drive keeps the cabin clear and remains plausible for a front-engined GT. |
| Measured clearance envelope for the cockpit route | Camera keys come from a free-space map of the real mesh. The manifest records the boxes and a unit test keeps the spline inside them. |
| Textured procedural residence with licensed props | Preserve the spatial relationships and increase readable material and furnishing detail without giving up assembly control. |
| One canvas for inspection and story | Reuse the actual visible mesh, save the exact view, and present one cutaway camera with native focus containment. |
| Memoized scene subtree | Scroll state belongs to the frame loop. React re-rendering the 3D tree on every scroll event caused the architecture stutter. |
| Shadow redraw on pose change | Shadow maps depend on part poses and cutaways, not on the camera. Redrawing only then removes cost during walkthroughs and the 15 Hz shadow judder during assembly. |
| WebP via glTF-Transform after Blender | About 7 MB smaller with matching geometry. Blender’s own WebP export drops composited roughness maps. |
| Hidden parallel compile and quiet-time prefetch | Mounting a study must not freeze the page. Programs compile against the composer’s offscreen target so they match the first real frame. |
| Optional GTAO | Support additional interior contact detail with a High setting and reserve the direct renderer for Economy or automatic downgrade. |
| Continuous scroll distance, 0.2×–3× | People read at different speeds. One slider spans the Phase 2 length to triple the standard track, presets keep one-tap choices, and holding normalized progress during rescaling keeps the story position exact. |
