import { describe, it, expect } from 'vitest'
import { findJourney, routeStopsCount } from './transit.js'

describe('transit', () => {
  it('findJourney returns matching routes for valid stops', () => {
    const journeys = findJourney('Parada Usaquén Centro', 'Parada Toberín')
    expect(journeys.length).toBeGreaterThan(0)
    expect(journeys[0].route.name).toBe('Ruta Usaquén - Toberín')
  })

  it('routeStopsCount counts segment stops', () => {
    const route = { stops: ['A', 'B', 'C', 'D'] }
    expect(routeStopsCount(route, 'B', 'D')).toBe(3)
  })

  it('findJourney returns empty when no route', () => {
    expect(findJourney('NoExiste', 'Tampoco')).toEqual([])
  })

  it('findJourney returns empty when origin equals destination', () => {
    expect(findJourney('Parada Usaquén Centro', 'Parada Usaquén Centro')).toEqual([])
  })
})
