import { NavLink } from 'react-router-dom'
import './TopNav.css'
import logo from '../assets/images/Logo.svg'

const NAV_LINKS = [
  { key: 'inicio', label: 'Inicio', to: '/dashboard' },
  { key: 'buscar', label: 'Buscar ruta', to: '/search' },
  { key: 'rutas', label: 'Rutas', to: '/routes' },
  { key: 'favoritos', label: 'Favoritos', to: '/favorites' },
  { key: 'perfil', label: 'Perfil', to: '/profile' },
]

export default function TopNav({ user }) {
  const name = user?.name || 'Usuario'

  return (
    <nav className="top-nav" aria-label="Navegación principal">
      <div className="top-nav-brand">
        <img src={logo} alt="MoviCampus" className="top-nav-logo" />
      </div>

      <div className="top-nav-links">
        {NAV_LINKS.map((link) => (
          <NavLink
            key={link.key}
            to={link.to}
            className={({ isActive }) => `top-nav-link ${isActive ? 'active' : ''}`}
          >
            {link.label}
          </NavLink>
        ))}
      </div>

      <div className="top-nav-user">
        <NavLink to="/profile" className="avatar-circle" aria-label={`Perfil de ${name}`}>
          {user?.photo || user?.picture ? (
            <img src={user.photo || user.picture} alt="Foto de perfil" className="avatar-img" />
          ) : (
            <i className="fa-solid fa-user" />
          )}
        </NavLink>
      </div>
    </nav>
  )
}
