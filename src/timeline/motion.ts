export const travel = 26_000

export const sensitivity = {
  brisk: { label: 'Brisk', distance: 15_600 },
  standard: { label: 'Standard', distance: travel },
  fine: { label: 'Fine', distance: 39_000 },
} as const

export type Sensitivity = keyof typeof sensitivity
export type Quality = 'auto' | 'economy' | 'high'

export function damp(current: number, desired: number, seconds: number, rate: number, tolerance = .000015) {
  const next = desired + (current - desired) * Math.exp(-rate * seconds)
  return Math.abs(next - desired) < tolerance ? desired : next
}
