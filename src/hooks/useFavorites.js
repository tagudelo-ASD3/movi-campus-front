import { useCallback, useEffect, useState } from 'react'
import { FAVORITES_EVENT, addFavorite, findFavorite, listFavorites, removeFavorite } from '../services/favorites.js'

export function useFavorites() {
  const [favorites, setFavorites] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = useCallback((signal) => {
    return listFavorites({ signal })
      .then((items) => {
        setFavorites(items)
        setError(null)
      })
      .catch((e) => {
        if (e?.name === 'AbortError') return
        setError(e?.message || 'No se pudieron cargar tus favoritos')
      })
      .finally(() => {
        if (!signal?.aborted) setLoading(false)
      })
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    load(controller.signal)
    const reload = () => load()
    window.addEventListener(FAVORITES_EVENT, reload)
    return () => {
      controller.abort()
      window.removeEventListener(FAVORITES_EVENT, reload)
    }
  }, [load])

  const toggle = useCallback(async (origin, dest) => {
    const existing = findFavorite(favorites, origin, dest)
    if (existing) await removeFavorite(existing.id)
    else await addFavorite(origin, dest)
  }, [favorites])

  const remove = useCallback((id) => removeFavorite(id), [])

  return { favorites, loading, error, toggle, remove }
}
