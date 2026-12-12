import { expect, test } from 'vitest'
import { frame, initialState, sampleCamera, samplePart, transition } from './core'
import { stories } from './session'

test('authored preview, assembly and reveal join without a transform jump', () => {
  for (const story of Object.values(stories)) {
    for (const part of story.parts) {
      expect(samplePart(part, 0)).toMatchObject({ position: part.to, visible: true, assembled: true })
      expect(samplePart(part, part.start - .000001).position).toEqual(part.from)
      expect(samplePart(part, part.start).position).toEqual(part.from)
      expect(samplePart(part, part.end).position).toEqual(part.to)
    }
  }
})

test('camera and all authored parts return to the same pose from either direction', () => {
  for (const experience of ['car', 'house'] as const) {
    const initial = transition(initialState(), { type: 'switch', experience }, stories)
    const end = transition(initial, { type: 'scroll', progress: 1 }, stories)
    for (let i = 0; i <= 200; i++) {
      const scroll = { type: 'scroll', progress: i / 200 } as const
      expect(frame(transition(end, scroll, stories), stories)).toEqual(frame(transition(initial, scroll, stories), stories))
    }
  }
})

test('house walkthrough fits the door opening and upper slab cutout', () => {
  const house = stories.house
  for (let i = 680; i <= 905; i++) {
    const progress = i / 1000
    const [x, y, z] = sampleCamera(house.camera, progress).position
    if (Math.abs(z - 3.02) < .12) {
      expect(x).toBeGreaterThan(-.48)
      expect(x).toBeLessThan(.76)
      expect(y).toBeLessThan(2.67)
    }
    if (progress > .795 && y > 2.82 && y < 3.19) {
      expect(x).toBeGreaterThan(1.67)
      expect(x).toBeLessThan(3.64)
      expect(z).toBeGreaterThan(-2.37)
      expect(z).toBeLessThan(1.625)
    }
  }
})

test('cockpit approach waits for the pivoted driver’s door', () => {
  const car = stories.car
  const door = car.parts.find(part => part.id === 'door-left')!
  for (let i = 830; i <= 931; i++) {
    const progress = i / 1000
    const [x, y, z] = sampleCamera(car.camera, progress).position
    if (x >= -1.08) {
      expect(samplePart(door, progress).rotation[1]).toBeGreaterThan(1)
      expect(y).toBeLessThan(1.29)
      expect(z).toBeGreaterThan(-.70)
      expect(z).toBeLessThan(.10)
    }
  }
})
