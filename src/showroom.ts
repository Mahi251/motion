import { create } from 'zustand'

export const paints = [
  { name: 'Graphite', color: '#383c43', swatch: '#454950' },
  { name: 'Burnt orange', color: '#b44322', swatch: '#c05230' },
  { name: 'Arctic silver', color: '#adb1b7', swatch: '#bbbfc4' },
  { name: 'Glacier blue', color: '#385d70', swatch: '#5c8298' },
  { name: 'British green', color: '#254537', swatch: '#39604e' },
] as const

export const environments = {
  studio: { name: 'Studio', file: 'studio_small_03.hdr', background: '#22252a', light: '#c6d6f6' },
  dusk: { name: 'Dusk', file: 'industrial_sunset_02_puresky.hdr', background: '#261b1c', light: '#ffa66d' },
  night: { name: 'Night', file: 'studio_small_03.hdr', background: '#101924', light: '#759eff' },
} as const

export type EnvironmentId = keyof typeof environments
export type CameraView = 'front' | 'side' | 'rear'
export type Quality = 'auto' | 'low' | 'high'

interface ShowroomState {
  paint: number
  headlights: boolean
  environment: EnvironmentId
  view: CameraView
  quality: Quality
  photo: boolean
  cameraRevision: number
  setPaint: (paint: number) => void
  toggleHeadlights: () => void
  setEnvironment: (environment: EnvironmentId) => void
  setView: (view: CameraView) => void
  setQuality: (quality: Quality) => void
  setPhoto: (photo: boolean) => void
}

export const useShowroom = create<ShowroomState>((set) => ({
  paint: 0,
  headlights: true,
  environment: 'studio',
  view: 'front',
  quality: 'auto',
  photo: false,
  cameraRevision: 0,
  setPaint: (paint) => {
    if (paints[paint]) set({ paint })
  },
  toggleHeadlights: () => set((state) => ({ headlights: !state.headlights })),
  setEnvironment: (environment) => set({ environment }),
  setView: (view) => set((state) => ({ view, cameraRevision: state.cameraRevision + 1 })),
  setQuality: (quality) => set({ quality }),
  setPhoto: (photo) => set({ photo }),
}))

// ScrollTrigger and the scene share this value without triggering React renders.
export const cameraScroll = { progress: 0 }

export function preferredDpr(pixelRatio: number, quality: Quality, reduced: boolean) {
  if (quality === 'low') return 1
  return Math.max(1, Math.min(pixelRatio, quality === 'high' ? 2 : reduced ? 1 : 1.5))
}
