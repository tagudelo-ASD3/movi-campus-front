import { NavLink } from 'react-router-dom'
import './BottomNav.css'

const TABS = [
  { key: 'inicio', label: 'Inicio', icon: 'fa-house', to: '/dashboard' },
  { key: 'buscar', label: 'Buscar', icon: 'fa-magnifying-glass', to: '/search' },
  { key: 'rutas', label: 'Rutas', icon: 'fa-route', to: '/routes' },
  { key: 'favoritos', label: 'Favoritos', icon: 'fa-heart', to: '/favorites' },
  { key: 'perfil', label: 'Perfil', icon: 'fa-user', to: '/profile' },
]

export default function BottomNav() {
  return (
    <nav className="tab-bar">
      {TABS.map((t) => (
        <NavLink
          key={t.key}
          to={t.to}
          className={({ isActive }) => `tab ${isActive ? 'active' : ''}`}
        >
          <i className={`fa-solid ${t.icon}`} />
          <span>{t.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
