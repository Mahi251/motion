import { useEffect, useMemo } from 'react'
import {
  BufferGeometry, CatmullRomCurve3, DoubleSide, Float32BufferAttribute, LatheGeometry,
  MeshPhysicalMaterial, MeshStandardMaterial, TubeGeometry, Vector2, Vector3,
} from 'three'
import type { Material } from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import type { Vec3 } from '../timeline/core'
import { Beam, Block, TrackPart, finish } from './geometry'

const paint = new MeshPhysicalMaterial({
  color: '#687c80', roughness: .31, metalness: .77, clearcoat: .69, clearcoatRoughness: .28, side: DoubleSide,
})
const roofPaint = new MeshPhysicalMaterial({ color: '#27353a', metalness: .59, roughness: .33, clearcoat: .49, side: DoubleSide })
const carbon = finish('#172126', .5, .42)
const rubber = finish('#202423', .98)
const sidewall = finish('#333b39', .86)
const aluminum = finish('#b4bcc1', .35, .72)
const gunmetal = finish('#5c696e', .41, .69)
const leather = finish('#323d37', .85)
const bronze = finish('#a68b52', .40, .52)
const caliper = finish('#b3ca5e', .45, .35)
const glass = new MeshPhysicalMaterial({ color: '#233e49', metalness: .32, roughness: .26, opacity: .41, transparent: true, depthWrite: false, side: DoubleSide })
const whiteLamp = new MeshStandardMaterial({ color: '#e5f7ff', emissive: '#c8edff', emissiveIntensity: 2.1, roughness: .33 })
const redLamp = new MeshStandardMaterial({ color: '#a82821', emissive: '#ff3326', emissiveIntensity: 1.7, roughness: .36 })
const display = new MeshStandardMaterial({ color: '#9fcf7b', emissive: '#a5e67c', emissiveIntensity: .72, roughness: .42 })
const TAU = Math.PI * 2

function Round({ at, size, material, radius = .07, angle = 0 }: {
  at: Vec3; size: Vec3; material: Material; radius?: number; angle?: number
}) {
  const [width, height, depth] = size
  const geometry = useMemo(() => new RoundedBoxGeometry(width, height, depth, 3, radius), [width, height, depth, radius])
  useEffect(() => () => geometry.dispose(), [geometry])
  return <mesh position={at} rotation-x={angle} geometry={geometry} material={material} castShadow receiveShadow />
}

type Section = readonly [z: number, width: number, center: number, edge: number]
const frontSections: readonly Section[] = [
  [.71, .96, .774, .735], [.98, 1.012, .80, .64], [1.22, 1.045, .825, .53],
  [1.52, 1.072, .80, .40], [1.82, 1.065, .71, .31], [2.10, 1.00, .60, .29],
  [2.32, .90, .50, .28], [2.45, .74, .44, .30],
]
const rearSections: readonly Section[] = [
  [-2.34, .88, .68, .37], [-2.15, 1.025, .77, .33], [-1.90, 1.09, .85, .30],
  [-1.56, 1.105, .91, .36], [-1.28, 1.103, .89, .44], [-1.02, 1.07, .82, .59],
  [-.76, .967, .777, .735],
]

function loft(sections: readonly Section[], axle?: number) {
  const xyz: number[] = []
  const indices: number[] = []
  const columns = 32
  const subdivisions = 6
  const rows = (sections.length - 1) * subdivisions
  for (let row = 0; row <= rows; row++) {
    const i = Math.min(sections.length - 2, Math.floor(row / subdivisions))
    const t = row / subdivisions - i
    const [z, width, center, edge] = sections[i].map((value, n) => value + (sections[i + 1][n] - value) * t)
    const wheelCut = axle === undefined ? 0 : Math.sqrt(Math.max(0, .47 ** 2 - (z - axle) ** 2))
    const outer = Math.max(edge, wheelCut ? .429 + wheelCut : 0)
    for (let j = 0; j <= columns; j++) {
      const u = j / columns * 2 - 1
      const ramp = Math.pow(Math.abs(u), 3.7)
      const fender = axle === undefined ? 0 : Math.max(0, 1 - Math.abs(z - axle) / .62) * Math.sin(Math.abs(u) * Math.PI) * .078
      xyz.push(u * width, center + (outer - center) * ramp + fender, z)
      if (row > 0 && j > 0) {
        const a = row * (columns + 1) + j
        indices.push(a - columns - 2, a - 1, a, a - columns - 2, a, a - columns - 1)
      }
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(xyz, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

function patch(points: readonly Vec3[]) {
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(points.flat(), 3))
  geometry.setIndex([0, 1, 2, 0, 2, 3])
  geometry.computeVertexNormals()
  return geometry
}

const hood = loft(frontSections, 1.434)
const haunch = loft(rearSections, -1.434)
const roof = loft([[-.67, .58, 1.30, 1.266], [-.48, .625, 1.362, 1.322], [-.08, .625, 1.375, 1.326], [.22, .575, 1.341, 1.289]])
const windshield = patch([[-.79, .826, .89], [.79, .826, .89], [.575, 1.289, .22], [-.575, 1.289, .22]])
const rearGlass = patch([[-.58, 1.266, -.67], [.58, 1.266, -.67], [.83, .847, -1.13], [-.83, .847, -1.13]])
const tire = new LatheGeometry([
  new Vector2(.33, -.156), new Vector2(.386, -.165), new Vector2(.422, -.136), new Vector2(.432, -.092),
  new Vector2(.432, .091), new Vector2(.421, .139), new Vector2(.387, .165), new Vector2(.332, .15),
  new Vector2(.329, -.15), new Vector2(.33, -.156),
], 52)

function Tube({ points, radius, material }: { points: readonly Vec3[]; radius: number; material: Material }) {
  const geometry = useMemo(() => new TubeGeometry(new CatmullRomCurve3(points.map(point => new Vector3(...point))),
    Math.min(100, Math.max(14, points.length * 4)), radius, 8, false), [points, radius])
  useEffect(() => () => geometry.dispose(), [geometry])
  return <mesh geometry={geometry} material={material} castShadow />
}

function Wheel({ side }: { side: number }) {
  return (
    <group scale={[side, 1, 1]}>
      <mesh geometry={tire} material={rubber} rotation-z={-Math.PI / 2} castShadow receiveShadow />
      <mesh position={[.146, 0, 0]} rotation-y={Math.PI / 2} material={sidewall}>
        <torusGeometry args={[.392, .005, 6, 48]} />
      </mesh>
      <mesh position={[.148, 0, 0]} rotation-y={Math.PI / 2} material={gunmetal} castShadow>
        <torusGeometry args={[.321, .021, 9, 48]} />
      </mesh>
      <mesh position={[.109, 0, 0]} rotation-z={Math.PI / 2} material={aluminum} castShadow receiveShadow>
        <cylinderGeometry args={[.256, .256, .037, 42]} />
      </mesh>
      <Round at={[.14, .062, -.258]} size={[.065, .14, .10]} radius={.024} material={caliper} />
      {Array.from({ length: 9 }, (_, i) => (
        <group key={i} rotation-x={i * TAU / 9}>
          <Beam from={[.161, .06, -.015]} to={[.161, .318, -.027]} width={.032} material={gunmetal} />
          <Beam from={[.162, .159, -.020]} to={[.158, .309, .061]} width={.023} material={gunmetal} />
          <Block at={[.13, .223, .021]} size={[.008, .025, .025]} material={carbon} />
        </group>
      ))}
      <mesh position={[.168, 0, 0]} rotation-z={Math.PI / 2} material={carbon} castShadow>
        <cylinderGeometry args={[.075, .08, .045, 20]} />
      </mesh>
      <mesh position={[.194, 0, 0]} rotation-z={Math.PI / 2} material={aluminum}>
        <cylinderGeometry args={[.036, .036, .014, 6]} />
      </mesh>
    </group>
  )
}

function Door({ side }: { side: number }) {
  const pane = useMemo(() => patch([[side * .045, .217, -.085], [side * .046, .217, -1.455],
    [-side * .36, .76, -1.27], [-side * .382, .729, -.52]]), [side])
  useEffect(() => () => pane.dispose(), [pane])
  return (
    <group>
      <Round at={[side * .007, -.043, -.731]} size={[.175, .431, 1.47]} radius={.073} material={paint} />
      <Round at={[-side * .059, .060, -.739]} size={[.093, .247, 1.28]} radius={.041} material={carbon} />
      <mesh geometry={pane} material={glass} />
      <Beam from={[side * .045, .217, -.08]} to={[-side * .38, .729, -.52]} width={.040} material={carbon} />
      <Beam from={[-side * .38, .729, -.52]} to={[-side * .36, .76, -1.27]} width={.042} material={carbon} />
      <Beam from={[-side * .36, .76, -1.27]} to={[side * .046, .217, -1.455]} width={.041} material={carbon} />
      <Round at={[side * .097, .08, -1.03]} size={[.025, .045, .192]} radius={.01} material={gunmetal} />
      <Beam from={[side * .032, .247, -.14]} to={[side * .225, .36, -.20]} width={.038} material={carbon} />
      <Round at={[side * .245, .383, -.207]} size={[.21, .108, .22]} radius={.047} material={paint} />
    </group>
  )
}

function Seat({ x }: { x: number }) {
  return <group position={[x, 0, 0]}>
    <Round at={[0, .562, -.205]} size={[.508, .18, .58]} material={leather} radius={.085} />
    <Round at={[0, .852, -.59]} size={[.52, .65, .153]} material={leather} radius={.07} angle={-.22} />
    <Round at={[0, 1.174, -.662]} size={[.284, .23, .137]} material={leather} radius={.058} angle={-.20} />
    {[-1, 1].map(side => <Round key={side} at={[side * .211, .682, -.245]} size={[.084, .13, .54]} material={carbon} radius={.036} />)}
    <Block at={[0, .969, -.50]} size={[.078, .11, .025]} material={bronze} />
  </group>
}

export default function Car() {
  return (
    <>
      <TrackPart id="chassis">
        <Round at={[0, .266, .0]} size={[1.64, .178, 3.73]} radius={.077} material={carbon} />
        <Round at={[0, .342, -.027]} size={[1.31, .163, 1.91]} radius={.057} material={gunmetal} />
        {[-1.40, 1.45].map(z => <Round key={z} at={[0, .345, z]} size={[1.63, .175, .42]} radius={.069} material={gunmetal} />)}
        {[-.57, .57].map(x => <Block key={x} at={[x, .419, -.04]} size={[.036, .075, 2.8]} material={aluminum} />)}
      </TrackPart>
      <TrackPart id="suspension">
        {[-1, 1].flatMap(x => [-1, 1].map(z => {
          const center = z * 1.434
          const coils: Vec3[] = Array.from({ length: 35 }, (_, i) => {
            const a = i / 34
            return [x * (.60 + a * .194) + Math.cos(a * TAU * 5) * .050, .765 - a * .32, center + Math.sin(a * TAU * 5) * .053]
          })
          return <group key={x + ':' + z}>
            <Beam from={[x * .59, .38, center - .21]} to={[x * .93, .40, center]} width={.046} material={aluminum} />
            <Beam from={[x * .59, .38, center + .21]} to={[x * .93, .40, center]} width={.046} material={aluminum} />
            <Beam from={[x * .59, .765, center]} to={[x * .80, .44, center]} width={.041} material={gunmetal} />
            <Tube points={coils} radius={.014} material={caliper} />
          </group>
        }))}
      </TrackPart>
      {[-1, 1].flatMap(x => [-1, 1].map(z => <TrackPart key={x + ':' + z} id={'wheel-' + x + '-' + z}><Wheel side={x} /></TrackPart>))}
      <TrackPart id="powertrain">
        <Round at={[0, .537, -1.245]} size={[.94, .32, .66]} radius={.065} material={gunmetal} />
        <Round at={[0, .721, -1.21]} size={[.74, .12, .51]} radius={.034} material={carbon} />
        {Array.from({ length: 7 }, (_, i) => <Block key={i} at={[-.322 + i * .109, .802, -1.2]} size={[.065, .033, .42]} material={aluminum} />)}
        {[-1, 1].map(side => <Tube key={side} points={[[side * .268, .78, -.99], [side * .48, .695, -.84],
          [side * .58, .56, -1.079], [side * .66, .51, -1.41]]} radius={.025} material={bronze} />)}
      </TrackPart>
      <TrackPart id="cockpit">
        <Seat x={-.403} /><Seat x={.403} />
        <Round at={[0, .604, -.023]} size={[.192, .26, 1.23]} material={carbon} radius={.057} />
        <Round at={[0, .81, .493]} size={[1.52, .263, .505]} material={carbon} radius={.106} />
        <Round at={[-.403, .983, .439]} size={[.463, .171, .165]} material={gunmetal} radius={.038} />
        <Block at={[-.403, .987, .349]} size={[.389, .104, .015]} material={carbon} />
        {[-.529, -.464, -.399, -.334, -.269].map((x, i) => <Block key={x} at={[x, .986, .338]}
          size={[.035, .026 + i * .012, .008]} material={display} shadow={false} />)}
        <mesh position={[-.415, .923, .17]} rotation-x={.26} material={leather} castShadow>
          <torusGeometry args={[.148, .025, 12, 30]} />
        </mesh>
        <Block at={[-.415, .922, .167]} size={[.29, .038, .042]} material={gunmetal} />
        <Round at={[-.415, .925, .147]} size={[.107, .084, .061]} material={carbon} radius={.021} />
        <Block at={[.246, .847, .241]} size={[.519, .012, .016]} material={display} shadow={false} />
      </TrackPart>
      <TrackPart id="sills">
        {[-1, 1].map(side => <Round key={side} at={[side * .865, .303, -.055]} size={[.28, .176, 1.80]} radius={.052} material={carbon} />)}
        <Round at={[0, .243, 2.254]} size={[1.73, .096, .478]} radius={.037} material={carbon} />
        <Round at={[0, .262, -2.024]} size={[1.84, .157, .49]} radius={.049} material={carbon} />
        {[-.64, -.32, 0, .32, .64].map(x => <Block key={x} at={[x, .255, -2.275]} size={[.044, .177, .351]} material={gunmetal} />)}
      </TrackPart>
      <TrackPart id="front-body">
        <mesh geometry={hood} material={paint} castShadow receiveShadow />
        <Round at={[0, .343, 2.294]} size={[1.58, .217, .267]} radius={.077} material={paint} />
        <Round at={[0, .352, 2.434]} size={[1.19, .106, .058]} radius={.023} material={carbon} />
        {[-.64, -.38, -.13, .13, .38, .64].map(x => <Round key={x} at={[x, .334, 2.449]}
          size={[.025, .132, .081]} radius={.011} material={gunmetal} />)}
        {[-1, 1].map(side => <group key={side}>
          <Round at={[side * .612, .364, 2.373]} size={[.29, .096, .101]} radius={.025} material={carbon} />
          <Tube points={[[side * .30, .506, 2.373], [side * .65, .535, 2.306], [side * .85, .579, 2.163], [side * .956, .611, 2.023]]}
            radius={.032} material={carbon} />
          <Tube points={[[side * .31, .535, 2.396], [side * .649, .566, 2.332], [side * .844, .611, 2.183], [side * .950, .645, 2.057]]}
            radius={.015} material={whiteLamp} />
          <Tube points={[[side * .245, .632, 2.111], [side * .356, .729, 1.835], [side * .482, .812, 1.381], [side * .544, .816, 1.046]]}
            radius={.009} material={gunmetal} />
        </group>)}
      </TrackPart>
      <TrackPart id="rear-body">
        <mesh geometry={haunch} material={paint} castShadow receiveShadow />
        <Round at={[0, .484, -2.224]} size={[1.926, .262, .229]} radius={.069} material={paint} />
        <Round at={[0, .522, -2.351]} size={[1.49, .107, .055]} radius={.026} material={carbon} />
        <Tube points={[[-.87, .621, -2.342], [-.536, .594, -2.356], [0, .586, -2.367], [.536, .594, -2.356], [.87, .621, -2.342]]} radius={.014} material={redLamp} />
        <Round at={[0, .770, -1.968]} size={[1.72, .055, .263]} material={paint} radius={.025} />
      </TrackPart>
      <TrackPart id="door-left"><Door side={-1} /></TrackPart>
      <TrackPart id="door-right"><Door side={1} /></TrackPart>
      <TrackPart id="canopy">
        <mesh geometry={roof} material={roofPaint} castShadow receiveShadow />
        <mesh geometry={windshield} material={glass} />
        <mesh geometry={rearGlass} material={glass} />
        {[-1, 1].map(side => <group key={side}>
          <Beam from={[side * .786, .826, .89]} to={[side * .575, 1.289, .22]} width={.047} material={carbon} />
          <Beam from={[side * .581, 1.266, -.665]} to={[side * .84, .848, -1.134]} width={.055} material={paint} />
        </group>)}
        <Beam from={[-.785, .829, .89]} to={[.785, .829, .89]} width={.036} material={carbon} />
      </TrackPart>
    </>
  )
}
