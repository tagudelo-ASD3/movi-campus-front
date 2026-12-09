import { useState } from 'react'
import './Dashboard.css'
import dashboardData from '../Data/dashboard.json'
import searchData from '../Data/search.json'
import favoritesData from '../Data/favorites.json'
import { getSession } from '../services/auth.js'
import FavCard from '../components/FavCard.jsx'
import routeIcon from '../assets/icons/nav-route.svg'

const favorites = favoritesData
const recents = dashboardData.recents
const stops = searchData.stops

export default function Dashboard({ screen, onNavigate }) {
  const sessionUser = getSession()
  const user = sessionUser || { name: 'Usuario', photo: null }
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)

  const suggestions = query.trim()
    ? stops.filter((s) => `${s.name} ${(s.routes || [s.route]).join(' ')}`.toLowerCase().includes(query.toLowerCase()))
    : []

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
                    onNavigate?.('search', s.name)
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
            <h2>Rutas Favoritas</h2>
            <a
              href="#ver-todo"
              className="see-all"
              onClick={(e) => {
                e.preventDefault()
                onNavigate?.('favorites')
              }}
            >
              Ver todo
            </a>
          </div>
          <div className="fav-scroll">
            {favorites.map((f) => (
              <FavCard key={f.id} f={f} onNavigate={onNavigate} />
            ))}
          </div>
        </section>

        <section className="section">
          <div className="section-head">
            <h2>Últimas Rutas</h2>
          </div>
          <div className="recent-list">
            {recents.map((r) => (
              <article
                className="recent-card"
                key={r.id}
                style={{ cursor: 'pointer' }}
                onClick={() => {
                  onNavigate?.('search', { origin: r.origin || '', dest: r.dest || '' })
                }}
              >
                <div className="recent-icon">
                  <img src={routeIcon} alt="Ruta" />
                </div>
                <div className="recent-body">
                  <div className="recent-route">
                    <span>{r.origin}</span>
                    <span>{'>'}</span>
                    <span>{r.dest}</span>
                  </div>
                  <div className="recent-meta">
                    <span>{r.stops} paradas</span>
                    <span>•</span>
                    <span>{r.distance}</span>
                    <span>•</span>
                    <span>{r.duration}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      <div className="home-indicator" aria-hidden="true" />
    </div>
  )
}
