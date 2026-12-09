import './TopNav.css'
import logo from '../assets/images/Logo.svg'

const NAV_LINKS = [
  { key: 'inicio', label: 'Inicio', screen: 'dashboard' },
  { key: 'buscar', label: 'Buscar ruta', screen: 'search' },
  { key: 'rutas', label: 'Rutas', screen: 'routes' },
  { key: 'favoritos', label: 'Favoritos', screen: 'favorites' },
  { key: 'perfil', label: 'Perfil', screen: 'profile' },
]

export default function TopNav({ screen, onNavigate, user }) {
  const activeKey =
    screen === 'dashboard' ? 'inicio' :
    screen === 'search' ? 'buscar' :
    screen === 'routes' ? 'rutas' :
    screen === 'favorites' ? 'favoritos' :
    screen === 'profile' ? 'perfil' : null

  const name = user?.name || 'Usuario'

  return (
    <nav className="top-nav" aria-label="Navegación principal">
      <div className="top-nav-brand">
        <img src={logo} alt="MoviCampus" className="top-nav-logo" />
      </div>

      <div className="top-nav-links">
        {NAV_LINKS.map((link) => (
          <button
            key={link.key}
            type="button"
            className={`top-nav-link ${activeKey === link.key ? 'active' : ''}`}
            onClick={() => onNavigate?.(link.screen)}
          >
            {link.label}
          </button>
        ))}
      </div>

      <div className="top-nav-user">
        <div
          className="avatar-circle"
          aria-label={`Perfil de ${name}`}
          onClick={() => onNavigate?.('profile')}
        >
          {user?.photo || user?.picture ? (
            <img
              src={user.photo || user.picture}
              alt="Foto de perfil"
              className="avatar-img"
            />
          ) : (
            <i className="fa-solid fa-user" />
          )}
        </div>
      </div>
    </nav>
  )
}