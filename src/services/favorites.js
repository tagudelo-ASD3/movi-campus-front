const FAVORITES_KEY = 'movicampus_favorites'

function storage() {
  try { return typeof localStorage !== 'undefined' ? localStorage : null } catch { return null }
}

function read(key, fallback) {
  const s = storage()
  if (!s) return fallback
  try {
    const raw = s.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function write(key, value) {
  const s = storage()
  if (!s) return
  try { s.setItem(key, JSON.stringify(value)) } catch {}
}

let nextId = 4

function makeId() {
  return nextId++
}

export function getFavorites() {
  const stored = read(FAVORITES_KEY, null)
  if (stored && Array.isArray(stored) && stored.length > 0) {
    const maxId = Math.max(...stored.map((f) => f.id || 0), 0)
    nextId = maxId + 1
    return stored
  }
  const defaults = [
    { id: 1, badge: 'Directo', origin: 'Parada Portal Norte', dest: 'Parada Calle 100', stops: 8, bus: 'Bus en 2 min', distance: '2,4 km', duration: '12 min' },
    { id: 2, badge: 'Directo', origin: 'Parada Usaquén Centro', dest: 'Parada Toberín', stops: 4, bus: 'Bus en 4 min', distance: '1,8 km', duration: '8 min' },
    { id: 3, badge: 'Directo', origin: 'Parada Rosales', dest: 'Parada Alcalá', stops: 6, bus: 'Bus en 3 min', distance: '3,2 km', duration: '15 min' },
  ]
  write(FAVORITES_KEY, defaults)
  nextId = 4
  return defaults
}

export function saveFavorites(favorites) {
  write(FAVORITES_KEY, Array.isArray(favorites) ? favorites : [])
  return favorites
}

export function addFavorite(favorite) {
  const favorites = getFavorites()
  const exists = favorites.some((f) => f.origin === favorite.origin && f.dest === favorite.dest)
  if (exists) return favorites
  const newFav = { id: makeId(), ...favorite }
  const updated = [...favorites, newFav]
  saveFavorites(updated)
  return updated
}

export function removeFavorite(id) {
  const favorites = getFavorites()
  const updated = favorites.filter((f) => f.id !== id)
  saveFavorites(updated)
  return updated
}

export function isFavorite(origin, dest) {
  const favorites = getFavorites()
  return favorites.some((f) => f.origin === origin && f.dest === dest)
}
