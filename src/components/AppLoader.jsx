import { useCallback, useEffect, useState } from 'react'
import { loadTransit } from '../services/transit.js'
import './AppLoader.css'

export default function AppLoader({ children }) {
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')

  const load = useCallback(() => {
    setStatus('loading')
    loadTransit()
      .then(() => setStatus('ready'))
      .catch((e) => {
        setError(e?.message || 'No se pudo conectar con el servidor')
        setStatus('error')
      })
  }, [])

  useEffect(() => { load() }, [load])

  if (status === 'ready') return children

  if (status === 'error') {
    return (
      <div className="app-loader" role="alert">
        <i className="fa-solid fa-triangle-exclamation fa-2x app-loader-error" aria-hidden="true" />
        <p className="app-loader-text app-loader-error">{error}</p>
        <button type="button" className="app-loader-retry" onClick={load}>Reintentar</button>
      </div>
    )
  }

  return (
    <div className="app-loader" role="status" aria-live="polite">
      <i className="fa-solid fa-bus fa-2x fa-bounce" aria-hidden="true" />
      <p className="app-loader-text">Conectando con el servidor…</p>
      <p className="app-loader-hint">La primera vez puede tardar hasta un minuto.</p>
    </div>
  )
}
