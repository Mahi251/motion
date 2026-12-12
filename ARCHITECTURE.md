# Architecture

## State and input

The project copies the supplied renderer-independent core, its reference manifest, README and nine unit tests into src/timeline. The live scene manifests in src/scenes retain the same part, chapter, reveal, and camera contracts. The sole engine extension is an optional assembled preview that interpolates back to the staged pose before the original assembly interval.

A fixed native scrolling element has 5,200 pixels of travel at any viewport height. Its offset maps to normalized progress. Zustand stores the core state, including a value for each tab. Switching first samples the outgoing offset, then restores the incoming offset on the same element. The chapter rail sets offsets directly, so it uses the same code path as wheel, touch, and keyboard.

## Rendering and inspection

A persistent React Three Fiber canvas connects its input events to the scroll element. Only the active model is mounted. The demand-driven render loop samples a complete frame from the core and sets group transforms and camera position directly. The scene and canvas remain fixed while the transparent scroll area moves. The house and car share geometry and material primitives and a locally hosted HDR lighting rig.

Named part groups receive actual 3D hits. The marker provides a scene-linked shortcut, and the Inspect button and object picker provide keyboard access. An HTML modal dialog makes the background inert. The session stores the exact physical offset, disables native scrolling, and restores the offset if an event is attempted while the dialog is open. The timeline core suppresses scroll updates until dismissal. Selecting another object changes the displayed record in one state update.

The 3D camera uses authored waypoints with the supplied eased interpolation. The walkthrough uses the modeled door, sill and stairwell clearances. No runtime collision solver is involved. WebGL2 fallback keeps the chapters and descriptions usable.
