import { useState } from 'react'
import './Login.css'
import logo from '../assets/images/Logo.svg'
import { loginWithGoogle, loginWithApple } from '../services/auth.js'
import { GoogleLogin } from '@react-oauth/google'
import ErrorBoundary from '../components/ErrorBoundary.jsx'

export default function Login({ onNavigate }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (onNavigate) onNavigate('dashboard')
  }

  return (
    <div className="login-screen">
      <div className="login-container">
        <header className="hero">
          <img src={logo} alt="MoviCampus" className="logo-img" />
        </header>

        <main className="content">
          <h1>¡Te damos la bienvenida!</h1>
          <p className="subtitle">Encuentra la mejor ruta para ir a la Universidad</p>

          <form className="form" onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="email">Correo universitario</label>
              <div className="input-wrap">
                <i className="fa-regular fa-envelope input-icon" />
                <input
                  id="email"
                  type="email"
                  placeholder="ejemplo@ibero.edu.co"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="password">Contraseña</label>
              <div className="input-wrap">
                <i className="fa-solid fa-lock input-icon" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="eye-btn"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`} />
                </button>
              </div>
            </div>

            <button type="submit" className="btn-primary">
              Iniciar sesión
            </button>
          </form>

          <p className="register-text">
            ¿No tienes cuenta?{' '}
            <a
              href="#registro"
              onClick={(e) => {
                e.preventDefault()
                if (onNavigate) onNavigate('register')
              }}
            >
              Regístrase
            </a>
          </p>

          <div className="divider">
            <span>o continuar con</span>
          </div>

<div className="social-row">
            <ErrorBoundary>
              <GoogleLogin
                clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}
                onSuccess={(credentialResponse) => {
                  loginWithGoogle(credentialResponse.credential)
                    .then(() => {
                      if (onNavigate) onNavigate('dashboard')
                    })
                    .catch((err) => {
                      console.error('Error iniciando sesión con Google:', err)
                      alert('No se pudo iniciar sesión con Google')
                    })
                }}
                onError={() => {
                  console.error('El usuario canceló el inicio de sesión con Google')
                }}
              />
            </ErrorBoundary>
            <button type="button" className="btn-social" onClick={() => { try { loginWithApple() } catch {} if (onNavigate) onNavigate('dashboard') }}>
              <i className="fa-brands fa-apple" /> Apple
            </button>
          </div>
        </main>

        <div className="home-indicator" aria-hidden="true" />
      </div>
    </div>
  )
}