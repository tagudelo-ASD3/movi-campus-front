import { apiRequest } from './api.js'
import { findStop } from './transit.js'
import { toSavedTrip } from './favorites.js'

export async function listRecents({ signal } = {}) {
  const items = await apiRequest('/recents', { auth: true, signal })
  return items.map(toSavedTrip)
}

export async function recordRecent(origin, dest) {
  const from = findStop(origin)
  const to = findStop(dest)
  if (!from || !to || from.id === to.id) return null
  const item = await apiRequest('/recents', {
    method: 'POST',
    auth: true,
    body: { origin_id: from.id, destination_id: to.id },
  })
  return toSavedTrip(item)
}
