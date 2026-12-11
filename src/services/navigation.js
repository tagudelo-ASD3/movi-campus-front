const EARTH_RADIUS_METERS = 6371000
// Closer than this to a stop counts as being at that stop.
export const ARRIVAL_RADIUS_METERS = 60

export function distanceMeters(a, b) {
  const toRad = (deg) => (deg * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLon = toRad(b.lon - a.lon)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2
  return 2 * EARTH_RADIUS_METERS * Math.asin(Math.sqrt(Math.min(1, h)))
}

// Position of a point on the leg from a to b: t is 0 at a and 1 at b, and
// offMeters is how far the point is from the leg. It uses a flat projection,
// precise enough for the few kilometers of a city trip.
function projectOnLeg(point, a, b) {
  const metersPerDegLat = 111320
  const metersPerDegLon = 111320 * Math.cos((a.lat * Math.PI) / 180)
  const bx = (b.lon - a.lon) * metersPerDegLon
  const by = (b.lat - a.lat) * metersPerDegLat
  const px = (point.lon - a.lon) * metersPerDegLon
  const py = (point.lat - a.lat) * metersPerDegLat
  const lengthSq = bx * bx + by * by
  const t = lengthSq === 0 ? 0 : Math.min(1, Math.max(0, (px * bx + py * by) / lengthSq))
  return { t, offMeters: Math.hypot(px - t * bx, py - t * by) }
}

// Where the student is along the steps of the trip: the last stop passed,
// the next one, how far it is and how much of the trip is done (0 to 1).
export function trackProgress(steps, position) {
  const last = steps.length - 1
  if (last < 1) return { reachedIndex: 0, next: null, metersToNext: null, progress: 0, arrived: false }
  if (!position) {
    return { reachedIndex: 0, next: steps[1], metersToNext: null, progress: 0, arrived: false }
  }

  if (distanceMeters(position, steps[last]) <= ARRIVAL_RADIUS_METERS) {
    return { reachedIndex: last, next: null, metersToNext: 0, progress: 1, arrived: true }
  }

  let leg = 0
  let best = { t: 0, offMeters: Infinity }
  for (let i = 0; i < last; i++) {
    const candidate = projectOnLeg(position, steps[i], steps[i + 1])
    if (candidate.offMeters < best.offMeters) {
      leg = i
      best = candidate
    }
  }

  let reachedIndex = leg
  if (leg + 1 < last && distanceMeters(position, steps[leg + 1]) <= ARRIVAL_RADIUS_METERS) {
    reachedIndex = leg + 1
  }
  const next = steps[reachedIndex + 1]
  const done = reachedIndex > leg ? 0 : best.t
  return {
    reachedIndex,
    next,
    metersToNext: distanceMeters(position, next),
    progress: Math.min(1, (reachedIndex + done) / last),
    arrived: false,
  }
}

export function formatMeters(meters) {
  if (meters == null) return ''
  if (meters < 1000) return `${Math.round(meters / 10) * 10} m`
  return `${(meters / 1000).toLocaleString('es-CO', { maximumFractionDigits: 1 })} km`
}
