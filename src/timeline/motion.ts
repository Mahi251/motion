export const travel = 26_000

/** Scroll distance is a multiple of the standard track: 0.2× matches Phase 2, 3× is the longest. */
export const distanceRange = { min: .2, max: 3, step: .05 } as const

export const sensitivity = {
  brisk: { label: 'Brisk', distance: 15_600 },
  standard: { label: 'Standard', distance: travel },
  fine: { label: 'Fine', distance: 39_000 },
} as const

export type Sensitivity = keyof typeof sensitivity
export type Quality = 'auto' | 'economy' | 'high'

/** Clamp a requested multiple to the supported range and snap it to the slider step. */
export function distanceScale(requested: number) {
  if (!Number.isFinite(requested)) return 1
  const { min, max, step } = distanceRange
  const snapped = Math.round(Math.min(max, Math.max(min, requested)) / step) * step
  return Number(snapped.toFixed(2))
}

/** Physical scroll length in pixels for a distance multiple. */
export function scrollDistance(scale: number) {
  return Math.round(travel * distanceScale(scale))
}

export function damp(current: number, desired: number, seconds: number, rate: number, tolerance = .000015) {
  const next = desired + (current - desired) * Math.exp(-rate * seconds)
  return Math.abs(next - desired) < tolerance ? desired : next
}
