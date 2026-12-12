import { createContext, useContext } from 'react'
import type { ReactNode } from 'react'
import { BoxGeometry, MeshStandardMaterial, Quaternion, Vector3 } from 'three'
import type { Material } from 'three'
import type { Vec3 } from '../timeline/core'

export const InspectPart = createContext<(id: string) => void>(() => undefined)
const box = new BoxGeometry(1, 1, 1)
const up = new Vector3(0, 1, 0)

export function TrackPart({ id, children }: { id: string; children: ReactNode }) {
  const inspect = useContext(InspectPart)
  return (
    <group name={'part:' + id} userData={{ partId: id }} onClick={(event) => {
      if (event.delta > 5 || !event.eventObject.visible) return
      event.stopPropagation()
      inspect(id)
    }}>
      {children}
    </group>
  )
}

export function Block({ at, size, material, angle = 0, shadow = true }: {
  at: Vec3; size: Vec3; material: Material; angle?: number; shadow?: boolean
}) {
  return <mesh geometry={box} material={material} position={at} scale={size} rotation-y={angle}
    castShadow={shadow} receiveShadow />
}

export function Beam({ from, to, width, material }: { from: Vec3; to: Vec3; width: number; material: Material }) {
  const start = new Vector3(...from)
  const end = new Vector3(...to)
  const axis = end.clone().sub(start)
  const rotation = new Quaternion().setFromUnitVectors(up, axis.clone().normalize())
  return <mesh geometry={box} material={material} position={start.lerp(end, .5)}
    quaternion={rotation} scale={[width, axis.length(), width]} castShadow receiveShadow />
}

export function finish(color: string, roughness = .73, metalness = 0) {
  return new MeshStandardMaterial({ color, roughness, metalness })
}
