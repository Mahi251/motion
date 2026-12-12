import { useGLTF } from '@react-three/drei'
import { useMemo } from 'react'
import { Mesh } from 'three'
import { TrackPart } from './geometry'
import { carStory } from './car-track'
import { asset, dracoPath } from './assets'

export default function Car() {
  const { scene } = useGLTF(asset('apex.glb'), dracoPath, false)
  const pieces = useMemo(() => carStory.parts.map(({ id }) => {
    const source = scene.getObjectByName('motion_' + id)
    if (!source) throw new Error('Missing Apex assembly part ' + id)
    const object = source.clone(true)
    object.position.set(0, 0, 0)
    object.traverse(node => {
      if (node instanceof Mesh) {
        node.castShadow = true
        node.receiveShadow = true
      }
    })
    return { id, object }
  }), [scene])

  return <>{pieces.map(({ id, object }) => (
    <TrackPart id={id} key={id}><primitive object={object} dispose={null} /></TrackPart>
  ))}</>
}
