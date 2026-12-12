import { Component, Suspense, memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode, RefObject } from 'react'
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import { BitmapTextureLoader } from './scenes/bitmap-texture'
import { Environment, useEnvironment, useGLTF } from '@react-three/drei'
import { Box3, Box3Helper, HalfFloatType, MathUtils, Mesh, PerspectiveCamera, Spherical, Texture, Vector3, WebGLRenderTarget } from 'three'
import type { Group, LineBasicMaterial, Object3D } from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js'
import Car from './scenes/Car'
import House from './scenes/House'
import { InspectPart } from './scenes/geometry'
import { dracoPath, sceneAssets } from './scenes/assets'
import { frame } from './timeline/core'
import type { Experience, Vec3 } from './timeline/core'
import { damp } from './timeline/motion'
import { stories, useStory } from './timeline/session'
import { useView } from './timeline/view'

const hotspots: Record<Experience, Record<string, Vec3>> = {
  car: {
    'front-body': [.88, .76, 1.95], canopy: [.43, 1.29, .04], powertrain: [.30, .82, 1.72],
    'door-left': [-.05, .08, -.58], cockpit: [0, .91, .96],
  },
  house: {
    facade: [2.57, 4.73, 2.79], 'upper-deck': [3.91, 3.13, 2.84], frame: [4.44, 2.55, 2.75],
    roof: [3.99, 5.86, 2.37], lounge: [-3.57, .81, 1.46], kitchen: [.52, 1.23, -.65],
    study: [.43, 4.40, -.87], bedroom: [-2.79, 3.93, .115],
  },
}

type Preset = { direction: Vec3; context?: readonly string[]; distance?: number }
const presets: Record<Experience, Record<string, Preset>> = {
  car: {
    'wheel--1-1': { direction: [-1.35, .47, .79] },
    'wheel--1--1': { direction: [-1.35, .47, -.79] },
    'wheel-1-1': { direction: [1.35, .47, .79] },
    'wheel-1--1': { direction: [1.35, .47, -.79] },
    powertrain: { direction: [.86, 1.31, .93], distance: 1.64 },
    transmission: { direction: [1.32, .81, -.88], distance: 1.2 },
    suspension: { direction: [1.19, .89, 1.35], context: ['chassis'] },
    cockpit: { direction: [-1.02, .70, -.89], context: ['chassis'] },
    'door-left': { direction: [-1.25, .52, .92], context: ['cockpit', 'chassis'] },
    'door-right': { direction: [1.25, .52, .92], context: ['cockpit', 'chassis'] },
    'front-body': { direction: [1.07, .44, 1.45], context: ['chassis','wheel-1-1','wheel--1-1'] },
    'rear-body': { direction: [1.07, .44, -1.45], context: ['sills','wheel-1--1','wheel--1--1'] },
  },
  house: {
    bedroom: { direction: [.79, .65, 1.56], context: ['upper-deck'], distance: 1.46 },
    bathroom: { direction: [.70, .82, 1.48], context: ['upper-deck'], distance: 1.44 },
    study: { direction: [-.82, .65, 1.4], context: ['upper-deck'] },
    dining: { direction: [-.88, .83, 1.25], context: ['foundation'] },
    lounge: { direction: [.96, .55, 1.54], context: ['foundation'] },
    kitchen: { direction: [-1.04, .66, 1.34], context: ['foundation'] },
    stair: { direction: [1.3, .64, 1.30], context: ['foundation','upper-deck'] },
    terrace: { direction: [1.18, .68, 1.27], context: ['upper-deck'] },
    facade: { direction: [1.19, .61, 1.48], context: ['roof','foundation','frame','ground-walls','upper-deck'] },
    entry: { direction: [.75, .35, 1.56], context: ['foundation'] },
  },
}
const defaultPreset: Preset = { direction: [1.28, .84, 1.45] }
type RenderTier = 'economy' | 'studio' | 'high'

function TrackedModel({ active, anchor, onReady, samplePacing, shadowDirty, composed }: {
  active: Experience; anchor: RefObject<HTMLButtonElement | null>; onReady: (ready: boolean) => void
  samplePacing: (seconds: number) => void; shadowDirty: RefObject<boolean>; composed: RefObject<boolean>
}) {
  const poses = useRef<number[]>([])
  const root = useRef<Group>(null)
  const objects = useRef(new Map<string, Object3D>())
  const invalidate = useThree(state => state.invalidate)
  const playhead = useRef<number | null>(null)
  const focus = useRef<string | null>(null)
  const inFlight = useRef(false)
  const overrideFocus = useRef<string | null>(null)
  const blend = useRef(0)
  const motionPreference = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)'), [])
  const vectors = useMemo(() => ({
    project: new Vector3(), target: new Vector3(), position: new Vector3(),
    overridePosition: new Vector3(), overrideTarget: new Vector3(), orbit: new Vector3(),
    smoothPosition: new Vector3(), smoothTarget: new Vector3(),
    direction: new Spherical(), size: new Vector3(), bounds: new Box3(),
    meshBounds: new Box3(),
  }), [])
  const cutaways = useRef<Object3D[]>([])
  const helper = useMemo(() => {
    const box = new Box3Helper(new Box3(), '#e8bd7e')
    const material = box.material as LineBasicMaterial
    material.transparent = true
    material.opacity = .42
    material.depthWrite = false
    box.visible = false
    return box
  }, [])

  useLayoutEffect(() => {
    const entries = new Map<string, Object3D>()
    for (const part of stories[active].parts) {
      const object = root.current?.getObjectByName('part:' + part.id)
      if (object) entries.set(part.id, object)
    }
    objects.current = entries
    const hidden: Object3D[] = []
    root.current?.traverse(node => { if (node.userData.inspectionOccluder) hidden.push(node) })
    cutaways.current = hidden
    if (import.meta.env.DEV) Object.assign(window, { __motionRoot: root.current })
    invalidate()
    const unsubscribe = useStory.subscribe(() => invalidate())
    const unsubscribeView = useView.subscribe(() => invalidate())
    return () => { unsubscribe(); unsubscribeView() }
  }, [active, invalidate])
  useEffect(() => () => { helper.geometry.dispose(); (helper.material as LineBasicMaterial).dispose() }, [helper])

  // Compile the study's shader programs in parallel (KHR_parallel_shader_compile) and upload its textures
  // while the model is hidden, so mounting a study never freezes the page on its first frame.
  const compiled = useRef(false)
  const get = useThree(state => state.get)
  useLayoutEffect(() => {
    const group = root.current
    if (!group) return
    let cancelled = false
    compiled.current = false
    group.visible = false
    onReady(false)
    const { gl, camera, scene } = get()
    // Studio and High draw through the composer's offscreen target, where three selects programs without tone
    // mapping and with linear output. Compile against an offscreen target too, or every program compiles twice.
    const offscreen = composed.current ? new WebGLRenderTarget(1, 1, { type: HalfFloatType }) : null
    const previous = gl.getRenderTarget()
    gl.setRenderTarget(offscreen)
    const compiling = gl.compileAsync(group, camera, scene)
    gl.setRenderTarget(previous)
    offscreen?.dispose()
    compiling.catch(() => undefined).then(() => {
      if (cancelled) return
      const textures = new Set<Texture>()
      group.traverse(node => {
        if (!(node instanceof Mesh)) return
        for (const material of Array.isArray(node.material) ? node.material : [node.material]) {
          for (const value of Object.values(material)) if (value instanceof Texture) textures.add(value)
        }
      })
      textures.forEach(texture => gl.initTexture(texture))
      compiled.current = true
      group.visible = true
      onReady(true)
      invalidate()
    })
    return () => { cancelled = true }
  }, [active, get, invalidate, onReady])

  useFrame(({ camera, size, gl }, delta) => {
    const state = useStory.getState()
    if (!compiled.current || state.active !== active || !(camera instanceof PerspectiveCamera) || size.width < 1 || size.height < 1) return
    const reduced = motionPreference.matches
    const seconds = Math.min(delta || 1 / 60, .05)
    const desiredProgress = state.progress[active]
    const wanted = state.inspection?.partId ?? null
    playhead.current ??= desiredProgress
    if (wanted) focus.current = wanted
    const targetBlend = wanted ? 1 : 0
    blend.current = reduced ? targetBlend : damp(blend.current, targetBlend, seconds, 13, .001)
    if (!wanted && blend.current === 0) {
      focus.current = null
      overrideFocus.current = null
      playhead.current = reduced ? desiredProgress : damp(playhead.current, desiredProgress, seconds, 25)
    }
    let animating = blend.current !== targetBlend || (!focus.current && playhead.current !== desiredProgress)
    const sampled = { ...state, inspection: null, progress: { ...state.progress, [active]: playhead.current } }
    const shot = frame(sampled, stories)
    const selected = focus.current
    const preset = selected ? presets[active][selected] ?? defaultPreset : defaultPreset
    const drawCut = selected !== null
    const allowed = []
    for (const occluder of cutaways.current) occluder.visible = !drawCut
    // Shadows depend only on part poses and cutaway visibility, never on the camera: redraw the
    // shadow map on frames where one of them changes and skip it during pure camera travel.
    const pose = poses.current
    let index = 0
    const record = (value: number) => {
      if (pose[index] !== value) { pose[index] = value; shadowDirty.current = true }
      index++
    }
    record(drawCut ? 1 : 0)
    for (const part of shot.parts) {
      const object = objects.current.get(part.id)
      if (!object) continue
      object.position.set(...part.position)
      object.rotation.set(...part.rotation)
      object.visible = part.visible && (!drawCut || part.id === selected || Boolean(preset.context?.includes(part.id)))
      if (object.visible) allowed.push(part.id)
      record(object.visible ? 1 : 0)
      for (const value of part.position) record(value)
      for (const value of part.rotation) record(value)
    }
    root.current?.updateMatrixWorld(true)

    const progress = shot.progress
    const aspect = size.width / size.height
    const inside = MathUtils.smoothstep(progress, active === 'car' ? .79 : .63, active === 'car' ? .90 : .72)
    const widescreen = MathUtils.smoothstep(aspect, .75, 1.5)
    const exteriorFov = active === 'car' ? 34 : 37
    let fov = MathUtils.lerp(MathUtils.lerp(exteriorFov + (active === 'car' ? 33 : 32), exteriorFov, widescreen), 59, inside)
    let shiftX = -size.width * widescreen * (.126 - inside * .102)
    let shiftY = -size.height * (.08 - widescreen * .031) * (1 - inside)
    const v = vectors
    v.position.set(...shot.camera.position)
    v.target.set(...shot.camera.target)

    const item = selected ? objects.current.get(selected) : undefined
    helper.visible = false
    if (item && item.visible) {
      v.bounds.makeEmpty()
      item.traverseVisible(node => {
        if (!(node instanceof Mesh)) return
        if (!node.geometry.boundingBox) node.geometry.computeBoundingBox()
        if (node.geometry.boundingBox) v.bounds.union(v.meshBounds.copy(node.geometry.boundingBox).applyMatrix4(node.matrixWorld))
      })
      if (!v.bounds.isEmpty()) {
        v.bounds.getCenter(v.overrideTarget)
        v.bounds.getSize(v.size)
        const mobile = size.width <= 720
        const orbit = useView.getState().orbit
        const span = Math.max(v.size.x, v.size.y, v.size.z, .29)
        const distance = span * (preset.distance ?? 1.48) * (mobile ? 1.43 : 1) * orbit.zoom
        v.direction.setFromVector3(v.orbit.set(...preset.direction))
        v.direction.theta += orbit.yaw
        v.direction.phi = MathUtils.clamp(v.direction.phi + orbit.pitch, .20, 1.68)
        v.direction.radius = distance
        v.overridePosition.setFromSpherical(v.direction).add(v.overrideTarget)
        const firstView = overrideFocus.current === null
        overrideFocus.current = selected
        const easeVector = reduced || firstView ? 1 : 1 - Math.exp(-18 * seconds)
        for (const [current, target] of [[v.smoothPosition, v.overridePosition], [v.smoothTarget, v.overrideTarget]]) {
          if (current.distanceToSquared(target) < .000004) current.copy(target)
          else current.lerp(target, easeVector)
          animating ||= !current.equals(target)
        }
        v.position.lerp(v.smoothPosition, blend.current)
        v.target.lerp(v.smoothTarget, blend.current)
        fov = MathUtils.lerp(fov, mobile ? 62 : 48, blend.current)
        shiftX = MathUtils.lerp(shiftX, mobile ? 0 : size.width * .145, blend.current)
        shiftY = MathUtils.lerp(shiftY, mobile ? size.height * .177 : 0, blend.current)
        helper.box.copy(v.bounds).expandByScalar(.018)
        helper.visible = Boolean(wanted) && blend.current > .89
        helper.updateMatrixWorld()
      }
    }

    camera.fov = fov
    camera.near = .03
    camera.far = 100
    camera.position.copy(v.position)
    camera.lookAt(v.target)
    camera.setViewOffset(size.width, size.height, shiftX, shiftY, size.width, size.height)
    camera.updateMatrixWorld()
    if (animating) {
      if (inFlight.current) samplePacing(Math.min(delta, .25))
      invalidate()
    }
    inFlight.current = animating

    const marker = anchor.current
    if (marker) {
      const chapter = stories[active].chapters.find(item => item.start === shot.chapter.start)
      const pin = !drawCut && chapter ? hotspots[active][chapter.focus] : undefined
      const object = chapter && objects.current.get(chapter.focus)
      if (pin && object?.visible) {
        object.localToWorld(v.project.set(...pin)).project(camera)
        const x = (v.project.x * .5 + .5) * size.width
        const y = (.5 - v.project.y * .5) * size.height
        marker.style.left = x + 'px'
        marker.style.top = y + 'px'
        marker.dataset.visible = String(v.project.z < 1 && v.project.z > -1 && x > size.width * .24 && y > 90 &&
          x < size.width - 110 && y < size.height - 100 && !(active === 'car' && progress > .90))
      } else {
        marker.dataset.visible = 'false'
      }
    }
    const canvas = gl.domElement
    canvas.dataset.scene = active
    canvas.dataset.frame = progress.toFixed(6)
    canvas.dataset.camera = [...v.position.toArray(), ...v.target.toArray()].map(value => value.toFixed(4)).join(',')
    canvas.dataset.selection = selected ?? ''
    canvas.dataset.visibleParts = allowed.join(',')
    canvas.dataset.settled = String(!animating)
  })

  const model = useMemo(() => active === 'car' ? <Car /> : <House />, [active])
  return <>
    <group ref={root}>{model}</group>
    <primitive object={helper} />
  </>
}

function ShopFloor({ active, tier }: { active: Experience; tier: RenderTier }) {
  const car = active === 'car'
  return <>
    <color attach="background" args={[car ? '#121c22' : '#596761']} />
    <fog attach="fog" args={[car ? '#121c22' : '#596761', car ? 17 : 19, car ? 45 : 59]} />
    <hemisphereLight args={[car ? '#dfeeff' : '#fff0d6', '#46372d', car ? .78 : 1.28]} />
    <directionalLight color={car ? '#dbe8ff' : '#ffdfaa'} position={car ? [4, 9, 4] : [-5, 9, 6]} intensity={car ? 2.26 : 3.05}
      castShadow={tier !== 'economy'} shadow-mapSize={tier === 'high' ? [2048, 2048] : [1024, 1024]}
      shadow-camera-left={-10} shadow-camera-right={10} shadow-camera-top={9} shadow-camera-bottom={-9}
      shadow-bias={-.00019} shadow-normalBias={.018} shadow-radius={3} />
    <directionalLight color={car ? '#80aabd' : '#a7bdcf'} position={[-6, 4, -7]} intensity={car ? 1.74 : 1.09} />
    <directionalLight color={car ? '#ffe1b2' : '#ffcf93'} position={[1, 3, -5]} intensity={car ? .46 : .62} />
    <Environment files={sceneAssets[active].environment} environmentIntensity={car ? .99 : .67}
      environmentRotation={[0, car ? .95 : .21, 0]} />
    <mesh position={[0, car ? .012 : -.040, 0]} rotation-x={-Math.PI / 2} receiveShadow>
      <planeGeometry args={[160, 160]} />
      <meshPhysicalMaterial color={car ? '#252f34' : '#4f5447'} roughness={car ? .54 : .9} roughnessMap={null}
        specularIntensity={car ? .34 : .18} metalness={car ? .14 : .015} />
    </mesh>
    <mesh position={[0, car ? .014 : -.037, car ? 0 : .25]} rotation-x={-Math.PI / 2}>
      <planeGeometry args={car ? [3.5, 5.9] : [13.4, 9.0]} />
      <shaderMaterial transparent depthWrite={false}
        uniforms={{ strength: { value: tier === 'economy' ? .56 : .26 } }}
        vertexShader="varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}"
        fragmentShader="uniform float strength; varying vec2 vUv; void main(){vec2 z=abs(vUv*2.0-1.0);float d=pow(z.x,3.0)+pow(z.y,3.0);gl_FragColor=vec4(.009,.013,.014,(1.0-smoothstep(.14,1.0,d))*strength);}" />
    </mesh>
  </>
}

/**
 * Once the visible study has drawn, fetch the other study's models, maps and HDRI so a tab switch does not
 * suspend the stage. One asset starts at a time, only while scroll and inspection input are quiet and the
 * frame has settled, so parsing never competes with a moving camera.
 */
function Prefetch({ active }: { active: Experience }) {
  const gl = useThree(state => state.gl)
  useEffect(() => {
    const other = sceneAssets[active === 'car' ? 'house' : 'car']
    const tasks = [
      ...other.models.map(model => () => useGLTF.preload(model, dracoPath, false)),
      ...other.textures.map(texture => () => useLoader.preload(BitmapTextureLoader, texture)),
      () => useEnvironment.preload({ files: other.environment }),
    ]
    let lastInput = performance.now()
    const touch = () => { lastInput = performance.now() }
    const unsubscribe = [useStory.subscribe(touch), useView.subscribe(touch)]
    let timer = 0
    const tick = () => {
      const quiet = performance.now() - lastInput > 1100 && gl.domElement.dataset.settled === 'true'
      if (quiet) tasks.shift()?.()
      if (tasks.length) timer = window.setTimeout(tick, quiet ? 350 : 500)
    }
    timer = window.setTimeout(tick, 1500)
    return () => { clearTimeout(timer); unsubscribe.forEach(stop => stop()) }
  }, [active, gl])
  return null
}

const gradeShader = {
  uniforms: { tDiffuse: { value: null } },
  vertexShader: 'varying vec2 coord; void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader: [
    'varying vec2 coord; uniform sampler2D tDiffuse;',
    'void main() { vec4 frame = texture2D(tDiffuse, coord);',
    'vec2 v = (coord - .5) * vec2(1.0, .90);',
    'float mask = 1.0 - smoothstep(.24, .69, length(v)) * .20;',
    'gl_FragColor = vec4(frame.rgb * mask, frame.a); }',
  ].join('\n'),
}
function Finish({ tier, shadowDirty }: { tier: RenderTier; shadowDirty: RefObject<boolean> }) {
  const { gl, camera, scene, size, viewport } = useThree()
  useLayoutEffect(() => { shadowDirty.current = true }, [tier, shadowDirty])
  const composer = useMemo(() => {
    if (tier === 'economy') return null
    const target = new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples: tier === 'high' ? 2 : 0 })
    const value = new EffectComposer(gl, target)
    value.addPass(new RenderPass(scene, camera))
    if (tier === 'high') {
      const ao = new GTAOPass(scene, camera)
      ao.updateGtaoMaterial({ samples: 12, radius: .24, thickness: .8, distanceFallOff: .75 })
      ao.updatePdMaterial({ samples: 8 })
      ao.blendIntensity = .25
      value.addPass(ao)
    }
    value.addPass(new ShaderPass(gradeShader))
    value.addPass(new OutputPass())
    return value
  }, [tier, gl, scene, camera])
  useLayoutEffect(() => {
    composer?.setPixelRatio(viewport.dpr)
    composer?.setSize(size.width, size.height)
  }, [composer, size.width, size.height, viewport.dpr])
  useEffect(() => () => {
    composer?.passes.forEach(pass => pass.dispose())
    composer?.dispose()
  }, [composer])
  useFrame((state, delta) => {
    gl.shadowMap.autoUpdate = false
    if (shadowDirty.current && tier !== 'economy') {
      gl.shadowMap.needsUpdate = true
      shadowDirty.current = false
      const element = gl.domElement
      element.dataset.shadowUpdates = String(Number(element.dataset.shadowUpdates ?? 0) + 1)
    }
    gl.info.autoReset = false
    gl.info.reset()
    if (composer) composer.render(delta)
    else state.gl.render(state.scene, state.camera)
    const canvas = state.gl.domElement
    canvas.dataset.tier = tier
    canvas.dataset.calls = String(gl.info.render.calls)
    canvas.dataset.triangles = String(gl.info.render.triangles)
  }, 1)
  return null
}

class WorldBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { crashed: boolean }> {
  state = { crashed: false }
  static getDerivedStateFromError() { return { crashed: true } }
  render() { return this.state.crashed ? this.props.fallback : this.props.children }
}

export const World = memo(function World({ viewport, anchor, inspect }: {
  viewport: RefObject<HTMLDivElement | null>; anchor: RefObject<HTMLButtonElement | null>; inspect: (id: string) => void
}) {
  const active = useStory(state => state.active)
  const quality = useView(state => state.quality)
  const [slower, setSlower] = useState(false)
  const sample = useRef({ time: 0, frames: 0, strikes: 0 })
  const shadowDirty = useRef(true)
  const composed = useRef(false)
  const [ready, setReady] = useState(false)
  const [webgl, setWebgl] = useState<boolean | null>(null)
  const tier = quality === 'high' ? 'high' : quality === 'economy' || slower ? 'economy' : 'studio'
  // Read by the compile pass of a newly mounted study; tier is derived state, so mirroring it in render is safe.
  composed.current = tier !== 'economy'
  useEffect(() => {
    const context = document.createElement('canvas').getContext('webgl2')
    setWebgl(Boolean(context))
    context?.getExtension('WEBGL_lose_context')?.loseContext()
  }, [])

  // Downgrade only after two consecutive slow windows of motion. Isolated stalls (asset parsing,
  // shader compilation, a background tab) are excluded because they are not sustained rendering cost.
  function monitor(seconds: number) {
    if (quality !== 'auto' || slower || seconds <= 0 || seconds > .2) return
    sample.current.time += seconds
    sample.current.frames++
    if (sample.current.time < .85) return
    const slow = sample.current.frames / sample.current.time < 39
    sample.current = { time: 0, frames: 0, strikes: slow ? sample.current.strikes + 1 : 0 }
    if (sample.current.strikes >= 2) setSlower(true)
  }

  const unavailable = <p className="world-status" role="status">WebGL2 is unavailable. Chapter notes and object descriptions are still accessible.</p>
  return <div className="world">
    {webgl === false && unavailable}
    {webgl && <WorldBoundary fallback={unavailable}>
      <Canvas frameloop="demand" shadows={tier !== 'economy'} dpr={tier === 'economy' ? 1 : [1, tier === 'high' ? 1.75 : 1.25]}
        eventSource={viewport} eventPrefix="client" gl={{ powerPreference: 'high-performance', antialias: true }}
        onCreated={({ gl }) => { gl.debug.checkShaderErrors = import.meta.env.DEV }}
        camera={{ position: [5.65, 2.1, 7.05], fov: 34, near: .03, far: 100 }}>
        <Suspense fallback={null}>
          <ShopFloor active={active} tier={tier} />
          <InspectPart.Provider value={inspect}>
            <TrackedModel key={active} active={active} anchor={anchor} onReady={setReady} samplePacing={monitor} shadowDirty={shadowDirty} composed={composed} />
          </InspectPart.Provider>
          <Finish tier={tier} shadowDirty={shadowDirty} />
          <Prefetch active={active} />
        </Suspense>
      </Canvas>
      {!ready && <p className="world-status" role="status">Preparing the 3D stage</p>}
    </WorldBoundary>}
  </div>
})
