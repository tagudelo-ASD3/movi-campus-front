import { apiRequest } from './api.js'
import { findStop } from './transit.js'

export const FAVORITES_EVENT = 'favorites-updated'

export function toSavedTrip(item) {
  return {
    id: item.id,
    origin: item.origin.name,
    dest: item.destination.name,
    originId: item.origin.id,
    destId: item.destination.id,
    savedAt: item.saved_at,
  }
}

function notifyChange() {
  window.dispatchEvent(new Event(FAVORITES_EVENT))
}

export async function listFavorites({ signal } = {}) {
  const items = await apiRequest('/favorites', { auth: true, signal })
  return items.map(toSavedTrip)
}

export async function addFavorite(origin, dest) {
  const from = findStop(origin)
  const to = findStop(dest)
  if (!from || !to) throw new Error('Elige un origen y un destino de la lista')
  const item = await apiRequest('/favorites', {
    method: 'POST',
    auth: true,
    body: { origin_id: from.id, destination_id: to.id },
  })
  notifyChange()
  return toSavedTrip(item)
}

export async function removeFavorite(id) {
  await apiRequest(`/favorites/${id}`, { method: 'DELETE', auth: true })
  notifyChange()
}

export function findFavorite(favorites, origin, dest) {
  return favorites.find((f) => f.origin === origin && f.dest === dest) || null
}
