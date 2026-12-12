import { create } from 'zustand'
import { distanceScale } from './motion'
import type { Quality } from './motion'

type Orbit = { yaw: number; pitch: number; zoom: number }
type ViewOptions = { distance: number; quality: Quality; orbit: Orbit }

const neutral: Orbit = { yaw: 0, pitch: 0, zoom: 1 }
const storageKey = 'motion:scroll-distance'

function storedDistance() {
  try {
    const saved = globalThis.localStorage?.getItem(storageKey)
    return saved === null || saved === undefined ? 1 : distanceScale(Number(saved))
  } catch {
    return 1
  }
}

export const useView = create<ViewOptions>(() => ({ distance: storedDistance(), quality: 'auto', orbit: neutral }))

export function setDistance(requested: number) {
  const distance = distanceScale(requested)
  useView.setState({ distance })
  try { globalThis.localStorage?.setItem(storageKey, String(distance)) } catch { /* private mode: keep it for this visit */ }
}

export function resetOrbit() {
  useView.setState({ orbit: neutral })
}

export function adjustOrbit(yaw: number, pitch: number, scale = 1) {
  useView.setState(({ orbit }) => ({
    orbit: {
      yaw: (orbit.yaw + yaw) % (2 * Math.PI),
      pitch: Math.max(-1.0, Math.min(1.0, orbit.pitch + pitch)),
      zoom: Math.max(.52, Math.min(1.85, orbit.zoom * scale)),
    },
  }))
}
