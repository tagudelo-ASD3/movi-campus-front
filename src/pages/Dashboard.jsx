import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './Dashboard.css'
import { getSession } from '../services/auth.js'
import { getStops } from '../services/transit.js'
import { useFavorites } from '../hooks/useFavorites.js'
import { useRecents } from '../hooks/useRecents.js'
import FavCard from '../components/FavCard.jsx'
import RecentCard from '../components/RecentCard.jsx'

export default function Dashboard() {
  const navigate = useNavigate()
  const stops = getStops()
  const sessionUser = getSession()
  const user = sessionUser || { name: 'Usuario', photo: null }
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const { favorites, loading: favoritesLoading, error: favoritesError } = useFavorites()
  const { recents, loading: recentsLoading, error: recentsError } = useRecents()

  const suggestions = query.trim()
    ? stops.filter((s) => `${s.name} ${(s.routes || [s.route]).join(' ')}`.toLowerCase().includes(query.toLowerCase()))
    : []

  const handleSearchNavigate = (origin, dest) => {
    navigate('/search', { state: { origin, dest }, replace: true })
  }

  const handleFavoritesNavigate = (e) => {
    e.preventDefault()
    navigate('/favorites')
  }

  return (
    <div className="dashboard-screen">
      <header className="dash-header">
        <div className="greeting">
          <span className="greeting-sub">¡Hola, {user.name}!</span>
          <h1 className="greeting-title">¿A dónde vas hoy?</h1>
        </div>
        <div className="dash-header-actions">
          <div className="avatar" aria-label="Perfil">
            {user.photo ? (
              <img src={user.photo} alt="Foto de perfil" className="avatar-img" />
            ) : (
              <i className="fa-solid fa-user" />
            )}
          </div>
        </div>
      </header>

      <div className="search-wrap">
        <i className="fa-solid fa-magnifying-glass search-icon" />
        <input
          type="text"
          placeholder="Buscar paradas de la universidad..."
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true) }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 120)}
        />
        {open && suggestions.length > 0 && (
          <ul className="search-suggest" role="listbox">
            {suggestions.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  className="suggest-item"
                  onMouseDown={() => {
                    setQuery(s.name)
                    setOpen(false)
                    handleSearchNavigate(s.name, '')
                  }}
                >
                  <i className="fa-solid fa-location-dot" />
                  <div className="suggest-body">
                    <p className="suggest-name">{s.name}</p>
                    <p className="suggest-route">{(s.routes || [s.route]).join(', ')}</p>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
        {open && query.trim() && suggestions.length === 0 && (
          <div className="search-suggest search-empty">Sin resultados</div>
        )}
      </div>

      <div className="sections">

        <section className="section">
          <div className="section-head">
            <h2>Rutas favoritas</h2>
            <a
              href="#ver-todo"
              className="see-all"
              onClick={handleFavoritesNavigate}
            >
              Ver todo
            </a>
          </div>
          {favoritesLoading ? (
            <p className="dash-empty">Cargando tus favoritos…</p>
          ) : favoritesError ? (
            <p className="dash-empty">{favoritesError}</p>
          ) : favorites.length === 0 ? (
            <p className="dash-empty">Aún no tienes favoritos. Busca una ruta y toca el corazón para guardarla.</p>
          ) : (
            <div className="fav-scroll">
              {favorites.map((f) => (
                <FavCard key={f.id} f={f} onNavigate={handleSearchNavigate} />
              ))}
            </div>
          )}
        </section>

        <section className="section">
          <div className="section-head">
            <h2>Últimas rutas</h2>
          </div>
          {recentsLoading ? (
            <p className="dash-empty">Cargando tus últimas rutas…</p>
          ) : recentsError ? (
            <p className="dash-empty">{recentsError}</p>
          ) : recents.length === 0 ? (
            <p className="dash-empty">Aquí aparecerán las rutas que busques.</p>
          ) : (
            <div className="recent-list">
              {recents.map((r) => (
                <RecentCard key={r.id} trip={r} onNavigate={handleSearchNavigate} />
              ))}
            </div>
          )}
        </section>
      </div>

      <div className="home-indicator" aria-hidden="true" />
    </div>
  )
}
