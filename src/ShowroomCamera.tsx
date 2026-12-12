import { useEffect, useRef } from 'react'
import { OrbitControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { MathUtils, Spherical, Vector3 } from 'three'
import { cameraScroll, useShowroom } from './showroom'

const angles = {
  front: [0.98, 1.39, 6.05],
  side: [1.57, 1.41, 6.15],
  rear: [2.49, 1.37, 6.1],
} as const
const target = new Vector3(0, .62, 0)

export function ShowroomCamera({ reduced }: { reduced: boolean }) {
  const { camera, size } = useThree()
  const controlled = useRef(false)
  const revision = useRef(-1)
  const position = useRef(new Vector3())
  const spherical = useRef(new Spherical())
  const initialized = useRef(false)

  useEffect(() => {
    camera.lookAt(target)
  }, [camera])

  useFrame((_, delta) => {
    const { view, cameraRevision, photo } = useShowroom.getState()
    if (cameraRevision !== revision.current) {
      revision.current = cameraRevision
      controlled.current = false
    }
    if (controlled.current) return

    const [azimuth, elevation, distance] = angles[view]
    const scroll = !photo && !reduced && view === 'front' ? cameraScroll.progress : .5
    const aspect = size.width / Math.max(1, size.height)
    const framedDistance = distance * Math.max(1, 1.42 / Math.max(.57, aspect))
    const current = spherical.current.setFromVector3(position.current.copy(camera.position).sub(target))
    const theta = azimuth + (scroll - .5) * .52
    const phi = elevation + (scroll - .5) * .18
    const blend = reduced || !initialized.current ? 1 : 1 - Math.exp(-5 * delta)
    const shift = MathUtils.euclideanModulo(theta - current.theta + Math.PI, 2 * Math.PI) - Math.PI
    current.set(
      MathUtils.lerp(current.radius, framedDistance, blend),
      MathUtils.lerp(current.phi, phi, blend),
      current.theta + shift * blend,
    )
    camera.position.setFromSpherical(current).add(target)
    camera.lookAt(target)
    initialized.current = true
  })

  return <OrbitControls target={target} enablePan={false} enableDamping={!reduced}
    rotateSpeed={.65} minDistance={3.3} maxDistance={19}
    minPolarAngle={.42} maxPolarAngle={1.48} onStart={() => { controlled.current = true }} />
}
