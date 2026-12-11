import { describe, it, expect } from 'vitest'
import { buildTransit, routeStopsCount } from './transit.js'

const apiRoutes = [
  {
    id: 2,
    name: 'Ruta Usaquén - Toberín',
    color: '#27ae60',
    schedule: {},
    stops: [
      { id: 11, name: 'Parada Calle 116', latitude: 4.69, longitude: -74.046 },
      { id: 1, name: 'Parada Usaquén Centro', latitude: 4.694, longitude: -74.026 },
    ],
    bus: null,
  },
]
const apiStops = [
  { id: 11, name: 'Parada Calle 116', latitude: 4.69, longitude: -74.046, routes: [{ id: 2, name: 'Ruta Usaquén - Toberín', color: '#27ae60' }] },
  { id: 1, name: 'Parada Usaquén Centro', latitude: 4.694, longitude: -74.026, routes: [] },
]
const apiBuses = [
  { id: 2, code: 'Bus UT-201', status: 'En ruta', eta_minutes: 4, route: { id: 2, name: 'Ruta Usaquén - Toberín', color: '#27ae60' } },
]

describe('transit', () => {
  it('buildTransit maps routes to stop names and links their bus', () => {
    const { routes } = buildTransit(apiRoutes, apiStops, apiBuses)
    expect(routes[0].stops).toEqual(['Parada Calle 116', 'Parada Usaquén Centro'])
    expect(routes[0].bus.code).toBe('Bus UT-201')
    expect(routes[0].bus.eta).toBe('4 min')
  })

  it('buildTransit maps stop coordinates and route names', () => {
    const { stops } = buildTransit(apiRoutes, apiStops, apiBuses)
    expect(stops[0]).toMatchObject({ id: 11, lat: 4.69, lon: -74.046, routes: ['Ruta Usaquén - Toberín'], route: 'Ruta Usaquén - Toberín' })
    expect(stops[1].route).toBe('')
  })

  it('buildTransit shows a placeholder when the bus has no ETA', () => {
    const { buses } = buildTransit(apiRoutes, apiStops, [{ ...apiBuses[0], eta_minutes: null }])
    expect(buses[0].eta).toBe('sin dato')
  })

  it('routeStopsCount counts segment stops', () => {
    const route = { stops: ['A', 'B', 'C', 'D'] }
    expect(routeStopsCount(route, 'B', 'D')).toBe(3)
  })
})
