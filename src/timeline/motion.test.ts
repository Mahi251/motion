import { expect, test } from 'vitest'
import { sampleCamera } from './core'
import { damp, distanceRange, distanceScale, scrollDistance, sensitivity, travel } from './motion'
import { stories } from './session'

test('native sensitivity presets include five times the prior range', () => {
  expect(sensitivity.brisk.distance).toBeLessThan(travel)
  expect(sensitivity.standard.distance).toBe(5200 * 5)
  expect(sensitivity.fine.distance).toBeGreaterThan(travel)
})

test('scroll distance is adjustable from the Phase 2 length to three times the standard track', () => {
  expect(scrollDistance(distanceRange.min)).toBe(5200)
  expect(scrollDistance(1)).toBe(travel)
  expect(scrollDistance(distanceRange.max)).toBe(78_000)
  expect(distanceScale(.01)).toBe(distanceRange.min)
  expect(distanceScale(9)).toBe(distanceRange.max)
  expect(distanceScale(1.234)).toBe(1.25)
  expect(distanceScale(Number.NaN)).toBe(1)
  for (const preset of Object.values(sensitivity)) expect(scrollDistance(preset.distance / travel)).toBe(preset.distance)
})

test('damping agrees across frame cadences and converges after changing direction', () => {
  const sample = (fps: number, from: number, to: number) => {
    let value = from
    for (let i = 0; i < fps; i++) value = damp(value, to, 1 / fps, 17, 0)
    return value
  }
  expect(sample(30, 0, 1)).toBeCloseTo(sample(144, 0, 1), 12)
  expect(sample(60, .82, .18)).toBeCloseTo(.18, 6)
  expect(damp(.500007, .5, .016, 25)).toBe(.5)
})

test('camera positions and focal points stay within waypoint extents and have continuous velocity at joins', () => {
  const epsilon = .000001
  for (const story of Object.values(stories)) {
    for (let i = 1; i < story.camera.length - 1; i++) {
      const k = story.camera[i]
      const earlier = sampleCamera(story.camera, k.at - epsilon)
      const later = sampleCamera(story.camera, k.at + epsilon)
      const mid = sampleCamera(story.camera, (k.at + story.camera[i + 1].at) / 2)
      for (const field of ['position', 'target'] as const) {
        for (const axis of [0, 1, 2] as const) {
          const left = (k[field][axis] - earlier[field][axis]) / epsilon
          const right = (later[field][axis] - k[field][axis]) / epsilon
          expect(Math.abs(left - right)).toBeLessThan(.03)
          const a = k[field][axis], b = story.camera[i + 1][field][axis]
          expect(mid[field][axis]).toBeGreaterThanOrEqual(Math.min(a, b) - .00001)
          expect(mid[field][axis]).toBeLessThanOrEqual(Math.max(a, b) + .00001)
        }
      }
    }
  }
})
