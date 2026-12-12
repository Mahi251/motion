import { useLayoutEffect, useMemo, useRef } from 'react'
import { useGLTF } from '@react-three/drei'
import { useLoader } from '@react-three/fiber'
import { BitmapTextureLoader } from './bitmap-texture'
import {
  Box3, BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, Object3D, PlaneGeometry,
  RepeatWrapping, SRGBColorSpace, Texture, Vector3,
} from 'three'
import type { InstancedMesh } from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { Block, Beam, TrackPart, finish } from './geometry'
import { asset, dracoPath, residenceTextures } from './assets'
import type { Vec3 } from '../timeline/core'
import type { Material } from 'three'

export const concrete = finish('#a9a092', .9)
export const stone = finish('#cbc1ae', .75)
export const plaster = finish('#d9d1bb', .92)
export const paving = finish('#bcb49f', .86)
export const dark = finish('#263031', .49, .46)
export const timber = finish('#b38a5e', .67)
export const endGrain = finish('#685346', .67)
export const upholstery = finish('#9b8b71', .9)
export const linen = finish('#e5d7bc', .91)
export const rug = finish('#79755c', 1)
export const glass = new MeshPhysicalMaterial({
  color: '#8ea4a8', roughness: .12, metalness: .21, opacity: .25, transparent: true,
  clearcoat: .74, clearcoatRoughness: .1, depthWrite: false, side: DoubleSide,
})
export const lamp = new MeshStandardMaterial({
  color: '#ffdc9d', emissive: '#ffb776', emissiveIntensity: 1.44, roughness: .63,
})
const oxide = finish('#333733', .49, .32)
const brass = finish('#af8655', .31, .68)
const paper = finish('#e7dcbf')
const ceramic = new MeshPhysicalMaterial({ color: '#eadfc9', roughness: .27, clearcoat: .35 })
const leaves = finish('#606848', .8)
const sand = finish('#787566', .94)
const cushionGeometry = new Map<string, RoundedBoxGeometry>()

const textureNames = Object.keys(residenceTextures) as (keyof typeof residenceTextures)[]

export function ResidenceSurfaces() {
  const loaded = useLoader(BitmapTextureLoader, textureNames.map(name => residenceTextures[name]))
  const textures = useMemo(() => Object.fromEntries(textureNames.map((name, i) => [name, loaded[i]])) as Record<keyof typeof residenceTextures, Texture>, [loaded])
  useLayoutEffect(() => {
    for (const [name, tex] of Object.entries(textures)) {
      tex.wrapS = tex.wrapT = RepeatWrapping
      if (['cement', 'wood', 'tile'].includes(name)) tex.colorSpace = SRGBColorSpace
      if (name.startsWith('wood')) tex.repeat.set(.81, .49)
      else if (name.startsWith('cloth')) tex.repeat.set(2.25, 2.25)
      else if (name.startsWith('tile')) tex.repeat.set(.86, .86)
      else tex.repeat.set(.48, .48)
      tex.anisotropy = 4
      tex.needsUpdate = true
    }
    function surface(material: MeshStandardMaterial, map: typeof textures.cement, normal: typeof textures.cement, strength: number, roughness?: typeof textures.cement) {
      material.map = map
      material.normalMap = normal
      material.normalScale.setScalar(strength)
      material.roughnessMap = roughness ?? null
      material.needsUpdate = true
    }
    surface(concrete, textures.cement, textures.cementNormal, .32, textures.cementRough)
    surface(paving, textures.cement, textures.cementNormal, .33, textures.cementRough)
    surface(stone, textures.tile, textures.tileNormal, .23)
    surface(timber, textures.wood, textures.woodNormal, .36, textures.woodRough)
    surface(endGrain, textures.wood, textures.woodNormal, .22, textures.woodRough)
    for (const material of [linen, upholstery, rug]) {
      material.normalMap = textures.clothNormal
      material.normalScale.setScalar(.23)
      material.needsUpdate = true
    }
  }, [textures])
  return null
}

export function Soft({ at, size, material, radius = .075, yaw = 0, tilt = 0 }: {
  at: Vec3; size: Vec3; material: Material; radius?: number; yaw?: number; tilt?: number
}) {
  const key = [...size, radius].join(',')
  let geometry = cushionGeometry.get(key)
  if (!geometry) {
    geometry = new RoundedBoxGeometry(...size, 3, radius)
    cushionGeometry.set(key, geometry)
  }
  return <mesh position={at} rotation={[tilt, yaw, 0]} geometry={geometry} material={material} castShadow receiveShadow />
}

export function Prop({ name, at, width, yaw = 0 }: {
  name: 'chair' | 'plant'; at: Vec3; width: number; yaw?: number
}) {
  const { scene } = useGLTF(asset(name + '.glb'), dracoPath, false)
  const model = useMemo(() => {
    const clone = scene.clone(true)
    const bounds = new Box3().setFromObject(clone)
    const center = bounds.getCenter(new Vector3())
    const size = bounds.getSize(new Vector3())
    const scale = width / Math.max(size.x, size.z)
    clone.position.set(-center.x * scale, -bounds.min.y * scale, -center.z * scale)
    clone.scale.setScalar(scale)
    clone.traverse(object => { if (object instanceof Mesh) { object.castShadow = true; object.receiveShadow = true } })
    return clone
  }, [scene, width])
  return <group position={at} rotation-y={yaw}><primitive object={model} dispose={null} /></group>
}

function ceramicShape({ at, radius, height, material }: { at: Vec3; radius: number; height: number; material: Material }) {
  return <mesh position={at} material={material} castShadow receiveShadow>
    <cylinderGeometry args={[radius * .79, radius, height, 22]} />
  </mesh>
}
const Vessel = ceramicShape

export function Drapery({ x, y, z, width, height }: {
  x: number; y: number; z: number; width: number; height: number
}) {
  const geometry = useMemo(() => {
    const g = new PlaneGeometry(width, height, 49, 13)
    const v = g.attributes.position
    for (let i = 0; i < v.count; i++) {
      const u = (v.getX(i) + width / 2) / width
      const row = (v.getY(i) + height / 2) / height
      v.setZ(i, Math.cos(u * Math.PI * 15) * (.051 + .055 * row))
      v.setX(i, v.getX(i) * (.94 + .06 * row))
    }
    g.computeVertexNormals()
    return g
  }, [width, height])
  const fabric = useMemo(() => new MeshStandardMaterial({ color: '#d4bb92', roughness: 1, side: DoubleSide, transparent: true, opacity: .81 }), [])
  return <group position={[x, y, z]} userData={{ inspectionOccluder: true }}>
    <mesh geometry={geometry} material={fabric} receiveShadow castShadow />
    <Beam from={[-width / 2 - .08, height / 2 + .06, 0]} to={[width / 2 + .08, height / 2 + .06, 0]} width={.024} material={dark} />
  </group>
}

export function Artwork({ at, yaw = 0 }: { at: Vec3; yaw?: number }) {
  return <group position={at} rotation-y={yaw}>
    <Block at={[0, 0, 0]} size={[.88, 1.10, .047]} material={endGrain} />
    <Block at={[0, 0, .027]} size={[.78, 1., .021]} material={paper} />
    <mesh position={[-.12,.12,.041]} material={leaves}><circleGeometry args={[.20, 27]} /></mesh>
    <mesh position={[.088,-.09,.045]} material={brass}><circleGeometry args={[.151, 27]} /></mesh>
    <Block at={[.14, -.18, .043]} size={[.23, .035, .008]} material={oxide} angle={.015} />
  </group>
}

export function FloorLamp({ at }: { at: Vec3 }) {
  return <group position={at}>
    <Vessel at={[0,.035,0]} radius={.22} height={.07} material={oxide} />
    <Beam from={[0,.065,0]} to={[0,1.43,0]} width={.032} material={brass} />
    <Vessel at={[0,1.46,0]} radius={.245} height={.226} material={linen} />
    <Vessel at={[0,1.34,0]} radius={.212} height={.023} material={lamp} />
  </group>
}

export function Bathroom() {
  return <TrackPart id="bathroom">
    <Block at={[-2.96, 3.15, -2.14]} size={[2.89, .047, 1.65]} material={stone} />
    <group userData={{ inspectionOccluder: true }}>
      <Block at={[-3.59, 4.39, -1.31]} size={[1.98, 2.41, .115]} material={plaster} />
      <Block at={[-1.49, 4.39, -2.16]} size={[.123, 2.41, 1.67]} material={plaster} />
      <Block at={[-2.2, 5.43, -1.31]} size={[.84, .31, .12]} material={timber} />
      <Block at={[-2.54, 4.19, -1.64]} size={[.052, 2.05, .68]} material={timber} />
    </group>
    <Block at={[-3.02, 3.75, -2.64]} size={[.89, .38, .47]} material={timber} />
    <Soft at={[-3.02, 3.98, -2.64]} size={[.96,.083,.51]} material={stone} radius={.033} />
    <mesh position={[-3.02,4.017,-2.61]} rotation-x={Math.PI / 2} material={ceramic} scale={[1.3,.88,1]}>
      <torusGeometry args={[.126,.033,12,34]} />
    </mesh>
    <Beam from={[-2.98,4.02,-2.81]} to={[-2.98,4.18,-2.81]} width={.024} material={brass} />
    <Beam from={[-2.98,4.18,-2.81]} to={[-2.98,4.18,-2.73]} width={.024} material={brass} />
    <Soft at={[-3.02,4.59,-2.84]} size={[.66,.72,.055]} material={dark} radius={.051} />
    <Soft at={[-3.02,4.59,-2.806]} size={[.62,.67,.019]} material={glass} radius={.041} />
    <Block at={[-3.02,4.98,-2.79]} size={[.64,.034,.029]} material={lamp} shadow={false} />
    <Soft at={[-3.97,3.46,-2.62]} size={[.36,.40,.20]} material={ceramic} radius={.054} />
    <Soft at={[-3.97,3.32,-2.40]} size={[.38,.30,.48]} material={ceramic} radius={.107} />
    <Soft at={[-3.97,3.49,-2.38]} size={[.36,.036,.44]} material={paper} radius={.022} />
    <Block at={[-1.93,4.25,-2.49]} size={[.025,2.02,.78]} material={glass} shadow={false} />
    <Beam from={[-1.92,3.18,-2.08]} to={[-1.92,5.28,-2.08]} width={.028} material={brass} />
    <Beam from={[-1.70,4.09,-2.80]} to={[-1.70,4.97,-2.80]} width={.029} material={brass} />
    <Vessel at={[-1.70,4.98,-2.72]} radius={.11} height={.025} material={brass} />
  </TrackPart>
}

export function KitchenDetails() {
  return <>
    <Soft at={[1.73,1.67,-2.72]} size={[.61,1.99,.51]} material={oxide} radius={.023} />
    <Soft at={[1.73,1.87,-2.451]} size={[.56,1.44,.043]} material={dark} radius={.014} />
    <Block at={[1.73,1.13,-2.452]} size={[.56,.012,.047]} material={brass} />
    <Beam from={[1.54,1.53,-2.411]} to={[1.54,2.16,-2.411]} width={.020} material={brass} />
    {[-.93,-.51,-.093,.325,.74,1.16].map((x,i) => <group key={x}>
      <Block at={[x,.76,-2.183]} size={[.40,.78,.023]} material={i === 2 ? dark : timber} />
      <Block at={[x,1.05,-2.164]} size={[.155,.018,.023]} material={brass} />
    </group>)}
    <Block at={[-.093,.74,-2.166]} size={[.35,.32,.022]} material={glass} />
    <Vessel at={[-.72,1.31,-2.54]} radius={.085} height={.126} material={ceramic} />
    <Vessel at={[-.94,1.37,-2.55]} radius={.069} height={.246} material={oxide} />
    <Block at={[-.52,1.267,-.76]} size={[.41,.05,.24]} material={timber} angle={-.20} />
    <Vessel at={[-.31,1.31,-1.14]} radius={.144} height={.072} material={ceramic} />
    {[-.36,.55].map(x => <group key={x}>
      <Beam from={[x,2.72,-.91]} to={[x,2.20,-.91]} width={.019} material={dark} />
      <Vessel at={[x,2.13,-.91]} radius={.138} height={.23} material={brass} />
      <Vessel at={[x,2.01,-.91]} radius={.105} height={.015} material={lamp} />
    </group>)}
  </>
}

/** Deterministic hash in [0, 1) so the planting layout is identical on every load. */
const scatter = (seed: number) => {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453
  return value - Math.floor(value)
}

/** One ornamental grass clump: curved, tapering blades with a darker base and pale tips. */
function grassTuft() {
  const blades = 15, segments = 5
  const positions: number[] = [], colors: number[] = [], indices: number[] = []
  const base = new Color('#3f4a2e'), tip = new Color('#c4c48e'), shade = new Color()
  for (let b = 0; b < blades; b++) {
    const angle = (b / blades) * Math.PI * 2 + scatter(b) * .8
    const height = .30 + scatter(b + 40) * .26
    const lean = .10 + scatter(b + 80) * .22
    const width = .016 + scatter(b + 120) * .012
    const ox = Math.cos(angle), oz = Math.sin(angle)
    const start = positions.length / 3
    for (let s = 0; s <= segments; s++) {
      const t = s / segments
      const reach = .015 + lean * t * t
      const half = width * (1 - t * .92) / 2
      const cx = ox * reach, cy = height * t * (1 - lean * .35 * t), cz = oz * reach
      positions.push(cx - oz * half, cy, cz + ox * half, cx + oz * half, cy, cz - ox * half)
      shade.copy(base).lerp(tip, Math.pow(t, .8))
      colors.push(shade.r, shade.g, shade.b, shade.r, shade.g, shade.b)
      if (s < segments) {
        const v = start + s * 2
        indices.push(v, v + 1, v + 2, v + 1, v + 3, v + 2)
      }
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}
const tuftGeometry = grassTuft()
const tuftMaterial = new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, roughness: .86 })
const bedTufts = 36

export function Grounds() {
  const bladeMesh = useRef<InstancedMesh>(null)
  useLayoutEffect(() => {
    const mesh = bladeMesh.current
    if (!mesh) return
    const transform = new Object3D()
    const tints = ['#c9cfa6', '#e2e2b8', '#a9b48a', '#d5cf9c'].map(color => new Color(color))
    let index = 0
    for (const side of [-1, 1]) {
      for (let i = 0; i < bedTufts; i++) {
        const seed = i * 7.31 + (side + 2) * 101
        // Jittered rows inside the 4.18 x 2.19 m gravel bed, leaving a margin at the edging.
        const column = i % 9, row = Math.floor(i / 9)
        const x = side * (2.25 + column * .32 + (scatter(seed) - .5) * .14)
        const z = 3.92 + row * .48 + (scatter(seed + 3) - .5) * .22 + (column % 2) * .16
        const size = 1.0 + scatter(seed + 5) * .7
        transform.position.set(x, .05, z)
        transform.rotation.set(0, scatter(seed + 7) * Math.PI * 2, 0)
        transform.scale.set(size, size * (.85 + scatter(seed + 9) * .35), size)
        transform.updateMatrix()
        mesh.setMatrixAt(index, transform.matrix)
        mesh.setColorAt(index, tints[Math.floor(scatter(seed + 11) * tints.length)])
        index++
      }
    }
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [])
  return <group>
    {Array.from({length: 6}, (_, i) => <Block key={i} at={[.28,.012,4.32+i*.61]} size={[2.37,.065,.565]} material={paving} />)}
    {[-1,1].map(side => <group key={side}>
      <Block at={[side*4.1,.015,4.79]} size={[4.18,.075,2.19]} material={sand} />
      <Block at={[side*5.06,.09,4.13]} size={[.16,.17,2.9]} material={concrete} />
      <Prop name="plant" at={[side*5.35,.04,2.03]} width={1.00} yaw={side*1.2} />
    </group>)}
    <instancedMesh ref={bladeMesh} args={[tuftGeometry, tuftMaterial, bedTufts * 2]} castShadow receiveShadow />

  </group>
}
