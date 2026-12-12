import { create } from 'zustand'
import type { Quality, Sensitivity } from './motion'

type Orbit = { yaw: number; pitch: number; zoom: number }
type ViewOptions = { sensitivity: Sensitivity; quality: Quality; orbit: Orbit }

const neutral: Orbit = { yaw: 0, pitch: 0, zoom: 1 }
export const useView = create<ViewOptions>(() => ({ sensitivity: 'standard', quality: 'auto', orbit: neutral }))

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
