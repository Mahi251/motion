import { chapter, key, part } from '../timeline/story'
import type { Story } from '../timeline/story'
import type { Vec3 } from '../timeline/core'

export const carStory: Story = {
  label: 'Automotive',
  title: ['APEX', 'CONCEPT'],
  chapters: [
    chapter(0, .12, 'The complete form', 'Trace the silhouette, then pull the concept apart layer by layer.', 'front-body'),
    chapter(.12, .29, 'Exploded view', 'Separate bodywork, wheels and cabin along their assembly paths.', 'canopy'),
    chapter(.29, .46, 'Chassis & drive', 'Set the rolling chassis, suspension and drive modules in order.', 'powertrain'),
    chapter(.46, .62, 'Body & cabin', 'Lower the seats, body panels and canopy onto the frame.', 'cockpit'),
    chapter(.62, .80, 'Exterior & access', 'Orbit the assembled concept and follow the driver’s door as it opens.', 'door-left'),
    chapter(.80, 1, 'Inside the cockpit', 'Cross the sill and settle behind the steering wheel.', 'cockpit'),
  ],
  parts: [
    part('chassis', 'Chassis', 'A low structural tray carries the cabin and locates the subframes. Its geometry is an illustrative packaging study.', .29, .33, [0, .105, .32]),
    part('suspension', 'Suspension', 'Paired control arms and coil assemblies locate each wheel relative to the chassis. The joints and travel are simplified.', .31, .39, [0, 1.55, 0]),
    ...([-1, 1] as const).flatMap(x => ([-1, 1] as const).map(z => {
      const name = (z > 0 ? 'Front' : 'Rear') + (x < 0 ? ' left wheel' : ' right wheel')
      const final: Vec3 = [x === 1 && z === 1 ? .97 : x * .98, .564, z === 1 ? (x === 1 ? 1.41 : 1.40) : -1.39]
      return { ...part('wheel-' + x + '-' + z, name, 'A tire, split-spoke rim, brake rotor and caliper make up this wheel assembly.', .34, .425, [x * 2.56, .74, z * 1.72], final),
        rotationFrom: [0, z * .29, -x * .19] as Vec3 }
    })),
    part('powertrain', 'Engine', 'Machined cam-cover ribs, exhaust runners and braided oil lines sit under the front bodywork. Use inspection to see the assembly in isolation.', .395, .463, [1.42, 1.73, .45]),
    part('transmission', 'Transmission', 'A low clutch housing behind the engine feeds a torque tube beneath the cabin floor to an illustrative rear transaxle with half-shafts.', .408, .476, [-.42, 1.12, .25]),
    part('cockpit', 'Cockpit', 'Slim seat shells, a compact instrument display and a small steering wheel sit inside the central tub.', .45, .53, [0, 2.38, .26]),
    part('front-body', 'Front bodywork', 'A low nose, wing-shaped lamps and pronounced front arches define the leading edge of the concept.', .47, .55, [0, 1.44, 2.14]),
    part('rear-body', 'Rear bodywork', 'Rear haunches wrap the wheels. A narrow light bar sits above the dark diffuser assembly.', .48, .565, [0, 1.44, -2.05]),
    part('sills', 'Sills & aero', 'The dark lower panels frame the central cabin and join the nose to the rear diffuser.', .48, .555, [-.43, .34, -.73]),
    { ...part('door-left', 'Driver’s door', 'The glazing, mirror and inner trim move together around the source model’s forward hinge.', .51, .592, [-2.58, 1.57, .918], [-1.087, .827, .918]),
      reveal: { start: .693, end: .791, rotation: [0, 1.47, 0] } },
    { ...part('door-right', 'Passenger door', 'The passenger opening uses the opposite hinge orientation and stays closed during the driver-side walkthrough.', .51, .592, [2.58, 1.57, .918], [1.089, .827, .918]) },
    { ...part('canopy', 'Canopy & glazing', 'A thin roof shell joins the windshield and rear window. The side glazing travels with each door.', .54, .618, [0, 2.9, 0]),
      rotationFrom: [-.13, .2, 0] },
  ],
  camera: [
    key(0, [5.65, 2.10, 7.05], [0, .65, 0]), key(.12, [6.35, 2.95, 7.34], [0, .75, 0]),
    key(.28, [9.12, 5.72, 8.35], [0, 1.35, 0]), key(.38, [9.04, 4.47, 4.92], [0, .95, 0]),
    key(.46, [8.49, 3.32, -.48], [0, .77, 0]), key(.53, [6.69, 3.16, -5.76], [0, .78, 0]),
    key(.62, [.7, 2.71, -8.38], [0, .74, 0]), key(.69, [-5.21, 2.52, -6.61], [0, .73, 0]),
    key(.746, [-8.33, 2.56, -2.88], [0, .77, .03]), key(.792, [-5.0, 1.9, -.73], [-.3, .77, -.15]),
    key(.829, [-3.10, 1.34, -.05], [-.45, 1.0, .35]), key(.862, [-1.85, 1.12, -.02], [-.20, .98, .62]),
    key(.897, [-.80, 1.00, 0], [-.06, .93, 1.0]), key(.931, [-.30, 1.05, .24], [-.02, .89, 1.08]),
    key(1, [0, 1.102, .41], [0, .888, 1.16]),
  ],
}

/**
 * Free-space envelope for the cockpit entry, measured against the assembled mesh with the driver's door open
 * (.motion-tools/freespace.mjs). Inside each box every point keeps at least `clearance` metres from visible triangles.
 * The route passes through the middle of the door aperture, dips under the cage rail and rises into the central seat.
 */
export const cockpitClearance = {
  from: .80,
  boxes: [
    { name: 'door aperture', min: [-5.2, .95, -.8], max: [-1.2, 2.0, .2], clearance: .22 },
    { name: 'sill and cage rail', min: [-1.2, .95, -.25], max: [-.5, 1.04, .12], clearance: .2 },
    { name: 'central seat', min: [-.6, .95, -.1], max: [.05, 1.105, .45], clearance: .12 },
  ],
} as const
