import { useEffect, useState } from 'react'
import { listRecents } from '../services/recents.js'

export function useRecents() {
  const [recents, setRecents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    listRecents({ signal: controller.signal })
      .then((items) => setRecents(items))
      .catch((e) => {
        if (e?.name === 'AbortError') return
        setError(e?.message || 'No se pudieron cargar tus últimas rutas')
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [])

  return { recents, loading, error }
}
