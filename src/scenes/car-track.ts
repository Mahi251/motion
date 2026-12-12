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
      const final: Vec3 = [x * .946, .428, z * 1.434]
      return { ...part('wheel-' + x + '-' + z, name, 'A tire, split-spoke rim, brake rotor and caliper make up this wheel assembly.', .34, .425, [x * 2.56, .74, z * 1.72], final),
        rotationFrom: [0, z * .29, -x * .19] as Vec3 }
    })),
    part('powertrain', 'Drive module', 'An illustrative rear-mounted drive unit feeds the rear axle. The model describes placement and contains no performance data.', .395, .463, [0, 1.98, -2.3]),
    part('cockpit', 'Cockpit', 'Slim seat shells, a compact instrument display and a small steering wheel sit inside the central tub.', .45, .53, [0, 2.38, .26]),
    part('front-body', 'Front bodywork', 'A low nose, wing-shaped lamps and pronounced front arches define the leading edge of the concept.', .47, .55, [0, 1.44, 2.14]),
    part('rear-body', 'Rear bodywork', 'Rear haunches wrap the wheels. A narrow light bar sits above the dark diffuser assembly.', .48, .565, [0, 1.44, -2.05]),
    part('sills', 'Sills & aero', 'The dark lower panels frame the central cabin and join the nose to the rear diffuser.', .48, .555, [-.43, .34, -.73]),
    { ...part('door-left', 'Driver’s door', 'The door pivots around its forward hinge. Scroll into the cockpit after the opening clears the sill.', .51, .592, [-2.58, 1.38, .78], [-.96, .56, .74]),
      reveal: { start: .693, end: .791, rotation: [0, 1.20, 0] } },
    { ...part('door-right', 'Passenger door', 'The passenger opening uses the opposite hinge orientation and stays closed during the driver-side walkthrough.', .51, .592, [2.58, 1.38, .78], [.96, .56, .74]) },
    { ...part('canopy', 'Canopy & glazing', 'A thin roof shell joins the windshield and rear window. The side glazing travels with each door.', .54, .618, [0, 2.9, 0]),
      rotationFrom: [-.13, .2, 0] },
  ],
  camera: [
    key(0, [5.55, 2.44, 7.35], [0, .63, 0]), key(.12, [6.35, 2.95, 7.34], [0, .73, 0]),
    key(.28, [9.12, 5.72, 8.35], [0, 1.35, 0]), key(.38, [9.04, 4.47, 4.92], [0, .95, 0]),
    key(.46, [8.49, 3.32, -.48], [0, .77, 0]), key(.53, [6.69, 3.16, -5.76], [0, .78, 0]),
    key(.62, [.7, 2.71, -8.38], [0, .74, 0]), key(.69, [-5.21, 2.52, -6.61], [0, .73, 0]),
    key(.746, [-8.33, 2.56, -2.88], [0, .77, .03]), key(.792, [-5.0, 1.9, -.73], [-.3, .77, -.15]),
    key(.829, [-3.04, 1.43, -.55], [-.47, 1.04, .30]), key(.862, [-1.84, 1.22, -.52], [-.40, 1.06, .48]),
    key(.897, [-.68, 1.17, -.49], [-.44, 1.03, .78]), key(.931, [-.45, 1.19, -.52], [-.46, 1.008, .9]),
    key(1, [-.44, 1.17, -.43], [-.32, 1.10, 2.15]),
  ],
}
