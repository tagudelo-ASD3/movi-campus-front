import { describe, it, expect } from 'vitest'
import { distanceMeters, formatMeters, trackProgress } from './navigation.js'

// Four stops on the same meridian, about 1.11 km apart.
const steps = [
  { id: 1, name: 'Parada A', lat: 4.6, lon: -74.0 },
  { id: 2, name: 'Parada B', lat: 4.61, lon: -74.0 },
  { id: 3, name: 'Parada C', lat: 4.62, lon: -74.0 },
  { id: 4, name: 'Parada D', lat: 4.63, lon: -74.0 },
]

describe('navigation', () => {
  it('distanceMeters measures about 1.11 km for 0.01 degrees of latitude', () => {
    expect(distanceMeters(steps[0], steps[1])).toBeGreaterThan(1100)
    expect(distanceMeters(steps[0], steps[1])).toBeLessThan(1120)
  })

  it('without a position the trip starts at the origin and the next stop is the second', () => {
    const state = trackProgress(steps, null)
    expect(state.reachedIndex).toBe(0)
    expect(state.next.name).toBe('Parada B')
    expect(state.metersToNext).toBeNull()
    expect(state.progress).toBe(0)
  })

  it('halfway between two stops the next stop is the following one', () => {
    const state = trackProgress(steps, { lat: 4.615, lon: -74.0 })
    expect(state.next.name).toBe('Parada C')
    expect(state.metersToNext).toBeGreaterThan(500)
    expect(state.metersToNext).toBeLessThan(600)
    expect(state.progress).toBeCloseTo(0.5, 1)
  })

  it('just after passing a stop the next one is the following stop', () => {
    const state = trackProgress(steps, { lat: 4.6115, lon: -74.0003 })
    expect(state.reachedIndex).toBe(1)
    expect(state.next.name).toBe('Parada C')
  })

  it('standing at a stop counts it as reached', () => {
    const state = trackProgress(steps, { lat: 4.6201, lon: -74.0 })
    expect(state.reachedIndex).toBe(2)
    expect(state.next.name).toBe('Parada D')
  })

  it('at the destination the trip is complete', () => {
    const state = trackProgress(steps, { lat: 4.63, lon: -74.0 })
    expect(state.arrived).toBe(true)
    expect(state.progress).toBe(1)
    expect(state.next).toBeNull()
  })

  it('formatMeters rounds to tens of meters and switches to km', () => {
    expect(formatMeters(784)).toBe('780 m')
    expect(formatMeters(2250)).toBe('2,3 km')
  })
})
