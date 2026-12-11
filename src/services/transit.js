import { apiRequest } from './api.js'

let routes = []
let stops = []
let buses = []

function formatEta(minutes) {
  return minutes == null ? 'sin dato' : `${minutes} min`
}

export function buildTransit(apiRoutes, apiStops, apiBuses) {
  const nextBuses = apiBuses.map((b) => ({
    id: b.id,
    code: b.code,
    status: b.status,
    route: b.route.name,
    routeId: b.route.id,
    eta: formatEta(b.eta_minutes),
  }))

  const nextRoutes = apiRoutes.map((r) => {
    const bus = nextBuses.find((b) => b.routeId === r.id) || null
    return {
      id: r.id,
      name: r.name,
      color: r.color,
      schedule: r.schedule,
      stops: r.stops.map((s) => s.name),
      bus,
      busId: bus?.id ?? null,
      busCode: bus?.code ?? null,
    }
  })

  const nextStops = apiStops.map((s) => {
    const names = s.routes.map((r) => r.name)
    return { id: s.id, name: s.name, lat: s.latitude, lon: s.longitude, routes: names, route: names[0] || '' }
  })

  return { routes: nextRoutes, stops: nextStops, buses: nextBuses }
}

export async function loadTransit() {
  const [apiRoutes, apiStops, apiBuses] = await Promise.all([
    apiRequest('/routes'),
    apiRequest('/stops'),
    apiRequest('/buses'),
  ])
  ;({ routes, stops, buses } = buildTransit(apiRoutes, apiStops, apiBuses))
}

export function getRoutes() {
  return routes
}

export function getStops() {
  return stops
}

export function getBuses() {
  return buses
}

export function findStop(name) {
  return stops.find((s) => s.name === name) || null
}

export async function planTrip(origin, dest, { signal } = {}) {
  const from = findStop(origin)
  const to = findStop(dest)
  if (!from || !to || from.id === to.id) return []
  const options = await apiRequest(`/trips/plan?origin_id=${from.id}&destination_id=${to.id}`, { signal })
  return options
    .map((option) => {
      const route = routes.find((r) => r.id === option.route_id)
      if (!route) return null
      return { route, stopsCount: option.stops_count, buses: route.bus ? [route.bus] : [] }
    })
    .filter(Boolean)
}

export function routeStopsCount(route, origin, dest) {
  const list = (route && Array.isArray(route.stops)) ? route.stops : []
  const i = list.indexOf(origin)
  const j = list.indexOf(dest)
  if (i === -1 || j === -1) return list.length
  return j - i + 1
}

export function formatBusCount(count) {
  const n = Number.isFinite(count) ? count : (Number(count) || 0)
  return `${n} ${n === 1 ? 'bus' : 'buses'}`
}

export function pluralize(count, singular = 'bus', plural) {
  const n = Number.isFinite(count) ? count : (Number(count) || 0)
  const resolvedPlural = plural || `${singular}s`
  return `${n} ${n === 1 ? singular : resolvedPlural}`
}

export function formatRoutePath(origin, dest, separator = ' → ') {
  return `${origin}${separator}${dest}`
}

export function formatStops(list, separator = ' → ') {
  return Array.isArray(list) ? list.join(separator) : String(list ?? '')
}
