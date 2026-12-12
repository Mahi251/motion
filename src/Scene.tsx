import { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, useEnvironment, useGLTF, useTexture } from '@react-three/drei'
import { RepeatWrapping, SRGBColorSpace } from 'three'
import type { WebGLRenderer } from 'three'
import { ShowroomCamera } from './ShowroomCamera'
import { environments, paints, preferredDpr, useShowroom } from './showroom'
import type { EnvironmentId } from './showroom'
import { concept, prepareVehicle } from './vehicle'

type SceneStatus = 'ready' | 'unavailable'
const asset = (file: string) => import.meta.env.BASE_URL + 'assets/' + file

const shadowVertex = `
  varying vec2 floorUv;
  void main() {
    floorUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const shadowFragment = `
  varying vec2 floorUv;
  void main() {
    vec2 offset = (floorUv * 2.0 - 1.0) / vec2(.7, .8);
    float contact = 1.0 - smoothstep(.47, 1.18, length(offset));
    float ambient = (1.0 - smoothstep(.1, 1.17, length(offset * .89))) * .27;
    gl_FragColor = vec4(.015, .013, .014, max(contact * .75, ambient));
  }
`

function Vehicle() {
  const { scene } = useGLTF(asset(concept.file), false, true)
  const prepared = useMemo(() => prepareVehicle(scene, concept), [scene])
  const paint = useShowroom((state) => state.paint)
  const lights = useShowroom((state) => state.headlights)

  useEffect(() => {
    for (const material of prepared.paint) {
      material.color.set(paints[paint].color)
      material.roughness = .24
      material.metalness = .78
    }
    for (const light of prepared.headlights) light.emissiveIntensity = lights ? 4.4 : 0
  }, [prepared, paint, lights])

  useEffect(() => () => prepared.materials.forEach((material) => material.dispose()), [prepared])

  return (
    <>
      <primitive object={prepared.group} />
      {lights && concept.headlampPositions.map((position) => (
        <pointLight key={position[0]} position={position} color="#edf3ff" intensity={.6} distance={2.4} />
      ))}
    </>
  )
}

function Floor() {
  const maps = useTexture({
    map: asset('concrete-diffuse.jpg'),
    roughnessMap: asset('concrete-roughness.jpg'),
  })
  useEffect(() => {
    for (const texture of Object.values(maps)) {
      texture.wrapS = texture.wrapT = RepeatWrapping
      texture.repeat.set(36, 36)
      texture.anisotropy = 4
      texture.needsUpdate = true
    }
    maps.map.colorSpace = SRGBColorSpace
  }, [maps])
  return (
    <>
      <mesh rotation-x={-Math.PI / 2}>
        <planeGeometry args={[150, 150]} />
        <meshPhysicalMaterial {...maps} color="#414247" roughness={.95} specularIntensity={.35} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={.009}>
        <planeGeometry args={[3.35, 6.4]} />
        <shaderMaterial vertexShader={shadowVertex} fragmentShader={shadowFragment} transparent depthWrite={false} />
      </mesh>
    </>
  )
}

function lightingIntensity(environment: EnvironmentId) {
  if (environment === 'night') return .32
  return environment === 'dusk' ? .82 : .95
}

function Reflections({ environment }: { environment: EnvironmentId }) {
  const map = useEnvironment({ files: asset(environments[environment].file) })
  const canvas = useThree((state) => state.gl.domElement)
  useEffect(() => {
    canvas.dataset.environment = environment
    return () => { delete canvas.dataset.environment }
  }, [canvas, environment])
  return <Environment map={map} environmentIntensity={lightingIntensity(environment)} environmentRotation={[0, 1.4, 0]} />
}

function Lighting() {
  const environment = useShowroom((state) => state.environment)
  const preset = environments[environment]
  const intensity = lightingIntensity(environment)
  return (
    <>
      <color attach="background" args={[preset.background]} />
      <fog attach="fog" args={[preset.background, 6, 27]} />
      {environment === 'dusk' ? (
        <Suspense fallback={<Reflections environment="studio" />}>
          <Reflections environment="dusk" />
        </Suspense>
      ) : <Reflections environment={environment} />}
      <hemisphereLight color="#c3cde2" groundColor="#4b3832" intensity={intensity * .55} />
      <directionalLight position={[3, 6, 4]} color={preset.light} intensity={intensity * 2.4} />
      <directionalLight position={[-5, 2, -3]} color={environment === 'studio' ? '#e6bd9c' : preset.light} intensity={1.45} />
    </>
  )
}

function RendererEffects({ capture, onStatus, onSlow, measure }: {
  capture: number
  onStatus: (status: SceneStatus) => void
  onSlow: () => void
  measure: boolean
}) {
  const { gl } = useThree()
  const lastCapture = useRef(capture)
  const samples = useRef({ elapsed: 0, frames: 0, slow: 0 })

  useEffect(() => {
    const canvas = gl.domElement
    const lost = () => onStatus('unavailable')
    const restored = () => onStatus('ready')
    canvas.addEventListener('webglcontextlost', lost)
    canvas.addEventListener('webglcontextrestored', restored)
    const frame = requestAnimationFrame(() => {
      performance.mark('motion-showroom-ready')
      onStatus('ready')
    })
    return () => {
      cancelAnimationFrame(frame)
      canvas.removeEventListener('webglcontextlost', lost)
      canvas.removeEventListener('webglcontextrestored', restored)
    }
  }, [gl, onStatus])

  useFrame(({ scene, camera, size }, delta) => {
    if (capture !== lastCapture.current) {
      // Entering photo mode expands the viewport before R3F measures it.
      const viewport = gl.domElement.parentElement?.getBoundingClientRect()
      if (viewport && (Math.abs(viewport.width - size.width) > 1 || Math.abs(viewport.height - size.height) > 1)) return
      lastCapture.current = capture
      gl.render(scene, camera)
      gl.domElement.toBlob((blob) => {
        if (!blob) return
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = 'motion-showroom.png'
        link.click()
        window.setTimeout(() => URL.revokeObjectURL(url), 1000)
      }, 'image/png')
    }

    if (!measure || delta <= 0) return
    const sample = samples.current
    sample.elapsed += Math.min(delta, .25)
    sample.frames++
    if (sample.elapsed < 1.3) return
    sample.slow = sample.frames / sample.elapsed < 42 ? sample.slow + 1 : 0
    sample.elapsed = sample.frames = 0
    if (sample.slow >= 2) onSlow()
  })
  return null
}

class SceneBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

function Unavailable({ onStatus }: { onStatus: (status: SceneStatus) => void }) {
  useEffect(() => onStatus('unavailable'), [onStatus])
  return null
}

export default function LiveScene({ onStatus, capture }: {
  onStatus: (status: SceneStatus) => void
  capture: number
}) {
  const wrapper = useRef<HTMLDivElement>(null)
  const [supported, setSupported] = useState<boolean | null>(null)
  const [visible, setVisible] = useState(true)
  const [slow, setSlow] = useState(false)
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const quality = useShowroom((state) => state.quality)

  useEffect(() => {
    const check = document.createElement('canvas').getContext('webgl2')
    setSupported(Boolean(check))
    check?.getExtension('WEBGL_lose_context')?.loseContext()

    const query = matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(query.matches)
    query.addEventListener('change', update)
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: '50px' })
    if (wrapper.current) observer.observe(wrapper.current)
    return () => {
      query.removeEventListener('change', update)
      observer.disconnect()
    }
  }, [])

  const dpr = preferredDpr(window.devicePixelRatio, quality, reduced || slow)
  const fallback = <Unavailable onStatus={onStatus} />
  return (
    <div className="scene-root" ref={wrapper}>
      {supported === false && fallback}
      {supported && (
        <SceneBoundary fallback={fallback}>
          <Canvas dpr={dpr} frameloop={visible ? 'always' : 'never'}
            camera={{ position: [5.6, 2.2, 5.2], fov: 36, near: .1, far: 100 }}
            gl={{ antialias: true, powerPreference: 'high-performance' }}
            onCreated={({ gl }) => { (gl as WebGLRenderer).transmissionResolutionScale = .55 }}>
            <Suspense fallback={null}>
              <Lighting />
              <Floor />
              <Vehicle />
              <ShowroomCamera reduced={reduced} />
              <RendererEffects capture={capture} onStatus={onStatus} onSlow={() => setSlow(true)} measure={quality === 'auto' && dpr > 1} />
            </Suspense>
          </Canvas>
        </SceneBoundary>
      )}
    </div>
  )
}
