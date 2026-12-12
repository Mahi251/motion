import { beforeEach, describe, expect, it } from 'vitest'
import { preferredDpr, useShowroom } from './showroom'

describe('showroom configuration', () => {
  beforeEach(() => useShowroom.setState(useShowroom.getInitialState()))

  it('applies valid colors and keeps the current finish on an invalid choice', () => {
    const { setPaint } = useShowroom.getState()
    setPaint(3)
    setPaint(90)
    expect(useShowroom.getState().paint).toBe(3)
  })

  it('reclaims framing even when the selected camera preset is chosen again', () => {
    const { setView } = useShowroom.getState()
    setView('rear')
    setView('rear')
    expect(useShowroom.getState()).toMatchObject({ view: 'rear', cameraRevision: 2 })
  })

  it('updates the environment and toggles lights independently', () => {
    const { setEnvironment, toggleHeadlights } = useShowroom.getState()
    setEnvironment('dusk')
    toggleHeadlights()
    expect(useShowroom.getState()).toMatchObject({ environment: 'dusk', headlights: false, paint: 0 })
  })

  it('resolves the appropriate device pixel ratio', () => {
    expect(preferredDpr(3, 'auto', false)).toBe(1.5)
    expect(preferredDpr(3, 'auto', true)).toBe(1)
    expect(preferredDpr(3, 'high', false)).toBe(2)
    expect(preferredDpr(3, 'low', false)).toBe(1)
    expect(preferredDpr(1, 'auto', false)).toBe(1)
  })
})
