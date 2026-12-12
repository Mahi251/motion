import { Box3, Group, Mesh, MeshStandardMaterial, Vector3 } from 'three'
import type { Material, Object3D } from 'three'

export interface VehicleDefinition {
  file: string
  heading: number
  paintSlots: readonly string[]
  headlightSlots: readonly string[]
  headlampPositions: readonly [number, number, number][]
}

export const concept: VehicleDefinition = {
  file: 'car-concept.glb',
  heading: 0,
  paintSlots: ['MOTION_Paint'],
  headlightSlots: ['MOTION_Headlight'],
  headlampPositions: [[-.73, .46, 1.99], [.73, .46, 1.99]],
}

export function prepareVehicle(source: Object3D, profile: VehicleDefinition) {
  const group = new Group()
  const oriented = new Group()
  oriented.rotation.y = profile.heading
  oriented.add(source.clone(true))
  group.add(oriented)
  const bounds = new Box3().setFromObject(group)
  const size = bounds.getSize(new Vector3())
  const center = bounds.getCenter(new Vector3())
  const scale = 4.6 / Math.max(size.z, size.x)
  group.scale.multiplyScalar(scale)
  group.position.set(-center.x * scale, -bounds.min.y * scale + .017, -center.z * scale)

  const paint = new Set<MeshStandardMaterial>()
  const headlights = new Set<MeshStandardMaterial>()
  const clones = new Map<MeshStandardMaterial, MeshStandardMaterial>()

  function materialFor(material: Material) {
    if (!(material instanceof MeshStandardMaterial)) return material
    const isPaint = profile.paintSlots.includes(material.name)
    const isHeadlight = profile.headlightSlots.includes(material.name)
    if (!isPaint && !isHeadlight) return material
    let clone = clones.get(material)
    if (!clone) {
      clone = material.clone()
      clones.set(material, clone)
    }
    if (isPaint) paint.add(clone)
    if (isHeadlight) headlights.add(clone)
    return clone
  }

  group.traverse((object) => {
    if (!(object instanceof Mesh)) return
    object.material = Array.isArray(object.material)
      ? object.material.map(materialFor)
      : materialFor(object.material)
  })
  return { group, paint, headlights, materials: clones }
}
