import { useState } from 'react'
import { GoogleOAuthProvider } from '@react-oauth/google'
import { isAuthenticated, getSession } from './services/auth.js'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Search from './pages/Search.jsx'
import Favorites from './pages/Favorites.jsx'
import Profile from './pages/Profile.jsx'
import Routes from './pages/Routes.jsx'
import TopNav from './components/TopNav.jsx'

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID

export default function App() {
  const [screen, setScreen] = useState(() =>
    isAuthenticated() ? 'dashboard' : 'login'
  )
  const [searchOrigin, setSearchOrigin] = useState('')
  const [searchDest, setSearchDest] = useState('')
  const user = getSession() || { name: 'Usuario', photo: null }

  const navigate = (next, payload) => {
    setScreen(next)
    if (next === 'search') {
      if (payload && typeof payload === 'object') {
        setSearchOrigin(payload.origin || '')
        setSearchDest(payload.dest || '')
      } else if (typeof payload === 'string') {
        setSearchOrigin(payload)
        setSearchDest('')
      }
    }
  }

  const props = { screen, onNavigate: navigate, searchOrigin, searchDest }

  return (
    <GoogleOAuthProvider clientId={CLIENT_ID}>
      {screen === 'login' ? (
        <Login {...props} />
      ) : screen === 'register' ? (
        <Register {...props} />
      ) : (
        <>
          <TopNav screen={screen} onNavigate={navigate} user={user} />
          {screen === 'dashboard' ? (
            isAuthenticated() ? <Dashboard {...props} /> : <Login {...props} />
          ) : screen === 'search' ? (
            isAuthenticated() ? <Search {...props} /> : <Login {...props} />
          ) : screen === 'favorites' ? (
            isAuthenticated() ? <Favorites {...props} /> : <Login {...props} />
          ) : screen === 'profile' ? (
            isAuthenticated() ? <Profile {...props} /> : <Login {...props} />
          ) : screen === 'routes' ? (
            isAuthenticated() ? <Routes {...props} /> : <Login {...props} />
          ) : (
            isAuthenticated() ? <Dashboard {...props} /> : <Login {...props} />
          )}
        </>
      )}
    </GoogleOAuthProvider>
  )
}

