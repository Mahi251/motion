import { Component, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode, RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Grid } from '@react-three/drei'
import { MathUtils, PerspectiveCamera, Vector3 } from 'three'
import type { Group, Object3D } from 'three'
import Car from './scenes/Car'
import House from './scenes/House'
import { InspectPart } from './scenes/geometry'
import { frame } from './timeline/core'
import type { Experience, Vec3 } from './timeline/core'
import { stories, useStory } from './timeline/session'

const hotspots: Record<Experience, Record<string, Vec3>> = {
  car: {
    'front-body': [.865, .67, 1.96], canopy: [.45, 1.43, .09], powertrain: [.42, .80, -1.15],
    'door-left': [-.052, .16, -.80], cockpit: [-.414, 1.11, .33],
  },
  house: {
    facade: [2.57, 4.73, 2.79], 'upper-deck': [3.91, 3.13, 2.84], frame: [4.44, 2.55, 2.75],
    roof: [3.99, 5.86, 2.37], lounge: [-3.57, .81, 1.46], kitchen: [.52, 1.23, -.65],
    study: [.43, 4.40, -.87], bedroom: [-2.79, 3.93, .115],
  },
}
const project = new Vector3()
const target = new Vector3()

function TrackedModel({ active, anchor, status }: {
  active: Experience; anchor: RefObject<HTMLButtonElement | null>; status: (ready: boolean) => void
}) {
  const root = useRef<Group>(null)
  const objects = useRef(new Map<string, Object3D>())
  const invalidate = useThree(state => state.invalidate)
  useLayoutEffect(() => {
    const entries = new Map<string, Object3D>()
    for (const part of stories[active].parts) {
      const object = root.current?.getObjectByName('part:' + part.id)
      if (object) entries.set(part.id, object)
    }
    objects.current = entries
    invalidate()
    return useStory.subscribe(() => invalidate())
  }, [active, invalidate])

  useFrame(({ camera, size, gl }) => {
    const state = useStory.getState()
    if (state.active !== active) return
    const shot = frame(state, stories)
    for (const part of shot.parts) {
      const object = objects.current.get(part.id)
      if (!object) continue
      object.position.set(...part.position)
      object.rotation.set(...part.rotation)
      object.visible = part.visible
    }
    if (!(camera instanceof PerspectiveCamera)) return
    const { progress } = shot
    const aspect = size.width / Math.max(1, size.height)
    const inside = MathUtils.smoothstep(progress, active === 'car' ? .79 : .63, active === 'car' ? .90 : .72)
    const widescreen = MathUtils.smoothstep(aspect, .75, 1.5)
    const exteriorFov = active === 'car' ? 34 : 37
    const narrowFov = exteriorFov + (active === 'car' ? 35 : 30)
    camera.fov = MathUtils.lerp(MathUtils.lerp(narrowFov, exteriorFov, widescreen), 58, inside)
    camera.near = .035
    camera.far = 100
    camera.position.set(...shot.camera.position)
    camera.lookAt(target.set(...shot.camera.target))
    camera.setViewOffset(size.width, size.height, -size.width * widescreen * (.126 - inside * .095),
      -size.height * (.084 - widescreen * .036) * (1 - inside), size.width, size.height)
    camera.updateMatrixWorld()
    root.current?.updateMatrixWorld(true)
    const marker = anchor.current
    if (marker) {
      const chapter = stories[active].chapters.find(item => item.start === shot.chapter.start)
      const pin = chapter && hotspots[active][chapter.focus]
      const object = chapter && objects.current.get(chapter.focus)
      if (pin && object?.visible) {
        object.localToWorld(project.set(...pin)).project(camera)
        const x = (project.x * .5 + .5) * size.width
        const y = (.5 - project.y * .5) * size.height
        marker.style.left = x + 'px'
        marker.style.top = y + 'px'
        marker.dataset.visible = String(project.z < 1 && project.z > -1 && x > 8 && y > 90 &&
          x < size.width - 110 && y < size.height - 100 && !(active === 'car' && progress > .90))
      } else {
        marker.dataset.visible = 'false'
      }
    }
    gl.domElement.dataset.scene = active
    gl.domElement.dataset.frame = progress.toFixed(6)
  })

  useEffect(() => {
    status(true)
  }, [status])
  return <group ref={root}>{active === 'car' ? <Car /> : <House />}</group>
}

function ShopFloor({ active }: { active: Experience }) {
  const car = active === 'car'
  return (
    <>
      <color attach="background" args={['#12191c']} />
      <fog attach="fog" args={['#151e21', car ? 10 : 19, car ? 37 : 61]} />
      <hemisphereLight args={['#d8e4e8', '#514944', car ? 1.44 : 1.85]} />
      <directionalLight color={car ? '#d8ecf7' : '#ffe1b1'} position={[4, 10, 6]} intensity={car ? 2.32 : 2.55}
        castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-12} shadow-camera-right={12}
        shadow-camera-top={11} shadow-camera-bottom={-11} shadow-bias={-.00035} shadow-normalBias={.024} />
      <directionalLight color="#89adc3" position={[-6, 4, -7]} intensity={1.18} />
      <directionalLight color={car ? '#c7e6ac' : '#ffca91'} position={[-4, 3, 1]} intensity={car ? .6 : .96} />
      <Environment files={import.meta.env.BASE_URL + 'assets/studio_small_03.hdr'} environmentIntensity={car ? .72 : .43} environmentRotation={[0, 1.09, 0]} />
      <mesh position={[0, -.043, 0]} rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[160, 160]} />
        <meshPhysicalMaterial color={car ? '#1c2729' : '#242e2c'} roughness={.96} specularIntensity={.23} />
      </mesh>
      <Grid args={[100, 100]} position={[0, -.039, 0]} infiniteGrid cellSize={car ? .46 : .75}
        sectionSize={car ? 2.3 : 3.75} cellThickness={.56} sectionThickness={.9}
        cellColor="#38484b" sectionColor="#667574" fadeDistance={car ? 19 : 31} fadeStrength={1.45} />
    </>
  )
}

class WorldBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { crashed: boolean }> {
  state = { crashed: false }
  static getDerivedStateFromError() { return { crashed: true } }
  render() { return this.state.crashed ? this.props.fallback : this.props.children }
}

export function World({ viewport, anchor, inspect }: {
  viewport: RefObject<HTMLDivElement | null>; anchor: RefObject<HTMLButtonElement | null>; inspect: (id: string) => void
}) {
  const active = useStory(state => state.active)
  const [ready, setReady] = useState(false)
  const [webgl, setWebgl] = useState<boolean | null>(null)
  useEffect(() => {
    const context = document.createElement('canvas').getContext('webgl2')
    setWebgl(Boolean(context))
    context?.getExtension('WEBGL_lose_context')?.loseContext()
  }, [])

  const unavailable = <p className="world-status" role="status">WebGL2 is unavailable. Chapter notes and object descriptions are still accessible.</p>
  return (
    <div className="world">
      {webgl === false && unavailable}
      {webgl && <WorldBoundary fallback={unavailable}>
        <Canvas frameloop="demand" shadows dpr={[1, 1.55]} eventSource={viewport} eventPrefix="client"
          gl={{ powerPreference: 'high-performance', antialias: true }}
          camera={{ position: [5.55, 2.44, 7.35], fov: 36, near: .035, far: 100 }}>
          <Suspense fallback={null}>
            <ShopFloor active={active} />
            <InspectPart.Provider value={inspect}>
              <TrackedModel key={active} active={active} anchor={anchor} status={setReady} />
            </InspectPart.Provider>
          </Suspense>
        </Canvas>
        {!ready && <p className="world-status" role="status">Preparing the 3D stage</p>}
      </WorldBoundary>}
    </div>
  )
}
